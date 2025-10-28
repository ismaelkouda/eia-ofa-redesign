import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { JournalEntry } from 'src/app/domain/models/journal-entry.model';
import { ReportingRepository } from 'src/app/domain/services/reporting/reporting.service';
import { REPORTING_REPOSITORY } from 'src/app/core/tokens/reporting-base-url.token';

@Injectable({
  providedIn: 'root'
})
export class ReportingUseCases {
  constructor(
    @Inject(REPORTING_REPOSITORY) private reportingRepository: ReportingRepository
  ) { }

  getObjectiveJournal(objectiveCode: string): Observable<JournalEntry[]> {
    return this.reportingRepository.getObjectiveJournal(objectiveCode);
  }

  getEmployeeJournal(apiNumber: string): Observable<JournalEntry[]> {
    return this.reportingRepository.getEmployeeJournal(apiNumber);
  }

  getApiAchievementsDashboard(): Observable<any> {
    return this.reportingRepository.getApiAchievementsDashboard();
  }

  getGlobalEvaluationsSynthesis(params: { evaluationType: string, apiEvalNumber?: string, eiaNumber?: string }): Observable<any> {
    return this.reportingRepository.getGlobalEvaluationsSynthesis(params);
  }

  getApiGlobalSynthesis(apiNumber: string, typeEvaluation: string): Observable<any> {
    return this.reportingRepository.getApiGlobalSynthesis(apiNumber, typeEvaluation);
  }
}
