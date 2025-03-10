import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { UserInteractor } from '@data/interactors/implementations/user/user.interactor';
import { StorageService } from '@core/services/storage.service';
import { Result } from '@core/types/types';
import { UserRequest } from '@data/requests/user/user.request';
import { NotificationService } from '@core/services/notification.service';
import { UserEntity } from '@domain/entities/user.entity';
import { NavmenuService } from 'src/app/shared/services/navmenu.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(
    private userInteractor: UserInteractor,
    private storageService: StorageService,
    private notificationService: NotificationService,
    private router: Router,
    private navmenuService: NavmenuService
  ) { }

  signIn(userCredentials: UserRequest): Observable<Result<UserEntity>> {
    return this.userInteractor.signIn(userCredentials).pipe(
      tap((result) => {
        if (!result.error && result.data) {
          const user = new UserEntity(result.data);
          this.storageService.storeData('token', result.data.token?.value);
          this.storageService.storeData('user', user);
          this.navmenuService.loadMenuItems();           
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }
  
  signOut(): Observable<Result> {
    return this.userInteractor.signOut().pipe(
      tap((result) => {
        if (!result.error) {
          this.storageService.clearData();
          this.router.navigate(['/auth/sign-in'])
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }
  
  changePassword(data: any): Observable<Result> {
    return this.userInteractor.changePassword(data).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }
  
  updateProfile(data: any): Observable<Result> {
    return this.userInteractor.updateProfile(data).pipe(
      tap((result) => {
        if (!result.error) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }
  
  getUserConnected(): Observable<Result> {
    return this.userInteractor.getUserConnected().pipe(
      tap((result) => {
        if (!result.error && result.data) {
        } else {
          this.notificationService.error(result.message || 'Erreur de connexion');
        }
      })
    );
  }
}
