import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ChangePasswordPayload,
  ForgotPasswordPayload,
  ResetPasswordPayload,
  SignInPayload,
} from '@domain/models/auth.model';
import { AuthRepository } from '@domain/services/auth.repository';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { ApiResponse } from '@domain/models/api-response.model';
import { AuthApiRoutes } from '@data/repositories/auth-api.routes';

@Injectable()
export class AuthRepositoryImpl implements AuthRepository {
  constructor(
    private http: HttpClient,
    @Inject(API_BASE_URL) private baseUrl: string,
  ) {}

  signIn(payload: SignInPayload): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}${AuthApiRoutes.SignIn}`, payload);
  }

  signOut(): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}${AuthApiRoutes.SignOut}`, {});
  }

  forgotPassword(payload: ForgotPasswordPayload): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}${AuthApiRoutes.ForgotPassword}`, payload);
  }

  resetPassword(payload: ResetPasswordPayload): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.baseUrl}${AuthApiRoutes.ResetPassword}`, payload);
  }

  changePassword(payload: ChangePasswordPayload): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.baseUrl}${AuthApiRoutes.ChangePassword}`, payload);
  }
}
