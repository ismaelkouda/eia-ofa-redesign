import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FinalCampaignRepository } from '@domain/modules/final-campaign/repositories/final-campaign.repository';
import { environment } from '../../../../../environments/environment';
import { HttpHeadersService } from '@core/services/http-headers.service';
import { ApiVariationsEndpoints } from '@core/constants/modules/api-variations/api-variations.endpoints';
import { Status } from '../../../../core/constants/status.enum';

@Injectable({
  providedIn: 'root'
})
export class FinalCampaignRepositoryImpl implements FinalCampaignRepository {
  private baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) { }

  getAllCollaborators(page: number = 1, filters?: any): Observable<any> {
    let url = `${this.baseUrl}goal-setting/v1.0/ipa-evaluations/collaborators?page=${page}`;
    if (filters) {
      const params = new URLSearchParams();
      if (filters.organizationalEntityCode) params.append('organizationalEntityCode', filters.organizationalEntityCode);
      if (filters.classificationCode) params.append('classificationCode', filters.classificationCode);
      if (filters.categoryCode) params.append('categoryCode', filters.categoryCode);
      if (filters.positionCode) params.append('positionCode', filters.positionCode);
      if (filters.employeeId) params.append('employeeId', filters.employeeId);
      if (filters.status) params.append('status', filters.status);
      if (params.toString()) {
        url += `&${params.toString()}`;
      }
    }
    return this.http.get(url);
  }

  getMyN1(page: number = 1, filters?: any): Observable<any> {
    let url = `${this.baseUrl}goal-setting/v1.0/ipa-evaluations/collaborators/my-n1?page=${page}`;
    if (filters) {
      const params = new URLSearchParams();
      if (filters.organizationalEntityCode) params.append('organizationalEntityCode', filters.organizationalEntityCode);
      if (filters.classificationCode) params.append('classificationCode', filters.classificationCode);
      if (filters.categoryCode) params.append('categoryCode', filters.categoryCode);
      if (filters.positionCode) params.append('positionCode', filters.positionCode);
      if (filters.employeeId) params.append('employeeId', filters.employeeId);
      if (filters.status) params.append('status', filters.status);
      if (params.toString()) {
        url += `&${params.toString()}`;
      }
    }
    return this.http.get(url);
  }

  getMyN2(page: number = 1, filters?: any): Observable<any> {
    let url = `${this.baseUrl}goal-setting/v1.0/ipa-evaluations/collaborators/my-n2?page=${page}`;
    if (filters) {
      const params = new URLSearchParams();
      if (filters.organizationalEntityCode) params.append('organizationalEntityCode', filters.organizationalEntityCode);
      if (filters.classificationCode) params.append('classificationCode', filters.classificationCode);
      if (filters.categoryCode) params.append('categoryCode', filters.categoryCode);
      if (filters.positionCode) params.append('positionCode', filters.positionCode);
      if (filters.employeeId) params.append('employeeId', filters.employeeId);
      if (filters.status) params.append('status', filters.status);
      if (params.toString()) {
        url += `&${params.toString()}`;
      }
    }
    return this.http.get(url);
  }

  getMyStructureCollaborators(page: number = 1, filters?: any): Observable<any> {
    let url = `${this.baseUrl}goal-setting/v1.0/ipa-evaluations/collaborators/my-structure-collaborators?page=${page}`;
    if (filters) {
      const params = new URLSearchParams();
      if (filters.organizationalEntityCode) params.append('organizationalEntityCode', filters.organizationalEntityCode);
      if (filters.classificationCode) params.append('classificationCode', filters.classificationCode);
      if (filters.categoryCode) params.append('categoryCode', filters.categoryCode);
      if (filters.positionCode) params.append('positionCode', filters.positionCode);
      if (filters.employeeId) params.append('employeeId', filters.employeeId);
      if (filters.status) params.append('status', filters.status);
      if (params.toString()) {
        url += `&${params.toString()}`;
      }
    }
    return this.http.get(url);
  }

  getMyStructureCollaboratorsApi(page: number = 1, filters?: any): Observable<any> {
    let url = `${this.baseUrl}goal-setting/v1.0/ipa-evaluations/collaborators/my-structure-collaborators?page=${page}`;
    if (filters) {
      const params = new URLSearchParams();
      if (filters.organizationalEntityCode) params.append('organizationalEntityCode', filters.organizationalEntityCode);
      if (filters.classificationCode) params.append('classificationCode', filters.classificationCode);
      if (filters.categoryCode) params.append('categoryCode', filters.categoryCode);
      if (filters.positionCode) params.append('positionCode', filters.positionCode);
      if (filters.employeeId) params.append('employeeId', filters.employeeId);
      if (filters.status) params.append('status', filters.status);
      if (params.toString()) {
        url += `&${params.toString()}`;
      }
    }
    return this.http.get(url);
  }

  updateApiHierarchicalAttachment(payload: { apiEvalNumber: string; nPlusOneId: string; nPlusTwoId: string }): Observable<any> {
    const url = `${this.baseUrl}${ApiVariationsEndpoints.UPDATE_API_HIERARCHICAL_ATTACHMENT}`;
    const headers = HttpHeadersService.modalRequest();
    return this.http.post<any>(url, payload, { headers });
  }

  getMyApiEvalStatus(): Observable<any> {
    const url = `${this.baseUrl}${ApiVariationsEndpoints.GET_MY_API_EVAL_STATUS}`;
    const headers = HttpHeadersService.skipToast();
    return this.http.get<any>(url, { headers });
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

  findOneForEvaluation(code: string, context: 'submitted' | 'normal' | 'simulated' = 'normal'): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}goal-setting/v1.0/ipa-evaluations/objectives/${code}/${context}`,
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

  getMyObjectives(strategicAxisUniqId: string, employeeId: string, evaluationType: string = 'normal', apiEvalNumber?: string): Observable<any> {
    const payload: any = {
      strategicAxisUniqId,
      employeeId,
      evaluationType,
    };

    // Ajouter apiEvalNumber si fourni
    if (apiEvalNumber) {
      payload.apiEvalNumber = apiEvalNumber;
    }

    return this.http.post<any>(`${this.baseUrl}goal-setting/v1.0/ipa-evaluations/objectives/my-objectives`, payload);
  }


  bulkAcceptObjectives(payload: { apiEvalNumber: string; acceptedComment: string; canClose?: boolean }): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}goal-setting/v1.0/ipa-evaluations/accept`,
      payload
    );
  }

  // Bulk validate objectives endpoint
  bulkValidateObjectives(payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}goal-setting/v1.0/ipa-evaluations/validate`,
      payload
    );
  }

  // Bulk approve objectives endpoint
  bulkApproveObjectives(payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}goal-setting/v1.0/ipa-evaluations/approve`,
      payload
    );
  }

  submitAutoEvaluation(payload: { apiEvalNumber: string; submittedComment?: string; submittedJustificationComment?: string }): Observable<any> {
    return this.http.post<any>(
      `${this.baseUrl}goal-setting/v1.0/ipa-evaluations/submit`,
      payload,
      {
        headers: {
          'X-Skip-Toast': 'true'
        }
      }
    );
  }
}
