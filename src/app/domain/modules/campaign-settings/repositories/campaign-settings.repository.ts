import { Observable } from 'rxjs';
import { Classification, Position, OrganizationalEntity } from '@domain/modules/campaign-settings/models/campaign-settings.model';

export interface CampaignSettingsRepository {
  getClassifications(): Observable<Classification[]>;
  getPositions(): Observable<Position[]>;
  getOrganizationalEntities(type?: string): Observable<OrganizationalEntity[]>;
  getOrganizationalEntitiesSelect(): Observable<OrganizationalEntity[]>;
  getMyCollaboratorsSelect(): Observable<any[]>;
} 