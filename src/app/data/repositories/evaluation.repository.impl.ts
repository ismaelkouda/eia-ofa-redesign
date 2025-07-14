import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EvaluationRepository } from 'src/app/domain/services/evaluation.repository';
import { ApiVariationsEndpoints } from 'src/app/core/constants/modules/api-variations/api-variations.endpoints';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';

@Injectable()
export class EvaluationRepositoryImpl extends EvaluationRepository {
  constructor(
    private http: HttpClient,
    @Inject(API_BASE_URL) private baseUrl: string,
  ) { super(); }
  saveEvaluationSheet(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}${ApiVariationsEndpoints.SAVE_EVALUATION_SHEET}`, payload);
  }
} 