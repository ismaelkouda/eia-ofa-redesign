import { Observable } from 'rxjs';
import { ApiVariation } from '@domain/modules/api-variations/models/api-variations.model';

export interface ApiVariationsRepository {
  getAllStrategicAxis(): Observable<any>;
  getAllN1(page: number): Observable<any>;
  getAllN2(page: number): Observable<any>;
  getAllCollaborators(page: number): Observable<any>;
  getAll(data: any): Observable<ApiVariation[]>;
  getMyDirection(data: any): Observable<ApiVariation[]>;
  getMyStructure(data: any): Observable<ApiVariation[]>;
  getMyAPI(): Observable<ApiVariation[]>;
  findOne(code: string): Observable<ApiVariation>;
  enable(code: string): Observable<void>;
  disable(code: string): Observable<void>;
  create(payload: FormData): Observable<ApiVariation>;
  update(code: string, payload: Partial<ApiVariation>): Observable<ApiVariation>;
  scheduleAPI(apiNumber: string, planForDate: string): Observable<any>;
  getMyObjectives(strategicAxisUniqId: string, employeeId: string): Observable<any>;
  fixObjective(code: string, payload: any): Observable<any>;
  storeObjective(payload: any): Observable<any>;
  updateObjective(code: string, payload: any): Observable<any>;
  fixAllObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any>;
  getMyParentsObjectives(): Observable<any>;
  bulkReviewObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any>;
  bulkAcceptObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any>;
  bulkValidateObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any>;
  bulkApproveObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any>;
  acceptObjective(code: string, payload: any): Observable<any>;
  validateObjective(code: string, payload: any): Observable<any>;
  approveObjective(code: string, payload: any): Observable<any>;
  getMyApiStatus(): Observable<any>;
  
  // EIA Methods
  getEiaN1(page: number): Observable<any>;
  getEiaN2(page: number): Observable<any>;
  getEiaAllCollaborators(page: number): Observable<any>;
  getMyEia(): Observable<any>;
  getEvaluationSheet(employeeId: string, typeSheet: string): Observable<any>;
  
  // API Campaign Methods (Halfway & Final)
  getApiN1(page: number): Observable<any>;
  getApiN2(page: number): Observable<any>;
  getApiAllCollaborators(page: number): Observable<any>;
  getGlobalSynthese(employeeId: string, typeSheet: string): Observable<any>;
}
