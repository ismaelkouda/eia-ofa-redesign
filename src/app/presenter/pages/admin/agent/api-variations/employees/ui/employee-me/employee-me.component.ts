import { Component } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-employee-me',
  standalone: true,
  imports: [],
  templateUrl: './employee-me.component.html',
  styleUrl: './employee-me.component.scss',
})
export class EmployeeMeComponent {
  public categories = [
    { id: '1', libelle: 'HS3SQE' },
    { id: '2', libelle: 'TECHNIQUE' },
    { id: '3', libelle: 'COMMERCIAL' },
    { id: '4', libelle: 'FINANCES' },
    { id: '5', libelle: 'OBJECTIF(S) OPERATIONNELS LIES AUX POSTES' },
    { id: '6', libelle: 'MANAGEMENT' },
  ];
  selectedCategory: any = null;
  objectifs: any[] = [];
  constructor(private title: Title) {
    this.title.setTitle(
      "Moi - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    );
  }

  selectCategory(category: any): void {
    this.selectedCategory = category;
    this.loadObjectifsByCategory(category.id);
  }

  loadObjectifsByCategory(categoryId: string): void {
    this.objectifs = [
      {
        id: 'obj1',
        titre: 'Améliorer la qualité des rapports',
        description: 'Objectif lié à la catégorie ' + categoryId,
      },
      {
        id: 'obj2',
        titre: 'Réduire les délais de traitement',
        description: 'Autre objectif pour la catégorie ' + categoryId,
      },
    ];
  }

  visualiserObjectif(objectif: any): void {
    console.log('Visualisation de', objectif);
  }
}
