import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
// import { CommonApiService } from 'src/app/core/services/common-api.service';

@Injectable({
  providedIn: 'root'
})
export class JobSkillsUseCase {
  constructor() {} // private api: CommonApiService

  getCompetences(data: any): Observable<any> {
    // Mock implementation - replace with actual API call
    return of({
      data: {
        data: [
          {
            code_poste: 'POSTE001',
            libelle_poste: 'Développeur Full Stack',
            competences_count: 5,
            competences: ['Angular', 'Node.js', 'TypeScript', 'MongoDB', 'Docker']
          },
          {
            code_poste: 'POSTE002',
            libelle_poste: 'Chef de Projet',
            competences_count: 3,
            competences: ['Gestion de projet', 'Agile', 'Communication']
          }
        ]
      }
    });
  }

  saveCompetences(data: any): Observable<any> {
    // Mock implementation - replace with actual API call
    return of({
      error: false,
      message: 'Compétences sauvegardées avec succès',
      data: data
    });
  }

  // Ajoute ici d'autres méthodes métier si besoin (export, import, etc.)
} 