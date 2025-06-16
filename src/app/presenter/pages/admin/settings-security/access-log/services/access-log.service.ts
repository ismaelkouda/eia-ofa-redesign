import { Injectable } from '@angular/core';
import { NotificationService } from '@core/services/notification.service';
import { Result } from '@core/types/types';
import { AccessLogInteractor } from '@data/interactors/implementations/access-log/access-log.interactor';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AccessLogService {
  constructor(
    private accessLogInteractor: AccessLogInteractor,
    private notificationService: NotificationService,
  ) {}

  loadAccessLogData(currentPage: number): Observable<Result> {
    return this.accessLogInteractor.loadAccessLogDatas(currentPage).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      }),
    );
  }

  searchAccessLog(
    matricule: string,
    email: string,
    dateDebut: string,
    dateFin: string,
  ): Observable<Result> {
    return this.accessLogInteractor.searchAccessLog(1, matricule, email, dateDebut, dateFin).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      }),
    );
  }
}
