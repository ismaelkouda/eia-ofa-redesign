import { Observable } from 'rxjs';
import { Career } from '../models/career.model';

export abstract class CareerRepository {
  abstract getCareer(agentId: string): Observable<Career>;
  abstract saveCareer(career: Career): Observable<boolean>;
} 