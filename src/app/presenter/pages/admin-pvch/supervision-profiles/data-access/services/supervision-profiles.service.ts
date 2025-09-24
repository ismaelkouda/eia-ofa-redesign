import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { NotificationService } from '@core/services/notification.service';
import { Result } from '@core/types/types';
import { SupervisionProfileInteractor } from '@data/interactors/implementations/supervision-profile/supervision-profiles.interactor';
import { AssignmentRequest } from '@data/requests/assignment/assignment.request';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SupervisionProfilesService {

  constructor(
    private supervisionProfileInteractor: SupervisionProfileInteractor,
    private notificationService: NotificationService,
    private router: Router
  ) { }

  loadSupervisionProfileDatas(currentPage: number): Observable<Result> {
    return this.supervisionProfileInteractor.loadSupervisionProfileDatas(currentPage).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  getSupervisionProfile(id: string): Observable<Result> {
    return this.supervisionProfileInteractor.getSupervisionProfile(id).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  enableSupervisionProfile(id: string): Observable<Result> {
    return this.supervisionProfileInteractor.enableSupervisionProfile(id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  disableSupervisionProfile(id: string): Observable<Result> {
    return this.supervisionProfileInteractor.disableSupervisionProfile(id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }
  
  getAgentWithoutSupervisionProfile(currentPage: number, id: string): Observable<Result> {
    return this.supervisionProfileInteractor.getAgentWithoutSupervisionProfile(currentPage, id).pipe(
      tap((result) => {
        if (!result.error  && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }
  
  getAgentBySupervisionProfile(currentPage: number, id: string): Observable<Result> {
    return this.supervisionProfileInteractor.getAgentBySupervisionProfile(currentPage, id).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }
  
  assignmentAgent(agents: AssignmentRequest, id: string): Observable<Result> {
    return this.supervisionProfileInteractor.assignmentAgent(agents, id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }
  
  removeAgent(agents: AssignmentRequest, id: string): Observable<Result> {
    return this.supervisionProfileInteractor.retirerAgent(agents, id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }
  
  reassignAgent(agents: AssignmentRequest, id: string): Observable<Result> {
    return this.supervisionProfileInteractor.reassignAgent(agents, id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }
}
