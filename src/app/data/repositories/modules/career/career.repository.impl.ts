import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Career, CareerEvaluationPayload } from '@domain/models/career.model';
import { CareerRepository } from '@domain/modules/career/repositories/career.repository';
import { CareerEndpoints } from '@core/constants/modules/career/career.endpoints';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';

@Injectable()
export class CareerRepositoryImpl implements CareerRepository {
  constructor(
    private http: HttpClient,
    @Inject(API_BASE_URL) private baseUrl: string
  ) {}

  getCareerEvaluation(employeeId: string, typeSheet: string): Observable<Career> {
    const url = `${this.baseUrl}${CareerEndpoints.GET_CAREER_EVALUATION
      .replace('{employeeId}', employeeId)
      .replace('{typeSheet}', typeSheet)}`;
    return this.http.get<Career>(url);
  }

  saveCareerEvaluation(payload: CareerEvaluationPayload): Observable<any> {
    const url = `${this.baseUrl}${CareerEndpoints.SAVE_CAREER_EVALUATION}`;
    return this.http.post<any>(url, payload);
  }
} 