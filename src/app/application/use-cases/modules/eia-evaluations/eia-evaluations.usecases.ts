import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { EmployeeListUseCases } from '@core/interfaces/employee-list-use-cases.interface';
import { EIA_EVALUATIONS_REPOSITORY } from '@core/tokens/modules/eia-evaluations/eia-evaluations-repository.token';
import { EiaEvaluationsRepository } from '@domain/modules/eia-evaluations/repositories/eia-evaluations.repository';

@Injectable({
  providedIn: 'root'
})
export class EiaEvaluationsUseCases implements EmployeeListUseCases {
  constructor(
    @Inject(EIA_EVALUATIONS_REPOSITORY)
    private eiaEvaluationsRepository: EiaEvaluationsRepository
  ) {}

  getAllCollaborators(page?: number, filters?: any): Observable<any> {
    return this.eiaEvaluationsRepository.getAllCollaborators(page || 1, filters);
  }

  getMyN1(page?: number, filters?: any): Observable<any> {
    return this.eiaEvaluationsRepository.getMyN1(page || 1, filters);
  }

  getMyN2(page?: number, filters?: any): Observable<any> {
    return this.eiaEvaluationsRepository.getMyN2(page || 1, filters);
  }

  evaluateObjective(objectiveCode: string, payload: any): Observable<any> {
    return this.eiaEvaluationsRepository.evaluateObjective(objectiveCode, payload);
  }

  getEmployeeJournal(apiNumber: string): Observable<any> {
    return this.eiaEvaluationsRepository.getEmployeeJournal(apiNumber);
  }

  planifyEmployee(employeeId: string, planForDate: string): Observable<any> {
    return this.eiaEvaluationsRepository.planifyEmployee(employeeId, planForDate);
  }
}