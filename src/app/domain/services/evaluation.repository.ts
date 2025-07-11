import { Observable } from 'rxjs';

export abstract class EvaluationRepository {
  abstract saveEvaluationSheet(payload: any): Observable<any>;
} 