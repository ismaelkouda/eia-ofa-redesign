import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthResponse, SignInPayload } from '@domain/models/auth.model';
import { AuthRepository } from '@domain/services/auth.repository';
import { AUTH_REPOSITORY } from '@domain/services/auth.token';

@Injectable()
export class SignInUseCase {
  constructor(
    @Inject(AUTH_REPOSITORY) private authRepo: AuthRepository
  ) {}

  execute(payload: SignInPayload): Observable<AuthResponse> {
    return this.authRepo.signIn(payload);
  }
}
