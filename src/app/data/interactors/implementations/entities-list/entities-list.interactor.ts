import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Result } from '@core/types/types';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { PaginatedResponse } from '@domain/models/pagination.model';
import { EntitiesList } from '@pages/admin-pvch/entities/entities-list/interfaces/entities-list';
import { AssignmentRequest } from '@data/requests/assignment/assignment.request';
import { Agent } from '@pages/admin-pvch/agent-repository/agents/interfaces/agents';

@Injectable({ providedIn: 'root' })
export class EntitiesListInteractor {

  constructor(private readonly http: HttpClient, @Inject(API_BASE_URL) private readonly baseUrl: string) { }

  public getEntitiesList(currentPage: number = 1, directionCode: string = '', organizationalEntityCode: string = '', code: string = '', name: string = '', status: boolean | null = null): Observable<Result<PaginatedResponse<EntitiesList>>> {
    const params = {
      page: String(currentPage),
      directionCode: directionCode,
      organizationalEntityCode: organizationalEntityCode,
      code: code,
      name: name,
      status: status === null ? '' : String(status),
    };
    return this.http.get<Result<PaginatedResponse<EntitiesList>>>(`${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_ORGANIZATIONAL_ENTITIES}`, { params, responseType: 'json' });
  }

  public getEntityDetails(id: string): Observable<Result<EntitiesList>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_ORGANIZATIONAL_ENTITIES}/${id}`,
    );
  }

  public getCampaigns(currentPage: number = 1, performanceYear: string): Observable<Result<EntitiesList>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CAMPAIGNS}?performanceYear=${performanceYear}`,
    );
  }

  public getCampaignDetails(currentPage: number = 1, id: string): Observable<Result<EntitiesList>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CAMPAIGNS}/${id}?page=${currentPage}`,
    );
  }

  public getAgentsSelectField(): Observable<Result<EntitiesList>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_EMPLOYEES_SELECT_FIELD}`,
    );
  }

  public enableEntitiesList(id: string): Observable<Result> {
    return this.http.put<Result>(`${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_ORGANIZATIONAL_ENTITIES}/${id}/enable`, {});
  }

  public disableEntitiesList(id: string): Observable<Result> {
    return this.http.put<Result>(`${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_ORGANIZATIONAL_ENTITIES}/${id}/disable`, {});
  }

  public storeEntitiesList(agents: AssignmentRequest): Observable<Result> {
    return this.http.post<Result>(`${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_ORGANIZATIONAL_ENTITIES}/store`, agents);
  }

  public storeCampaign(entity: AssignmentRequest): Observable<Result> {
    return this.http.post<Result>(`${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CAMPAIGNS}/store`, entity);
  }

  public updateEntitiesList(entity: AssignmentRequest): Observable<Result> {
    return this.http.post<Result>(`${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_ORGANIZATIONAL_ENTITIES}/${entity.code}/update`, entity);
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

  public getGeneralDirections(): Observable<Result<EntitiesList>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_GENERAL_DIRECTIONS}`,
    );
  }

  public getClassifications(): Observable<Result<EntitiesList>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CLASSIFICATIONS}`,
    );
  }

  public getAgents(currentPage: number = 1, campaignId: string, directionCode: string, organizationalEntityCode: string, classificationCode: string, employeeId: string, fullName: string): Observable<Result<EntitiesList>> {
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
