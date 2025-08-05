import { Observable } from 'rxjs';
import { DashboardStatistics } from '../models/dashboard-statistics.model';
import { CollaboratorDashboardResponse } from '../models/collaborator-dashboard.model';

export abstract class DashboardRepository {
  abstract getStatisticsByCampaign(campaignId: number): Observable<DashboardStatistics>;
  abstract getCollaboratorDashboard(): Observable<CollaboratorDashboardResponse>;
}
