import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { FinalCampaignRepository } from '@domain/modules/final-campaign/repositories/final-campaign.repository';
import { EmployeeListUseCases } from '@core/interfaces/employee-list-use-cases.interface';
import { FINAL_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/final-campaign/final-campaign-repository.token';

@Injectable({
  providedIn: 'root'
})
export class FinalCampaignUseCases implements EmployeeListUseCases {
  constructor(
    @Inject(FINAL_CAMPAIGN_REPOSITORY)
    private finalCampaignRepository: FinalCampaignRepository
  ) {}

  // Employee list endpoints
  getAllCollaborators(page?: number, filters?: any): Observable<any> {
    return this.finalCampaignRepository.getAllCollaborators(page, filters);
  }

  getMyN1(page?: number, filters?: any): Observable<any> {
    return this.finalCampaignRepository.getMyN1(page, filters);
  }

  getMyN2(page?: number, filters?: any): Observable<any> {
    return this.finalCampaignRepository.getMyN2(page, filters);
  }

  getMyStructureCollaborators(page?: number, filters?: any): Observable<any> {
    return this.finalCampaignRepository.getMyStructureCollaborators(page, filters);
  }

  getMyStructureCollaboratorsApi(page?: number, filters?: any): Observable<any> {
    return this.finalCampaignRepository.getMyStructureCollaboratorsApi(page, filters);
  }

  updateApiHierarchicalAttachment(payload: { apiEvalNumber: string; nPlusOneId: string; nPlusTwoId: string }): Observable<any> {
    return this.finalCampaignRepository.updateApiHierarchicalAttachment(payload);
  }

  getMyApiEvalStatus(): Observable<any> {
    return this.finalCampaignRepository.getMyApiEvalStatus();
  }

  // Objective evaluation endpoint
  evaluateObjective(objectiveCode: string, payload: any, context?: 'submitted' | 'normal' | 'simulated'): Observable<any> {
    return this.finalCampaignRepository.evaluateObjective(objectiveCode, payload, context);
  }

  // Employee journal endpoint
  getEmployeeJournal(apiNumber: string): Observable<any> {
    return this.finalCampaignRepository.getEmployeeJournal(apiNumber);
  }

  // Find one objective for evaluation
  findOneForEvaluation(code: string, context?: 'submitted' | 'normal' | 'simulated'): Observable<any> {
    return this.finalCampaignRepository.findOneForEvaluation(code, context);
  }

  // Planification endpoint
  planifyEmployee(employeeId: string, planForDate: string): Observable<any> {
    return this.finalCampaignRepository.planifyEmployee(employeeId, planForDate);
  }

  // Objectives endpoint
  getMyObjectives(strategicAxisUniqId: string, employeeId: string, evaluationType?: string, apiEvalNumber?: string): Observable<any> {
    return this.finalCampaignRepository.getMyObjectives(strategicAxisUniqId, employeeId, evaluationType, apiEvalNumber);
  }


  // Bulk accept objectives endpoint
  bulkAcceptObjectives(payload: { apiEvalNumber: string; acceptedComment: string; evaluationRatingByAgent?: number; platformEvaluationRatingByAgent?: number; canClose?: boolean }): Observable<any> {
    return this.finalCampaignRepository.bulkAcceptObjectives(payload);
  }

  // Bulk validate objectives endpoint
  bulkValidateObjectives(payload: any): Observable<any> {
    return this.finalCampaignRepository.bulkValidateObjectives(payload);
  }

  // Bulk approve objectives endpoint
  bulkApproveObjectives(payload: any): Observable<any> {
    return this.finalCampaignRepository.bulkApproveObjectives(payload);
  }

  // Submit auto evaluation endpoint
  submitAutoEvaluation(payload: { apiEvalNumber: string; submittedComment?: string; submittedJustificationComment?: string }): Observable<any> {
    return this.finalCampaignRepository.submitAutoEvaluation(payload);
  }
}
