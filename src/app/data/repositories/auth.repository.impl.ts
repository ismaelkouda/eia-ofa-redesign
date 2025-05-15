import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SignInPayload } from '@domain/models/auth.model';
import { AuthRepository } from '@domain/services/auth.repository';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { ApiResponse } from '@domain/models/api-response.model';

@Injectable()
export class AuthRepositoryImpl implements AuthRepository {
  constructor(
    private http: HttpClient,
    @Inject(API_BASE_URL) private baseUrl: string,
  ) {}

  signIn(payload: SignInPayload): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}/auth/v1.0/login`, payload);
  }

  signOut(payload: SignInPayload): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}/auth/v1.0/logout`, payload);
  }

  forgotPassword(payload: SignInPayload): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}/auth/v1.0/forgot-password`, payload);
  }

  resetPassword(payload: SignInPayload): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}/auth/v1.0/reset-password`, payload);
  }

  changePassword(payload: SignInPayload): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}/auth/v1.0/change-password`, payload);
  }
}
