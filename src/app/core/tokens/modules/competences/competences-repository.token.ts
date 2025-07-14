import { InjectionToken } from '@angular/core';
import { CompetencesRepository } from '@domain/modules/competences/repositories/competences.repository';

export const COMPETENCES_REPOSITORY = new InjectionToken<CompetencesRepository>('COMPETENCES_REPOSITORY'); 