import { HttpInterceptorFn, HttpErrorResponse, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap } from 'rxjs/operators';
import { from, throwError } from 'rxjs';
import { NotificationService } from './notification.service';
import { StorageService } from './storage.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

export const AuthInterceptor: HttpInterceptorFn = (req, next) => {
  const storageService = inject(StorageService);
  const router = inject(Router);
  const modalService = inject(NgbModal);
  const notificationService = inject(NotificationService);

  return from(storageService.getData('token')).pipe(
    switchMap((token) => {
      const authReq = token
        ? req.clone({
            setHeaders: {
              Authorization: `Bearer ${token?.value}`,
            },
          })
        : req;

      return next(authReq);
    }),
    catchError((error: HttpErrorResponse) => {
      const status = error.status;
      const skipToast = req.headers.get('X-Skip-Toast') === 'true';

      switch (status) {
        case 401:
          storageService.deleteData('user');
          router.navigate(['/auth/sign-in'], {
            queryParams: { session: 'expired' },
          });
          break;

        case 422:
        case 400:
          // Ne gérer que les erreurs globales, pas celles déjà gérées par les composants
          if (!skipToast && !isComponentHandledError(req)) {
            notificationService.error(
              error.error?.message || 'Une erreur de validation est survenue',
            );
          }
          break;

        case 404:
          router.navigate(['error/error-404']);
          modalService.dismissAll();
          break;

        case 500:
        case 502:
        case 503:
          // Toujours afficher les erreurs serveur
          if (!skipToast) {
            notificationService.error('Erreur serveur. Veuillez réessayer plus tard.');
          }
          modalService.dismissAll();
          break;

        default:
          console.warn('Unhandled HTTP error status:', status);
          break;
      }

      return throwError(() => error);
    }),
  );
};

/**
 * Détermine si l'erreur est déjà gérée par le composant
 */
function isComponentHandledError(req: HttpRequest<any>): boolean {
  const url = req.url;
  
  // URLs qui sont gérées par les composants (modals, etc.)
  const componentHandledPatterns = [
    '/hierarchical-attachment',
    '/evaluation-sheet',
    '/competences',
    '/career',
    '/formations',
    '/reassignment',
    '/accept',
    '/validate',
    '/approve',
    '/goal-setting',
    '/global-synthesis',
    '/ipa-evaluations',
    '/reporting',
    '/bulk-approve-objectives',
    '/bulk-accept-objectives',
    '/bulk-validate-objectives',
    '/bulk-complete-objectives',
    '/bulk-review-objectives',
    '/fix-all-objectives'
  ];
  
  return componentHandledPatterns.some(pattern => url.includes(pattern));
}
