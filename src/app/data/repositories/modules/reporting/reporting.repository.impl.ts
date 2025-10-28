import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ReportingRepository } from 'src/app/domain/services/reporting/reporting.service';
import { JournalEntry } from 'src/app/domain/models/journal-entry.model';
import { API_ENDPOINTS } from 'src/app/core/constants/api-endpoints';
import { REPORTING_BASE_URL } from '@core/tokens/reporting-base-url.token';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';

@Injectable()
export class ReportingRepositoryImpl extends ReportingRepository {
  constructor(
    private http: HttpClient,
    @Inject(REPORTING_BASE_URL) private reportingBaseUrl: string,
    @Inject(API_BASE_URL) private apiBaseUrl: string
  ) {
    super();
  }

  override getObjectiveJournal(objectiveCode: string): Observable<JournalEntry[]> {
    const url = `${this.reportingBaseUrl}${API_ENDPOINTS.REPORTING_OBJECTIVE_JOURNAL.replace('{objectiveCode}', objectiveCode)}`;
    return this.http.get<any>(url).pipe(
      map(response => response?.data?.data || [])
    );
  }

  override getEmployeeJournal(apiNumber: string): Observable<JournalEntry[]> {
    const url = `${this.reportingBaseUrl}${API_ENDPOINTS.REPORTING_EMPLOYEE_JOURNAL.replace('{apiNumber}', apiNumber)}`;
    return this.http.get<any>(url).pipe(
      map(response => response?.data?.data || [])
    );
  }

  override getApiAchievementsDashboard(): Observable<any> {
    return this.http.get(`${this.reportingBaseUrl}reporting/v1.0/api-achievements/dashboard`);
  }

  override getGlobalEvaluationsSynthesis(params: { evaluationType: string, apiEvalNumber?: string, eiaNumber?: string }): Observable<any> {
    const queryParams = new URLSearchParams();
    queryParams.set('evaluationType', params.evaluationType);
    if (params.apiEvalNumber) {
      queryParams.set('apiEvalNumber', params.apiEvalNumber);
    }
    if (params.eiaNumber) {
      queryParams.set('eiaNumber', params.eiaNumber);
    }
    return this.http.get(`${this.reportingBaseUrl}reporting/v1.0/global-evaluations-synthesis?${queryParams.toString()}`);
  }

  override getApiGlobalSynthesis(apiNumber: string, typeEvaluation: string): Observable<any> {
    const url = `${this.apiBaseUrl}${API_ENDPOINTS.API_GLOBAL_SYNTHESIS.replace('{apiNumber}', apiNumber).replace('{typeEvaluation}', typeEvaluation)}`;
    return this.http.get(url);
  }
}
