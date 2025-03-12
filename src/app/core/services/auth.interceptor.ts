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
              Authorization: `Bearer ${token}`,
            },
          })
        : req;
      
      return next(authReq);
    }),
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        storageService.deleteData('user');
        // router.navigate(['/auth/sign-in']);
      } else if (error.status === 422 || error.status === 400) {
        const errorMessage = error.error?.message || 'Une erreur de validation est survenue';
        notificationService.error(errorMessage);
      }
      return throwError(() => error);
    })
  );
};
