import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { EnvService } from '@core/services/env.service';
import { UserRequest } from '@data/requests/user/user.request';
import { Result } from '@core/types/types';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';

@Injectable({ providedIn: 'root' })
export class UserInteractor {
  public baseUrl;

  constructor(
    private envService: EnvService,
    private http: HttpClient,
  ) {
    this.baseUrl = this.envService.apiUrl;
  }

  public signIn(user: UserRequest): Observable<Result> {
    return this.http.post<Result>(`${this.baseUrl}${API_ENDPOINTS.USER_SIGN_IN}`, user);
  }

  public changePassword(user: any): Observable<Result> {
    return this.http.put<Result>(`${this.baseUrl}${API_ENDPOINTS.CHANGE_PASSWORD}`, user);
  }

  public updateProfile(user: any): Observable<Result> {
    return this.http.post<Result>(`${this.baseUrl}${API_ENDPOINTS.UPDATE_PROFILE}`, user);
  }

  public getUserConnected(): Observable<Result> {
    return this.http.get<Result>(`${this.baseUrl}${API_ENDPOINTS.USER_CONNECTED}`);
  }

  public signOut(): Observable<Result> {
    return this.http.put<Result>(`${this.baseUrl}${API_ENDPOINTS.USER_SIGN_OUT}`, {});
  }
}
