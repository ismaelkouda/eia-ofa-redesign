import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DashboardRepository } from '@domain/services/dashboard.repository';
import { CollaboratorDashboardResponse } from '@domain/models/collaborator-dashboard.model';

@Injectable({
  providedIn: 'root'
})
export class GetCollaboratorDashboardUseCase {
  constructor(private dashboardRepository: DashboardRepository) {}

  execute(): Observable<CollaboratorDashboardResponse> {
    return this.dashboardRepository.getCollaboratorDashboard();
  }
} 