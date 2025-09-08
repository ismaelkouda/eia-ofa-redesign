import { HalfwayCampaignRepositoryImpl } from '@data/repositories/modules/halfway-campaign/halfway-campaign.repository.impl';
import { HALFWAY_CAMPAIGN_REPOSITORY } from './halfway-campaign-repository.token';

export const HALFWAY_CAMPAIGN_PROVIDERS = [
  { provide: HALFWAY_CAMPAIGN_REPOSITORY, useClass: HalfwayCampaignRepositoryImpl }
];
