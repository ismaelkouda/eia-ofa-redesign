import { Observable } from 'rxjs';
import { ApiVariation } from '@domain/modules/api-variations/models/api-variations.model';
import { SaveAchievementsRequest, SaveAchievementsResponse } from '@core/interfaces/achievements.interface';

export interface ApiVariationsRepository {
  getAllStrategicAxis(): Observable<any>;
  getAllN1(page: number, filters?: any): Observable<any>;
  getAllN2(page: number, filters?: any): Observable<any>;
  getAllCollaborators(page: number, filters?: any): Observable<any>;
  getAll(data: any): Observable<ApiVariation[]>;
  getMyDirection(data: any): Observable<ApiVariation[]>;
  getMyStructure(data: any): Observable<ApiVariation[]>;
  getMyAPI(): Observable<ApiVariation[]>;
  findOne(code: string): Observable<ApiVariation>;
  findOneForEvaluation(code: string, context?: 'submitted' | 'normal' | 'simulated'): Observable<ApiVariation>;
  evaluateObjectiveAutoEvaluation(code: string, payload: any): Observable<any>;
  enable(code: string): Observable<void>;
  disable(code: string): Observable<void>;
  create(payload: FormData): Observable<ApiVariation>;
  update(code: string, payload: Partial<ApiVariation>): Observable<ApiVariation>;
  scheduleAPI(apiNumber: string, planForDate: string): Observable<any>;
  getMyObjectives(strategicAxisUniqId: string, employeeId: string): Observable<any>;
  getMyObjectivesAchievements(strategicAxisUniqId: string, employeeId: string, period: number): Observable<any>;
  fixObjective(code: string, payload: any): Observable<any>;
  storeObjective(payload: any): Observable<any>;
  updateObjective(code: string, payload: any): Observable<any>;
  fixAllObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any>;
  getMyParentsObjectives(strategicAxisUniqId: string): Observable<any>;
  bulkReviewObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any>;
  bulkAcceptObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any>;
  bulkValidateObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any>;
  bulkApproveObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any>;
  bulkCompleteObjectives(apiEvalNumber: string, payload: FormData): Observable<any>;
  completeObjective(objectiveId: string, payload: FormData): Observable<any>;
  acceptObjective(code: string, payload: any): Observable<any>;
  validateObjective(code: string, payload: any): Observable<any>;
  validateObjectiveEvaluation(code: string, payload: any): Observable<any>;
  approveObjectiveEvaluation(code: string, payload: any): Observable<any>;
  approveObjective(code: string, payload: any): Observable<any>;
  reviewObjective(code: string, payload: any): Observable<any>;
  getMyApiStatus(): Observable<any>;

  // EIA Methods
  getEiaN1(page: number, filters?: any): Observable<any>;
  getEiaN2(page: number, filters?: any): Observable<any>;
  getEiaAllCollaborators(page: number, filters?: any): Observable<any>;

  // Nouvelles méthodes EIA avec endpoints evaluations/v1.0/
  getEiaMyN1(page: number, filters?: any): Observable<any>;
  getEiaMyN2(page: number, filters?: any): Observable<any>;
  getMyEia(campaignType?: 'halfway' | 'final'): Observable<any>;
  getEvaluationSheet(eiaNumber: string, typeSheet: string): Observable<any>;
  getEvaluationSheetByType(eiaNumber: string, typeSheet: string): Observable<any>;
  getApiEvaluationNotes(eiaNumber: string, typeSheet: string): Observable<any>;
  submitEvaluation(payload: any): Observable<any>;
  completeEvaluation(payload: any): Observable<any>;
  acceptEvaluation(objectiveCodeOrPayload: string | any, payload?: { acceptedComment: string }, context?: 'evaluation' | 'declination'): Observable<any>;
  validateEvaluation(payload: any): Observable<any>;
  approveEvaluation(payload: any): Observable<any>;
  scheduleEIA(eiaNumber: string, planForDate: string): Observable<any>;

  // API Campaign Methods (Halfway & Final)
  getApiN1(page: number, filters?: any): Observable<any>;
  getApiN2(page: number, filters?: any): Observable<any>;
  getApiAllCollaborators(page: number, filters?: any): Observable<any>;
  getGlobalSynthese(eiaNumber: string, typeSheet: string): Observable<any>;

  // Reassignment Methods
  getMyStructureCollaborators(page: number, filters?: any): Observable<any>;
  getMyStructureCollaboratorsApi(page: number, filters?: any): Observable<any>;
  hierarchicalAttachment(payload: { eiaNumber: string; nPlusOneId: string; nPlusTwoId: string }): Observable<any>;
  updateHierarchicalAttachment(payload: { apiNumber: string; nPlusOneId: string; nPlusTwoId: string }): Observable<any>;
  updateApiHierarchicalAttachment(payload: { apiEvalNumber: string; nPlusOneId: string; nPlusTwoId: string }): Observable<any>;

  // Training Methods
  getTrainingDemandsSkillsToDevelop(eiaNumber: string, typeSheet: string): Observable<any>;
  getTrainingDemandsEmployeeSkill(eiaNumber: string): Observable<any>;
  getTrainingDemandsOther(eiaNumber: string, typeSheet: string): Observable<any>;
  getTrainingCatalogTypes(): Observable<any>;
  getTrainingCatalogs(): Observable<any>;
  getTrainingDomainsByType(trainingType: string): Observable<any>;
  saveTrainingDemand(payload: any): Observable<any>;
  saveTrainingSkillToDevelop(payload: any): Observable<any>;
  getTrainingHistory(payload: { employeeId: string; date?: string; year?: string; trainingType?: string }): Observable<any>;
  cancelTrainingDemand(trainingDemandId: string): Observable<any>;
  deleteTrainingDemand(trainingDemandId: string): Observable<any>;
  getTrainingDemandDetails(payload: { eiaNumber: string; trainingDemandId: string; demandType: string }): Observable<any>;

  // Skills Methods
  getSkillLevelReferences(): Observable<any>;

  // Achievements Methods
  saveAchievements(request: SaveAchievementsRequest): Observable<SaveAchievementsResponse>;

  // Evaluation Methods
  evaluateObjective(objectiveCode: string, payload: any, context?: 'submitted' | 'normal' | 'simulated'): Observable<any>;
  acceptEvaluation(objectiveCodeOrPayload: string | any, payload?: { acceptedComment: string }, context?: 'evaluation' | 'declination'): Observable<any>;
  acceptEiaEvaluation(payload: any): Observable<any>;

  // Employee Journal Methods
  getEmployeeJournal(apiNumber: string): Observable<any>;

  // Planification Methods
  planifyEmployee(employeeId: string, planForDate: string): Observable<any>;
}
