import { Observable } from 'rxjs';

export interface EmployeeListUseCases {
  getAllCollaborators(page?: number, filters?: any): Observable<any>;
  getMyN1(page?: number, filters?: any): Observable<any>;
  getMyN2(page?: number, filters?: any): Observable<any>;
  getMyStructureCollaborators(page?: number, filters?: any): Observable<any>;
  getMyStructureCollaboratorsApi(page?: number, filters?: any): Observable<any>;
  evaluateObjective(objectiveCode: string, payload: any): Observable<any>;
  getEmployeeJournal(apiNumber: string): Observable<any>;
  planifyEmployee(employeeId: string, planForDate: string): Observable<any>;
}
