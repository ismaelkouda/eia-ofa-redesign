import { PaginatedResponse } from "@domain/models/pagination.model";

export interface Agent {
  AM: PaginatedResponse<Employee>;
  IC: PaginatedResponse<Employee>;
  OE: PaginatedResponse<Employee>;
}

export interface Employee {
  id: string;
  employeeId: string;
  civility: string;
  lastName: string;
  firstName: string;
  fullName: string;
  gender: 'M' | 'F';
  classification: string;
  categoryCode: string;
  positionId: string;
  positionName: string | null;
  status: string;
  organizationalEntityCode: string;
  organizationalEntityName: string;
  email: string;
  contractType: string;
  actions: [];
}
