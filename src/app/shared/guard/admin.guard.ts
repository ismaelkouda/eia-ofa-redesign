import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, CanActivate } from '@angular/router';
import { StorageService } from '@core/services/storage.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {
  constructor(
    private router: Router,
    private storageService: StorageService
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | Promise<boolean> | boolean {
    const user = sessionStorage.getItem('user');

    if (user && Object.keys(user).length) {
      this.router.navigate(['/dashboard']);
      return false;
    } else {
      this.router.navigate(['/auth/sign-in']);
      return false;
    }
  }
}
