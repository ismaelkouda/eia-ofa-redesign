import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, map, throwError, catchError } from 'rxjs';
import { ApiResponse } from 'src/app/domain/models/api-response.model';
import { NotificationService } from '@core/services/notification.service';

@Injectable()
export class ApiResponseInterceptor implements HttpInterceptor {
  constructor(private notificationService: NotificationService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      map(event => {
        if (event instanceof HttpResponse) {
          const body = event.body as ApiResponse;
          return event.clone({
            body: {
              code: 'SUCCESS',
              status: body.statusCode,
              message: body.message,
              data: extractRealData(body.data),
            }
          });
        }
        return event;
      }),
      catchError((error: HttpErrorResponse) => {
        const status = error.status;
        const skipToast = req.headers.get('X-Skip-Toast') === 'true';
        
        // Gérer les erreurs 422 et 400 avec affichage de notification
        if ((status === 422 || status === 400) && !skipToast) {
          const errorMessage = error.error?.message || 'Une erreur de validation est survenue';
          console.log('ApiResponseInterceptor - Showing error toast:', errorMessage);
          this.notificationService.error(errorMessage);
        }
        
        const customError = {
          code: mapHttpStatusToCode(error.status),
          message: error.error?.message || 'Erreur inconnue',
          details: error.error || null,
        };
        return throwError(() => customError);
      })
    );
  }
}

function extractRealData(data: any): any {
  if (data?.data && Array.isArray(data.data)) {
    return data.data;
  }
  return data;
}

function mapHttpStatusToCode(status: number): string {
  switch (status) {
    case 401:
      return 'AUTH_INVALID_CREDENTIALS';
    case 403:
      return 'ACCESS_DENIED';
    case 404:
      return 'NOT_FOUND';
    case 500:
      return 'SERVER_ERROR';
    default:
      return 'UNKNOWN_ERROR';
  }
}
