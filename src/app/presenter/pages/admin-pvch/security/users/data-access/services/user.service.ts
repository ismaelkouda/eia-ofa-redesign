import { Injectable } from '@angular/core';
import { NotificationService } from '@core/services/notification.service';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { Result } from '@core/types/types';
import { UserDataInteractor } from '@data/interactors/implementations/user-data/user-data.interactor';
import { UserDataRequest } from '@data/requests/user-data/user-data';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  constructor(
    private userInteractor: UserDataInteractor,
    private notificationService: NotificationService,
    private router: Router,
  ) {}

  getUsers(
    currentPage: number = 1
  ): Observable<Result> {
    return this.userInteractor.getUsers(currentPage).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  loadUsersDataSelectField(): Observable<Result> {
    return this.userInteractor.loadUsersDataSelectField().pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      }),
    );
  }

  getUserDetails(id: string): Observable<Result> {
    return this.userInteractor.getUserDetails(id).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  getUsersProfile(): Observable<Result> {
    return this.userInteractor.getUsersProfile().pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      }),
    );
  }

  enableUser(id: string): Observable<Result> {
    return this.userInteractor.enableUser(id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      }),
    );
  }

  disableUser(id: string): Observable<Result> {
    return this.userInteractor.disableUser(id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      }),
    );
  }

  getUserFindOne(id: string): Observable<Result> {
    return this.userInteractor.getUserFindOne(id).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  storeUser(userData: UserDataRequest): Observable<Result> {
    return this.userInteractor.storeUser(userData).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      }),
    );
  }

  updateUser(user: UserDataRequest, id: string): Observable<Result> {
    return this.userInteractor.updateUser(user, id).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      }),
    );
  }

  // getUser(matricule: number): Observable<Result> {
  //   return this.userInteractor.getUser(matricule).pipe(
  //     tap((result) => {
  //       if (!result.error && result.data) {
  //       } else {
  //         this.notificationService.error(result.message || 'Erreur de connexion');
  //       }
  //     }),
  //   );
  // }
}
