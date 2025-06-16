import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { EnvService } from '@core/services/env.service';
import { Result } from '@core/types/types';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { UserDataRequest } from '@data/requests/user-data/user-data';

@Injectable({ providedIn: 'root' })
export class UserDataInteractor {
  public baseUrl;

  constructor(
    private envService: EnvService,
    private http: HttpClient,
  ) {
    this.baseUrl = this.envService.apiUrl;
  }

  public saveUser(userData: UserDataRequest): Observable<Result> {
    return this.http.post<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/utilisateurs/store`,
      userData,
    );
  }

  public loadUsersData(currentPage: number): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/utilisateurs?page=${currentPage}`,
    );
  }

  public loadUsersDataSelectField(): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/utilisateurs/select-field`,
    );
  }

  public getUser(code: number): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/utilisateurs/${code}`,
    );
  }

  public enableUser(id: string): Observable<Result> {
    return this.http.put<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/utilisateurs/${id}/enable`,
      {},
    );
  }

  public disableUser(id: string): Observable<Result> {
    return this.http.put<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/utilisateurs/${id}/disable`,
      {},
    );
  }

  public updateUser(userData: UserDataRequest, id: string): Observable<Result> {
    return this.http.post<Result>(
      `${this.baseUrl}${API_ENDPOINTS.SECURITY_PARAMETER}/utilisateurs/${id}/update`,
      userData,
    );
  }
}
