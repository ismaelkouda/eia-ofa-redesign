import { Injectable } from '@angular/core';
import { NotificationService } from '@core/services/notification.service';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { Result } from '@core/types/types';
import { UserProfileInteractor } from '@data/interactors/implementations/user-profile/user-profile.interactor';
import { MatriculeUser } from '@domain/entities/user-profile.entity';
import { RoleInteractor } from '@data/interactors/implementations/role/role.interactor';
import { RoleRequest } from '@data/requests/role/role.request';

@Injectable({
  providedIn: 'root'
})
export class UserProfileService {
  constructor(
    private userProfileInteractor: UserProfileInteractor,
    private roleInteractor: RoleInteractor,
    private notificationService: NotificationService,
    private router: Router
  ) { }

  getUserProfiles(currentPage: number = 1): Observable<Result> {
    return this.userProfileInteractor.getUserProfiles(currentPage).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  loadUserProfileDataSelectField(): Observable<Result> {
    return this.userProfileInteractor.loadUserProfileDataSelectField().pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }
  
  getUserProfile(id: string): Observable<Result> {
    return this.userProfileInteractor.getUserProfile(id).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  saveUserProfile(userData: RoleRequest): Observable<Result> {
    return this.userProfileInteractor.storeUserProfile(userData).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  getUserByUserProfile(currentPage: number, id: string): Observable<Result> {
    return this.userProfileInteractor.getUserByUserProfile(currentPage, id).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  getUserWithoutUserProfile(currentPage: number): Observable<Result> {
    return this.userProfileInteractor.getUserWithoutUserProfile(currentPage).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  reassignUser(matricules: MatriculeUser, id: string): Observable<Result> {
    return this.userProfileInteractor.reassign(matricules, id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  assignUser(matricules: MatriculeUser, id: string): Observable<Result> {
    return this.userProfileInteractor.assign(matricules, id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  updateUserProfile(userData: RoleRequest, id: string): Observable<Result> {
    return this.userProfileInteractor.updateUserProfile(userData, id).pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  enableUserProfile(id: string): Observable<Result> {
    return this.userProfileInteractor.enableUserProfile(id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  disableUserProfile(id: string): Observable<Result> {
    return this.userProfileInteractor.disableUserProfile(id).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  assignRole(data: RoleRequest): Observable<Result> {
    return this.roleInteractor.assignRole(data).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }

  loadPermissionModel(): Observable<Result> {
    return this.userProfileInteractor.loadPermissionModel().pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }
}