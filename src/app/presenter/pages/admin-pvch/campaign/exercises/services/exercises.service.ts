import { UpdateAgentComponent } from './../features/update-agent/update-agent.component';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, finalize, tap } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { ExercisesInteractor } from '@data/interactors/implementations/exercises/exercises.interactor';
import { ExercisesDataRequest } from '@data/requests/exercises-data/exercises-data';
import { Result } from '@core/types/types';
import { NotificationService } from '@core/services/notification.service';
import { AssignmentRequest } from '@data/requests/assignment/assignment.request';

@Injectable({
  providedIn: 'root',
})
export class ExercisesService {
  constructor(private readonly exercisesInteractor: ExercisesInteractor, private notificationService: NotificationService) { }

  getExercises(currentPage: number = 1): Observable<Result> {
    return this.exercisesInteractor.getExercises(currentPage).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  enableExercise(id: string): Observable<Result> {
    return this.exercisesInteractor.enableExercise(id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  disableExercise(id: string): Observable<Result> {
    return this.exercisesInteractor.disableExercise(id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  storeExercise(agents: AssignmentRequest): Observable<Result> {
    return this.exercisesInteractor.storeExercise(agents).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  updateExercise(agents: AssignmentRequest, exerciseId: string): Observable<Result> {
    return this.exercisesInteractor.updateExercise(agents, exerciseId).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  getCampaigns(currentPage: number = 1, performanceYear: string): Observable<Result> {
    return this.exercisesInteractor.getCampaigns(currentPage, performanceYear).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  getCampaignDetails(currentPage: number = 1,id: string): Observable<Result> {
    return this.exercisesInteractor.getCampaignDetails(currentPage, id).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  startCampaign(id: string): Observable<Result> {
    return this.exercisesInteractor.startCampaign(id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  closeCampaign(id: string): Observable<Result> {
    return this.exercisesInteractor.closeCampaign(id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  storeCampaign(agents: AssignmentRequest): Observable<Result> {
    return this.exercisesInteractor.storeCampaign(agents).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  updateCampaign(agents: AssignmentRequest, campaignId: string): Observable<Result> {
    return this.exercisesInteractor.updateCampaign(agents, campaignId).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  getAgents(currentPage: number = 1, campaignId: string, directionCode: string = '', organizationalEntityCode: string = '', classificationCode: string = '', employeeId: string = '', fullName: string = ''): Observable<Result> {
    return this.exercisesInteractor.getAgents(currentPage, campaignId, directionCode, organizationalEntityCode, classificationCode, employeeId, fullName).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  

  DetailsAgent(agents: any): Observable<Result> {
    return this.exercisesInteractor.getAgentDetails(agents).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }
  

  UpdateAgent(agents: AssignmentRequest): Observable<Result> {
    return this.exercisesInteractor.getUpdateAgents(agents).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  UpdateAgentStatus(agents: {status: string, employeeId: string, campaignId: string}): Observable<Result> {
    return this.exercisesInteractor.getUpdateAgentsStatus(agents).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }
}
