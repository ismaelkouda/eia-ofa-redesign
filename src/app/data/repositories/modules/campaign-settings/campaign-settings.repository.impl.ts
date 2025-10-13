import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Classification, Position, OrganizationalEntity } from '@domain/modules/campaign-settings/models/campaign-settings.model';
import { CampaignSettingsRepository } from '@domain/modules/campaign-settings/repositories/campaign-settings.repository';
import { CampaignSettingsEndpoints } from '@core/constants/modules/campaign-settings/campaign-settings.endpoints';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';

@Injectable()
export class CampaignSettingsRepositoryImpl implements CampaignSettingsRepository {
  constructor(
    private http: HttpClient,
    @Inject(API_BASE_URL) private baseUrl: string
  ) {}

  getClassifications(): Observable<Classification[]> {
    const url = `${this.baseUrl}${CampaignSettingsEndpoints.GET_CLASSIFICATIONS}`;
    return this.http.get<any>(url).pipe(
      map(response => response?.data || [])
    );
  }

  getPositions(): Observable<Position[]> {
    const url = `${this.baseUrl}${CampaignSettingsEndpoints.GET_POSITIONS}`;
    return this.http.get<any>(url).pipe(
      map(response => response?.data || [])
    );
  }

  getOrganizationalEntities(type?: string): Observable<OrganizationalEntity[]> {
    let url = `${this.baseUrl}${CampaignSettingsEndpoints.GET_ORGANIZATIONAL_ENTITIES}`;
    if (type) {
      url += `?type=${type}`;
    }
    return this.http.get<any>(url).pipe(
      map(response => response?.data || [])
    );
  }

  getOrganizationalEntitiesSelect(): Observable<OrganizationalEntity[]> {
    const url = `${this.baseUrl}${CampaignSettingsEndpoints.GET_ORGANIZATIONAL_ENTITIES_SELECT}`;
    return this.http.get<any>(url).pipe(
      map(response => response?.data || [])
    );
  }

  getMyCollaboratorsSelect(): Observable<any[]> {
    const url = `${this.baseUrl}${CampaignSettingsEndpoints.GET_MY_COLLABORATORS_SELECT}`;
    return this.http.get<any>(url).pipe(
      map(response => response?.data || [])
    );
  }
} 