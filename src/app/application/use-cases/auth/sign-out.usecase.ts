import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthRepository } from '@domain/services/auth.repository';
import { AUTH_REPOSITORY } from '@domain/services/auth.token';

@Injectable()
export class SignOutUseCase {
  constructor(@Inject(AUTH_REPOSITORY) private authRepo: AuthRepository) {}

  execute(): Observable<any> {
    return this.authRepo.signOut();
  }
}
