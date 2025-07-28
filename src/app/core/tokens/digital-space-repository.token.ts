import { InjectionToken } from '@angular/core';
import { DigitalSpaceRepository } from '@domain/services/digital-space.repository';

export const DIGITAL_SPACE_REPOSITORY = new InjectionToken<DigitalSpaceRepository>('DIGITAL_SPACE_REPOSITORY'); 