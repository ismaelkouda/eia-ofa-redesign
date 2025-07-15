import { Observable } from 'rxjs';
import { Career, CareerEvaluationPayload } from '@domain/models/career.model';

export interface CareerRepository {
  getCareerEvaluation(eiaNumber: string, typeSheet: string): Observable<Career>;
  saveCareerEvaluation(payload: CareerEvaluationPayload): Observable<any>;
} 