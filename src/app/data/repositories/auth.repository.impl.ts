import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthResponse, SignInPayload } from '@domain/models/auth.model';
import { AuthRepository } from '@domain/services/auth.repository';

@Injectable()
export class AuthRepositoryImpl implements AuthRepository {
  constructor(private http: HttpClient) {}

  signIn(payload: SignInPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/login', payload);
  }
}
