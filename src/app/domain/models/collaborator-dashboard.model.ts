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

export interface CollaboratorDashboardData {
  myEia: MyEia;
  campaign: Campaign;
  total: number;
  totalN1: number;
  totalN2: number;
  totalInitialized: number;
  totalPlanned: number;
  totalCompleted: number;
  totalAccepted: number;
  totalValidated: number;
  totalApproved: number;
  totalInitializedPercent: number;
  totalPlannedPercent: number;
  totalCompletedPercent: number;
  totalAcceptedPercent: number;
  totalValidatedPercent: number;
  totalApprovedPercent: number;
}

export interface CollaboratorDashboardResponse {
  error: boolean;
  statusCode: number;
  message: string;
  data: CollaboratorDashboardData;
} 