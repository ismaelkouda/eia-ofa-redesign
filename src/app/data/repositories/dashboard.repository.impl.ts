import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DashboardRepository } from '@domain/services/dashboard.repository';
import { DashboardStatistics } from '@domain/models/dashboard-statistics.model';
import { CollaboratorDashboardResponse } from '@domain/models/collaborator-dashboard.model';
import { Observable, map } from 'rxjs';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { API_ENDPOINTS } from '@core/constants/api-endpoints';

@Injectable()
export class DashboardRepositoryImpl implements DashboardRepository {
  constructor(
    private http: HttpClient,
    @Inject(API_BASE_URL) private baseUrl: string,
  ) {}

  getStatisticsByCampaign(campaignId: number): Observable<DashboardStatistics> {
    const url = `${this.baseUrl}gestion-evaluations/campagnes/${campaignId}/ma-structure`;
    return this.http.get<any>(url).pipe(map((res) => res.data));
  }

  getCollaboratorDashboard(): Observable<CollaboratorDashboardResponse> {
    const url = `${this.baseUrl}${API_ENDPOINTS.COLLABORATOR_DASHBOARD}`;
    return this.http.get<CollaboratorDashboardResponse>(url);
  }
}
