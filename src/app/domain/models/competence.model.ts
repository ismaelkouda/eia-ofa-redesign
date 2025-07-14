export interface SkillLevel {
  id: string;
  code: string;
  name: string;
  value: string;
}

export interface RequiredLevel {
  requiredLevelId: string;
  positionCode: string;
  skillCode: string;
  skillLabel: string;
  requiredLevelLabel: string;
  requiredLevelCode: string;
}

export interface EvaluationSkill {
  requiredLevel: RequiredLevel;
  realLevelLabel: string | null;
  realLevelCode: string | null;
}

export interface EvaluationCompetence {
  requiredLevelId: string;
  referenceSkillRequiredLevelCode: string;
  referenceSkillLevelRealCode: string;
}

export interface CompetenceEvaluationPayload {
  eiaNumber: string;
  evaluationType: string;
  evaluationCompetence: EvaluationCompetence[];
} 