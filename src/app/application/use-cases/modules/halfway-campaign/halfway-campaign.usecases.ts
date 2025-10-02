import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HalfwayCampaignRepository } from '@domain/modules/halfway-campaign/repositories/halfway-campaign.repository';
import { EmployeeListUseCases } from '@core/interfaces/employee-list-use-cases.interface';
import { HALFWAY_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/halfway-campaign/halfway-campaign-repository.token';

@Injectable({
  providedIn: 'root'
})
export class HalfwayCampaignUseCases implements EmployeeListUseCases {
  constructor(
    @Inject(HALFWAY_CAMPAIGN_REPOSITORY)
    private halfwayCampaignRepository: HalfwayCampaignRepository
  ) {}

  // Employee list endpoints
  getAllCollaborators(page?: number, filters?: any): Observable<any> {
    return this.halfwayCampaignRepository.getAllCollaborators(page, filters);
  }

  getMyN1(page?: number, filters?: any): Observable<any> {
    return this.halfwayCampaignRepository.getMyN1(page, filters);
  }

  getMyN2(page?: number, filters?: any): Observable<any> {
    return this.halfwayCampaignRepository.getMyN2(page, filters);
  }

  getMyStructureCollaborators(page?: number, filters?: any): Observable<any> {
    return this.halfwayCampaignRepository.getMyStructureCollaborators(page, filters);
  }

  getMyStructureCollaboratorsApi(page?: number, filters?: any): Observable<any> {
    return this.halfwayCampaignRepository.getMyStructureCollaboratorsApi(page, filters);
  }

  updateApiHierarchicalAttachment(payload: { apiEvalNumber: string; nPlusOneId: string; nPlusTwoId: string }): Observable<any> {
    return this.halfwayCampaignRepository.updateApiHierarchicalAttachment(payload);
  }

  getMyApiEvalStatus(): Observable<any> {
    return this.halfwayCampaignRepository.getMyApiEvalStatus();
  }

  // Objective evaluation endpoint
  evaluateObjective(objectiveCode: string, payload: any, context?: 'submitted' | 'normal' | 'simulated'): Observable<any> {
    return this.halfwayCampaignRepository.evaluateObjective(objectiveCode, payload, context);
  }

  // Employee journal endpoint
  getEmployeeJournal(apiNumber: string): Observable<any> {
    return this.halfwayCampaignRepository.getEmployeeJournal(apiNumber);
  }

  // Find one objective for evaluation
  findOneForEvaluation(code: string, context?: 'submitted' | 'normal' | 'simulated'): Observable<any> {
    return this.halfwayCampaignRepository.findOneForEvaluation(code, context);
  }

  // Planification endpoint
  planifyEmployee(employeeId: string, planForDate: string): Observable<any> {
    return this.halfwayCampaignRepository.planifyEmployee(employeeId, planForDate);
  }

  // Objectives endpoint
  getMyObjectives(strategicAxisUniqId: string, employeeId: string, evaluationType?: string, apiEvalNumber?: string): Observable<any> {
    return this.halfwayCampaignRepository.getMyObjectives(strategicAxisUniqId, employeeId, evaluationType, apiEvalNumber);
  }


  // Bulk accept objectives endpoint
  bulkAcceptObjectives(payload: { apiEvalNumber: string; acceptedComment: string; evaluationRatingByAgent?: number; platformEvaluationRatingByAgent?: number; canClose?: boolean }): Observable<any> {
    return this.halfwayCampaignRepository.bulkAcceptObjectives(payload);
  }

  // Bulk validate objectives endpoint
  bulkValidateObjectives(payload: any): Observable<any> {
    return this.halfwayCampaignRepository.bulkValidateObjectives(payload);
  }

  // Bulk approve objectives endpoint
  bulkApproveObjectives(payload: any): Observable<any> {
    return this.halfwayCampaignRepository.bulkApproveObjectives(payload);
  }

  // Submit auto evaluation endpoint
  submitAutoEvaluation(payload: { apiEvalNumber: string; submittedComment?: string; submittedJustificationComment?: string }): Observable<any> {
    return this.halfwayCampaignRepository.submitAutoEvaluation(payload);
  }
}
