import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ObjectivesTableComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-table/objectives-table.component';
import { CommonModule, Location } from '@angular/common';
import { StatisticsCardsComponent } from '@components/statistics-cards/statistics-cards.component';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { HalfwayCampaignUseCases } from '@application/use-cases/modules/halfway-campaign/halfway-campaign.usecases';
import { HALFWAY_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/halfway-campaign/halfway-campaign-repository.token';
import { HalfwayCampaignRepositoryImpl } from '@data/repositories/modules/halfway-campaign/halfway-campaign.repository.impl';
import { StorageService } from '@core/services/storage.service';
import { NotificationService } from '@core/services/notification.service';
import { ToastManagerService } from '@core/services/toast-manager.service';
import { ActionResolverService } from 'src/app/core/resolvers/action-resolver.service';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { ModalConfirmComponent } from '@components/modals/confirm/modal-confirm.component';
import { EvaluationAcceptModalComponent } from '@components/modals/evaluation-accept-modal/evaluation-accept-modal.component';
import { BulkEvaluationCompactModalComponent } from '@components/modals/bulk-evaluation-compact/bulk-evaluation-compact-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ViewContainerRef, ComponentRef } from '@angular/core';
import { ReportingUseCases } from 'src/app/application/use-cases/modules/reporting/reporting.usecases';
import { REPORTING_PROVIDERS } from '@domain/services/reporting/reporting.provider';
import { BadgeComponent } from '@components/badge/badge.component';
import { UserInfoCardComponent } from '@shared/component/user-info-card/user-info-card.component';
import { ApiSynthesisGlobalComponent } from '@shared/component/api-synthesis-global/api-synthesis-global.component';
import { JsonPipe } from '@angular/common';

@Component({
  selector: 'app-employee-halfway-details',
  standalone: true,
  imports: [
    ObjectivesTableComponent, CommonModule,
    StatisticsCardsComponent, ActionButtonsComponent,
    ModalConfirmComponent, EvaluationAcceptModalComponent, BadgeComponent, UserInfoCardComponent,
    ApiSynthesisGlobalComponent, JsonPipe
  ],
  providers: [
    ApiVariationsUseCases,
    HalfwayCampaignUseCases,
    ReportingUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
    { provide: HALFWAY_CAMPAIGN_REPOSITORY, useClass: HalfwayCampaignRepositoryImpl },
    ...REPORTING_PROVIDERS
  ],
  templateUrl: './employee-halfway-details.component.html',
  styleUrl: './employee-halfway-details.component.scss',
})
export class EmployeeHalfwayDetailsComponent implements OnInit {
  mainTabs = [
    { key: 'api', label: 'API' },
    { key: 'synthesis', label: 'Synthèse globale' },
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
    accept: (payload: any) => this.halfwayCampaignUseCases.bulkAcceptObjectives(payload),
    validate: (payload: any) => this.halfwayCampaignUseCases.bulkValidateObjectives(payload),
    approve: (payload: any) => this.halfwayCampaignUseCases.bulkApproveObjectives(payload)
  };
  
  isSimulationMode = false;
  currentMode: string = 'view';
  objectives: any[] = [];
  context: 'evaluation' | 'declination' = 'evaluation';
  
  // Données pour la synthèse globale
  globalSynthesis: any = null;
  isLoadingSynthesis = false;
  
  // Accept button properties
  showAcceptButton = false;
  isAccepting = false;
  isAcceptingApi = false;
  stepperStatus: string = '';
  
  // Evaluation properties
  evaluationRatingByAgent: number = 0;
  platformEvaluationRatingByAgent: number = 0;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private location: Location,
    private apiVariations: ApiVariationsUseCases,
    private halfwayCampaignUseCases: HalfwayCampaignUseCases,
    private reportingUseCases: ReportingUseCases,
    private storageService: StorageService,
    private actionResolver: ActionResolverService,
    private modalService: NgbModal,
    private notificationService: NotificationService,
    private toastManager: ToastManagerService,
    private viewContainerRef: ViewContainerRef
  ) {
    const navigation = this.router.getCurrentNavigation();
    this.employee = navigation?.extras?.state?.['employee'] || (localStorage.getItem('employee') && JSON.parse(localStorage.getItem('employee')!));
    if (this.employee) {
      localStorage.setItem('employee', JSON.stringify(this.employee));
    }
    this.hidePlannedLegend = this.router.url.startsWith('/halfway-campaign/api/employee/n1/details/');
    
    // Détecter si nous sommes en mode simulation via le paramètre de route ou le state
    const routeMode = this.activatedRoute.snapshot.paramMap.get('mode');
    console.log('Route mode detected:', routeMode);
    console.log('Current URL:', this.router.url);
    console.log('Navigation state:', navigation?.extras?.state);
    this.isSimulationMode = routeMode === 'simulate' || navigation?.extras?.state?.['isSimulated'] === true;
    this.currentMode = routeMode || 'view';
    console.log('isSimulationMode set to:', this.isSimulationMode);
    console.log('currentMode set to:', this.currentMode);
  }

  async ngOnInit(): Promise<void> {
    this.detectContext();
    this.connectedUser = await this.storageService.getData('user');
    if (this.employee) {
      this.loadCategories();
    }
    
    // Initialiser la logique d'affichage des boutons d'acceptation
    this.stepperStatus = this.employee?.status || 'initialized';
    this.updateAcceptButtonVisibility();
  }

  loadCategories(): void {
    this.isLoadingCategories = true;
    this.apiVariations.getAllStrategicAxis().subscribe({
      next: (response: any) => {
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
    console.log(`Changement d'onglet vers: ${key}`);
    this.selectedMainTab = key;
    if (key === 'synthesis') {
      console.log('Onglet Synthèse globale sélectionné - Rechargement des données');
      this.loadGlobalSynthesis();
    } else {
      this.loadObjectives();
    }
  }

  // Méthode publique pour forcer le rechargement de la synthèse globale
  public refreshGlobalSynthesis(): void {
    console.log('Rechargement forcé de la synthèse globale demandé (Halfway)');
    this.loadGlobalSynthesis();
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
        this.apiVariations.getMyDirection(payload).subscribe((data: any) => {
          this.objectifs = data;
          this.updateBulkActions(this.objectifs);
        });
        break;
      case 'structure':
        this.apiVariations.getMyStructure(payload).subscribe((data: any) => {
          this.objectifs = data;
          this.updateBulkActions(this.objectifs);
        });
        break;
      case 'me':
        this.apiVariations.getMyObjectives(strategicAxisUniqId, this.employee.employeeId).subscribe((data: any) => {
          this.objectifs = data;
          this.updateBulkActions(this.objectifs);
        });
        break;
      case 'api':
        this.apiVariations.getMyObjectives(strategicAxisUniqId, this.employee.employeeId).subscribe((data: any) => {
          this.objectifs = data;
          this.updateBulkActions(this.objectifs);
        });
        break;
    }
  }

  updateBulkActions(objectives: any[]) {
    console.log('updateBulkActions called with:', objectives);
    this.objectives = Array.isArray(objectives) ? objectives : [];
    
    // Utiliser l'ActionResolverService pour générer les actions en masse
    const actions = this.actionResolver.getObjectiveBulkActions(objectives || [], { 
      employee: this.employee,
      employeeStatus: this.employee?.status,
      onEvaluateAllObjectivesWithComment: (canClose: boolean = false) => this.onEvaluateAllObjectivesWithComment(canClose)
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
      case 'simulate-all-objectives':
        message = 'Voulez-vous vraiment simuler tous les objectifs ?';
        confirmText = 'Oui, simuler';
        icon = 'pi pi-play';
        break;
      case 'evaluate-api':
        // Ouvrir le modal de saisie des commentaires et justificatifs (canClose = true)
        this.openBulkEvaluationModal(true);
        return;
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
      case 'approve-api':
        message = 'Merci de saisir un commentaire pour l\'approbation de l\'API :';
        confirmText = 'Oui, approuver l\'API';
        showCommentInput = true;
        break;
      case 'approve-all-objectives':
        message = 'Merci de saisir un commentaire pour l\'approbation en masse :';
        confirmText = 'Oui, approuver';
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

  getBulkTypeFromAction(action: string): 'fix' | 'review' | 'accept' | 'validate' | 'approve' | 'simulate' | 'evaluate' {
    switch (action) {
      case 'simulate-all-objectives': return 'simulate';
      case 'evaluate-api': return 'evaluate';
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

  confirmBulkAction(type: 'fix' | 'review' | 'accept' | 'validate' | 'approve' | 'simulate' | 'evaluate', comment: string = '', modalRef?: any, action?: string) {
    // Activer le loading sur le modal
    if (modalRef) {
      modalRef.componentInstance.isLoading = true;
    }

    const payload: any = {
      employeeId: this.employee?.employeeId,
      year: this.employee?.year
    };

    // Utiliser la bonne clé selon le contexte
    if (this.context === 'evaluation') {
      payload.apiEvalNumber = this.employee?.apiEvalNumber;
    } else {
      payload.apiNumber = this.employee?.apiNumber;
    }

    // Ajouter la propriété canClose pour les actions de fix, review, evaluate, validate et approve
    if (type === 'fix') {
      payload.canClose = action === 'fix-api';
    } else if (type === 'review') {
      payload.canClose = action === 'review-api';
    } else if (type === 'evaluate') {
      payload.canClose = action === 'evaluate-api';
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
    } else if (type === 'evaluate' && comment) {
      payload.completedComment = comment;
    }

    // Pour les actions de simulation et d'évaluation, utiliser les méthodes appropriées
    let actionObservable;
    if (type === 'simulate') {
      // Pour la simulation, utiliser fixAllObjectives temporairement
      actionObservable = this.apiVariations.fixAllObjectives(payload);
    } else if (type === 'evaluate') {
      // Pour l'évaluation, créer un FormData avec les données nécessaires
      const formData = new FormData();
      formData.append('completedComment', comment || 'Évaluation complétée en masse');
      formData.append('completedJustificationComment', 'Justification pour l\'évaluation en masse');
      // Ajouter canClose au FormData
      formData.append('canClose', payload.canClose ? 'true' : 'false');
      // completedJustificationDocument peut être vide selon l'image
      
      actionObservable = this.apiVariations.bulkCompleteObjectives(this.employee?.apiEvalNumber || '', formData);
    } else {
      // Utiliser les actions existantes
      actionObservable = this.bulkActionMap[type](payload);
    }

    actionObservable.subscribe({
      next: () => {
        // Fermer le modal après succès de l'API
        if (modalRef) {
          modalRef.close();
        }
        
        // Afficher le message de succès
        this.showSuccessMessage(type, action || '');
        
        // Debug: Log des valeurs pour comprendre le problème
        console.log('🔍 Debug rafraîchissement:', {
          type,
          action,
          shouldRefresh: (type === 'fix' && action === 'fix-all-objectives') || 
                        (type === 'review' && action === 'review-all-objectives') ||
                        (type === 'validate' && action === 'validate-all-objectives') ||
                        (type === 'approve' && action === 'approve-all-objectives') ||
                        (type === 'evaluate' && action === 'evaluate-all-objectives')
        });
        
        // Si c'est "Fixer tous les objectifs", "Revue en masse", "Valider tous les objectifs", "Approuver tous les objectifs" ou "Évaluer tous les objectifs" (canClose = false), rafraîchir juste le tableau
        if ((type === 'fix' && action === 'fix-all-objectives') || 
            (type === 'review' && action === 'review-all-objectives') ||
            (type === 'validate' && action === 'validate-all-objectives') ||
            (type === 'approve' && action === 'approve-all-objectives') ||
            (type === 'evaluate' && action === 'evaluate-all-objectives')) {
          // Rafraîchir les objectifs sans fermer la vue avec un petit délai
          console.log('🔄 Rafraîchissement du tableau...');
          setTimeout(() => {
            this.loadObjectives();
          }, 500);
        } else {
          // Pour "Fixer l'API", "Revue de l'API", "Valider l'API", "Évaluer l'API" et autres actions, naviguer vers la liste
          console.log('🧭 Navigation vers la liste...');
          const currentType = this.getCurrentUserType();
          this.router.navigate([`/halfway-campaign/api/employee/${currentType}`]);
        }
      },
      error: (error) => {
        // Désactiver le loading en cas d'erreur et garder le modal ouvert
        if (modalRef) {
          modalRef.componentInstance.isLoading = false;
        }
        
        // Afficher un message d'erreur spécifique selon le type d'action
        let errorMessage = 'Une erreur est survenue lors de l\'opération';
        if (type === 'approve') {
          errorMessage = 'Erreur lors de l\'approbation de l\'API';
        } else if (type === 'accept') {
          errorMessage = 'Erreur lors de l\'acceptation de l\'API';
        } else if (type === 'validate') {
          errorMessage = 'Erreur lors de la validation de l\'API';
        }
        
        this.toastManager.showToast({
          message: errorMessage,
          type: 'error',
          context: `api-${type}-error`
        });
        
        console.error('Erreur lors de l\'opération:', error);
      }
    });
  }

  private getCurrentUserType(): string {
    const url = this.router.url;
    if (url.includes('/halfway-campaign/api/employee/n2/')) {
      return 'n2';
    } else if (url.includes('/halfway-campaign/api/employee/n1/')) {
      return 'n1';
    } else if (url.includes('/halfway-campaign/api/employee/me/')) {
      return 'me';
    } else if (url.includes('/halfway-campaign/api/employee/all-my-collaborators/')) {
      return 'all-my-collaborators';
    }
    // Fallback par défaut
    return 'n1';
  }

  onEvaluateAllObjectivesWithComment(canClose: boolean = false): void {
    this.onBulkAction(canClose ? 'evaluate-api' : 'evaluate-all-objectives');
  }

  private detectContext(): void {
    const currentPath = window.location.pathname;
    console.log('🔍 Halfway Campaign - Detecting context from path:', currentPath);
    
    if (currentPath.includes('/eia/')) {
      this.context = 'evaluation';
    } else if (currentPath.includes('api-variations')) {
      this.context = 'declination';
    } else if (currentPath.includes('final-campaign') || currentPath.includes('halfway-campaign')) {
      // Pour les campagnes (final-campaign ou halfway-campaign), 
      // le contexte est toujours "evaluation"
      this.context = 'evaluation';
    } else if (currentPath.includes('/api/')) {
      // Pour les autres cas avec /api/, déterminer selon le mode dans l'URL
      if (currentPath.includes('/evaluate') || currentPath.includes('/simulate')) {
        this.context = 'evaluation';
      } else {
        this.context = 'declination';
      }
    }
    
    console.log('🎯 Halfway Campaign - Context detected:', this.context);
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
      case 'completed':
      case 'terminé':
      case 'effectué':
        return 'Effectué';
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

  openBulkEvaluationModal(canClose: boolean = false): void {
    const modalComponentRef: ComponentRef<BulkEvaluationCompactModalComponent> = this.viewContainerRef.createComponent(BulkEvaluationCompactModalComponent);
    const modalElement = modalComponentRef.location.nativeElement;
    document.body.appendChild(modalElement);

    // Définir le titre et le texte du bouton selon l'action
    modalComponentRef.instance.modalTitle = canClose ? 'Effectuer l\'évaluation' : 'Évaluer tous les objectifs';
    modalComponentRef.instance.buttonText = canClose ? 'Effectuer l\'évaluation' : 'Évaluer tous les objectifs';

    modalComponentRef.instance.confirm.subscribe((data: {
      completedComment: string;
      completedJustificationComment: string;
      completedJustificationDocument: File | null;
    }) => {
      this.performBulkEvaluation(data, modalComponentRef, canClose);
    });

    modalComponentRef.instance.cancel.subscribe(() => {
      this.closeModal(modalComponentRef);
    });
  }

  private closeModal(modalRef: ComponentRef<BulkEvaluationCompactModalComponent>): void {
    modalRef.destroy();
  }

  performBulkEvaluation(data: {
    completedComment: string;
    completedJustificationComment: string;
    completedJustificationDocument: File | null;
  }, modalRef: ComponentRef<BulkEvaluationCompactModalComponent>, canClose: boolean = false): void {
    modalRef.instance.isLoading = true;

    // Utiliser l'apiEvalNumber de l'employé pour l'évaluation globale
    if (!this.employee?.apiEvalNumber) {
      modalRef.instance.isLoading = false;
      this.notificationService.error('Numéro d\'évaluation API manquant');
      return;
    }

    // Appeler l'API d'évaluation globale avec l'apiEvalNumber
    const formData = new FormData();
    formData.append('completedComment', data.completedComment);
    formData.append('completedJustificationComment', data.completedJustificationComment);
    formData.append('canClose', canClose ? 'true' : 'false');
    if (data.completedJustificationDocument) {
      formData.append('completedJustificationDocument', data.completedJustificationDocument);
    }

    // Appeler l'API d'évaluation globale avec l'apiEvalNumber dans l'URL
    const evaluationPromise = this.apiVariations.bulkCompleteObjectives(this.employee.apiEvalNumber, formData).toPromise();

    // Exécuter l'évaluation globale
    evaluationPromise
      .then(() => {
        this.closeModal(modalRef);
        this.notificationService.success('Tous les objectifs ont été évalués avec succès');
        
        if (canClose) {
          // Pour "Évaluer l'API", naviguer vers la liste des employés
          const currentType = this.getCurrentUserType();
          this.router.navigate([`/halfway-campaign/api/employee/${currentType}`]);
        } else {
          // Pour "Évaluer tous les objectifs", rafraîchir seulement le tableau
          this.loadCategories();
        }
      })
      .catch((error) => {
        modalRef.instance.isLoading = false;
        console.error('Erreur bulk evaluation:', error);
      });
  }

  onReviewAllObjectives(canClose: boolean = false): void {
    // Cette méthode sera appelée depuis le modal
    console.log('onReviewAllObjectives called with canClose:', canClose);
  }

  // Méthodes d'acceptation
  onAcceptAll(): void {
    if (this.isAccepting) return;
    
    // Ouvrir le modal de confirmation
    this.openAcceptAllConfirmation();
  }

  private openAcceptAllConfirmation(): void {
    const modalRef = this.modalService.open(ModalConfirmComponent, {
      centered: true,
      backdrop: 'static',
      keyboard: false
    });

    modalRef.componentInstance.title = 'Confirmation d\'acceptation';
    modalRef.componentInstance.message = 'Êtes-vous sûr de vouloir accepter tous les objectifs ?';
    modalRef.componentInstance.confirmText = 'Accepter tous';
    modalRef.componentInstance.cancelText = 'Annuler';
    modalRef.componentInstance.icon = 'pi pi-check-circle';
    modalRef.componentInstance.showCommentInput = true;
    modalRef.componentInstance.isLoading = this.isAccepting;

    modalRef.componentInstance.confirmAction.subscribe((comment: string) => {
      this.performAcceptAll(comment);
      modalRef.close();
    });

    modalRef.componentInstance.cancelAction?.subscribe(() => {
      console.log('Accept all modal cancelled');
      modalRef.close();
    });
  }

  private performAcceptAll(comment: string = ''): void {
    this.isAccepting = true;
    
    // Appeler l'API pour accepter tous les objectifs
    const payload = {
      apiEvalNumber: this.employee?.apiEvalNumber || `API-EVAL${this.employee?.employeeId}-${new Date().getFullYear()}`,
      acceptedComment: comment || 'J\'ai accepté tous les objectifs',
      canClose: false // canClose = false pour "Accepter tous"
    };
    
    this.halfwayCampaignUseCases.bulkAcceptObjectives(payload).subscribe({
      next: (response: any) => {
        console.log('Accept all response:', response);
        this.notificationService.success('Tous les objectifs ont été acceptés avec succès');
        this.loadCategories(); // Rafraîchir le tableau
        this.isAccepting = false;
      },
      error: (error: any) => {
        console.error('Error accepting objectives:', error);
        this.notificationService.error('Erreur lors de l\'acceptation des objectifs');
        this.isAccepting = false;
      }
    });
  }

  onAcceptApi(): void {
    if (this.isAcceptingApi) return;
    
    // Ouvrir le modal de confirmation
    this.openAcceptApiConfirmation();
  }

  private openAcceptApiConfirmation(): void {
    const modalRef = this.modalService.open(EvaluationAcceptModalComponent, {
      centered: true,
      backdrop: 'static',
      keyboard: false
    });

    modalRef.componentInstance.title = 'Évaluation et acceptation de l\'API';
    modalRef.componentInstance.message = 'Veuillez noter l\'évaluation avant d\'accepter l\'API. Cette action est irréversible.';
    modalRef.componentInstance.confirmText = 'Accepter l\'API';
    modalRef.componentInstance.cancelText = 'Annuler';
    modalRef.componentInstance.icon = 'pi pi-check-circle';
    modalRef.componentInstance.isLoading = this.isAcceptingApi;

    modalRef.componentInstance.confirm.subscribe((data: any) => {
      console.log('Modal confirmed with data:', data);
      this.performAcceptApi(data.comment, data.evaluationRatingByAgent, data.platformEvaluationRatingByAgent);
      modalRef.close();
    });

    modalRef.componentInstance.cancel.subscribe(() => {
      console.log('Modal cancelled');
      modalRef.close();
    });
  }

  private performAcceptApi(comment: string = '', evaluationRating: number = 0, platformRating: number = 0): void {
    this.isAcceptingApi = true;
    
    // Appeler l'API pour accepter l'API avec canClose = true
    const payload = {
      apiEvalNumber: this.employee?.apiEvalNumber || `API-EVAL${this.employee?.employeeId}-${new Date().getFullYear()}`,
      acceptedComment: comment || 'J\'ai accepté l\'API',
      evaluationRatingByAgent: evaluationRating,
      platformEvaluationRatingByAgent: platformRating,
      canClose: true // canClose = true pour "Accepter l'API"
    };
    
    this.halfwayCampaignUseCases.bulkAcceptObjectives(payload).subscribe({
      next: (response: any) => {
        console.log('Accept API response:', response);
        this.notificationService.success('L\'API a été acceptée avec succès');
        this.loadCategories(); // Rafraîchir le tableau
        this.isAcceptingApi = false;
      },
      error: (error: any) => {
        console.error('Error accepting API:', error);
        this.notificationService.error('Erreur lors de l\'acceptation de l\'API');
        this.isAcceptingApi = false;
      }
    });
  }

  private updateAcceptButtonVisibility(): void {
    // En mode évaluation (halfway-campaign), afficher les boutons si le statut est "completed"
    // En mode déclinaison, ce serait "reviewed"
    const isEvaluationMode = true; // halfway-campaign est toujours en mode évaluation
    const requiredStatus = isEvaluationMode ? 'completed' : 'reviewed';
    
    console.log('🔍 Halfway Campaign - Update Accept Button Visibility:', {
      stepperStatus: this.stepperStatus,
      isEvaluationMode,
      requiredStatus,
      showAcceptButton: this.stepperStatus === requiredStatus
    });
    
    this.showAcceptButton = this.stepperStatus === requiredStatus;
  }

  private showSuccessMessage(type: string, action: string): void {
    let message = '';
    
    switch (type) {
      case 'fix':
        message = action === 'fix-api' ? 'L\'API a été fixée avec succès' : 'Tous les objectifs ont été fixés avec succès';
        break;
      case 'review':
        message = action === 'review-api' ? 'L\'API a été révisée avec succès' : 'Tous les objectifs ont été révisés avec succès';
        break;
      case 'accept':
        message = action === 'accept-api' ? 'L\'API a été acceptée avec succès' : 'Tous les objectifs ont été acceptés avec succès';
        break;
      case 'validate':
        message = action === 'validate-api' ? 'L\'API a été validée avec succès' : 'Tous les objectifs ont été validés avec succès';
        break;
      case 'approve':
        message = action === 'approve-api' ? 'L\'API a été approuvée avec succès' : 'Tous les objectifs ont été approuvés avec succès';
        break;
      case 'evaluate':
        message = action === 'evaluate-api' ? 'L\'API a été évaluée avec succès' : 'Tous les objectifs ont été évalués avec succès';
        break;
      default:
        message = 'Opération effectuée avec succès';
    }
    
    this.notificationService.success(message);
  }

  // Méthodes pour la synthèse globale
  loadGlobalSynthesis(): void {
    console.log('=== DÉBUT loadGlobalSynthesis (Halfway) ===');
    
    // Forcer le rechargement en vidant d'abord les données existantes
    this.globalSynthesis = null;
    this.isLoadingSynthesis = true;
    
    // Utiliser la nouvelle API spécifique aux évaluations API
    const apiNumber = this.employee?.apiEvalNumber || this.employee?.eiaNumber || 'API-EVAL2109-2025';
    const typeEvaluation = 'normal'; // evaluation = normal
    
    // Ajouter un timestamp pour éviter le cache et forcer le rechargement
    const timestamp = Date.now();
    console.log(`Rechargement de la synthèse globale API à ${new Date(timestamp).toLocaleTimeString()}`);
    console.log(`API Number: ${apiNumber}, Type Evaluation: ${typeEvaluation}`);
    
    this.reportingUseCases.getApiGlobalSynthesis(apiNumber, typeEvaluation).subscribe({
      next: (response: any) => {
        console.log('=== RÉPONSE API REÇUE (Halfway) ===');
        this.globalSynthesis = response;
        this.isLoadingSynthesis = false;
        console.log('Synthèse globale API chargée:', response);
        console.log('=== FIN loadGlobalSynthesis (Halfway) ===');
      },
      error: (error) => {
        console.error('=== ERREUR API (Halfway) ===');
        console.error('Erreur lors du chargement de la synthèse globale API:', error);
        this.isLoadingSynthesis = false;
        this.notificationService.error('Erreur lors du chargement de la synthèse globale API');
        console.log('=== FIN loadGlobalSynthesis (Halfway - ERREUR) ===');
      }
    });
  }

  getTabTitle(tab: string): string {
    const titles: { [key: string]: string } = {
      'api': 'Objectifs API',
      'synthesis': 'Synthèse globale des évaluations'
    };
    return titles[tab] || tab;
  }
} 