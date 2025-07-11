import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EvaluationRepository } from 'src/app/domain/services/evaluation.repository';
import { ApiVariationsEndpoints } from 'src/app/core/constants/modules/api-variations/api-variations.endpoints';

@Injectable()
export class EvaluationRepositoryImpl extends EvaluationRepository {
  constructor(private http: HttpClient) { super(); }
  saveEvaluationSheet(payload: any): Observable<any> {
    return this.http.post(ApiVariationsEndpoints.SAVE_EVALUATION_SHEET, payload);
  }
} 