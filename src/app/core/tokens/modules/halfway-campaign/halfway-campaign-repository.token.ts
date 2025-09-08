import { InjectionToken } from '@angular/core';
import { HalfwayCampaignRepository } from '@domain/modules/halfway-campaign/repositories/halfway-campaign.repository';

export const HALFWAY_CAMPAIGN_REPOSITORY = new InjectionToken<HalfwayCampaignRepository>('HALFWAY_CAMPAIGN_REPOSITORY');
