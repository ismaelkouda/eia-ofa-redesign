import { InjectionToken } from '@angular/core';
import { CampaignSettingsRepository } from '@domain/modules/campaign-settings/repositories/campaign-settings.repository';

export const CAMPAIGN_SETTINGS_REPOSITORY = new InjectionToken<CampaignSettingsRepository>('CampaignSettingsRepository'); 