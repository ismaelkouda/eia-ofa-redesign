import { Observable } from 'rxjs';
import { SkillLevel, EvaluationSkill, CompetenceEvaluationPayload } from '@domain/models/competence.model';

export interface CompetencesRepository {
  getSkillLevels(): Observable<SkillLevel[]>;
  getEvaluationSkills(employeeId: string, typeSheet: string): Observable<EvaluationSkill[]>;
  saveEvaluationSkills(payload: CompetenceEvaluationPayload): Observable<any>;
} 