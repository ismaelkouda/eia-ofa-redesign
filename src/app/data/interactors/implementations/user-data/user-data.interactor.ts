import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { EnvService } from '@core/services/env.service';
import { Result } from '@core/types/types';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { UserDataRequest } from '@data/requests/user-data/user-data';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { PaginatedResponse } from '@domain/models/pagination.model';

@Injectable({ providedIn: 'root' })
export class UserDataInteractor {

  constructor(private readonly http: HttpClient, @Inject(API_BASE_URL) private readonly baseUrl: string) {}

  public getUsers(currentPage: number): Observable<Result<PaginatedResponse<any>>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.USERS}?page=${currentPage}`,
    );
  }

  public loadUsersDataSelectField(): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.USERS}/select-field`,
    );
  }

  public getUserDetails(id: string): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.USERS}/${id}/details`,
    );
  }

  public getUsersProfile(): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.USERS}/profile-users`,
    );
  }

  public enableUser(id: string): Observable<Result> {
    return this.http.put<Result>(
      `${this.baseUrl}${API_ENDPOINTS.USERS}/${id}/enable`,
      {},
    );
  }

  public disableUser(id: string): Observable<Result> {
    return this.http.put<Result>(
      `${this.baseUrl}${API_ENDPOINTS.USERS}/${id}/disable`,
      {},
    );
  }

  public getUserFindOne(id: string): Observable<Result> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.USERS}/${id}`,
    );
  }

  public storeUser(userData: UserDataRequest): Observable<Result> {
    return this.http.post<Result>(
      `${this.baseUrl}${API_ENDPOINTS.USERS}/store`,
      userData,
    );
  }

  public updateUser(userData: UserDataRequest, id: string): Observable<Result> {
    return this.http.post<Result>(
      `${this.baseUrl}${API_ENDPOINTS.USERS}/${id}/update`,
      userData,
    );
  }
}
