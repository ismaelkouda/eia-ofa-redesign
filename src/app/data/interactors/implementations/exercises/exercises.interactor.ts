import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Result } from '@core/types/types';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { ExercisesDataRequest } from '@data/requests/exercises-data/exercises-data';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { PaginatedResponse } from '@domain/models/pagination.model';
import { Exercise } from '@pages/admin-pvch/campaign/exercises/interfaces/exercises';
import { AssignmentRequest } from '@data/requests/assignment/assignment.request';
import { Agent } from '@pages/admin-pvch/agent-repository/agents/interfaces/agents';

@Injectable({ providedIn: 'root' })
export class ExercisesInteractor {

  constructor(private readonly http: HttpClient, @Inject(API_BASE_URL) private readonly baseUrl: string) { }

  public getExercises(currentPage: number = 1): Observable<Result<PaginatedResponse<Exercise>>> {
    return this.http.get<Result>(`${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_PERFORMANCE_YEARS}?page=${currentPage}`);
  }

  public getCampaigns(currentPage: number = 1, performanceYear: string): Observable<Result<Exercise>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CAMPAIGNS}?performanceYear=${performanceYear}`,
    );
  }

  public getCampaignDetails(currentPage: number = 1, id: string): Observable<Result<Exercise>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CAMPAIGNS}/${id}?page=${currentPage}`,
    );
  }

  public getAgentsSelectField(): Observable<Result<Exercise>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_EMPLOYEES_SELECT_FIELD}`,
    );
  }

  public enableExercise(id: string): Observable<Result> {
    return this.http.put<Result>(`${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_PERFORMANCE_YEARS}/${id}/enable`, {});
  }

  public disableExercise(id: string): Observable<Result> {
    return this.http.put<Result>(`${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_PERFORMANCE_YEARS}/${id}/disable`, {});
  }

  public storeExercise(agents: AssignmentRequest): Observable<Result> {
    return this.http.post<Result>(`${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_PERFORMANCE_YEARS}/store`, agents);
  }

  public storeCampaign(agents: AssignmentRequest): Observable<Result> {
    return this.http.post<Result>(`${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CAMPAIGNS}/store`, agents);
  }

  public updateExercise(agents: AssignmentRequest, exerciseId: string): Observable<Result> {
    return this.http.post<Result>(`${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_PERFORMANCE_YEARS}/${exerciseId}/update`, agents);
  }

  public updateCampaign(agents: AssignmentRequest, campaignId: string): Observable<Result> {
    return this.http.post<Result>(`${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CAMPAIGNS}/${campaignId}/update`, agents);
  }

  public startCampaign(id: string): Observable<Result> {
    return this.http.get<Result>(`${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CAMPAIGNS}/${id}/start`, {});
  }

  public closeCampaign(id: string): Observable<Result> {
    return this.http.get<Result>(`${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CAMPAIGNS}/${id}/close`, {});
  }

  public getGeneralDirections(): Observable<Result<Exercise>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_GENERAL_DIRECTIONS}`,
    );
  }

  public getClassifications(): Observable<Result<Exercise>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CLASSIFICATIONS}`,
    );
  }

  public getAgents(currentPage: number = 1, campaignId: string, directionCode: string, organizationalEntityCode: string, classificationCode: string, employeeId: string, fullName: string): Observable<Result<Exercise>> {
    const agentFilterData = {
      campaignId,
      directionCode,
      organizationalEntityCode,
      classificationCode,
      employeeId,
      fullName
    }
    return this.http.post<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CAMPAIGNS}/agents-by-campaign?page=${currentPage}`, agentFilterData
    );
  }

  public getAgentDetails(data: any): Observable<Result<Agent>> {
    return this.http.post<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CAMPAIGNS}/agent-details`, data
    );
  }

  public getUpdateAgents(agentUpdateData: any): Observable<Result> {
    return this.http.post<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CAMPAIGNS}/update-agents-by-campaign`,
      agentUpdateData,
    );
  }

  public getUpdateAgentsStatus(agentUpdateData: any): Observable<Result> {
    return this.http.post<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CAMPAIGNS}/update-status-by-campaign`,
      agentUpdateData,
    );
  }
}
