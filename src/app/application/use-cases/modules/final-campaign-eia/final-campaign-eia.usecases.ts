import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { EmployeeListUseCases } from '@core/interfaces/employee-list-use-cases.interface';
import { FINAL_CAMPAIGN_EIA_REPOSITORY } from '@core/tokens/modules/final-campaign-eia/final-campaign-eia-repository.token';
import { FinalCampaignEiaRepository } from '@domain/modules/final-campaign-eia/repositories/final-campaign-eia.repository';

@Injectable({
  providedIn: 'root'
})
export class FinalCampaignEiaUseCases implements EmployeeListUseCases {
  constructor(
    @Inject(FINAL_CAMPAIGN_EIA_REPOSITORY)
    private finalCampaignEiaRepository: FinalCampaignEiaRepository
  ) {}

  getAllCollaborators(page?: number, filters?: any): Observable<any> {
    return this.finalCampaignEiaRepository.getAllCollaborators(page, filters);
  }

  getMyN1(page?: number, filters?: any): Observable<any> {
    return this.finalCampaignEiaRepository.getMyN1(page, filters);
  }

  getMyN2(page?: number, filters?: any): Observable<any> {
    return this.finalCampaignEiaRepository.getMyN2(page, filters);
  }

  evaluateObjective(objectiveCode: string, payload: any): Observable<any> {
    return this.finalCampaignEiaRepository.evaluateObjective(objectiveCode, payload);
  }

  getEmployeeJournal(apiNumber: string): Observable<any> {
    return this.finalCampaignEiaRepository.getEmployeeJournal(apiNumber);
  }

  planifyEmployee(employeeId: string, planForDate: string): Observable<any> {
    return this.finalCampaignEiaRepository.planifyEmployee(employeeId, planForDate);
  }

  getMyStructureCollaborators(page?: number, filters?: any): Observable<any> {
    return this.finalCampaignEiaRepository.getMyStructureCollaborators(page, filters);
  }
}
