import { Observable } from 'rxjs';
import { DashboardStatistics } from '../models/dashboard-statistics.model';

export abstract class DashboardRepository {
  abstract getStatisticsByCampaign(campaignId: number): Observable<DashboardStatistics>;
}
