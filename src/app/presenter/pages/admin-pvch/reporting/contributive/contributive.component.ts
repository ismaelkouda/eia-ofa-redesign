import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { ButtonModule } from 'primeng/button';
import { TabViewModule } from 'primeng/tabview';
import { DropdownModule } from 'primeng/dropdown';
import { FilterComponent } from '@components/filter/filter.component';
import { FilterItem } from '@core/interfaces/filter';
import { ProgressBarModule } from 'primeng/progressbar';
import { BadgeModule } from 'primeng/badge';
import { CardModule } from 'primeng/card';

// Interfaces pour les données contributives
interface ContributiveEvaluation {
  id: number;
  agentMatricule: string;
  agentName: string;
  entityName: string;
  evaluationType: 'eia' | 'api';
  status: 'completed' | 'in_progress' | 'pending';
  globalScore: number;
  evaluationDate: string;
  evaluator: string;
  comments: string;
}

interface ComparativeData {
  id: number;
  agentMatricule: string;
  agentName: string;
  entityName: string;
  eiaScore: number;
  apiScore: number;
  gap: number;
  trend: 'improving' | 'stable' | 'declining';
  lastUpdate: string;
}

interface EvaluationCriterion {
  id: number;
  name: string;
  score: number;
  maxScore: number;
  weight: number;
  comments: string;
  criterionName?: string;
  description?: string;
  weightedScore?: number;
}

@Component({
  selector: 'app-contributive',
  templateUrl: './contributive.component.html',
  styleUrls: ['./contributive.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    InputTextModule,
    TooltipModule,
    ButtonModule,
    TabViewModule,
    DropdownModule,
    FilterComponent,
    ProgressBarModule,
    BadgeModule,
    CardModule
  ]
})
export class ContributiveComponent implements OnInit {
  @ViewChild('dt') dt: any;

  activeTabIndex = 0;
  loading = false;
  globalFilter = '';

  // Données des évaluations
  eiaData: ContributiveEvaluation[] = [];
  apiData: ContributiveEvaluation[] = [];
  comparativeData: ComparativeData[] = [];
  selectedEvaluation: ContributiveEvaluation | null = null;
  evaluationCriteria: EvaluationCriterion[] = [];

  // Statistiques
  eiaCompleted = 0;
  eiaInProgress = 0;
  eiaPending = 0;
  apiCompleted = 0;
  apiInProgress = 0;
  apiPending = 0;
  eiaProgress = 0;
  apiProgress = 0;

  // Filtres
  filterItems: FilterItem[] = [];

  constructor(private titleService: Title) {
    this.initializeFilterItems();
    this.loadMockData();
    this.calculateStatistics();
  }

  ngOnInit(): void {
    this.titleService.setTitle('Contributive Reporting');
  }

  initializeFilterItems(): void {
    this.filterItems = [
      {
        col: 2,
        data: [
          { label: 'Toutes', value: '' },
          { label: 'Terminées', value: 'completed' },
          { label: 'En cours', value: 'in_progress' },
          { label: 'En attente', value: 'pending' }
        ],
        type: 'dropdown',
        placeholder: 'Choisir un statut...',
        labelText: 'Statut',
        value: ''
      },
      {
        col: 2,
        data: [
          { label: 'Toutes', value: '' },
          { label: 'EIA', value: 'eia' },
          { label: 'Accord de Performance Individuelle', value: 'api' }
        ],
        type: 'dropdown',
        placeholder: 'Choisir un type...',
        labelText: 'Type d\'évaluation',
        value: ''
      },
      {
        col: 3,
        data: null,
        type: 'input',
        placeholder: 'Rechercher par agent...',
        labelText: 'Agent',
        value: ''
      }
    ];
  }

  loadMockData(): void {
    // Données EIA
    this.eiaData = [
      {
        id: 1,
        agentMatricule: 'AG001',
        agentName: 'Jean Dupont',
        entityName: 'Direction Générale',
        evaluationType: 'eia',
        status: 'completed',
        globalScore: 85,
        evaluationDate: '2024-01-15',
        evaluator: 'Marie Martin',
        comments: 'Excellente performance globale'
      },
      {
        id: 2,
        agentMatricule: 'AG002',
        agentName: 'Sophie Bernard',
        entityName: 'Ressources Humaines',
        evaluationType: 'eia',
        status: 'in_progress',
        globalScore: 72,
        evaluationDate: '2024-01-20',
        evaluator: 'Pierre Durand',
        comments: 'En cours d\'évaluation'
      }
    ];

    // Données API
    this.apiData = [
      {
        id: 1,
        agentMatricule: 'AG001',
        agentName: 'Jean Dupont',
        entityName: 'Direction Générale',
        evaluationType: 'api',
        status: 'completed',
        globalScore: 88,
        evaluationDate: '2024-01-15',
        evaluator: 'Marie Martin',
        comments: 'Très bonne performance dans l\'accord de performance individuelle'
      },
      {
        id: 2,
        agentMatricule: 'AG002',
        agentName: 'Sophie Bernard',
        entityName: 'Ressources Humaines',
        evaluationType: 'api',
        status: 'pending',
        globalScore: 0,
        evaluationDate: '',
        evaluator: '',
        comments: 'Accord de performance individuelle à programmer'
      }
    ];

    // Données comparatives
    this.comparativeData = [
      {
        id: 1,
        agentMatricule: 'AG001',
        agentName: 'Jean Dupont',
        entityName: 'Direction Générale',
        eiaScore: 85,
        apiScore: 88,
        gap: 3,
        trend: 'improving',
        lastUpdate: '2024-01-15'
      },
      {
        id: 2,
        agentMatricule: 'AG002',
        agentName: 'Sophie Bernard',
        entityName: 'Ressources Humaines',
        eiaScore: 72,
        apiScore: 0,
        gap: -72,
        trend: 'declining',
        lastUpdate: '2024-01-20'
      }
    ];

    // Critères d'évaluation
    this.evaluationCriteria = [
      {
        id: 1,
        name: 'Compétences techniques',
        score: 85,
        maxScore: 100,
        weight: 30,
        comments: 'Excellentes compétences techniques',
        criterionName: 'Compétences techniques',
        description: 'Maîtrise des outils et technologies',
        weightedScore: 25.5
      },
      {
        id: 2,
        name: 'Communication',
        score: 80,
        maxScore: 100,
        weight: 20,
        comments: 'Bonne communication',
        criterionName: 'Communication',
        description: 'Capacité à s\'exprimer clairement',
        weightedScore: 16
      },
      {
        id: 3,
        name: 'Travail en équipe',
        score: 90,
        maxScore: 100,
        weight: 25,
        comments: 'Excellent travail en équipe',
        criterionName: 'Travail en équipe',
        description: 'Collaboration et coopération',
        weightedScore: 22.5
      },
      {
        id: 4,
        name: 'Initiative',
        score: 85,
        maxScore: 100,
        weight: 25,
        comments: 'Bonne initiative',
        criterionName: 'Initiative',
        description: 'Proactivité et autonomie',
        weightedScore: 21.25
      }
    ];
  }

  calculateStatistics(): void {
    this.eiaCompleted = this.eiaData.filter(e => e.status === 'completed').length;
    this.eiaInProgress = this.eiaData.filter(e => e.status === 'in_progress').length;
    this.eiaPending = this.eiaData.filter(e => e.status === 'pending').length;
    
    this.apiCompleted = this.apiData.filter(e => e.status === 'completed').length;
    this.apiInProgress = this.apiData.filter(e => e.status === 'in_progress').length;
    this.apiPending = this.apiData.filter(e => e.status === 'pending').length;

    this.eiaProgress = this.eiaData.length > 0 ? Math.round((this.eiaCompleted / this.eiaData.length) * 100) : 0;
    this.apiProgress = this.apiData.length > 0 ? Math.round((this.apiCompleted / this.apiData.length) * 100) : 0;
  }

  onFilter(): void {
    // Logique de filtrage
    console.log('Filtrage appliqué');
  }

  exportReport(): void {
    // Logique d'export
    console.log('Export du rapport');
  }

  refreshData(): void {
    this.loading = true;
    setTimeout(() => {
      this.loadMockData();
      this.calculateStatistics();
      this.loading = false;
    }, 1000);
  }

  viewEvaluationDetails(evaluation: ContributiveEvaluation): void {
    this.selectedEvaluation = evaluation;
    // Charger les critères d'évaluation pour cette évaluation
    this.loadEvaluationCriteria(evaluation);
  }

  downloadEvaluationReport(evaluation: ContributiveEvaluation): void {
    console.log('Téléchargement du rapport pour:', evaluation.agentName);
  }

  viewComparativeDetails(comparison: ComparativeData): void {
    console.log('Détails comparatifs pour:', comparison.agentName);
  }

  loadEvaluationCriteria(evaluation: ContributiveEvaluation): void {
    // Simuler le chargement des critères
    console.log('Chargement des critères pour:', evaluation.agentName);
  }

  // Méthodes utilitaires
  getEvaluationTypeLabel(type: string): string {
    return type === 'eia' ? 'EIA' : 'Accord de Performance Individuelle';
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'completed': 'Terminée',
      'in_progress': 'En cours',
      'pending': 'En attente'
    };
    return labels[status] || status;
  }

  getStatusBadgeClass(status: string): string {
    const classes: { [key: string]: string } = {
      'completed': 'bg-success',
      'in_progress': 'bg-warning',
      'pending': 'bg-secondary'
    };
    return classes[status] || 'bg-secondary';
  }

  getScoreClass(score: number): string {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    return 'text-danger';
  }

  getScoreBadgeClass(score: number): string {
    if (score >= 80) return 'bg-success';
    if (score >= 60) return 'bg-warning';
    return 'bg-danger';
  }

  getScoreLabel(score: number): string {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Bon';
    return 'Insuffisant';
  }

  getGapBadgeClass(gap: number): string {
    if (gap > 0) return 'bg-success';
    if (gap === 0) return 'bg-info';
    return 'bg-warning';
  }

  getTrendIconClass(gap: number): string {
    if (gap > 0) return 'pi-arrow-up';
    if (gap === 0) return 'pi-minus';
    return 'pi-arrow-down';
  }

  getTrendLabel(gap: number): string {
    if (gap > 0) return 'Amélioration';
    if (gap === 0) return 'Stable';
    return 'Déclin';
  }
}
