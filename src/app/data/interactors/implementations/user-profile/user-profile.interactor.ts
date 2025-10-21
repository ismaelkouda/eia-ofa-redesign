import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Result } from '@core/types/types';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { MatriculeUser } from '@domain/entities/user-profile.entity';
import { RoleRequest } from '@data/requests/role/role.request';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';

@Injectable({ providedIn: 'root' })
export class UserProfileInteractor {
  constructor(private readonly http: HttpClient, @Inject(API_BASE_URL) private readonly baseUrl: string) { }


  public getUserProfiles(currentPage: number): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}?page=${currentPage}`,
    );
  }

  public loadUserProfileDataSelectField(): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/select-field`,
    );
  }

  public getUserProfileDetails(id: string): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/${id}/details`,
    );
  }

  public enableUserProfile(id: string): Observable<Result> {
    return this.http.put<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/${id}/enable`,
      {},
    );
  }

  public disableUserProfile(id: string): Observable<Result> {
    return this.http.put<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/${id}/disable`,
      {},
    );
  }

  public getUserProfileFindOne(id: string): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/${id}`,
    );
  }

  
  public storeUserProfile(userData: RoleRequest): Observable<Result> {
    return this.http.post<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/store`,
      userData,
    );
  }

  public updateUserProfile(userData: RoleRequest, id: string): Observable<Result> {
    return this.http.post<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/${id}/update`,
      userData,
    );
  }










  public loadPermissionModel(): Observable<Result> {
    return this.http.get<Result>(`${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/get-permissions-model`);
  }


  public getUserProfile(id: string): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/${id}`,
    );
  }

  public getUserWithoutUserProfile(currentPage: number): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/user-libres?page=${currentPage}`,
    );
  }

  public getUserByUserProfile(currentPage: number, id: string): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/${id}/users?page=${currentPage}`,
    );
  }

  public assign(matricules: MatriculeUser, id: string): Observable<Result> {
    return this.http.put<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/${id}/affecter-users`,
      matricules,
    );
  }

  public reassign(matricules: MatriculeUser, id: string): Observable<Result> {
    return this.http.put<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/reaffecter-users`,
      matricules,
    );
  }
}
