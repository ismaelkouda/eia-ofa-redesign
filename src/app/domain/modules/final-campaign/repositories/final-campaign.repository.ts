import { Observable } from 'rxjs';

export interface FinalCampaignRepository {
  getAllCollaborators(): Observable<any>;
  getMyN1(): Observable<any>;
  getMyN2(): Observable<any>;
  evaluateObjective(objectiveCode: string, payload: any, context?: 'submitted' | 'normal' | 'simulated'): Observable<any>;
  getEmployeeJournal(apiNumber: string): Observable<any>;
  planifyEmployee(employeeId: string, planForDate: string): Observable<any>;
  getMyObjectives(strategicAxisUniqId: string, employeeId: string, evaluationType?: string): Observable<any>;
  getMyApiEvalStatus(): Observable<any>;
  bulkAcceptObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any>;
}
