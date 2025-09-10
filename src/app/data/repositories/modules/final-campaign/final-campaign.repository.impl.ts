import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FinalCampaignRepository } from '@domain/modules/final-campaign/repositories/final-campaign.repository';
import { environment } from '../../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class FinalCampaignRepositoryImpl implements FinalCampaignRepository {
  private baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  getAllCollaborators(): Observable<any> {
    return this.http.get(`${this.baseUrl}goal-setting/v1.0/ipa-evaluations/collaborators`);
  }

  getMyN1(): Observable<any> {
    return this.http.get(`${this.baseUrl}goal-setting/v1.0/ipa-evaluations/collaborators/my-n1`);
  }

  getMyN2(): Observable<any> {
    return this.http.get(`${this.baseUrl}goal-setting/v1.0/ipa-evaluations/collaborators/my-n2`);
  }

  evaluateObjective(objectiveCode: string, payload: any, context: 'submitted' | 'normal' | 'simulated' = 'normal'): Observable<any> {
    const formData = new FormData();
    
    // Add all payload properties to FormData
    Object.keys(payload).forEach(key => {
      if (payload[key] !== null && payload[key] !== undefined) {
        formData.append(key, payload[key]);
      }
    });

    return this.http.post(
      `${this.baseUrl}goal-setting/v1.0/ipa-evaluations/objectives/${objectiveCode}/${context}`,
      formData
    );
  }

  getEmployeeJournal(apiNumber: string): Observable<any> {
    return this.http.get(`${this.baseUrl}goal-setting/v1.0/ipa-evaluations/employee-journal/${apiNumber}`);
  }

  planifyEmployee(employeeId: string, planForDate: string): Observable<any> {
    const payload = {
      apiEvalNumber: employeeId,
      planForDate
    };
    return this.http.post(`${this.baseUrl}goal-setting/v1.0/ipa-evaluations/plan`, payload);
  }

  getMyObjectives(strategicAxisUniqId: string, employeeId: string, evaluationType: string = 'normal'): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}goal-setting/v1.0/ipa-evaluations/objectives/my-objectives`, {
      strategicAxisUniqId,
      employeeId,
      evaluationType,
    });
  }

  getMyApiEvalStatus(): Observable<any> {
    return this.http.get(`${this.baseUrl}goal-setting/v1.0/ipa-evaluations/my-api-eval-status`);
  }

  bulkAcceptObjectives(payload: { apiNumber: string; employeeId: string; year: string }): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}goal-setting/v1.0/individual-perfs-agree/accept`,
      payload
    );
  }
}
