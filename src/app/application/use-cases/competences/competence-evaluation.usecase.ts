import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SkillLevel, EvaluationSkill, CompetenceEvaluationPayload } from '@domain/models/competence.model';
import { CompetencesRepository } from '@domain/modules/competences/repositories/competences.repository';
import { COMPETENCES_REPOSITORY } from '@core/tokens/modules/competences/competences-repository.token';

@Injectable({ providedIn: 'root' })
export class CompetenceEvaluationUseCase {
  constructor(
    @Inject(COMPETENCES_REPOSITORY) private competencesRepository: CompetencesRepository
  ) {}

  getSkillLevels(): Observable<SkillLevel[]> {
    return this.competencesRepository.getSkillLevels();
  }

  getEvaluationSkills(employeeId: string, typeSheet: string): Observable<EvaluationSkill[]> {
    return this.competencesRepository.getEvaluationSkills(employeeId, typeSheet);
  }

  saveEvaluationSkills(payload: CompetenceEvaluationPayload): Observable<any> {
    return this.competencesRepository.saveEvaluationSkills(payload);
  }
} 