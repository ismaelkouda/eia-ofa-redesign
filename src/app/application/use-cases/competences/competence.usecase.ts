import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { CompetenceRepository } from '@data/repositories/competences/competence.repository';

@Injectable({ providedIn: 'root' })
export class CompetenceUsecase {
  constructor(private repository: CompetenceRepository) {}

  getCompetences(): Observable<any[]> {
    return this.repository.getCompetences();
  }

  getCompetenceLevels(): Observable<string[]> {
    return of(['Débutant', 'Intermédiaire', 'Avancé', 'Expert']);
  }
} 