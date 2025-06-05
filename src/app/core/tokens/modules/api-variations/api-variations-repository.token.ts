import { InjectionToken } from '@angular/core';
import { ApiVariationsRepository } from '@domain/modules/api-variations/repositories/api-variations.repository';

export const API_VARIATIONS_REPOSITORY = new InjectionToken<ApiVariationsRepository>(
  'ApiVariationsRepository',
);
