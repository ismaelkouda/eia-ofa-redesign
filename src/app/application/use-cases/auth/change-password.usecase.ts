import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ChangePasswordPayload } from '@domain/models/auth.model';
import { AuthRepository } from '@domain/services/auth.repository';
import { AUTH_REPOSITORY } from '@domain/services/auth.token';

@Injectable()
export class ChangePasswordUseCase {
  constructor(@Inject(AUTH_REPOSITORY) private authRepo: AuthRepository) {}

  execute(payload: ChangePasswordPayload): Observable<any> {
    return this.authRepo.changePassword(payload);
  }
}
