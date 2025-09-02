import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../../../environments/environment';
import { StatisticsEndpoints } from '@core/constants/modules/statistics/statistics.endpoints';

export interface DashboardStatisticsRequest {
  campaignId: string;
}

export interface DashboardStatisticsResponse {
  data: any;
  success: boolean;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class StatisticsService {
  private readonly baseUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  getDashboardStatistics(campaignId: string): Observable<DashboardStatisticsResponse> {
    const payload: DashboardStatisticsRequest = { campaignId };
    const url = `${this.baseUrl}${StatisticsEndpoints.GET_DASHBOARD_STATISTICS}`;
    
    console.log('Appel API avec endpoint:', url);
    console.log('Payload:', payload);
    
    return this.http.post<DashboardStatisticsResponse>(url, payload);
  }

  getCollaboratorDashboardStatistics(campaignId: string): Observable<DashboardStatisticsResponse> {
    const payload: DashboardStatisticsRequest = { campaignId };
    const url = `${this.baseUrl}${StatisticsEndpoints.GET_DASHBOARD_STATISTICS}`;
    
    console.log('Appel API (collaborateur) avec endpoint:', url);
    console.log('Payload:', payload);
    
    return this.http.post<DashboardStatisticsResponse>(url, payload);
  }
}
