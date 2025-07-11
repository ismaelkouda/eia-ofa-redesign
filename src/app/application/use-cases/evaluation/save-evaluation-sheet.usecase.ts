import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { EvaluationRepository } from '@domain/services/evaluation.repository';
import { EVALUATION_REPOSITORY } from '@core/tokens/evaluation-repository.token';

@Injectable()
export class SaveEvaluationSheetUseCase {
  constructor(@Inject(EVALUATION_REPOSITORY) private repo: EvaluationRepository) {}
  execute(payload: any): Observable<any> {
    return this.repo.saveEvaluationSheet(payload);
  }
} 