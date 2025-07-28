export interface DigitalSpaceRoute {
  path: string;
  title: string;
  type: string;
  component: string;
  active: boolean;
}

export interface DigitalSpaceModule {
  id: string;
  name: string;
  icon: string;
  description?: string;
  category: string;
  profiles: string[];
  visible: boolean;
  active: boolean;
  campaign_status?: 'active' | 'inactive' | 'disabled' | 'pending';
  routes: DigitalSpaceRoute[];
}

export interface DigitalSpaceCategory {
  title: string;
  visible: boolean;
  items: DigitalSpaceModule[];
}

export interface CampaignStatus {
  label: string;
  color: string;
  icon: string;
  description: string;
}

export interface EnvironmentConfig {
  name: string;
  description: string;
  visible_modules: string[];
  visible_categories: string[];
  show_disabled_indicators?: boolean;
}

export interface Profile {
  name: string;
  permissions: string[];
  environments: string[];
}

export interface DigitalSpaceData {
  environment: string;
  modules: {
    exercice_en_cours: DigitalSpaceCategory;
    historiques: DigitalSpaceCategory;
    administration: DigitalSpaceCategory;
  };
  environment_config: {
    eia: EnvironmentConfig;
    api: EnvironmentConfig;
    grh: EnvironmentConfig;
    full: EnvironmentConfig;
  };
  campaign_status: {
    active: CampaignStatus;
    inactive: CampaignStatus;
    disabled: CampaignStatus;
    pending: CampaignStatus;
  };
  profiles: {
    agent: Profile;
    vch: Profile;
  };
}

export interface DigitalSpaceResponse {
  error: boolean;
  statusCode: number;
  message: string;
  data: DigitalSpaceData;
} 