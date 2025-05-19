import { Injectable } from '@angular/core';
import { DashboardRepository } from '@domain/services/dashboard.repository';
import { Observable } from 'rxjs';
import { DashboardStatistics } from '@domain/models/dashboard-statistics.model';

@Injectable({ providedIn: 'root' })
export class GetDashboardStatisticsUseCase {
  constructor(private repository: DashboardRepository) {}

  execute(campaignId: number): Observable<DashboardStatistics> {
    return this.repository.getStatisticsByCampaign(campaignId);
  }
}
