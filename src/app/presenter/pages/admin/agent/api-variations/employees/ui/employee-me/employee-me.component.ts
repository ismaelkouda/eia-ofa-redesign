import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ObjectiveCardComponent } from '@components/objectives-card/objectives-card.component';
import { ObjectivesTableComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-table/objectives-table.component';

@Component({
  selector: 'app-employee-me',
  standalone: true,
  imports: [ObjectiveCardComponent, ObjectivesTableComponent],
  templateUrl: './employee-me.component.html',
  styleUrl: './employee-me.component.scss',
})
export class EmployeeMeComponent implements OnInit {
  mainTabs = [
    { key: 'sir', label: 'Objectifs SIR 2025 (20)' },
    { key: 'structure', label: 'Objectifs de la structure (7)' },
    { key: 'me', label: 'Mes objectifs actuels (3)' },
  ];

  selectedMainTab = 'me';

  public categories = [
    { id: '1', libelle: 'HS3SQE' },
    { id: '2', libelle: 'TECHNIQUE' },
    { id: '3', libelle: 'COMMERCIAL' },
    { id: '4', libelle: 'FINANCES' },
    { id: '5', libelle: 'OBJECTIF(S) OPERATIONNELS LIES AUX POSTES' },
    { id: '6', libelle: 'MANAGEMENT' },
  ];
  selectedCategory: any = 1;
  objectifs: any[] = [];
  constructor(private title: Title) {
    this.title.setTitle(
      "Moi - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    );
  }

  ngOnInit(): void {
    this.selectedCategory = this.categories[0];
    this.selectCategory(this.selectedCategory);
  }

  selectMainTab(key: string): void {
    this.selectedMainTab = key;
    if (key === 'me') {
      this.selectCategory(this.selectedCategory);
    }
  }

  selectCategory(category: any): void {
    this.selectedCategory = category;
    this.loadObjectifsByCategory(category.id);
  }

  loadObjectifsByCategory(categoryId: string): void {
    this.objectifs = [
      {
        id: 'obj1',
        name: 'Améliorer la qualité des rapports',
        description: 'Objectif lié à la catégorie ' + categoryId,
        deadline: `15/05/2025`,
        status: 'En cours',
      },
      {
        id: 'obj2',
        name: 'Réduire les délais de traitement',
        description: 'Autre objectif pour la catégorie ' + categoryId,
        deadline: `15/05/2025`,
        status: 'En cours',
      },
    ];
  }

  handleView(objectif: any): void {
    console.log('Visualisation de', objectif);
  }
}
