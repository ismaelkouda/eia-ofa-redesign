import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ObjectivesTableComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-table/objectives-table.component';
import { CommonModule, Location } from '@angular/common';
import { StatisticsCardsComponent } from '@components/statistics-cards/statistics-cards.component';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { StorageService } from '@core/services/storage.service';
import { ActionResolverService } from 'src/app/core/resolvers/action-resolver.service';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { ModalConfirmComponent } from '@components/modals/confirm/modal-confirm.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ReportingUseCases } from 'src/app/application/use-cases/modules/reporting/reporting.usecases';
import { REPORTING_PROVIDERS } from '@domain/services/reporting/reporting.provider';
import { BadgeComponent } from '@components/badge/badge.component';
import { UserInfoCardComponent } from '@shared/component/user-info-card/user-info-card.component';

@Component({
  selector: 'app-employee-details',
  standalone: true,
  imports: [
    ObjectivesTableComponent, CommonModule,
    StatisticsCardsComponent, ActionButtonsComponent,
    ModalConfirmComponent, BadgeComponent, UserInfoCardComponent
  ],
  providers: [
    ApiVariationsUseCases,
    ReportingUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
    ...REPORTING_PROVIDERS
  ],
  templateUrl: './employee-details.component.html',
  styleUrl: './employee-details.component.scss',
})
export class EmployeeDetailsComponent implements OnInit {
  mainTabs = [
    { key: 'api', label: 'API' },
  ];
  selectedMainTab = 'api';

  public categories: any[] = [];
  selectedCategory: any = null;
  objectifs: any[] = [];
  employee: any;
  connectedUser: any;
  isLoadingCategories = false;
  hidePlannedLegend: boolean = false;
  bulkActionButtons: any[] = [];
  showConfirmFixAll = false;
  isFixingAll = false;
  showConfirmBulkReview = false;
  isBulkReviewing = false;
  showConfirmBulkAccept = false;
  isBulkAccepting = false;
  showConfirmBulkValidate = false;
  isBulkValidating = false;
  showConfirmBulkApprove = false;
  isBulkApproving = false;
  
  bulkStates = {
    fix: { loading: false, show: false },
    review: { loading: false, show: false },
    accept: { loading: false, show: false },
    validate: { loading: false, show: false },
    approve: { loading: false, show: false }
  };

  private bulkActionMap = {
    fix: (payload: any) => this.apiVariations.fixAllObjectives(payload),
    review: (payload: any) => this.apiVariations.bulkReviewObjectives(payload),
    accept: (payload: any) => this.apiVariations.bulkAcceptObjectives(payload),
    validate: (payload: any) => this.apiVariations.bulkValidateObjectives(payload),
    approve: (payload: any) => this.apiVariations.bulkApproveObjectives(payload)
  };
  
  isSimulationMode = false;
  currentMode: string = 'view';
  context: 'evaluation' | 'declination' = 'declination';
  
  @ViewChild(ObjectivesTableComponent) objectivesTableComponent!: ObjectivesTableComponent;
  
  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private location: Location,
    private apiVariations: ApiVariationsUseCases,
    private storageService: StorageService,
    private actionResolver: ActionResolverService,
    private modalService: NgbModal
  ) {
    const navigation = this.router.getCurrentNavigation();
    const navigationEmployee = navigation?.extras?.state?.['employee'];
    const localStorageEmployee = localStorage.getItem('employee') ? JSON.parse(localStorage.getItem('employee')!) : null;
    
    console.log('🔍 Navigation employee:', navigationEmployee);
    console.log('🔍 LocalStorage employee:', localStorageEmployee);
    console.log('🔍 Navigation state:', navigation?.extras?.state);
    
    // Prioriser les données de navigation si disponibles
    this.employee = navigationEmployee || localStorageEmployee;
    
    console.log('🔍 Employee loaded in employee-details:', this.employee);
    console.log('🔍 Employee status:', this.employee?.status);
    
    if (this.employee) {
      localStorage.setItem('employee', JSON.stringify(this.employee));
    }
    this.hidePlannedLegend = this.router.url.startsWith('/api-variations/employee/n1/details/');
    
    // Détecter le mode depuis l'URL
    const routeMode = this.activatedRoute.snapshot.paramMap.get('mode');
    console.log('Route mode detected:', routeMode);
    console.log('Current URL:', this.router.url);
    console.log('Navigation state:', navigation?.extras?.state);
    
    this.currentMode = routeMode || 'view';
    this.isSimulationMode = routeMode === 'simulate' || navigation?.extras?.state?.['isSimulated'] === true;
    
    // Détecter le contexte selon l'URL
    this.detectContext();
    
    console.log('currentMode set to:', this.currentMode);
    console.log('isSimulationMode set to:', this.isSimulationMode);
    console.log('context set to:', this.context);
  }

  private detectContext(): void {
    const currentPath = window.location.pathname;
    
    console.log('🔍 Employee Details Context Detection:', {
      currentPath,
      includesEia: currentPath.includes('/eia/'),
      includesApi: currentPath.includes('/api/'),
      includesApiVariations: currentPath.includes('api-variations')
    });
    
    // Logique de détection du contexte
    if (currentPath.includes('/eia/')) {
      // Si l'URL contient '/eia/', c'est le contexte évaluation
      this.context = 'evaluation';
    } else if (currentPath.includes('api-variations')) {
      // Si l'URL contient 'api-variations', c'est toujours le contexte déclinaison
      this.context = 'declination';
    } else if (currentPath.includes('/api/')) {
      // Pour les campagnes (final-campaign/api/ ou halfway-campaign/api/), 
      // déterminer selon le mode dans l'URL
      if (currentPath.includes('/evaluate') || currentPath.includes('/simulate')) {
        this.context = 'evaluation';
      } else {
        this.context = 'declination';
      }
    }
    
    console.log('🎯 Employee Details Final Context:', this.context);
  }

  async ngOnInit(): Promise<void> {
    this.connectedUser = await this.storageService.getData('user');
    
    // Si pas d'employé chargé depuis la navigation, essayer de le charger depuis l'API
    if (!this.employee) {
      const employeeId = this.activatedRoute.snapshot.paramMap.get('employeeId');
      if (employeeId) {
        console.log('🔍 No employee from navigation, loading from API for employeeId:', employeeId);
        await this.loadEmployeeFromApi(employeeId);
      }
    }
    
    if (this.employee) {
      this.loadCategories();
    }
  }

  loadCategories(): void {
    this.isLoadingCategories = true;
    this.apiVariations.getAllStrategicAxis().subscribe({
      next: (response) => {
        this.categories = response.data || [];
        this.isLoadingCategories = false;
        if (this.categories.length > 0) {
          this.selectedCategory = this.categories[0];
          this.loadObjectives();
        }
      },
      error: () => {
        this.categories = [];
        this.isLoadingCategories = false;
      },
    });
  }

  selectMainTab(key: string): void {
    this.selectedMainTab = key;
    this.loadObjectives();
  }

  selectCategory(category: any): void {
    this.selectedCategory = { ...category };
    this.loadObjectives();
  }

  goBack(): void {
    this.location.back();
  }

  loadObjectives(): void {
    if (!this.selectedCategory?.uniqId) return;
    
    const strategicAxisUniqId = this.selectedCategory.uniqId;
    const orgEntityCode = this.getOrgEntityCode();

    if (!strategicAxisUniqId || !orgEntityCode) return;

    const payload = { strategicAxisUniqId, organizationnalEntityCode: orgEntityCode };

    switch (this.selectedMainTab) {
      case 'direction':
        this.apiVariations.getMyDirection(payload).subscribe(data => {
          this.objectifs = data;
          this.updateBulkActions(this.objectifs);
        });
        break;
      case 'structure':
        this.apiVariations.getMyStructure(payload).subscribe(data => {
          this.objectifs = data;
          this.updateBulkActions(this.objectifs);
        });
        break;
      case 'me':
        this.apiVariations.getMyObjectives(strategicAxisUniqId, this.employee.employeeId).subscribe(data => {
          this.objectifs = data;
          this.updateBulkActions(this.objectifs);
        });
        break;
      case 'api':
        this.apiVariations.getMyObjectives(strategicAxisUniqId, this.employee.employeeId).subscribe(data => {
          this.objectifs = data;
          this.updateBulkActions(this.objectifs);
        });
        break;
    }
  }

  refreshObjectives(): void {
    // Recharger les objectifs de manière plus robuste
    if (this.selectedCategory?.uniqId && this.selectedMainTab) {
      this.loadObjectives();
    } else {
      // Si les données ne sont pas disponibles, recharger les catégories d'abord
      this.loadCategories();
    }
    
    // Rafraîchir aussi le composant objectives-table s'il est disponible
    if (this.objectivesTableComponent) {
      console.log('🔄 Refreshing objectives table component');
      this.objectivesTableComponent.loadObjectivesByTab();
    }
  }

  updateBulkActions(objectives: any[]) {
    const actions = this.actionResolver.getObjectiveBulkActions(objectives || [], { 
      employee: this.employee,
      employeeStatus: this.employee?.status 
    });
    this.bulkActionButtons = actions || [];
  }

  onBulkAction(action: string) {
    let title = 'Confirmation';
    let message = '';
    let confirmText = 'Valider';
    let icon = 'pi pi-exclamation-triangle';
    let showCommentInput = false;

    switch (action) {
      case 'fix-all-objectives':
        message = 'Voulez-vous vraiment fixer tous les objectifs ?';
        confirmText = 'Oui, fixer';
        break;
      case 'fix-api':
        message = 'Voulez-vous vraiment fixer l\'API ?';
        confirmText = 'Oui, fixer l\'API';
        break;
      case 'review-all-objectives':
        message = 'Voulez-vous vraiment faire la revue en masse ?';
        confirmText = 'Oui, revue en masse';
        break;
      case 'review-api':
        message = 'Voulez-vous vraiment faire la revue de l\'API ?';
        confirmText = 'Oui, revue de l\'API';
        break;
      case 'validate-review-bulk':
        message = 'Merci de saisir un commentaire pour la validation de la revue en masse :';
        showCommentInput = true;
        break;
      case 'validate-all-objectives':
        message = 'Merci de saisir un commentaire pour la validation en masse :';
        showCommentInput = true;
        break;
      case 'validate-api':
        message = 'Merci de saisir un commentaire pour la validation de l\'API :';
        confirmText = 'Oui, valider l\'API';
        showCommentInput = true;
        break;
      case 'approve-all-objectives':
        message = 'Merci de saisir un commentaire pour l\'approbation en masse :';
        confirmText = 'Oui, approuver';
        showCommentInput = true;
        break;
      case 'approve-api':
        message = 'Merci de saisir un commentaire pour l\'approbation de l\'API :';
        confirmText = 'Oui, approuver l\'API';
        showCommentInput = true;
        break;
    }

    const modalRef = this.modalService.open(ModalConfirmComponent, {
      backdrop: 'static',
      centered: true,
    });
    modalRef.componentInstance.title = title;
    modalRef.componentInstance.message = message;
    modalRef.componentInstance.confirmText = confirmText;
    modalRef.componentInstance.cancelText = 'Annuler';
    modalRef.componentInstance.icon = icon;
    modalRef.componentInstance.showCommentInput = showCommentInput;

    // Écouter l'événement de confirmation
    modalRef.componentInstance.confirmAction.subscribe((comment: string) => {
      this.confirmBulkAction(this.getBulkTypeFromAction(action), comment, modalRef, action);
    });
  }

  getBulkTypeFromAction(action: string): 'fix' | 'review' | 'accept' | 'validate' | 'approve' {
    switch (action) {
      case 'fix-all-objectives': return 'fix';
      case 'fix-api': return 'fix';
      case 'review-all-objectives': return 'review';
      case 'review-api': return 'review';
      case 'validate-review-bulk': return 'review';
      case 'validate-all-objectives': return 'validate';
      case 'validate-api': return 'validate';
      case 'approve-all-objectives': return 'approve';
      case 'approve-api': return 'approve';
      default: return 'fix';
    }
  }

  confirmBulkAction(type: 'fix' | 'review' | 'accept' | 'validate' | 'approve', comment: string = '', modalRef?: any, action?: string) {
    // Activer le loading sur le modal
    if (modalRef) {
      modalRef.componentInstance.isLoading = true;
    }

    const payload: any = {
      apiNumber: this.employee?.apiNumber,
      employeeId: this.employee?.employeeId,
      year: this.employee?.year
    };

    // Ajouter la propriété canClose pour les actions de fix, review, validate et approve
    if (type === 'fix') {
      payload.canClose = action === 'fix-api';
    } else if (type === 'review') {
      payload.canClose = action === 'review-api';
    } else if (type === 'validate') {
      payload.canClose = action === 'validate-api';
    } else if (type === 'approve') {
      payload.canClose = action === 'approve-api';
    }

    // Ajouter le commentaire au payload selon le type d'action
    if (type === 'validate' && comment) {
      payload.validatedComment = comment;
    } else if (type === 'approve' && comment) {
      payload.approvedComment = comment;
    } else if (type === 'review' && comment) {
      payload.reviewedComment = comment;
    }

    this.bulkActionMap[type](payload).subscribe({
      next: () => {
        // Fermer le modal après succès de l'API
        if (modalRef) {
          modalRef.close();
        }
        
        // Si c'est une action "en masse" (canClose = false), rafraîchir juste le tableau
        if ((type === 'fix' && action === 'fix-all-objectives') || 
            (type === 'review' && action === 'review-all-objectives') ||
            (type === 'validate' && action === 'validate-all-objectives') ||
            (type === 'approve' && action === 'approve-all-objectives')) {
          // Rafraîchir les objectifs sans fermer la vue avec un petit délai
          setTimeout(() => {
            this.refreshObjectives();
          }, 500);
        } else {
          // Pour les actions "API" (canClose = true) et autres actions, naviguer vers la liste
          const currentType = this.getCurrentUserType();
          this.router.navigate([`/api-variations/employee/${currentType}`]);
        }
      },
      error: () => {
        // Désactiver le loading en cas d'erreur et garder le modal ouvert
        if (modalRef) {
          modalRef.componentInstance.isLoading = false;
        }
      }
    });
  }

  private getCurrentUserType(): string {
    const url = this.router.url;
    if (url.includes('/api-variations/employee/n2/')) {
      return 'n2';
    } else if (url.includes('/api-variations/employee/n1/')) {
      return 'n1';
    } else if (url.includes('/api-variations/employee/me/')) {
      return 'me';
    } else if (url.includes('/api-variations/employee/all-my-collaborators/')) {
      return 'all-my-collaborators';
    }
    // Fallback par défaut
    return 'n1';
  }

  onClose() {
    this.location.back();
  }

  private getOrgEntityCode(): string | null {
    if (this.isMeView()) {
      return this.connectedUser?.orgEntity?.code || null;
    }
    return this.employee?.orgEntity?.code || null;
  }

  private isMeView(): boolean {
    return this.employee?.matricule === this.connectedUser?.matricule;
  }

  getApiStatusText(status: string): string {
    switch ((status || '').toLowerCase()) {
      case 'initialized':
      case 'initialisé':
        return 'Initialisé';
      case 'fixed':
      case 'fixé':
        return 'Fixé';
      case 'planned':
      case 'planifié':
        return 'Planifié';
      case 'reviewed':
      case 'revu':
        return 'Revu';
      case 'accepted':
      case 'accepté':
        return 'Accepté';
      case 'validated':
      case 'validé':
        return 'Validé';
      case 'approved':
      case 'approuvé':
        return 'Approuvé';
      case 'pending':
      case 'en attente':
        return 'En attente';
      case 'active':
      case 'actif':
        return 'Actif';
      case 'closed':
      case 'clôturé':
        return 'Clôturé';
      default:
        return 'Non défini';
    }
  }

  getStatusClass(status: string): string {
    switch ((status || '').toLowerCase()) {
      case 'initialized':
      case 'initialisé':
        return 'status-card status-initialized';
      case 'fixed':
      case 'fixé':
        return 'status-card status-fixed';
      case 'planned':
      case 'planifié':
        return 'status-card status-planned';
      case 'reviewed':
      case 'revu':
        return 'status-card status-reviewed';
      case 'accepted':
      case 'accepté':
        return 'status-card status-accepted';
      case 'validated':
      case 'validé':
        return 'status-card status-validated';
      case 'approved':
      case 'approuvé':
        return 'status-card status-approved';
      case 'pending':
      case 'en attente':
        return 'status-card status-pending';
      case 'active':
      case 'actif':
        return 'status-card status-active';
      case 'closed':
      case 'clôturé':
        return 'status-card status-closed';
      default:
        return 'status-card status-unknown';
    }
  }

  onReviewAllObjectives(canClose: boolean = false): void {
    // Cette méthode sera appelée depuis le modal
    console.log('onReviewAllObjectives called with canClose:', canClose);
  }

  onValidateAllObjectivesWithComment(canClose: boolean = false): void {
    // Appeler l'action en masse avec le paramètre canClose
    this.onBulkAction(canClose ? 'validate-api' : 'validate-all-objectives');
  }

  onApproveAllObjectivesWithComment(canClose: boolean = false): void {
    // Appeler l'action en masse avec le paramètre canClose
    this.onBulkAction(canClose ? 'approve-api' : 'approve-all-objectives');
  }

  private async loadEmployeeFromApi(employeeId: string): Promise<void> {
    try {
      // Charger l'employé depuis l'API (vous devrez adapter selon votre API)
      // Pour l'instant, on utilise une méthode générique
      console.log('🔍 Loading employee from API for ID:', employeeId);
      
      // TODO: Implémenter l'appel API pour charger l'employé
      // this.apiVariations.getEmployeeById(employeeId).subscribe({
      //   next: (employee) => {
      //     this.employee = employee;
      //     localStorage.setItem('employee', JSON.stringify(this.employee));
      //     console.log('🔍 Employee loaded from API:', this.employee);
      //   },
      //   error: (error) => {
      //     console.error('Error loading employee from API:', error);
      //   }
      // });
    } catch (error) {
      console.error('Error loading employee from API:', error);
    }
  }
}
