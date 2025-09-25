import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Result } from '@core/types/types';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';
import { AgentsDataRequest } from '@data/requests/agents-data/agents-data';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { Agent } from '@pages/admin-pvch/agent-repository/agents/interfaces/agents';
import { PaginatedResponse } from '@domain/models/pagination.model';

@Injectable({ providedIn: 'root' })
export class AgentsInteractor {

  constructor(private readonly http: HttpClient, @Inject(API_BASE_URL) private readonly baseUrl: string) { }

  public getAgents(currentPage: number = 1, directionCode: string, organizationalEntityCode: string, classificationCode: string, employeeId: string, fullName: string): Observable<Result<PaginatedResponse<Agent>>> {
    const agentFilterData = {
      directionCode,
      organizationalEntityCode,
      classificationCode,
      employeeId,
      fullName
    }
    return this.http.post<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_EMPLOYEES}?page=${currentPage}`,
      agentFilterData,
    );
  }

  public getAgentDetails(id: string): Observable<Result<Agent>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_EMPLOYEE_DETAILS.replace(':id', id)}`,
    );
  }

  public getEmployeesSelectField(): Observable<Result<Agent>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_EMPLOYEES_SELECT_FIELD}`,
    );
  }

  public getStoreAgentsSimple(agentStoreData: AgentsDataRequest): Observable<Result> {
    return this.http.post<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_STORE_SIMPLE}`,
      agentStoreData,
    );
  }

  public getUpdateAgentsSimple(agentUpdateData: any): Observable<Result> {
    return this.http.post<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_UPDATE_SIMPLE.replace(':employeeId', agentUpdateData['employeeId'])}`,
      agentUpdateData,
    );
  }

  public getStoreAgentsBulk(agentStoreData: FormData): Observable<Result> {
    return this.http.post<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_STORE_BULK}`,
      agentStoreData,
    );
  }

  public getGeneralDirections(): Observable<Result<Agent>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_GENERAL_DIRECTIONS}`,
    );
  }

  public getStructures(directionCode: string): Observable<Result<Agent>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_STRUCTURES.replace(':directionCode', directionCode)}`,
    );
  }

  public getClassifications(): Observable<Result<Agent>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CLASSIFICATIONS}`,
    );
  }

  public getCategories(): Observable<Result<Agent>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_CATEGORIES}`,
    );
  }

  public getSkills(): Observable<Result<Agent>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_SKILLS}`,
    );
  }

  public getDirectors(): Observable<Result<Agent>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_DIRECTORS}`,
    );
  }

  public getStructureManagers(directorId: string): Observable<Result<Agent>> {
    return this.http.get<Result>(
      `${this.baseUrl}${API_ENDPOINTS.CAMPAIGN_AND_BASE_SETTINGS_STRUCTURE_MANAGERS.replace(':directorId', directorId)}`,
    );
  }
}
