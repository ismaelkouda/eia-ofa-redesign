import { InjectionToken } from '@angular/core';
import { EvaluationRepository } from '@domain/services/evaluation.repository';
export const EVALUATION_REPOSITORY = new InjectionToken<EvaluationRepository>('EVALUATION_REPOSITORY'); 