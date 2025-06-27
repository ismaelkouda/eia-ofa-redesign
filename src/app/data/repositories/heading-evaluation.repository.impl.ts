import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HeadingEvaluationRepository } from '@domain/services/heading-evaluation.repository';
import { HeadingEvaluationResponse } from '@domain/models/heading-evaluation.model';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { HeadingEvaluationApiRoutes } from '@data/repositories/heading-evaluation-api.routes';

@Injectable()
export class HeadingEvaluationRepositoryImpl implements HeadingEvaluationRepository {
  constructor(
    private http: HttpClient,
    @Inject(API_BASE_URL) private baseUrl: string,
  ) {}

  getHeadingEvaluationsForIPA(): Observable<HeadingEvaluationResponse> {
    return this.http.get<HeadingEvaluationResponse>(`${this.baseUrl}${HeadingEvaluationApiRoutes.GetHeadingEvaluationsForIPA}`);
  }
} 