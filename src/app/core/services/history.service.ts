import { Injectable } from '@angular/core';
import { HistoryInteractor } from '@data/interactors/implementations/history/history.interactor';
import { NotificationService } from './notification.service';
import { Observable, tap } from 'rxjs';
import { Result } from '@core/types/types';

@Injectable({
    providedIn: 'root',
})
export class HistoryService {

    constructor(
        private historyInteractor: HistoryInteractor,
        private notificationService: NotificationService
    ) { }

    loadHistoryDatas(page: number, dateDebut: string, dateFin:string, module?: string, idModel?: string, typeModel?: string, matriculeInitiePar?: string, typeAction?: string): Observable<Result> {
        return this.historyInteractor.loadHistoryDatas(page, dateDebut, dateFin, module, idModel, typeModel, matriculeInitiePar, typeAction).pipe(
            tap((result) => {
                if (!result.error && result.data) {
                } else {
                    this.notificationService.error(result.message || 'Erreur de connexion');
                }
            })
        );
    }

    getHistory(idModel: string, typeModel: string): Observable<Result> {
        return this.historyInteractor.getHistory(idModel, typeModel).pipe(
            tap((result) => {
                if (!result.error && result.data) {
                } else {
                    this.notificationService.error(result.message || 'Erreur de connexion');
                }
            })
        );
    }
   
    getLogFileFormation(file: string): Observable<Result> {
        return this.historyInteractor.getLogFileFormation(file).pipe(
            tap((result) => {
                if (!result.error && result.data) {
                } else {
                    this.notificationService.error(result.message || 'Erreur de connexion');
                }
            })
        );
    }

    
}