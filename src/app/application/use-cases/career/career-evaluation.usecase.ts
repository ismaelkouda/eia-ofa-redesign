import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Career, CareerEvaluationPayload } from '@domain/models/career.model';
import { CareerRepository } from '@domain/modules/career/repositories/career.repository';
import { CAREER_REPOSITORY } from '@core/tokens/modules/career/career-repository.token';

@Injectable({ providedIn: 'root' })
export class CareerEvaluationUseCase {
  constructor(
    @Inject(CAREER_REPOSITORY) private careerRepository: CareerRepository
  ) {}

  getCareerEvaluation(employeeId: string, typeSheet: string): Observable<Career> {
    return this.careerRepository.getCareerEvaluation(employeeId, typeSheet);
  }

  saveCareerEvaluation(payload: CareerEvaluationPayload): Observable<any> {
    return this.careerRepository.saveCareerEvaluation(payload);
  }
} 