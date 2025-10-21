
export interface Campaign {
  id: string;
  name: string;
  description: string | null;
  status: 'started' | 'pending' | 'completed' | string;
  type: string | null;
  year: number | null;
  startDate: string; // ISO date string
  endDate: string;   // ISO date string
  createdAt: string; // ISO datetime string
  updatedAt: string; // ISO datetime string
}

export interface CampaignsStatistics {
  total_campaigns: number;
  active_campaigns: number;
  closed_campaigns: number;
}

export interface Exercise {
  id: string;
  name: string;
  description: string;
  startDate: string; // ISO date string
  endDate: string;   // ISO date string
  isActive: boolean;
  createdAt: string; // ISO datetime string
  updatedAt: string; // ISO datetime string
  statut: 'actif' | 'inactif' | string;
  campaigns: Campaign[];
  campaigns_statistics: CampaignsStatistics;
}
