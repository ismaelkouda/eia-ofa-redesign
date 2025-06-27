import { Injectable } from '@angular/core';
import { HeadingEvaluationRepository } from '@domain/services/heading-evaluation.repository';
import { HeadingEvaluationResponse } from '@domain/models/heading-evaluation.model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class HeadingEvaluationUseCases {
  constructor(private repo: HeadingEvaluationRepository) {}

  getHeadingEvaluationsForIPA(): Observable<HeadingEvaluationResponse> {
    return this.repo.getHeadingEvaluationsForIPA();
  }
} 