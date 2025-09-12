import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ObjectivesTableComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-table/objectives-table.component';
import { CommonModule, Location } from '@angular/common';
import { StatisticsCardsComponent } from '@components/statistics-cards/statistics-cards.component';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { StorageService } from '@core/services/storage.service';
import { NotificationService } from '@core/services/notification.service';
import { ActionResolverService } from 'src/app/core/resolvers/action-resolver.service';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { ModalConfirmComponent } from '@components/modals/confirm/modal-confirm.component';
import { BulkEvaluationCompactModalComponent } from '@components/modals/bulk-evaluation-compact/bulk-evaluation-compact-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ViewContainerRef, ComponentRef } from '@angular/core';
import { ReportingUseCases } from 'src/app/application/use-cases/modules/reporting/reporting.usecases';
import { REPORTING_PROVIDERS } from '@domain/services/reporting/reporting.provider';
import { BadgeComponent } from '@components/badge/badge.component';
import { UserInfoCardComponent } from '@shared/component/user-info-card/user-info-card.component';

@Component({
  selector: 'app-employee-halfway-details',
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
  templateUrl: './employee-halfway-details.component.html',
  styleUrl: './employee-halfway-details.component.scss',
})
export class EmployeeHalfwayDetailsComponent implements OnInit {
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
  objectives: any[] = [];

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private location: Location,
    private apiVariations: ApiVariationsUseCases,
    private storageService: StorageService,
    private actionResolver: ActionResolverService,
    private modalService: NgbModal,
    private notificationService: NotificationService,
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
    this.connectedUser = await this.storageService.getData('user');
    if (this.employee) {
      this.loadCategories();
    }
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
    // Pour les campagnes API, créer une action personnalisée selon le mode
    if (this.isSimulationMode || this.currentMode === 'view') {
      // En mode simulation ou view, ne pas afficher de bouton d'action globale
      this.bulkActionButtons = [];
    } else {
      this.bulkActionButtons = [{
        label: 'Évaluer tous les objectifs',
        icon: 'pi pi-check',
        styleClass: 'btn btn-success btn-sm',
        action: 'evaluate-all-objectives'
      }];
    }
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
      case 'evaluate-all-objectives':
        // Ouvrir le modal de saisie des commentaires et justificatifs
        this.openBulkEvaluationModal();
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
      case 'evaluate-all-objectives': return 'evaluate';
      case 'fix-all-objectives': return 'fix';
      case 'fix-api': return 'fix';
      case 'review-all-objectives': return 'review';
      case 'review-api': return 'review';
      case 'validate-review-bulk': return 'review';
      case 'validate-all-objectives': return 'validate';
      case 'approve-all-objectives': return 'approve';
      default: return 'fix';
    }
  }

  confirmBulkAction(type: 'fix' | 'review' | 'accept' | 'validate' | 'approve' | 'simulate' | 'evaluate', comment: string = '', modalRef?: any, action?: string) {
    // Activer le loading sur le modal
    if (modalRef) {
      modalRef.componentInstance.isLoading = true;
    }

    const payload: any = {
      apiNumber: this.employee?.apiNumber,
      employeeId: this.employee?.employeeId,
      year: this.employee?.year
    };

    // Ajouter la propriété canClose pour les actions de fix et review
    if (type === 'fix') {
      payload.canClose = action === 'fix-api';
    } else if (type === 'review') {
      payload.canClose = action === 'review-api';
    }

    // Ajouter le commentaire au payload selon le type d'action
    if (type === 'validate' && comment) {
      payload.validatedComment = comment;
    } else if (type === 'approve' && comment) {
      payload.approvedComment = comment;
    } else if (type === 'review' && comment) {
      payload.reviewedComment = comment;
    }

    // Pour les actions de simulation et d'évaluation, utiliser les méthodes appropriées
    let actionObservable;
    if (type === 'simulate') {
      // Pour la simulation, utiliser fixAllObjectives temporairement
      actionObservable = this.apiVariations.fixAllObjectives(payload);
    } else if (type === 'evaluate') {
      // Pour l'évaluation, créer un FormData avec les données nécessaires
      const formData = new FormData();
      formData.append('completedComment', 'Évaluation complétée en masse');
      formData.append('completedJustificationComment', 'Justification pour l\'évaluation en masse');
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
        
        // Si c'est "Fixer tous les objectifs" ou "Revue en masse" (canClose = false), rafraîchir juste le tableau
        if ((type === 'fix' && action === 'fix-all-objectives') || (type === 'review' && action === 'review-all-objectives')) {
          // Rafraîchir les objectifs sans fermer la vue avec un petit délai
          setTimeout(() => {
            this.loadObjectives();
          }, 500);
        } else {
          // Pour "Fixer l'API", "Revue de l'API" et autres actions, naviguer vers la liste
          const currentType = this.getCurrentUserType();
          this.router.navigate([`/halfway-campaign/api/employee/${currentType}`]);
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

  openBulkEvaluationModal(): void {
    const modalComponentRef: ComponentRef<BulkEvaluationCompactModalComponent> = this.viewContainerRef.createComponent(BulkEvaluationCompactModalComponent);
    const modalElement = modalComponentRef.location.nativeElement;
    document.body.appendChild(modalElement);

    modalComponentRef.instance.confirm.subscribe((data: {
      completedComment: string;
      completedJustificationComment: string;
      completedJustificationDocument: File | null;
    }) => {
      this.performBulkEvaluation(data, modalComponentRef);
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
  }, modalRef: ComponentRef<BulkEvaluationCompactModalComponent>): void {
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
        // Recharger les données et revenir à la route précédente
        this.loadCategories();
        setTimeout(() => {
          this.location.back();
        }, 1000);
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
} 