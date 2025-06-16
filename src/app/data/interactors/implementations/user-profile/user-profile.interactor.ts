import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { EnvService } from '@core/services/env.service';
import { Result } from '@core/types/types';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { MatriculeUser } from '@domain/entities/user-profile.entity';
import { RoleRequest } from '@data/requests/role/role.request';

@Injectable({ providedIn: 'root' })
export class UserProfileInteractor {
  public baseUrl;

  constructor(
    private envService: EnvService,
    private http: HttpClient,
  ) {
    this.baseUrl = this.envService.apiUrl;
  }

  public saveUserProfile(userData: RoleRequest): Observable<Result> {
    return this.http.post<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/profil-utilisateurs/store`,
      userData,
    );
  }

  public loadUserProfileData(): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/profil-utilisateurs`,
    );
  }

  public loadPermissionModel(): Observable<Result> {
    return this.http.get<Result>(`${this.baseUrl}${API_ENDPOINTS.PERMISSIONS_MODEL}`);
  }

  public loadUserProfileDataSelectField(): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/profil-utilisateurs/select-field`,
    );
  }

  public getUserProfile(id: string): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/profil-utilisateurs/${id}`,
    );
  }

  public enableUserProfile(id: string): Observable<Result> {
    return this.http.put<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/profil-utilisateurs/${id}/enable`,
      {},
    );
  }

  public disableUserProfile(id: string): Observable<Result> {
    return this.http.put<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/profil-utilisateurs/${id}/disable`,
      {},
    );
  }

  public updateUserProfile(userData: RoleRequest, id: string): Observable<Result> {
    return this.http.post<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/profil-utilisateurs/${id}/update`,
      userData,
    );
  }

  public getUserWithoutUserProfile(currentPage: number): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/profil-utilisateurs/user-libres?page=${currentPage}`,
    );
  }

  public getUserByUserProfile(currentPage: number, id: string): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/profil-utilisateurs/${id}/users?page=${currentPage}`,
    );
  }

  public assign(matricules: MatriculeUser, id: string): Observable<Result> {
    return this.http.put<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/profil-utilisateurs/${id}/affecter-users`,
      matricules,
    );
  }

  public reassign(matricules: MatriculeUser, id: string): Observable<Result> {
    return this.http.put<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/profil-utilisateurs/${id}/reaffecter-users`,
      matricules,
    );
  }
}
