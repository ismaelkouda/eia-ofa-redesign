import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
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

  updateExercise(agents: AssignmentRequest, id: string): Observable<Result> {
    return this.exercisesInteractor.updateExercise(agents, id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  getAgentsDetails(id: string): Observable<Result> {
    return this.exercisesInteractor.getExerciseDetails(id).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }
}
