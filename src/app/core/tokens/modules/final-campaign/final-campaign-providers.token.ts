import { FinalCampaignRepositoryImpl } from '@data/repositories/modules/final-campaign/final-campaign.repository.impl';
import { FINAL_CAMPAIGN_REPOSITORY } from './final-campaign-repository.token';

export const FINAL_CAMPAIGN_PROVIDERS = [
  { provide: FINAL_CAMPAIGN_REPOSITORY, useClass: FinalCampaignRepositoryImpl }
];
