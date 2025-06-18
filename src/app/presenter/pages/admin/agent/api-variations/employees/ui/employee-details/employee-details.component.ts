import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ObjectivesTableComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-table/objectives-table.component';
import { Location } from '@angular/common';
import { MOCK_N1_EVALUATIONS, N1Evaluation } from '@mock/n1-evaluations.mock';
import { StatisticsCardsComponent } from '@components/statistics-cards/statistics-cards.component';
import { MOCK_N1_STATISTICS } from '@mock/n1-statistics.mock';

@Component({
  selector: 'app-employee-details',
  standalone: true,
  imports: [
    ObjectivesTableComponent, 
    StatisticsCardsComponent
  ],
  templateUrl: './employee-details.component.html',
  styleUrl: './employee-details.component.scss',
})
export class EmployeeDetailsComponent implements OnInit {
  mainTabs = [
    { key: 'direction', label: 'Objectifs de la direction (20)' },
    { key: 'structure', label: 'Objectifs de la structure (7)' },
    { key: 'me', label: 'API (3)' },
  ];
  statisticsCards = MOCK_N1_STATISTICS;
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
  employee!: N1Evaluation | undefined;
  
  constructor(
    private route: ActivatedRoute,
    private location: Location,
  ) {}

  ngOnInit(): void {
    const matricule = this.route.snapshot.paramMap.get('matricule');
    if (matricule) {
      this.employee = MOCK_N1_EVALUATIONS.find((emp) => emp.matricule === matricule);
    }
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

  goBack(): void {
    this.location.back();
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
}
