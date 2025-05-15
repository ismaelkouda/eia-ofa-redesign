import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ForgotPasswordPayload } from '@domain/models/auth.model';
import { AuthRepository } from '@domain/services/auth.repository';
import { AUTH_REPOSITORY } from '@domain/services/auth.token';

@Injectable()
export class ForgotPasswordUseCase {
  constructor(@Inject(AUTH_REPOSITORY) private authRepo: AuthRepository) {}

  execute(payload: ForgotPasswordPayload): Observable<any> {
    return this.authRepo.forgotPassword(payload);
  }
}
