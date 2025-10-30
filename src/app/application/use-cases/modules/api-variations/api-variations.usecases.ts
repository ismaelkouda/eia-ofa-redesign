import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiVariationsRepository } from '@domain/modules/api-variations/repositories/api-variations.repository';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariation } from '@domain/modules/api-variations/models/api-variations.model';
import { SaveAchievementsRequest, SaveAchievementsResponse } from '@core/interfaces/achievements.interface';
import { EmployeeListUseCases } from '@core/interfaces/employee-list-use-cases.interface';

@Injectable()
export class ApiVariationsUseCases implements EmployeeListUseCases {
  constructor(
    @Inject(API_VARIATIONS_REPOSITORY)
    private readonly apiVariationRepo: ApiVariationsRepository,
  ) { }

  getAllStrategicAxis(): Observable<any> {
    return this.apiVariationRepo.getAllStrategicAxis();
  }

  getAll(data: any): Observable<any> {
    return this.apiVariationRepo.getAll(data);
  }

  getAllN1(page: number, filters?: any): Observable<any> {
    return this.apiVariationRepo.getAllN1(page, filters);
  }

  getAllN2(page: number, filters?: any): Observable<any> {
    return this.apiVariationRepo.getAllN2(page, filters);
  }

  getAllCollaborators(page?: number, filters?: any): Observable<any> {
    return this.apiVariationRepo.getAllCollaborators(page || 1, filters);
  }

  // Méthodes spécifiques pour EIA (utilisent les endpoints evaluations/v1.0/)
  getEiaAllCollaborators(page?: number, filters?: any): Observable<any> {
    return this.apiVariationRepo.getEiaAllCollaborators(page || 1, filters);
  }

  getEiaMyN1(page?: number, filters?: any): Observable<any> {
    return this.apiVariationRepo.getEiaMyN1(page || 1, filters);
  }

  getEiaMyN2(page?: number, filters?: any): Observable<any> {
    return this.apiVariationRepo.getEiaMyN2(page || 1, filters);
  }

  getMyN1(page?: number, filters?: any): Observable<any> {
    return this.apiVariationRepo.getAllN1(page || 1, filters);
  }

  getMyN2(page?: number, filters?: any): Observable<any> {
    return this.apiVariationRepo.getAllN2(page || 1, filters);
  }

  getEmployeeJournal(apiNumber: string): Observable<any> {
    return this.apiVariationRepo.getEmployeeJournal(apiNumber);
  }

  planApi(page: number): Observable<any> {
    return this.apiVariationRepo.getAllCollaborators(page);
  }

  scheduleAPI(apiNumber: string, planForDate: string): Observable<any> {
    return this.apiVariationRepo.scheduleAPI(apiNumber, planForDate);
  }

  getMyDirection(data: any): Observable<ApiVariation[]> {
    return this.apiVariationRepo.getMyDirection(data);
  }

  getMyStructure(data: any): Observable<ApiVariation[]> {
    return this.apiVariationRepo.getMyStructure(data);
  }

  getMyAPI(): Observable<ApiVariation[]> {
    return this.apiVariationRepo.getMyAPI();
  }

  findOne(code: string): Observable<ApiVariation> {
    return this.apiVariationRepo.findOne(code);
  }

  findOneForEvaluation(code: string, context?: 'submitted' | 'normal' | 'simulated'): Observable<ApiVariation> {
    return this.apiVariationRepo.findOneForEvaluation(code, context);
  }

  evaluateObjectiveAutoEvaluation(code: string, payload: any): Observable<any> {
    return this.apiVariationRepo.evaluateObjectiveAutoEvaluation(code, payload);
  }

  enable(code: string): Observable<void> {
    return this.apiVariationRepo.enable(code);
  }

  disable(code: string): Observable<void> {
    return this.apiVariationRepo.disable(code);
  }

  create(payload: FormData): Observable<ApiVariation> {
    return this.apiVariationRepo.create(payload);
  }

  update(code: string, payload: Partial<ApiVariation>): Observable<ApiVariation> {
    return this.apiVariationRepo.update(code, payload);
  }

  getMyObjectives(strategicAxisUniqId: string, employeeId: string): Observable<any> {
    return this.apiVariationRepo.getMyObjectives(strategicAxisUniqId, employeeId);
  }

  getMyObjectivesAchievements(strategicAxisUniqId: string, employeeId: string, period: number): Observable<any> {
    return this.apiVariationRepo.getMyObjectivesAchievements(strategicAxisUniqId, employeeId, period);
  }

  fixObjective(code: string, payload: any): Observable<any> {
    return this.apiVariationRepo.fixObjective(code, payload);
  }

  storeObjective(payload: any): Observable<any> {
    return this.apiVariationRepo.storeObjective(payload);
  }

  updateObjective(code: string, payload: any): Observable<any> {
    return this.apiVariationRepo.updateObjective(code, payload);
  }

  fixAllObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any> {
    return this.apiVariationRepo.fixAllObjectives(payload);
  }

  getMyParentsObjectives(strategicAxisUniqId: string): Observable<any> {
    return this.apiVariationRepo.getMyParentsObjectives(strategicAxisUniqId);
  }

  bulkReviewObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any> {
    return this.apiVariationRepo.bulkReviewObjectives(payload);
  }

  bulkAcceptObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any> {
    return this.apiVariationRepo.bulkAcceptObjectives(payload);
  }

  bulkValidateObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any> {
    return this.apiVariationRepo.bulkValidateObjectives(payload);
  }

  bulkApproveObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any> {
    return this.apiVariationRepo.bulkApproveObjectives(payload);
  }

  bulkCompleteObjectives(apiEvalNumber: string, payload: FormData): Observable<any> {
    return this.apiVariationRepo.bulkCompleteObjectives(apiEvalNumber, payload);
  }

  completeObjective(objectiveId: string, payload: FormData): Observable<any> {
    return this.apiVariationRepo.completeObjective(objectiveId, payload);
  }

  acceptObjective(code: string, payload: any): Observable<any> {
    return this.apiVariationRepo.acceptObjective(code, payload);
  }

  validateObjective(code: string, payload: any): Observable<any> {
    return this.apiVariationRepo.validateObjective(code, payload);
  }

  validateObjectiveEvaluation(code: string, payload: any): Observable<any> {
    return this.apiVariationRepo.validateObjectiveEvaluation(code, payload);
  }

  approveObjectiveEvaluation(code: string, payload: any): Observable<any> {
    return this.apiVariationRepo.approveObjectiveEvaluation(code, payload);
  }

  approveObjective(code: string, payload: any): Observable<any> {
    return this.apiVariationRepo.approveObjective(code, payload);
  }

  reviewObjective(code: string, payload: any): Observable<any> {
    return this.apiVariationRepo.reviewObjective(code, payload);
  }

  getMyApiStatus(): Observable<any> {
    return this.apiVariationRepo.getMyApiStatus();
  }

  planifyEmployee(employeeId: string, planForDate: string): Observable<any> {
    return this.apiVariationRepo.planifyEmployee(employeeId, planForDate);
  }

  // EIA Methods
  getEiaN1(page: number, filters?: any): Observable<any> {
    return this.apiVariationRepo.getEiaN1(page, filters);
  }

  getEiaN2(page: number, filters?: any): Observable<any> {
    return this.apiVariationRepo.getEiaN2(page, filters);
  }


  getMyEia(campaignType?: 'halfway' | 'final'): Observable<any> {
    return this.apiVariationRepo.getMyEia(campaignType);
  }

  getEvaluationSheet(eiaNumber: string, typeSheet: string): Observable<any> {
    return this.apiVariationRepo.getEvaluationSheet(eiaNumber, typeSheet);
  }

  getEvaluationSheetByType(eiaNumber: string, typeSheet: string): Observable<any> {
    return this.apiVariationRepo.getEvaluationSheetByType(eiaNumber, typeSheet);
  }

  getApiEvaluationNotes(eiaNumber: string, typeSheet: string): Observable<any> {
    return this.apiVariationRepo.getApiEvaluationNotes(eiaNumber, typeSheet);
  }

  submitEvaluation(payload: any): Observable<any> {
    return this.apiVariationRepo.submitEvaluation(payload);
  }

  completeEvaluation(payload: any): Observable<any> {
    return this.apiVariationRepo.completeEvaluation(payload);
  }

  validateEvaluation(payload: any): Observable<any> {
    return this.apiVariationRepo.validateEvaluation(payload);
  }

  approveEvaluation(payload: any): Observable<any> {
    return this.apiVariationRepo.approveEvaluation(payload);
  }

  getGlobalSynthese(eiaNumber: string, typeSheet: string): Observable<any> {
    return this.apiVariationRepo.getGlobalSynthese(eiaNumber, typeSheet);
  }

  scheduleEIA(eiaNumber: string, planForDate: string): Observable<any> {
    return this.apiVariationRepo.scheduleEIA(eiaNumber, planForDate);
  }

  // API Campaign Methods (Halfway & Final)
  getApiN1(page: number, filters?: any): Observable<any> {
    return this.apiVariationRepo.getApiN1(page, filters);
  }

  getApiN2(page: number, filters?: any): Observable<any> {
    return this.apiVariationRepo.getApiN2(page, filters);
  }

  getApiAllCollaborators(page: number, filters?: any): Observable<any> {
    return this.apiVariationRepo.getApiAllCollaborators(page, filters);
  }

  getMyStructureCollaborators(page: number, filters?: any): Observable<any> {
    return this.apiVariationRepo.getMyStructureCollaborators(page, filters);
  }

  getMyStructureCollaboratorsApi(page: number, filters?: any): Observable<any> {
    return this.apiVariationRepo.getMyStructureCollaboratorsApi(page, filters);
  }

  hierarchicalAttachment(payload: { eiaNumber: string; nPlusOneId: string; nPlusTwoId: string }): Observable<any> {
    return this.apiVariationRepo.hierarchicalAttachment(payload);
  }

  updateHierarchicalAttachment(payload: { apiNumber: string; nPlusOneId: string; nPlusTwoId: string }): Observable<any> {
    return this.apiVariationRepo.updateHierarchicalAttachment(payload);
  }

  updateApiHierarchicalAttachment(payload: { apiEvalNumber: string; nPlusOneId: string; nPlusTwoId: string }): Observable<any> {
    return this.apiVariationRepo.updateApiHierarchicalAttachment(payload);
  }

  getTrainingDemandsSkillsToDevelop(eiaNumber: string, typeSheet: string): Observable<any> {
    return this.apiVariationRepo.getTrainingDemandsSkillsToDevelop(eiaNumber, typeSheet);
  }

  getTrainingDemandsEmployeeSkill(eiaNumber: string): Observable<any> {
    return this.apiVariationRepo.getTrainingDemandsEmployeeSkill(eiaNumber);
  }

  getTrainingDemandsOther(eiaNumber: string, typeSheet: string): Observable<any> {
    return this.apiVariationRepo.getTrainingDemandsOther(eiaNumber, typeSheet);
  }

  getTrainingCatalogTypes(): Observable<any> {
    return this.apiVariationRepo.getTrainingCatalogTypes();
  }

  getTrainingHistory(payload: { employeeId: string; date?: string; year?: string; trainingType?: string }): Observable<any> {
    return this.apiVariationRepo.getTrainingHistory(payload);
  }

  getTrainingCatalogs(): Observable<any> {
    return this.apiVariationRepo.getTrainingCatalogs();
  }

  getTrainingDomainsByType(trainingType: string): Observable<any> {
    return this.apiVariationRepo.getTrainingDomainsByType(trainingType);
  }

  saveTrainingDemand(payload: any): Observable<any> {
    return this.apiVariationRepo.saveTrainingDemand(payload);
  }

  saveTrainingSkillToDevelop(payload: any): Observable<any> {
    return this.apiVariationRepo.saveTrainingSkillToDevelop(payload);
  }

  cancelTrainingDemand(trainingDemandId: string): Observable<any> {
    return this.apiVariationRepo.cancelTrainingDemand(trainingDemandId);
  }

  deleteTrainingDemand(trainingDemandId: string): Observable<any> {
    return this.apiVariationRepo.deleteTrainingDemand(trainingDemandId);
  }

  getTrainingDemandDetails(payload: { eiaNumber: string; trainingDemandId: string; demandType: string }): Observable<any> {
    return this.apiVariationRepo.getTrainingDemandDetails(payload);
  }

  getSkillLevelReferences(): Observable<any> {
    return this.apiVariationRepo.getSkillLevelReferences();
  }

  saveAchievements(request: SaveAchievementsRequest): Observable<SaveAchievementsResponse> {
    return this.apiVariationRepo.saveAchievements(request);
  }

  evaluateObjective(objectiveCode: string, payload: any, context?: 'submitted' | 'normal' | 'simulated'): Observable<any> {
    return this.apiVariationRepo.evaluateObjective(objectiveCode, payload, context);
  }

  acceptEvaluation(payload: any): Observable<any>;
  acceptEvaluation(objectiveCode: string, payload: { acceptedComment: string }): Observable<any>;
  acceptEvaluation(objectiveCode: string, payload: { acceptedComment: string }, context?: 'evaluation' | 'declination'): Observable<any>;
  acceptEvaluation(objectiveCodeOrPayload: string | any, payload?: { acceptedComment: string }, context?: 'evaluation' | 'declination'): Observable<any> {
    return this.apiVariationRepo.acceptEvaluation(objectiveCodeOrPayload, payload!, context);
  }

  acceptEiaEvaluation(payload: any): Observable<any> {
    return this.apiVariationRepo.acceptEiaEvaluation(payload);
  }
}
