import { Injectable } from '@angular/core';
import { NotificationService } from '@core/services/notification.service';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { Result } from '@core/types/types';
import { DashboardInteractor } from '@data/interactors/implementations/dashboard/dashboard.interactor';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  constructor(
     private dashboardInteractor: DashboardInteractor,
    private notificationService: NotificationService,
    private router: Router
  ) { }

   loadDashboardDatas(): Observable<Result> {
    return this.dashboardInteractor.loadDashboardDatas().pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }
}