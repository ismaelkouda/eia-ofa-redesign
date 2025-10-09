import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Classification, Position, OrganizationalEntity } from '@domain/modules/campaign-settings/models/campaign-settings.model';
import { CampaignSettingsRepository } from '@domain/modules/campaign-settings/repositories/campaign-settings.repository';
import { CAMPAIGN_SETTINGS_REPOSITORY } from '@core/tokens/modules/campaign-settings/campaign-settings-repository.token';

@Injectable()
export class CampaignSettingsUseCases {
  constructor(
    @Inject(CAMPAIGN_SETTINGS_REPOSITORY)
    private readonly campaignSettingsRepo: CampaignSettingsRepository,
  ) {}

  getClassifications(): Observable<Classification[]> {
    return this.campaignSettingsRepo.getClassifications();
  }

  getPositions(): Observable<Position[]> {
    return this.campaignSettingsRepo.getPositions();
  }

  getOrganizationalEntities(type?: string): Observable<OrganizationalEntity[]> {
    return this.campaignSettingsRepo.getOrganizationalEntities(type);
  }

  getOrganizationalEntitiesSelect(): Observable<OrganizationalEntity[]> {
    return this.campaignSettingsRepo.getOrganizationalEntitiesSelect();
  }

  getMyCollaboratorsSelect(): Observable<any[]> {
    return this.campaignSettingsRepo.getMyCollaboratorsSelect();
  }
} 