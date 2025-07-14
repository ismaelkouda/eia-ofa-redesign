import { InjectionToken } from '@angular/core';
import { CareerRepository } from '@domain/modules/career/repositories/career.repository';

export const CAREER_REPOSITORY = new InjectionToken<CareerRepository>('CAREER_REPOSITORY'); 