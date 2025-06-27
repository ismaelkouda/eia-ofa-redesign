import { Observable } from 'rxjs';
import { HeadingEvaluationResponse } from '../models/heading-evaluation.model';

export abstract class HeadingEvaluationRepository {
  abstract getHeadingEvaluationsForIPA(): Observable<HeadingEvaluationResponse>;
} 