import { Observable } from 'rxjs';

export interface HalfwayCampaignRepository {
  getAllCollaborators(page?: number, filters?: any): Observable<any>;
  getMyN1(page?: number, filters?: any): Observable<any>;
  getMyN2(page?: number, filters?: any): Observable<any>;
  getMyStructureCollaborators(page?: number, filters?: any): Observable<any>;
  getMyStructureCollaboratorsApi(page?: number, filters?: any): Observable<any>;
  updateApiHierarchicalAttachment(payload: { apiEvalNumber: string; nPlusOneId: string; nPlusTwoId: string }): Observable<any>;
  evaluateObjective(objectiveCode: string, payload: any, context?: 'submitted' | 'normal' | 'simulated'): Observable<any>;
  findOneForEvaluation(code: string, context?: 'submitted' | 'normal' | 'simulated'): Observable<any>;
  getEmployeeJournal(apiNumber: string): Observable<any>;
  planifyEmployee(employeeId: string, planForDate: string): Observable<any>;
  getMyObjectives(strategicAxisUniqId: string, employeeId: string, evaluationType?: string, apiEvalNumber?: string): Observable<any>;
  getMyApiEvalStatus(): Observable<any>;
  bulkAcceptObjectives(payload: { apiEvalNumber: string; acceptedComment: string; evaluationRatingByAgent?: number; platformEvaluationRatingByAgent?: number; canClose?: boolean }): Observable<any>;
  bulkValidateObjectives(payload: any): Observable<any>;
  bulkApproveObjectives(payload: any): Observable<any>;
  submitAutoEvaluation(payload: { apiEvalNumber: string; submittedComment?: string; submittedJustificationComment?: string }): Observable<any>;
}
