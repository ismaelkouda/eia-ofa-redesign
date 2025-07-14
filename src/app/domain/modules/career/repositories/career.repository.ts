import { Observable } from 'rxjs';
import { Career, CareerEvaluationPayload } from '@domain/models/career.model';

export interface CareerRepository {
  getCareerEvaluation(employeeId: string, typeSheet: string): Observable<Career>;
  saveCareerEvaluation(payload: CareerEvaluationPayload): Observable<any>;
} 