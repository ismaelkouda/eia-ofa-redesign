export interface ApiVariation {
  description: string;
  cible: string;
  target: string;
  deadline: string;
  employeeId: number;
  supportingDocument?: string;
  strategicAxisUniqId: string;
  parentObjectiveCode: string;
  type: string;
  okrArray: string[];
  [key: string]: any;
}
