import { Status } from '../../../../../../core/constants/status.enum';
export interface EntitiesList {
  id: string;
  code: string;
  name: string;
  description: string | null;
  direction: string | null;
  displayOrder: number | null;
  parent: string | null;
  manager: string | null;
  managerId: string | null;
  createdAt: string;
  updatedAt: string;
  statut: Status;
  isActive: boolean;
  startDate: string | null;
  endDate: string | null;
}
