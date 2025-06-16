import { Observable } from 'rxjs';
import { ApiVariation } from '@domain/modules/api-variations/models/api-variations.model';

export interface ApiVariationsRepository {
  getAllStrategicAxis(): Observable<any>;
  getAllN1(): Observable<any>;
  getAllN2(): Observable<any>;
  getAllCollaborators(): Observable<any>;
  getAllStrategicAxis(): Observable<any>;
  getAllStrategicAxis(): Observable<any>;
  getAll(data: any): Observable<ApiVariation[]>;
  getMyDirection(): Observable<ApiVariation[]>;
  getMyStructure(): Observable<ApiVariation[]>;
  getMyAPI(): Observable<ApiVariation[]>;
  findOne(code: string): Observable<ApiVariation>;
  enable(code: string): Observable<void>;
  disable(code: string): Observable<void>;
  create(payload: FormData): Observable<ApiVariation>;
  update(code: string, payload: Partial<ApiVariation>): Observable<ApiVariation>;
}
