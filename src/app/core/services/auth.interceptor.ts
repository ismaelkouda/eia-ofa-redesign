import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap } from 'rxjs/operators';
import { from, throwError } from 'rxjs';
import { NotificationService } from './notification.service';
import { StorageService } from './storage.service';

export const AuthInterceptor: HttpInterceptorFn = (req, next) => {
  const storageService = inject(StorageService);
  const router = inject(Router);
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

      switch (status) {
        case 401:
          storageService.deleteData('user');
          router.navigate(['/auth/sign-in'], {
            queryParams: { session: 'expired' },
          });
          break;

        case 422:
        case 400:
          notificationService.error(
            error.error?.message || 'Une erreur de validation est survenue',
          );
          break;

        case 404:
          router.navigate(['error/error-404']);
          break;

        case 500:
        case 502:
        case 503:
          router.navigate(['error/error-500']);
          break;

        default:
          console.warn('Unhandled HTTP error status:', status);
          break;
      }

      return throwError(() => error);
    }),
  );
};
