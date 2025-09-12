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

  // Objective evaluation endpoint
  evaluateObjective(objectiveCode: string, payload: any, context?: 'submitted' | 'normal' | 'simulated'): Observable<any> {
    return this.halfwayCampaignRepository.evaluateObjective(objectiveCode, payload, context);
  }

  // Employee journal endpoint
  getEmployeeJournal(apiNumber: string): Observable<any> {
    return this.halfwayCampaignRepository.getEmployeeJournal(apiNumber);
  }

  // Planification endpoint
  planifyEmployee(employeeId: string, planForDate: string): Observable<any> {
    return this.halfwayCampaignRepository.planifyEmployee(employeeId, planForDate);
  }

  // Objectives endpoint
  getMyObjectives(strategicAxisUniqId: string, employeeId: string, evaluationType?: string): Observable<any> {
    return this.halfwayCampaignRepository.getMyObjectives(strategicAxisUniqId, employeeId, evaluationType);
  }

  // API evaluation status endpoint
  getMyApiEvalStatus(): Observable<any> {
    return this.halfwayCampaignRepository.getMyApiEvalStatus();
  }
}
