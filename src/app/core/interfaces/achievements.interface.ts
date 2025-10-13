import { QuarterField } from '../constants/quarter.enum';

export interface OkrAchievement {
  okrId: string;
  achievement: string;
}

export interface SaveAchievementsPayload {
  okrAchievements: { [okrId: string]: { [field: string]: string } };
}

export interface SaveAchievementsRequest {
  objectiveCode: string;
  quarter: string;
  period: number;
  achievements: OkrAchievement[];
}

export interface SaveAchievementsResponse {
  success: boolean;
  message: string;
  data?: any;
}
