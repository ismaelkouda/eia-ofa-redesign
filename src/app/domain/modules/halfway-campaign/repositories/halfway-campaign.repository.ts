import { Observable } from 'rxjs';

export interface HalfwayCampaignRepository {
  getAllCollaborators(): Observable<any>;
  getMyN1(): Observable<any>;
  getMyN2(): Observable<any>;
  evaluateObjective(objectiveCode: string, payload: any): Observable<any>;
  getEmployeeJournal(apiNumber: string): Observable<any>;
  planifyEmployee(employeeId: string, planForDate: string): Observable<any>;
}
