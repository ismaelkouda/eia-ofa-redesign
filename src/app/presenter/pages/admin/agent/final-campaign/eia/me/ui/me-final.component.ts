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
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { Subscription } from 'rxjs';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-me-final',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule, 
    TableComponent, 
    MyEiaComponent
  ],
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
  ],
  templateUrl: './me-final.component.html',
  styleUrl: './me-final.component.scss',
})
export class MeFinalEiaComponent implements OnInit, OnDestroy {
  evaluations: any[] = [];
  selectedEvaluation: any = null;
  isLoading = false;
  columns: ColumnDefinition[] = [
    { field: 'campaignName', displayFields: ['campaign.name'], header: 'Campagne' },
    { field: 'year', displayFields: ['campaign.year'], header: 'Année' },
    { field: 'startDate', displayFields: ['campaign.startDate'], header: 'Date début' },
    { field: 'endDate', displayFields: ['campaign.endDate'],  header: 'Date fin' },
    { field: 'planForDate', header: 'Date de RDV' },
    { field: 'status', header: 'Statuts', isBadge: true },
  ];
  actionButtons: ActionButton[] = [
    {
      label: 'Visualiser',
      icon: 'pi pi-eye',
      action: 'voir',
      styleClass: 'btn-primary'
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
    @Inject(API_BASE_URL) private apiBaseUrl: string,
    private router: Router
  ) {
    console.log('MeFinalEiaComponent constructor called');
    console.log('apiVariations service:', this.apiVariations);
    console.log('apiBaseUrl:', this.apiBaseUrl);
    this.title.setTitle(
      'Mon Évaluation EIA Finale - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.',
    );
  }

  ngOnInit() {
    console.log('MeFinalEiaComponent ngOnInit called');
    
    this.loadData();
    
    // Écouter les changements de route pour recharger les données
    this.subscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd && event.url.includes('/final-campaign/eia/me')) {
        console.log('Navigation detected to EIA Final me page, reloading data');
        // Forcer le rechargement en réinitialisant le flag
        this.isDataLoading = false;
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
    console.log('FINAL: onVoir called with evaluation:', evaluation);
    
    // Récupérer l'eiaNumber depuis l'évaluation ou l'utilisateur
    const eiaNumber = evaluation?.eiaNumber || evaluation?.campaign?.eiaNumber || '';
    console.log('FINAL: eiaNumber extracted:', eiaNumber);
    
    if (eiaNumber) {
      const targetRoute = ['/final-campaign/eia/me/view', eiaNumber];
      console.log('FINAL: Navigating to route:', targetRoute);
      
      // Rediriger vers la route de visualisation dédiée avec le contexte "me"
      this.router.navigate(targetRoute);
    } else {
      console.error('FINAL: No eiaNumber found in evaluation');
      this.notificationService.error('Numéro EIA non trouvé');
    }
  }

  // Méthode pour mapper la réponse API (copiée depuis MyEiaComponent)
  private mapEvaluationApiResponse(apiData: any): any {
    if (!apiData) return {};
    const categories = (apiData.workbooks || []).map((workbook: any) => ({
      title: workbook.title,
      category_result: workbook.workbook_result?.note,
      category_max_score: workbook.workbook_max_score,
      appreciation: workbook.workbook_appreciation,
      sections: (workbook.sheets || []).map((sheet: any) => ({
        sheetId: sheet.sheetId,
        title: sheet.title,
        section_result: sheet.result?.note,
        section_max_score: sheet.result?.nbre ? sheet.result?.nbre * 150 : undefined,
        appreciation: sheet.appreciation,
        indicators: (sheet.indicators || []).map((indicator: any) => ({
          ...indicator,
          selectedScore: indicator.selectedScore ? parseFloat(indicator.selectedScore) : null
        }))
      }))
    }));
    return {
      agent: apiData.agent,
      campaign: apiData.campaign,
      globalScored: apiData.global_result?.note,
      globalMaxScore: apiData.global_max_score,
      globalAppreciation: apiData.global_appreciation,
      agent_evaluation_status: apiData.agent_evaluation_status,
      categories
    };
  }

  onCloseEia() {
    // This method is no longer needed as the modal is removed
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
    console.log('=== FINAL CAMPAIGN: Loading data ===');
    
    // Éviter les appels multiples
    if (this.isDataLoading) {
      console.log('FINAL: Data already loading, skipping...');
      return;
    }
    
    this.isDataLoading = true;
    this.isLoading = true;
    
    // Annuler la souscription précédente si elle existe
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    
    // Vider les données précédentes pour forcer le rechargement
    this.evaluations = [];
    
    console.log('FINAL: Calling API with campaignType: final');
    this.dataSubscription = this.apiVariations.getMyEia('final').subscribe({
      next: (response) => {
        console.log('FINAL: API response received:', response);
        this.evaluations = response?.data?.map((evaluation: any) => ({
          ...evaluation,
          actions: [
            {
              tooltipLabel: 'Visualiser',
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
        console.log('FINAL: Data loaded successfully, evaluations count:', this.evaluations.length);
      },
      error: (error) => {
        console.error('FINAL: API Error:', error);
        this.notificationService.error('Erreur lors du chargement des données EIA Finale');
        this.evaluations = [];
        this.isLoading = false;
        this.isDataLoading = false;
      }
    });
  }
} 