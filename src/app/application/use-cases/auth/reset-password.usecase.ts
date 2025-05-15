import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ResetPasswordPayload } from '@domain/models/auth.model';
import { AuthRepository } from '@domain/services/auth.repository';
import { AUTH_REPOSITORY } from '@domain/services/auth.token';

@Injectable()
export class ResetPasswordUseCase {
  constructor(@Inject(AUTH_REPOSITORY) private authRepo: AuthRepository) {}

  execute(payload: ResetPasswordPayload): Observable<any> {
    return this.authRepo.resetPassword(payload);
  }
}
