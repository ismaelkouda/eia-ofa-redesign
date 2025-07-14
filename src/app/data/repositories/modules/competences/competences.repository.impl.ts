import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { SkillLevel, EvaluationSkill, CompetenceEvaluationPayload } from '@domain/models/competence.model';
import { CompetencesRepository } from '@domain/modules/competences/repositories/competences.repository';
import { CompetencesEndpoints } from '@core/constants/modules/competences/competences.endpoints';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';

@Injectable()
export class CompetencesRepositoryImpl implements CompetencesRepository {
  constructor(
    private http: HttpClient,
    @Inject(API_BASE_URL) private baseUrl: string
  ) {}

  getSkillLevels(): Observable<SkillLevel[]> {
    const url = `${this.baseUrl}${CompetencesEndpoints.GET_SKILL_LEVELS}`;
    return this.http.get<any>(url).pipe(
      map(response => response?.data || [])
    );
  }

  getEvaluationSkills(employeeId: string, typeSheet: string): Observable<EvaluationSkill[]> {
    const url = `${this.baseUrl}${CompetencesEndpoints.GET_EVALUATION_SKILLS
      .replace('{employeeId}', employeeId)
      .replace('{typeSheet}', typeSheet)}`;
    return this.http.get<any>(url).pipe(
      map(response => response?.data || [])
    );
  }

  saveEvaluationSkills(payload: CompetenceEvaluationPayload): Observable<any> {
    const url = `${this.baseUrl}${CompetencesEndpoints.SAVE_EVALUATION_SKILLS}`;
    return this.http.post<any>(url, payload);
  }
} 