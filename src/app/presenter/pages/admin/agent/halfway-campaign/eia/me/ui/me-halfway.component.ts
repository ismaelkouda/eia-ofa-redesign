import { Component, OnInit, OnDestroy, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { TableComponent } from 'src/app/presenter/components/table/table.component';
import { ColumnDefinition, ActionButton } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { MyEiaComponent } from 'src/app/shared/component/my-eia/my-eia.component';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { NotificationService } from '@core/services/notification.service';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { ApiVariationsEndpoints } from '@core/constants/modules/api-variations/api-variations.endpoints';
import { Subscription } from 'rxjs';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-me-halfway',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule, TableComponent, MyEiaComponent
  ],
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
  ],
  templateUrl: './me-halfway.component.html',
  styleUrl: './me-halfway.component.scss',
})
export class MeHalfwayEiaComponent implements OnInit, OnDestroy {
  evaluations: any[] = [];
  selectedEvaluation: any = null;
  isLoading = false;
  columns: ColumnDefinition[] = [
    { field: 'campaignName', header: 'Campagne' },
    { field: 'year', header: 'Année' },
    { field: 'startDate', header: 'Date début' },
    { field: 'endDate', header: 'Date fin' },
    { field: 'rdvDate', header: 'Date de RDV' },
    { field: 'synthese', header: 'Synthèse', isButton: true },
    { field: 'plannedDate', header: 'Date/heure planifiée' },
    { field: 'status', header: 'Statuts', isBadge: true },
  ];
  actionButtons: ActionButton[] = [
    {
      label: 'Rafraîchir',
      icon: 'pi pi-refresh',
      styleClass: 'p-button-lg p-button-rounded btn-custom-dark mr-10',
      action: 'refresh'
    }
  ];
  data: Pagination = {
    count: 10,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  searchTerm = '';
  globalFilterFields = ['campaignName', 'year', 'startDate', 'endDate', 'rdvDate', 'plannedDate', 'status'];
  tableTitle = 'Auto-évaluations';
  private subscription: Subscription;
  private dataSubscription: Subscription;
  private isDataLoading = false;

  constructor(
    private title: Title,
    private apiVariations: ApiVariationsUseCases,
    private notificationService: NotificationService,
    private http: HttpClient,
    @Inject(API_BASE_URL) private apiBaseUrl: string,
    private router: Router
  ) {
    console.log('MeHalfwayEiaComponent constructor called');
    console.log('apiVariations service:', this.apiVariations);
    console.log('apiBaseUrl:', this.apiBaseUrl);
    this.title.setTitle(
      'Mon Évaluation EIA Mi-Parcours - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.',
    );
  }

  ngOnInit() {
    console.log('MeHalfwayEiaComponent ngOnInit called');
    this.loadData();
    
    // Écouter les changements de route pour recharger les données
    this.subscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd && event.url.includes('/halfway-campaign/eia/me')) {
        console.log('Navigation detected to EIA me page, reloading data');
        this.loadData();
      }
    });
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
  }

  onVoir(evaluation: any) {
    this.selectedEvaluation = evaluation;
  }

  onCloseEia() {
    this.selectedEvaluation = null;
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }

  onCurrentPageChanged(page: number) {
    this.data.currentPage = page;
  }

  onActionTriggered(event: any) {
    if (event.action === 'voir') {
      this.onVoir(event.row);
    } else if (event.action === 'refresh') {
      this.loadData();
    }
  }

  private loadData() {
    console.log('loadData method called');
    
    // Éviter les appels multiples
    if (this.isDataLoading) {
      console.log('Data already loading, skipping...');
      return;
    }
    
    this.isDataLoading = true;
    this.isLoading = true;
    
    // Annuler la souscription précédente si elle existe
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    
    this.dataSubscription = this.apiVariations.getMyEia().subscribe({
      next: (response) => {
        console.log('Réponse API EIA:', response);
        this.evaluations = response?.data?.map((evaluation: any) => ({
          ...evaluation,
          actions: [
            {
              label: 'Voir',
              icon: 'pi pi-eye',
              styleClass: 'btn btn-primary',
              callback: () => this.onVoir(evaluation)
            }
          ]
        })) || [];
        
        this.data.total = this.evaluations.length;
        this.data.lastPage = Math.ceil(this.data.total / this.data.perPage) || 1;
        this.isLoading = false;
        this.isDataLoading = false;
        console.log('Data loaded successfully, evaluations count:', this.evaluations.length);
      },
      error: (error) => {
        console.error('Erreur API EIA:', error);
        this.notificationService.error('Erreur lors du chargement des données EIA');
        this.evaluations = [];
        this.isLoading = false;
        this.isDataLoading = false;
      }
    });
  }
} 