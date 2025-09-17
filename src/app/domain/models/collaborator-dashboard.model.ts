export interface MyEia {
  completed: boolean;
  accepted: boolean;
  validated: boolean;
  approved: boolean;
}

export interface Campaign {
  id: string;
  name: string;
  type: string;
  status: string;
  startDate: string;
  endDate: string;
  year: string;
}

export interface CampaignInfo {
  totalAgentsEntity?: number;
  n1Count?: number;
  n2Count?: number;
  entityExecutionRatePct?: number;
}

export interface MyTasks {
  PlannedCount?: number;
  ExecutedCount?: number;
  AcceptedCount?: number;
  ValidatedCount?: number;
  ApprovedCount?: number;
}

export interface ModuleStatus {
  label: string;
  execution?: string;
  acceptance?: string;
  validation?: string;
  approval?: string;
}

export interface CollaboratorDashboardData {
  // Propriétés existantes (pour compatibilité)
  campaign?: Campaign;
  total?: number;
  totalN1?: number;
  totalN2?: number;
  totalInitialized?: number;
  totalPlanned?: number;
  totalCompleted?: number;
  totalAccepted?: number;
  totalValidated?: number;
  totalApproved?: number;
  totalInitializedPercent?: number;
  totalPlannedPercent?: number;
  totalCompletedPercent?: number;
  totalAcceptedPercent?: number;
  totalValidatedPercent?: number;
  totalApprovedPercent?: number;
  
  // Nouvelles propriétés de l'API
  campaignInfo?: CampaignInfo;
  myTasks?: MyTasks;
  MyTasks?: MyTasks; // Support pour la casse de l'API
  myApi?: ModuleStatus;
  myEia?: ModuleStatus;
  // Ajouter d'autres modules selon les besoins
  [key: string]: any; // Pour permettre des propriétés dynamiques
}

export interface CollaboratorDashboardResponse {
  error: boolean;
  statusCode: number;
  message: string;
  data: CollaboratorDashboardData;
} 