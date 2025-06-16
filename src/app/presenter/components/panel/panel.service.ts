import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Result } from '@core/types/types';
import { NotificationService } from '@core/services/notification.service';
import { PanelInteractor } from '@data/interactors/implementations/panel/panel.interactor';

@Injectable({
  providedIn: 'root',
})
export class PanelService {
  constructor(
    private panelInteractor: PanelInteractor,
    private notificationService: NotificationService,
  ) {}

  getHeaderStatistics(): Observable<Result> {
    return this.panelInteractor.getHeaderStatistics().pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      }),
    );
  }
}
