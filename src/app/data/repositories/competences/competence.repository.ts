import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CompetenceRepository {
  getCompetences(): Observable<any[]> {
    return of([
      { code: 'C002', intitule: 'Communication', niveauRequis: 'Bonne maîtrise', niveauReel: '' },
      { code: 'C023', intitule: 'Connaissance des métiers de raffinage', niveauRequis: 'Bonne maîtrise', niveauReel: '' },
      { code: 'C037', intitule: 'Connaissance des procédures et règles administratives', niveauRequis: 'Expert', niveauReel: '' },
      { code: 'C063', intitule: 'Droit social', niveauRequis: 'Bonne maîtrise', niveauReel: '' },
      { code: 'C071', intitule: 'Gestion budgétaire', niveauRequis: 'Assez  Bonne  Connaissance', niveauReel: '' },
      { code: 'C075', intitule: 'Gestion sociale', niveauRequis: 'Bonne maîtrise', niveauReel: '' },
      { code: 'C091', intitule: 'Gestion des ressources humaines', niveauRequis: 'Bonne maîtrise', niveauReel: '' },
      { code: 'C100', intitule: 'Management', niveauRequis: 'Bonne maîtrise', niveauReel: '' },
      { code: 'C146', intitule: 'Technique de négociation', niveauRequis: 'Bonne maîtrise', niveauReel: '' },
      { code: 'C176', intitule: 'Technique statistique', niveauRequis: 'Bonne maîtrise', niveauReel: '' },
    ]);
  }

  getCompetenceLevels(): Observable<string[]> {
    return of([
      'Quelques notions',
      'Connaissance Moyenne',
      'Assez  Bonne  Connaissance',
      'Bonne maîtrise',
      'Expert',
      'Assez bonne connaissance'
    ]);
  }
} 