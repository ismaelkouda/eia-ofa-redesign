import { Observable } from 'rxjs';
import { ApiVariation } from '@domain/modules/api-variations/models/api-variations.model';

export interface ApiVariationsRepository {
  getAllStrategicAxis(): Observable<any>;
  getAllN1(page: number): Observable<any>;
  getAllN2(page: number): Observable<any>;
  getAllCollaborators(page: number): Observable<any>;
  getAll(data: any): Observable<ApiVariation[]>;
  getMyDirection(): Observable<ApiVariation[]>;
  getMyStructure(): Observable<ApiVariation[]>;
  getMyAPI(): Observable<ApiVariation[]>;
  findOne(code: string): Observable<ApiVariation>;
  enable(code: string): Observable<void>;
  disable(code: string): Observable<void>;
  create(payload: FormData): Observable<ApiVariation>;
  update(code: string, payload: Partial<ApiVariation>): Observable<ApiVariation>;
  scheduleAPI(apiNumber: string, planForDate: string): Observable<any>;
}
