import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SignInPayload } from '@domain/models/auth.model';
import { AuthRepository } from '@domain/services/auth.repository';
import { AUTH_REPOSITORY } from '@domain/services/auth.token';
import { ApiResponse } from '@domain/models/api-response.model';

@Injectable()
export class SignInUseCase {
  constructor(@Inject(AUTH_REPOSITORY) private authRepo: AuthRepository) {}

  execute(payload: SignInPayload): Observable<ApiResponse> {
    return this.authRepo.signIn(payload);
  }
}
