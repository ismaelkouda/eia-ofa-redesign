import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthResponse, SignInPayload } from '@domain/models/auth.model';
import { AuthRepository } from '@domain/services/auth.repository';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';

@Injectable()
export class AuthRepositoryImpl implements AuthRepository {
  constructor(
    private http: HttpClient,
    @Inject(API_BASE_URL) private baseUrl: string,
  ) {}

  signIn(payload: SignInPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/login`, payload);
  }
}
