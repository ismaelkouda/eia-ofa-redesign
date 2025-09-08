import { InjectionToken } from '@angular/core';
import { FinalCampaignRepository } from '@domain/modules/final-campaign/repositories/final-campaign.repository';

export const FINAL_CAMPAIGN_REPOSITORY = new InjectionToken<FinalCampaignRepository>('FINAL_CAMPAIGN_REPOSITORY');
