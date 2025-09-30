import { Component, OnInit, OnDestroy, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { TableComponent } from 'src/app/presenter/components/table/table.component';
import { ColumnDefinition } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { MyEiaComponent } from 'src/app/shared/component/my-eia/my-eia.component';
import { UserInfoCardComponent } from 'src/app/shared/component/user-info-card/user-info-card.component';
import { PlanificationModalComponent } from '@components/table/planification-modal/planification-modal.component';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { NotificationService } from '@core/services/notification.service';
import { StorageService } from '@core/services/storage.service';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { ApiVariationsEndpoints } from '@core/constants/modules/api-variations/api-variations.endpoints';
import { Subscription } from 'rxjs';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { ActionResolverService } from '@core/resolvers/action-resolver.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-me-halfway',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule, 
    TableComponent, 
    MyEiaComponent,
    UserInfoCardComponent,
    PlanificationModalComponent
  ],
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
    { provide: API_BASE_URL, useValue: environment.apiBaseUrl },
  ],
  templateUrl: './me-halfway.component.html',
  styleUrl: './me-halfway.component.scss',
})
export class MeHalfwayEiaComponent implements OnInit, OnDestroy {
  evaluations: any[] = [];
  selectedEvaluation: any = null;
  isLoading = false;
  userInfo: any = {};
  isLoadingUserInfo = false;
  showEiaComponent = false; // Nouvelle propriété pour afficher MyEiaComponent
  currentEiaNumber = ''; // eiaNumber pour MyEiaComponent
  currentTypeSheet = 'normal'; // typeSheet pour MyEiaComponent
  columns: ColumnDefinition[] = [
    { field: 'campaignName', displayFields: ['campaign.name'], header: 'Campagne' },
    { field: 'year', displayFields: ['campaign.year'], header: 'Année' },
    { field: 'startDate', displayFields: ['campaign.startDate'], header: 'Date début' },
    { field: 'endDate', displayFields: ['campaign.endDate'],  header: 'Date fin' },
    { field: 'planForDate', header: 'Date de RDV' },
    { field: 'status', header: 'Statuts', isBadge: true },
  ];
  data: Pagination = {
    count: 10,
    currentPage: 1,
    lastPage: 1,
    perPage: 10,
    total: 0,
  };
  paginationData: Pagination = {
    count: 10,
    currentPage: 1,
    lastPage: 1,
    perPage: 10,
    total: 0,
  };
  searchTerm = '';
  globalFilterFields = ['campaignName', 'year', 'startDate', 'endDate', 'rdvDate', 'plannedDate', 'status'];
  tableTitle = 'Auto-évaluations';
  isViewOnlyMode = false; // Mode visualisation uniquement
  private subscription: Subscription;
  private dataSubscription: Subscription;
  private isDataLoading = false;

  constructor(
    private title: Title,
    private apiVariations: ApiVariationsUseCases,
    private notificationService: NotificationService,
    private storageService: StorageService,
    @Inject(API_BASE_URL) private apiBaseUrl: string,
    private router: Router,
    private actionResolver: ActionResolverService
  ) {

    this.title.setTitle(
      'Mon Évaluation EIA Mi-Parcours - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.',
    );
  }

  ngOnInit() {
    // Vérifier si on est en mode visualisation
    this.checkViewOnlyMode();

    // Vérifier si on est en mode acceptation (URL contient /view/ et typeSheet=normal)
    const urlParams = new URLSearchParams(window.location.search);
    const typeSheetFromUrl = urlParams.get('typeSheet');
    const currentUrl = this.router.url;

    if (currentUrl.includes('/view/') && typeSheetFromUrl === 'normal') {
      // Mode acceptation : extraire l'eiaNumber de l'URL et afficher MyEiaComponent
      const urlParts = currentUrl.split('/');

      const eiaNumberIndex = urlParts.findIndex(part => part.includes('EIA-'));

      if (eiaNumberIndex !== -1) {
        this.currentEiaNumber = urlParts[eiaNumberIndex];
        this.currentTypeSheet = typeSheetFromUrl || 'normal';
        this.showEiaComponent = true;

        return;
      }
    }

    this.loadUserInfo();
    this.loadData();
    
    // Écouter les changements de route pour recharger les données
    this.subscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd && event.url.includes('/halfway-campaign/eia/me')) {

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

  private checkViewOnlyMode(): void {
    // Vérifier les paramètres de l'URL pour détecter le mode visualisation
    const urlParams = new URLSearchParams(window.location.search);
    this.isViewOnlyMode = urlParams.get('isViewOnly') === 'true';
    
    console.log('🔍 Mode visualisation détecté:', this.isViewOnlyMode);
  }

  onVoir(evaluation: any) {
    const eiaNumber = evaluation?.eiaNumber || evaluation?.campaign?.eiaNumber || '';
    
    if (eiaNumber) {
      // Vérifier le statut pour déterminer si on doit forcer le mode view-only
      const status = evaluation?.agent_evaluation_status || evaluation?.status;
      const shouldForceViewOnly = status === 'accepted' || status === 'validated' || status === 'approved';

      const targetRoute = ['/halfway-campaign/eia/me/view', eiaNumber];
      const queryParams = shouldForceViewOnly ? { isViewOnly: 'true' } : {};

      this.router.navigate(targetRoute, { queryParams });
    } else {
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

  // Méthode pour fermer le composant MyEiaComponent et revenir à la table
  onCloseEiaComponent(): void {
    this.showEiaComponent = false;
    this.currentEiaNumber = '';
    this.currentTypeSheet = 'normal';
    // Naviguer vers la route de base
    this.router.navigate(['/halfway-campaign/eia/me']);
  }

  onCurrentPageChanged(page: number): void {
    this.data.currentPage = page;
    this.paginationData.currentPage = page;
    // Pas besoin de recharger les données car la pagination est côté client
    // Les données sont déjà chargées et la pagination se fait dans le composant table
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }


  onActionTriggered(event: any) {
    if (event.action === 'voir') {
      this.onVoir(event.row);
    } else if (event.action === 'refresh') {
      this.loadData();
    }
  }

  private async loadUserInfo() {
    this.isLoadingUserInfo = true;
    
    try {
      // Récupérer les informations utilisateur depuis le storage
      const user = await this.storageService.getData('user');
      
      if (user) {

        this.userInfo = {
          firstName: user.firstName || user.first_name || '',
          lastName: user.lastName || user.last_name || '',
          employeeId: user.employeeId || user.employee_id || user.matricule || '',
          position: user.position || user.positionString || user.poste || '',
          email: user.email || '',
          orgEntity: {
            name: user.organizationalEntityName || user.orgEntity?.name || user.structure || ''
          }
        };
      } else {
        console.warn('No user data found in storage');
        this.userInfo = {
          firstName: 'Utilisateur',
          lastName: 'Non connecté',
          employeeId: 'N/A',
          position: 'N/A',
          email: 'N/A',
          orgEntity: {
            name: 'N/A'
          }
        };
      }
    } catch (error) {
      console.error('Error loading user info:', error);
      this.userInfo = {
        firstName: 'Erreur',
        lastName: 'Chargement',
        employeeId: 'N/A',
        position: 'N/A',
        email: 'N/A',
        orgEntity: {
          name: 'N/A'
        }
      };
    } finally {
      this.isLoadingUserInfo = false;
    }
  }

  private loadData() {

    // Éviter les appels multiples
    if (this.isDataLoading) {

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

    this.dataSubscription = this.apiVariations.getMyEia('halfway').subscribe({
      next: (response) => {

        this.evaluations = response?.data?.map((evaluation: any) => {
          // Utiliser ActionResolverService pour déterminer les actions selon le statut
          let actions = this.actionResolver.getActionsByStatutAndView(
            evaluation, 
            'me', 
            'eia',
            {
              onViewEIA: (row: any) => this.onVoir(row),
              onViewSelfEvaluation: (row: any) => this.onVoir(row),
              onViewEvaluation: (row: any) => this.onVoir(row),
              onViewSynthesis: (row: any) => this.onVoir(row),
              openPlanification: (row: any) => this.onVoir(row)
            }
          );
          
          // En mode visualisation, ne garder que l'action "Visualiser"
          if (this.isViewOnlyMode) {
            actions = actions.filter(action => 
              action.tooltipLabel === 'Visualiser' || 
              action.tooltipLabel === 'Voir'
            );
          }
          
          return {
            ...evaluation,
            actions: actions
          };
        }) || [];
        
        this.data.total = this.evaluations.length;
        this.data.lastPage = this.data.perPage > 0 ? Math.ceil(this.data.total / this.data.perPage) : 1;
        
        // Mettre à jour paginationData pour la pagination - s'assurer que les valeurs sont cohérentes
        this.paginationData = { 
          ...this.data,
          total: this.evaluations.length,
          lastPage: this.data.lastPage,
          currentPage: this.data.currentPage,
          perPage: this.data.perPage
        };
        
        this.isLoading = false;
        this.isDataLoading = false;

      },
      error: (error) => {
        console.error('HALFWAY: API Error:', error);
        this.notificationService.error('Erreur lors du chargement des données EIA Mi-Parcours');
        this.evaluations = [];
        this.isLoading = false;
        this.isDataLoading = false;
      }
    });
  }

} 