import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AUTH_REPOSITORY } from '@domain/services/auth.token';
import { ApiResponse } from '@domain/models/api-response.model';
import { OrganigrammeRepository } from '../repositories/organigramme.repository';

@Injectable()
export class OrganigrammeUseCase {
  constructor(@Inject(AUTH_REPOSITORY) private organigrammeRepo: OrganigrammeRepository) { }

  variables(): Observable<ApiResponse> {
    return this.organigrammeRepo.variables();
  }
}
