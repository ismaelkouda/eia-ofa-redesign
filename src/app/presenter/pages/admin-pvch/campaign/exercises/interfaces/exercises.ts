import { PaginatedResponse } from "@domain/models/pagination.model";

export interface Exercise {
  id: number;
  uuid: string;
  label: string;
  startDate: string;
  endDate: string;
  year: number;
  nbCampaigns: number;
  nbActive: number;
  nbClosed: number;
  nbPending: number;
  createdAt?: string;
  updatedAt?: string;
}
