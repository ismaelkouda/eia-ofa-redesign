import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { DigitalSpaceRepository } from '@domain/services/digital-space.repository';
import { DigitalSpaceResponse } from '@domain/entities/digital-space.entity';
import { DIGITAL_SPACE_REPOSITORY } from '@core/tokens/digital-space-repository.token';

@Injectable({
  providedIn: 'root'
})
export class GetDigitalSpaceUseCase {
  constructor(
    @Inject(DIGITAL_SPACE_REPOSITORY) private digitalSpaceRepository: DigitalSpaceRepository
  ) {}

  execute(): Observable<DigitalSpaceResponse> {
    return this.digitalSpaceRepository.getDigitalSpace();
  }
} 