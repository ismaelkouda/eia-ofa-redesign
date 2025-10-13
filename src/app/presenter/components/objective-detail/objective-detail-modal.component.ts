import { Component, Input, OnInit, OnChanges, SimpleChanges, ViewChild, Output, EventEmitter, Injector } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ObjectiveDetailComponent } from '@components/objective-detail/objective-detail.component';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { FinalCampaignUseCases } from '@application/use-cases/modules/final-campaign/final-campaign.usecases';
import { HalfwayCampaignUseCases } from '@application/use-cases/modules/halfway-campaign/halfway-campaign.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { FINAL_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/final-campaign/final-campaign-repository.token';
import { HALFWAY_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/halfway-campaign/halfway-campaign-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { FinalCampaignRepositoryImpl } from '@data/repositories/modules/final-campaign/final-campaign.repository.impl';
import { HalfwayCampaignRepositoryImpl } from '@data/repositories/modules/halfway-campaign/halfway-campaign.repository.impl';
import { SaveAchievementsRequest, OkrAchievement } from '@core/interfaces/achievements.interface';
import { CommonModule } from '@angular/common';
import { ModalConfirmComponent } from '@components/modals/confirm/modal-confirm.component';
import { NotificationService } from '@core/services/notification.service';
import { StorageService } from '@core/services/storage.service';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-objective-detail-modal',
  template: `
    <div
      class="modal-header bg-success text-white d-flex flex-column position-relative"
    >
      <div class="d-flex justify-content-between align-items-center w-100">
        <h4 class="modal-title text-uppercase text-white fw-bold m-0 flex-grow-1">
          {{ modalTitle }}
        </h4>

        <div class="campaign-title-wrapper mx-5">
          <span class="campaign-title"> {{ getModuleName() }} {{ annee }} </span>
        </div>

        <button
          type="button"
          class="btn-close btn-close-white flex-shrink-0 ms-4"
          aria-label="Close"
          (click)="onCancel()"
        ></button>
      </div>
    </div>

    <div class="modal-body p-0">
      <app-objective-detail
        [mode]="mode"
        [objective]="objective"
        [employee]="employee"
        [category]="category"
        [isSirView]="isSirView"
        [context]="context"
        [quarter]="quarter"
        [strategicAxisUniqId]="strategicAxisUniqId"
      ></app-objective-detail>
    </div>

    @if (showActionButtons) {
      <div class="modal-footer d-flex justify-content-end align-items-center px-4 py-3">
        <div *ngIf="(!objectiveDetailComponent?.isFormValid && (isSaving || isUpdating))" class="alert alert-danger w-100 mb-2 position-absolute top-0 start-0">
          @if (mode === 'create') {
            Merci de remplir tous les champs obligatoires (Description, Cible, Délai, Indicateurs).
          } @else {
            Merci de remplir tous les champs obligatoires, d'ajouter au moins un OKR et de définir au moins un critère d'évaluation.
          }
        </div>
        <div class="d-flex gap-3">
          <button 
            type="button" 
            class="btn btn-outline-secondary" 
            (click)="onCancel()"
            [disabled]="isSaving || isUpdating || isFixingAll || isAccepting || isApproving || isValidatingReview"
          >
            <i class="pi pi-times me-1"></i> Fermer
          </button>
          <button 
            *ngIf="mode === 'create' || mode === 'fix'" 
            type="button" 
            class="btn btn-success" 
            (click)="onSave()"
            [disabled]="isSaving || !objectiveDetailComponent?.isFormValid || !isParentObjectiveSelected"
          >
            <span *ngIf="isSaving" class="spinner-border spinner-border-sm me-1"></span>
            <i class="pi pi-check me-1"></i> Enregistrer
          </button>
          <button 
            *ngIf="mode === 'edit'" 
            type="button" 
            class="btn btn-primary" 
            (click)="onUpdate()"
            [disabled]="isUpdating || !objectiveDetailComponent?.isFormValid || !isParentObjectiveSelected || (actionTitle && actionTitle.includes('Valider la revue') && (!objectiveDetailComponent?.comment || objectiveDetailComponent?.comment?.trim() === ''))"
          >
            <span *ngIf="isUpdating" class="spinner-border spinner-border-sm me-1"></span>
            <i class="pi pi-save me-1"></i> {{ actionTitle && actionTitle.includes('Valider la revue') ? 'Valider la revue' : 'Modifier' }}
          </button>
          <button 
            *ngIf="mode === 'fixAll'" 
            type="button" 
            class="btn btn-warning" 
            (click)="openConfirmFixAll()"
            [disabled]="isFixingAll"
          >
            <span *ngIf="isFixingAll" class="spinner-border spinner-border-sm me-1"></span>
            <i class="pi pi-cog me-1"></i> Fixer tous les objectifs
          </button>
          <button
            *ngIf="mode === 'comment'"
            type="button"
            class="btn btn-success"
            (click)="onValidateComment()"
          >
            <i class="pi pi-check me-1"></i> Valider
          </button>
          <button
            *ngIf="mode === 'accept'"
            type="button"
            class="btn btn-success"
            (click)="onAcceptObjective()"
            [disabled]="(context === 'evaluation' ? false : (!objectiveDetailComponent?.comment || objectiveDetailComponent?.comment?.trim() === '')) || isAccepting"
          >
            <span *ngIf="isAccepting" class="spinner-border spinner-border-sm me-1"></span>
            <i class="pi pi-thumbs-up me-1"></i> Accepter
          </button>
          <button
            *ngIf="mode === 'approve'"
            type="button"
            class="btn btn-success"
            (click)="onApproveObjective()"
            [disabled]="(context === 'evaluation' ? false : (!objectiveDetailComponent?.comment || objectiveDetailComponent?.comment?.trim() === '')) || isApproving"
          >
            <span *ngIf="isApproving" class="spinner-border spinner-border-sm me-1"></span>
            <i class="pi pi-check-circle me-1"></i> Approuver
          </button>
          <button
            *ngIf="mode === 'validateReview'"
            type="button"
            class="btn btn-success"
            (click)="onValidateReview()"
            [disabled]="!objectiveDetailComponent?.comment || objectiveDetailComponent?.comment?.trim() === '' || isValidatingReview"
          >
            <span *ngIf="isValidatingReview" class="spinner-border spinner-border-sm me-1"></span>
            <i class="pi pi-check me-1"></i> Valider la revue
          </button>
          <button
            *ngIf="mode === 'validate'"
            type="button"
            class="btn btn-success"
            (click)="onValidateObjective()"
            [disabled]="(!objectiveDetailComponent?.comment || objectiveDetailComponent?.comment?.trim() === '') || isValidating"
          >
            <span *ngIf="isValidating" class="spinner-border spinner-border-sm me-1"></span>
            <i class="pi pi-check me-1"></i> Valider
          </button>
          <button
            *ngIf="isBulkAction"
            type="button"
            class="btn btn-success"
            (click)="onBulkValidate()"
            [disabled]="!objectiveDetailComponent?.comment || objectiveDetailComponent?.comment?.trim() === '' || isBulkProcessing"
          >
            <span *ngIf="isBulkProcessing" class="spinner-border spinner-border-sm me-1"></span>
            <i class="pi pi-check me-1"></i> Valider
          </button>
          <button
            *ngIf="mode === 'define-achievements'"
            type="button"
            class="btn btn-success px-4"
            (click)="onSaveAchievements()"
            [disabled]="isSavingAchievements || !hasAnyAchievement()"
          >
            <span *ngIf="isSavingAchievements" class="spinner-border spinner-border-sm me-2"></span>
            <i class="pi pi-save me-2"></i> Enregistrer les réalisations
          </button>
          <button
            *ngIf="mode === 'evaluate'"
            type="button"
            class="btn btn-success px-4"
            (click)="onSaveEvaluation()"
            [disabled]="isSavingEvaluation || !hasEvaluationData()"
          >
            <span *ngIf="isSavingEvaluation" class="spinner-border spinner-border-sm me-2"></span>
            <i class="pi pi-save me-2"></i> Enregistrer l'évaluation
          </button>
          <button
            *ngIf="mode === 'simulate'"
            type="button"
            class="btn btn-success px-4"
            (click)="onSaveEvaluation()"
            [disabled]="isSavingEvaluation || !hasEvaluationData()"
          >
            <span *ngIf="isSavingEvaluation" class="spinner-border spinner-border-sm me-2"></span>
            <i class="pi pi-save me-2"></i> Enregistrer la simulation
          </button>
          <button
            *ngIf="mode === 'submitted'"
            type="button"
            class="btn btn-success px-4"
            (click)="onSaveEvaluation()"
            [disabled]="isSavingEvaluation || !hasEvaluationData()"
          >
            <span *ngIf="isSavingEvaluation" class="spinner-border spinner-border-sm me-2"></span>
            <i class="pi pi-save me-2"></i> Enregistrer l'auto-évaluation
          </button>
        </div>
      </div>
    }
  `,
  styles: [
    `
      ::ng-deep .modal-dialog {
        width: 100vw;
        height: 100vh;
        margin: 0;
        max-width: 100vw;
      }

      ::ng-deep .modal-content {
        height: 100%;
        border-radius: 0;
        display: flex;
        flex-direction: column;
      }

      ::ng-deep .modal-body {
        height: auto;
        padding: 0;
        overflow-y: auto;
        flex: 1;
        padding-bottom: 80px;
      }
      
      // Optimisation pour la vue SIR
      ::ng-deep .modal-dialog.sir-view {
        max-width: 1200px;
        width: 90vw;
        margin: 1vh auto;
        height: auto;
        max-height: 90vh;
      }
      
      ::ng-deep .modal-content.sir-view {
        height: auto;
        max-height: 90vh;
        border-radius: 8px;
        display: flex;
        flex-direction: column;
      }
      
      ::ng-deep .modal-body.sir-view {
        height: auto;
        max-height: calc(90vh - 120px);
        overflow-y: auto;
        flex: 1;
      }

      .fw-800 {
        font-weight: 800;
      }

      .modal-title {
        letter-spacing: 0.5px;
        font-variant: small-caps;
      }

      .campaign-title {
        letter-spacing: 0.5px;
        text-transform: uppercase;
      }

      .campaign-title-wrapper {
        z-index: 1;
        pointer-events: none;
        flex-shrink: 0;
        margin: 0 auto;
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
      }

      .campaign-title {
        font-size: 1.1rem;
        font-weight: 700;
        padding: 0.25rem 0.75rem;
        border: 2px solid #fff;
        border-radius: 25px;
        color: #fff;
        background: rgba(255, 255, 255, 0.1);
        white-space: nowrap;
        display: inline-block;
      }

      .btn-close-white {
        filter: invert(1) grayscale(100%) brightness(200%);
        opacity: 1;
        flex-shrink: 0;
        margin-left: 1.5rem;

        &:hover,
        &:focus {
          opacity: 0.8;
        }
      }

      // Styles pour le footer du modal
      ::ng-deep .modal-footer {
        border-top: 1px solid #dee2e6;
        background: #f8f9fa;
        min-height: 70px;
        position: sticky;
        bottom: 0;
        z-index: 10;
        flex-shrink: 0;
        
        .btn {
          min-width: 120px;
          font-weight: 600;
          border-radius: 6px;
          transition: all 0.3s ease;
          
          &:hover {
            transform: translateY(-1px);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
          }
        }
        
        .btn-success {
          background: #28a745;
          border-color: #28a745;
          
          &:hover:not(:disabled) {
            background: #218838;
            border-color: #1e7e34;
          }
          
          &:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }
        }
        
        .btn-outline-secondary {
          color: #6c757d;
          border-color: #6c757d;
          
          &:hover:not(:disabled) {
            background: #6c757d;
            border-color: #6c757d;
            color: white;
          }
        }
      }
    `,
  ],
  standalone: true,
  imports: [ObjectiveDetailComponent, CommonModule, ModalConfirmComponent],
  providers: [
    ApiVariationsUseCases,
    FinalCampaignUseCases,
    HalfwayCampaignUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
    { provide: FINAL_CAMPAIGN_REPOSITORY, useClass: FinalCampaignRepositoryImpl },
    { provide: HALFWAY_CAMPAIGN_REPOSITORY, useClass: HalfwayCampaignRepositoryImpl }
  ],
})
export class ObjectiveDetailModalComponent implements OnInit, OnChanges {
  @Input() mode: 'view' | 'create' | 'edit' | 'comment' | 'fixAll' | 'fix' | 'accept' | 'approve' | 'validateReview' | 'validate' | 'define-achievements' | 'evaluate' | 'simulate' | 'submitted' = 'view';
  @Input() objective: any;
  @Input() category: any;
  @Input() employee: any;
  @Input() actionTitle?: string;
  @Input() isBulkAction: boolean = false;
  @Input() isBulkLoading: boolean = false;
  @Input() context: 'evaluation' | 'declination' = 'evaluation'; // Nouveau: contexte pour différencier évaluation vs déclinaison
  @Input() isSirView: boolean = false;
  @Input() quarter: string = 'q1';
  @Input() canClose: boolean = false; // Nouveau: propriété pour déterminer si l'API peut être fermée
  @Input() strategicAxisUniqId: string = ''; // ID de l'axe stratégique pour récupérer les objectifs parents
  @Output() bulkActionConfirmed = new EventEmitter<string>();
  public annee: string = '2025';
  
  @ViewChild(ObjectiveDetailComponent) objectiveDetailComponent!: ObjectiveDetailComponent;

  isSaving = false;
  isUpdating = false;
  isFixingAll = false;
  isAccepting = false;
  isApproving = false;
  isValidatingReview = false;
  isValidating = false;
  isBulkProcessing = false;
  showConfirm = false;
  comment: string = '';

  // Propriétés pour le mode define-achievements
  okrAchievements: any[] = [];
  isSavingAchievements = false;

  // Propriétés pour le mode evaluate
  isSavingEvaluation = false;

  @Output() refreshList = new EventEmitter<void>();

  constructor(
    public activeModal: NgbActiveModal,
    private apiVariationsUseCases: ApiVariationsUseCases,
    private finalCampaignUseCases: FinalCampaignUseCases,
    private halfwayCampaignUseCases: HalfwayCampaignUseCases,
    private notificationService: NotificationService,
    private modalService: NgbModal,
    private router: Router,
    private injector: Injector,
    private storageService: StorageService
  ) {
    // Détecter le contexte selon l'URL
    this.detectContext();
  }

  private detectContext(): void {
    const currentPath = window.location.pathname;

    // Logique de détection du contexte
    if (currentPath.includes('/eia/')) {
      // Si l'URL contient '/eia/', c'est le contexte évaluation
      this.context = 'evaluation';
    } else if (currentPath.includes('api-variations')) {
      // Si l'URL contient 'api-variations', c'est toujours le contexte déclinaison
      this.context = 'declination';
    } else if (currentPath.includes('/api/')) {
      // Pour les campagnes (final-campaign/api/ ou halfway-campaign/api/), 
      // le contexte est toujours "evaluation" car on est dans le contexte API
      this.context = 'evaluation';
    }
  }

  ngOnInit(): void {
    this.updateAnnee();
    // Récupérer les données de l'objectif avec le bon contexte
    this.loadObjectiveWithContext();
    if (this.mode === 'define-achievements') {
      // Attendre un peu pour que l'objectif soit bien défini
      setTimeout(() => {
        this.initializeOkrAchievements();
      }, 100);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['objective'] && changes['objective'].currentValue) {
      this.updateAnnee();
      // Récupérer les données de l'objectif avec le bon contexte
      this.loadObjectiveWithContext();
      if (this.mode === 'define-achievements') {
        // Attendre un peu pour que l'objectif soit bien défini
        setTimeout(() => {
          this.initializeOkrAchievements();
        }, 100);
      }
    }
  }

  private updateAnnee(): void {
    if (this.objective && this.objective.year) {
      this.annee = this.objective.year.toString();
    } else {
      this.annee = new Date().getFullYear().toString();
    }
  }

  private loadObjectiveWithContext(): void {
    if (!this.objective?.objectiveCode) return;

    // Vérifier si l'objectif a déjà des données complètes selon le contexte
    const currentPath = window.location.pathname;
    const isApiAnnuel = currentPath.includes('/api/') && !currentPath.includes('api-variations');
    const isDeclinaison = currentPath.includes('api-variations') || this.context === 'declination';
    
    let hasCompleteData = false;
    
    // Si on est en mode 'view' et qu'on a déjà des données, ne pas recharger
    if (this.mode === 'view' && this.objective && Object.keys(this.objective).length > 0) {
      hasCompleteData = true;
    } else if (isDeclinaison) {
      // En déclinaison, vérifier si on a déjà les données de déclinaison
      hasCompleteData = this.objective.reviewedComment !== undefined;
    } else if (isApiAnnuel) {
      // En API Annuel, vérifier si on a déjà les données d'évaluation
      hasCompleteData = this.objective.completedComment !== undefined || 
                       this.objective.submittedComment !== undefined ||
                       this.objective.acceptedComment !== undefined ||
                       this.objective.validatedComment !== undefined ||
                       this.objective.approvedComment !== undefined;
    } else {
      // Pour les autres contextes, vérifier les données générales
      hasCompleteData = this.objective.completedComment !== undefined || 
                       this.objective.submittedComment !== undefined ||
                       this.objective.reviewedComment !== undefined;
    }

    if (hasCompleteData) {
      // L'objectif a déjà des données complètes pour ce contexte, ne pas faire d'appel API supplémentaire
      return;
    }

    // Déterminer le contexte d'évaluation
    const evaluationContext = this.determineEvaluationContext();
    // Déterminer quel service utiliser selon le contexte
    const isFinalCampaign = currentPath.includes('/final-campaign/');
    const isHalfwayCampaign = currentPath.includes('/halfway-campaign/');

    let objectiveObservable;

    // Choisir l'endpoint selon le contexte
    if (this.context === 'declination') {
      // En mode déclinaison, utiliser l'endpoint goal-setting (uniquement via ApiVariationsUseCases)
      objectiveObservable = this.apiVariationsUseCases.findOne(this.objective.objectiveCode);
    } else {
      // En mode évaluation, utiliser l'endpoint ipa-evaluations
      if (isFinalCampaign) {
        objectiveObservable = this.finalCampaignUseCases.findOneForEvaluation(this.objective.objectiveCode, evaluationContext);
      } else if (isHalfwayCampaign) {
        objectiveObservable = this.halfwayCampaignUseCases.findOneForEvaluation(this.objective.objectiveCode, evaluationContext);
      } else {
        objectiveObservable = this.apiVariationsUseCases.findOneForEvaluation(this.objective.objectiveCode, evaluationContext);
      }
    }

    // Récupérer les données de l'objectif avec le bon contexte
    objectiveObservable.subscribe({
      next: (objectiveData: any) => {
        // Extraire les données de l'objectif (peut être dans .data ou directement)
        const actualObjectiveData = objectiveData?.data || objectiveData;
        // Mettre à jour l'objectif avec les données récupérées
        this.objective = { ...this.objective, ...actualObjectiveData };
        
        // Extraire les informations de l'employé si elles existent
        if (actualObjectiveData.employee) {
          this.employee = actualObjectiveData.employee;
        }
        
        // Récupérer le commentaire selon le type d'évaluation
        this.extractCommentByEvaluationType(actualObjectiveData, evaluationContext);
        
      },
      error: (error: any) => {
        console.error('❌ Error loading objective data:', error);
        // En cas d'erreur, garder les données existantes
      }
    });
  }

  get modalTitle(): string {
    const code = this.objective?.objectiveCode || this.objective?.reference || '';
    const codeDisplay = code ? ` - ${code}` : '';
    const moduleName = this.getModuleName();
    
    // Si actionTitle est défini, l'utiliser (il contient déjà le code)
    if (this.actionTitle) {
      return this.actionTitle;
    }
    
    // Titres dynamiques selon le module et le mode
    const getActionTitle = (action: string): string => {
      return `${action} l'objectif${codeDisplay}`;
    };
    
    // Pour la vue SIR, simplifier le titre
    if (this.isSirView) {
      switch (this.mode) {
        case 'view':
          return `Détails de l'objectif${codeDisplay}`;
        case 'create':
          return 'Nouvel objectif SIR';
        case 'edit':
          return getActionTitle('Modifier');
        case 'fix':
          return getActionTitle('Corriger');
        case 'comment':
          return getActionTitle('Commenter');
        case 'accept':
          return getActionTitle('Accepter');
        case 'approve':
          return getActionTitle('Approuver');
        case 'validateReview':
          return getActionTitle('Valider la revue');
        case 'validate':
          return getActionTitle('Valider');
        case 'define-achievements':
          return `Définition des réalisations ${this.getQuarterLabel()}${codeDisplay}`;
        case 'evaluate':
          return getActionTitle('Évaluer');
        case 'simulate':
          return getActionTitle('Simuler l\'évaluation');
        case 'submitted':
          return getActionTitle('Auto-évaluation');
        default:
          return `Détails de l'objectif${codeDisplay}`;
      }
    }
    
    // Pour les autres vues, titres selon le module
    switch (this.mode) {
      case 'fix':
        return getActionTitle('Corriger');
      case 'edit':
        return getActionTitle('Modifier');
      case 'create':
        return 'Création d\'un objectif';
      case 'view':
        return `Détails de l'objectif${codeDisplay}`;
      case 'comment':
        return getActionTitle('Commenter');
      case 'accept':
        return getActionTitle('Accepter');
      case 'approve':
        return getActionTitle('Approuver');
      case 'validateReview':
        return getActionTitle('Valider la revue');
      case 'validate':
        return getActionTitle('Valider');
      case 'define-achievements':
        return `Définition des réalisations ${this.getQuarterLabel()}${codeDisplay}`;
      case 'evaluate':
        return getActionTitle('Évaluer');
      case 'simulate':
        return getActionTitle('Simuler l\'évaluation');
      case 'submitted':
        return getActionTitle('Auto-évaluation');
      default:
        return `Détails de l'objectif${codeDisplay}`;
    }
  }

  get showActionButtons(): boolean {
    return this.mode === 'edit' || this.mode === 'comment' || this.mode === 'create' || this.mode === 'fixAll' || this.mode === 'fix' || this.mode === 'accept' || this.mode === 'approve' || this.mode === 'validateReview' || this.mode === 'validate' || this.mode === 'define-achievements' || this.mode === 'evaluate' || this.mode === 'simulate' || this.mode === 'submitted';
  }

  get isParentObjectiveSelected(): boolean {
    return this.objectiveDetailComponent?.isParentObjectiveSelected ?? false;
  }

  onSave(): void {
    if (this.mode !== 'create' && this.mode !== 'fix') return;
    this.isSaving = true;
    const smart = this.objectiveDetailComponent.smartDefinition;
    const parent = this.objectiveDetailComponent.selectedParentObjective;
    const okrArray = this.objectiveDetailComponent.okrArray;
    const levelsOfAchievementArray = this.objectiveDetailComponent.levelsOfAchievementArray;
    const supportingDocument = this.objectiveDetailComponent.supportingDocument;
    let type = 'direction';
    if (this.category?.key) {
      type = this.category.key;
    } else if (this.category?.type) {
      type = this.category.type;
    }
    const formData = new FormData();
    formData.append('description', smart.description || '');
    formData.append('target', smart.cible || '');
    formData.append('deadline', this.objectiveDetailComponent.deadlineForAPI);
    formData.append('indicator', smart.indicateurs || '');
    formData.append('employeeId', this.employee?.employeeId || '');
    formData.append('strategicAxisUniqId', this.category?.uniqId || '');
    formData.append('parentObjectiveCode', parent?.value || '');
    formData.append('type', type);
    formData.append('okrArray', JSON.stringify(okrArray));
    formData.append('levelsOfAchievementArray', JSON.stringify(levelsOfAchievementArray));
    formData.append('isEvaluated', 'true');
    if (supportingDocument) {
      formData.append('supportingDocument', supportingDocument);
    }
    const code = this.objective?.objectiveCode;
    
    if (this.mode === 'fix') {
      this.apiVariationsUseCases.fixObjective(code, formData)
        .subscribe({
          next: () => {
            this.isSaving = false;
            this.notificationService.success('Objectif fixé avec succès');
            this.activeModal.close(true);
            this.refreshList.emit();
          },
          error: () => { this.isSaving = false; }
        });
    } else {
      this.apiVariationsUseCases.create(formData)
        .subscribe({
          next: () => {
            this.isSaving = false;
            this.notificationService.success('Objectif créé avec succès');
            this.activeModal.close(true);
            this.refreshList.emit();
          },
          error: () => { this.isSaving = false; }
        });
    }
  }

  onUpdate(): void {
    this.isUpdating = true;
    const smart = this.objectiveDetailComponent.smartDefinition;
    const parent = this.objectiveDetailComponent.selectedParentObjective;
    const okrArray = this.objectiveDetailComponent.okrArray;
    const levelsOfAchievementArray = this.objectiveDetailComponent.levelsOfAchievementArray;
    const supportingDocument = this.objectiveDetailComponent.supportingDocument;
    const comment = this.objectiveDetailComponent?.comment;
    
    let type = 'direction';
    if (this.category?.key) {
      type = this.category.key;
    } else if (this.category?.type) {
      type = this.category.type;
    }
    const code = this.objective?.objectiveCode;
    const formData = new FormData();
    formData.append('description', smart.description || '');
    formData.append('target', smart.cible || '');
    formData.append('deadline', this.objectiveDetailComponent.deadlineForAPI);
    formData.append('indicator', smart.indicateurs || '');
    formData.append('employeeId', this.employee?.employeeId || '');
    formData.append('strategicAxisUniqId', this.category?.uniqId || '');
    formData.append('parentObjectiveCode', parent?.value || '');
    formData.append('type', type);
    formData.append('okrArray', JSON.stringify(okrArray));
    formData.append('levelsOfAchievementArray', JSON.stringify(levelsOfAchievementArray));
    formData.append('isEvaluated', 'true');
    if (supportingDocument) {
      formData.append('supportingDocument', supportingDocument);
    }
    
    if (this.actionTitle && this.actionTitle.includes('Valider la revue')) {
      if (!comment || comment.trim() === '') {
        this.isUpdating = false;
        this.notificationService.error('Veuillez ajouter un commentaire pour la validation de la revue');
        return;
      }
      
      const reviewPayload = new FormData();
      reviewPayload.append('description', smart.description || '');
      reviewPayload.append('target', smart.cible || '');
      reviewPayload.append('deadline', this.objectiveDetailComponent.deadlineForAPI);
      reviewPayload.append('indicator', smart.indicateurs || '');
      reviewPayload.append('employeeId', this.employee?.employeeId || '');
      reviewPayload.append('strategicAxisUniqId', this.category?.uniqId || '');
      reviewPayload.append('parentObjectiveCode', parent?.value || '');
      reviewPayload.append('type', type);
      reviewPayload.append('okrArray', JSON.stringify(okrArray));
      reviewPayload.append('levelsOfAchievementArray', JSON.stringify(levelsOfAchievementArray));
      reviewPayload.append('isEvaluated', 'true');
      reviewPayload.append('reviewedComment', comment);
      if (supportingDocument) {
        reviewPayload.append('supportingDocument', supportingDocument);
      }
      
      this.apiVariationsUseCases.reviewObjective(code, reviewPayload)
        .subscribe({
          next: () => {
            this.isUpdating = false;
            this.notificationService.success('Revue de l\'objectif validée avec succès');
            this.activeModal.close({ success: true });
            this.refreshList.emit();
          },
          error: (error) => {
            this.isUpdating = false;
            console.error('Erreur lors de la validation de la revue:', error);
          }
        });
    } else {
      if (comment && comment.trim() !== '') {
        formData.append('reviewedComment', comment);
      }
      
      this.apiVariationsUseCases.updateObjective(code, formData)
        .subscribe({
          next: () => {
            this.isUpdating = false;
            this.notificationService.success('Objectif modifié avec succès');
            this.activeModal.close('updated');
            this.refreshList.emit();
          },
          error: () => { this.isUpdating = false; }
        });
    }
  }

  onCancel(): void {
    this.activeModal.dismiss();
  }

  onValidateComment(): void {
    this.showConfirm = true;
  }

  onCancelConfirm(): void {
    this.showConfirm = false;
  }

  onConfirmValidate(): void {
    this.activeModal.close({ comment: this.comment });
  }

  onAcceptObjective(): void {
    // Pour le contexte évaluation, le commentaire sera saisi dans le SweetAlert
    if (this.context === 'evaluation') {
      this.acceptWithSweetAlertInput();
      return;
    }

    // Pour les autres contextes, utiliser le commentaire du modal
    const comment = this.objectiveDetailComponent?.comment;
    if (!comment || comment.trim() === '') {
      return;
    }

    if (this.isBulkAction) {
      this.isBulkProcessing = true;
      this.activeModal.close({ 
        action: 'accept', 
        comment: comment,
        objectiveCode: this.objective?.objectiveCode 
      });
    } else {
      this.acceptWithComment(comment);
    }
  }

  private acceptWithSweetAlertInput(): void {
    Swal.fire({
      title: 'Accepter l\'objectif',
      text: 'Veuillez saisir un commentaire pour l\'acceptation :',
      input: 'textarea',
      inputPlaceholder: 'Saisir votre commentaire...',
      inputValidator: (value) => {
        if (!value || value.trim() === '') {
          return 'Le commentaire est obligatoire !';
        }
        return null;
      },
      showCancelButton: true,
      confirmButtonColor: '#28a745',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Accepter',
      cancelButtonText: 'Annuler',
      reverseButtons: true,
      allowOutsideClick: false
    }).then((result) => {
      if (result.isConfirmed) {
        this.executeAcceptWithComment(result.value);
      }
    });
  }

  private executeAcceptWithComment(comment: string): void {
    this.isAccepting = true;
    const objectiveCode = this.objective?.objectiveCode || this.objective?.apiEvalNumber;
    const payload = {
      acceptedComment: comment
    };
    this.apiVariationsUseCases.acceptEvaluation(objectiveCode, payload, this.context).subscribe({
      next: (response) => {
        this.isAccepting = false;
        this.notificationService.success('Objectif accepté avec succès');
        this.activeModal.close({ success: true });
        this.refreshList.emit();
      },
      error: (error) => {
        this.isAccepting = false;
        this.notificationService.error('Erreur lors de l\'acceptation de l\'objectif');
        // Le modal reste ouvert en cas d'erreur - ne pas appeler activeModal.close()
      }
    });
  }

  private acceptWithComment(comment: string): void {
    Swal.fire({
      title: 'Confirmation',
      text: 'Êtes-vous sûr de vouloir accepter cet objectif ?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#28a745',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Oui, accepter',
      cancelButtonText: 'Annuler',
      reverseButtons: true,
      allowOutsideClick: false
    }).then((result) => {
      if (result.isConfirmed) {
        this.executeAcceptWithComment(comment);
      }
    });
  }

  onApproveObjective(): void {
    const comment = this.objectiveDetailComponent?.comment;
    
    // Pour le contexte évaluation, le commentaire n'est pas obligatoire
    if (this.context !== 'evaluation' && (!comment || comment.trim() === '')) {
      return;
    }

    if (this.isBulkAction) {

      this.isBulkProcessing = true;
      this.activeModal.close({ 
        action: 'approve', 
        comment: comment,
        objectiveCode: this.objective?.objectiveCode 
      });
    } else {

      this.isApproving = true;
      Swal.fire({
        title: 'Confirmation',
        text: 'Êtes-vous sûr de vouloir approuver cet objectif ?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#28a745',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Oui, approuver',
        cancelButtonText: 'Annuler',
        reverseButtons: true,
        showLoaderOnConfirm: true,
        preConfirm: () => {
          // Pour le contexte évaluation, utiliser l'API spécifique avec approvedComment
          if (this.context === 'evaluation') {
            const payload = {
              approvedComment: comment || '' // Commentaire optionnel pour l'évaluation
            };
            
            return this.apiVariationsUseCases.approveObjectiveEvaluation(this.objective?.objectiveCode, payload).toPromise()
              .then(() => {
                return { success: true };
              })
              .catch((error) => {
                console.error('Erreur lors de l\'approbation de l\'objectif (évaluation):', error);
                throw error;
              });
          } else {
            // Pour le contexte déclinaison, utiliser l'API classique
            const payload = {
              apiNumber: this.objective?.objectiveCode,
              employeeId: this.employee?.employeeId || this.employee?.matricule,
              year: this.objective?.year,
              approvedComment: comment
            };
            
            return this.apiVariationsUseCases.approveObjective(this.objective?.objectiveCode, payload).toPromise()
              .then(() => {
                return { success: true };
              })
              .catch((error) => {
                console.error('Erreur lors de l\'approbation de l\'objectif (déclinaison):', error);
                throw error;
              });
          }
        },
        allowOutsideClick: () => !Swal.isLoading()
      }).then((result) => {
        this.isApproving = false;
        if (result.isConfirmed && result.value?.success) {
          this.notificationService.success('Objectif approuvé avec succès');
          this.activeModal.close({ success: true });
          this.refreshList.emit();
        }
      }).catch((error) => {
        this.isApproving = false;
        console.error('Erreur lors de l\'approbation:', error);
      });
    }
  }

  onValidateReview(): void {
    const comment = this.objectiveDetailComponent?.comment;
    if (!comment || comment.trim() === '') {
      return;
    }

    if (this.isBulkAction) {

      this.isBulkProcessing = true;
      this.activeModal.close({ 
        action: 'validateReview', 
        comment: comment,
        objectiveCode: this.objective?.objectiveCode 
      });
    } else {

      this.isValidatingReview = true;
      Swal.fire({
        title: 'Confirmation',
        text: 'Êtes-vous sûr de vouloir valider la revue de cet objectif ?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#28a745',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Oui, valider',
        cancelButtonText: 'Annuler',
        reverseButtons: true,
        showLoaderOnConfirm: true,
        preConfirm: () => {
          // Récupérer toutes les informations du formulaire comme dans onUpdate()
          const smart = this.objectiveDetailComponent.smartDefinition;
          const parent = this.objectiveDetailComponent.selectedParentObjective;
          const okrArray = this.objectiveDetailComponent.okrArray;
          const levelsOfAchievementArray = this.objectiveDetailComponent.levelsOfAchievementArray;
          const supportingDocument = this.objectiveDetailComponent.supportingDocument;
          let type = 'direction';
          if (this.category?.key) {
            type = this.category.key;
          } else if (this.category?.type) {
            type = this.category.type;
          }
          
          const reviewPayload = new FormData();
          reviewPayload.append('description', smart.description || '');
          reviewPayload.append('target', smart.cible || '');
          reviewPayload.append('deadline', this.objectiveDetailComponent.deadlineForAPI);
          reviewPayload.append('indicator', smart.indicateurs || '');
          reviewPayload.append('employeeId', this.employee?.employeeId || '');
          reviewPayload.append('strategicAxisUniqId', this.category?.uniqId || '');
          reviewPayload.append('parentObjectiveCode', parent?.value || '');
          reviewPayload.append('type', type);
          reviewPayload.append('okrArray', JSON.stringify(okrArray));
          reviewPayload.append('levelsOfAchievementArray', JSON.stringify(levelsOfAchievementArray));
          reviewPayload.append('isEvaluated', 'true');
          reviewPayload.append('reviewedComment', comment);
          if (supportingDocument) {
            reviewPayload.append('supportingDocument', supportingDocument);
          }
          
          return this.apiVariationsUseCases.reviewObjective(this.objective?.objectiveCode, reviewPayload).toPromise()
            .then(() => {
              return { success: true };
            })
            .catch((error) => {
              console.error('Erreur lors de la validation de la revue:', error);
              throw error;
            });
        },
        allowOutsideClick: () => !Swal.isLoading()
      }).then((result) => {
        this.isValidatingReview = false;
        if (result.isConfirmed && result.value?.success) {
          this.notificationService.success('Revue de l\'objectif validée avec succès');
          this.activeModal.close({ success: true });
          this.refreshList.emit();
        }
      }).catch((error) => {
        this.isValidatingReview = false;
        console.error('Erreur lors de la validation de la revue:', error);
      });
    }
  }

  openConfirmFixAll() {
    Swal.fire({
      title: 'Confirmation',
      text: 'Voulez-vous vraiment fixer tous les objectifs ?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ffc107',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Oui, fixer',
      cancelButtonText: 'Annuler',
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {
        this.onFixAllObjectives();
      }
    });
  }

  onFixAllObjectives(): void {
    if (!this.category || !this.employee) return;
    this.isFixingAll = true;
    const payload = {
      apiNumber: this.objective?.objectiveCode || '',
      employeeId: this.employee.employeeId || this.employee.matricule,
      year: this.objective?.year?.toString() || new Date().getFullYear().toString(),
      canClose: this.canClose,
    };
    this.apiVariationsUseCases.fixAllObjectives(payload).subscribe({
      next: () => {
        this.isFixingAll = false;
        this.notificationService.success('Tous les objectifs ont été fixés avec succès');
        this.activeModal.close({ success: true });
        this.refreshList.emit();
      },
      error: () => {
        this.isFixingAll = false;
      }
    });
  }

  onBulkValidate(): void {
    const comment = this.objectiveDetailComponent?.comment;
    if (!comment || comment.trim() === '' || this.isBulkProcessing) {
      return;
    }
    
    this.isBulkProcessing = true;
    Swal.fire({
      title: 'Confirmation',
      text: 'Êtes-vous sûr de vouloir valider cette action en masse ?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#28a745',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Oui, valider',
      cancelButtonText: 'Annuler',
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {
        this.bulkActionConfirmed.emit(comment);
      } else {
        this.isBulkProcessing = false;
      }
    }).catch(() => {
      this.isBulkProcessing = false;
    });
  }

  onValidateObjective(): void {
    const comment = this.objectiveDetailComponent?.comment;
    
    // Pour le contexte évaluation, le commentaire n'est pas obligatoire
    if (this.context !== 'evaluation' && (!comment || comment.trim() === '')) {
      return;
    }

    if (this.isBulkAction) {

      this.isBulkProcessing = true;
      this.activeModal.close({ 
        action: 'validate', 
        comment: comment,
        objectiveCode: this.objective?.objectiveCode 
      });
    } else {

      this.isValidating = true;
      Swal.fire({
        title: 'Confirmation',
        text: 'Êtes-vous sûr de vouloir valider cet objectif ?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#28a745',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Oui, valider',
        cancelButtonText: 'Annuler',
        reverseButtons: true,
        showLoaderOnConfirm: true,
        preConfirm: () => {
          // Pour le contexte évaluation, utiliser l'API spécifique avec validatedComment
          if (this.context === 'evaluation') {
            const payload = {
              validatedComment: comment || '' // Commentaire optionnel pour l'évaluation
            };
            
            return this.apiVariationsUseCases.validateObjectiveEvaluation(this.objective?.objectiveCode, payload).toPromise()
              .then(() => {
                return { success: true };
              })
              .catch((error) => {
                console.error('Erreur lors de la validation de l\'objectif (évaluation):', error);
                throw error;
              });
          } else {
            // Pour le contexte déclinaison, utiliser l'API classique
            const payload = {
              apiNumber: this.objective?.objectiveCode,
              employeeId: this.employee?.employeeId || this.employee?.matricule,
              year: this.objective?.year,
              validatedComment: comment
            };
            
            return this.apiVariationsUseCases.validateObjective(this.objective?.objectiveCode, payload).toPromise()
              .then(() => {
                return { success: true };
              })
              .catch((error) => {
                console.error('Erreur lors de la validation de l\'objectif (déclinaison):', error);
                throw error;
              });
          }
        },
        allowOutsideClick: () => !Swal.isLoading()
      }).then((result) => {
        this.isValidating = false;
        if (result.isConfirmed && result.value?.success) {
          this.notificationService.success('Objectif validé avec succès');
          this.activeModal.close({ success: true });
          this.refreshList.emit();
        }
      }).catch((error) => {
        this.isValidating = false;
        console.error('Erreur lors de la validation:', error);
      });
    }
  }

  // Méthodes pour le mode define-achievements
  private initializeOkrAchievements(): void {
    if (this.objective && this.objective.okr) {
      this.okrAchievements = this.objective.okr.map((okr: any) => ({
        ...okr,
        achievement: '' // Initialiser avec une chaîne vide
      }));
    }
  }

  getQuarterLabel(): string {
    const quarterMap: { [key: string]: string } = {
      'q1': 'Q1',
      'q2': 'Q2',
      'q3': 'Q3',
      'q4': 'Q4'
    };
    return quarterMap[this.quarter] || this.quarter.toUpperCase();
  }

  // Méthode pour détecter le module actuel et retourner le préfixe approprié
  private getModulePrefix(): string {
    const currentPath = window.location.pathname;
    
    // Détecter le module "Suivi des réalisations"
    if (currentPath.includes('/monitoring-achievements')) {
      return 'Suivi des réalisations - ';
    }
    
    // Détecter d'autres modules si nécessaire
    if (currentPath.includes('/api-variations')) {
      return 'API Variations - ';
    }
    
    if (currentPath.includes('/final-campaign')) {
      return 'Campagne Finale - ';
    }
    
    if (currentPath.includes('/halfway-campaign')) {
      return 'Campagne Mi-parcours - ';
    }
    
    // Par défaut, pas de préfixe
    return '';
  }

  // Méthode pour obtenir le nom du module en français
  getModuleName(): string {
    const currentPath = window.location.pathname;
    
    if (currentPath.includes('/monitoring-achievements')) {
      return 'Suivi des réalisations';
    }
    
    if (currentPath.includes('/api-variations')) {
      return 'API Déclinaison';
    }
    
    if (currentPath.includes('/final-campaign')) {
      return 'Campagne Finale';
    }
    
    if (currentPath.includes('/halfway-campaign')) {
      return 'Campagne Mi-parcours';
    }
    
    return 'Module';
  }

  hasAnyAchievement(): boolean {
    if (!this.objectiveDetailComponent || !this.objectiveDetailComponent.objective?.okr) {
      return false;
    }
    
    // Vérifier les données de tous les trimestres
    const quarters = ['q1', 'q2', 'q3', 'q4'];
    
    for (const quarter of quarters) {
      const okrsForQuarter = this.objectiveDetailComponent.getOkrsForQuarter(quarter);
      const hasData = okrsForQuarter.some(okr => okr.achievement && okr.achievement.trim() !== '');
      if (hasData) {
        return true;
      }
    }
    
    return false;
  }

  hasEvaluationData(): boolean {
    // Vérifier qu'un critère d'évaluation est sélectionné ou que l'évaluation est reportée
    const evaluationData = this.objectiveDetailComponent?.getEvaluationData?.();
    if (!evaluationData) return false;
    
    // Si l'évaluation est reportée, vérifier qu'il y a un commentaire
    if (evaluationData.isPostponed) {
      return evaluationData.globalComment && evaluationData.globalComment.trim() !== '';
    }
    
    // Sinon, vérifier qu'un critère d'évaluation est sélectionné
    return evaluationData.selectedEvaluation !== null && evaluationData.selectedEvaluation !== undefined;
  }

  onSaveAchievements(): void {
    this.isSavingAchievements = true;
    
    if (!this.objectiveDetailComponent || !this.objectiveDetailComponent.objective?.okr) {
      this.isSavingAchievements = false;
      this.notificationService.warning('Aucune donnée d\'objectif disponible');
      return;
    }
    
    // Récupérer les données des réalisations pour le trimestre actuel
    const achievements = this.objectiveDetailComponent.getOkrsForQuarter(this.quarter);
    
    // Vérifier qu'il y a au moins une réalisation remplie
    const hasAchievements = achievements.some(okr => okr.achievement && okr.achievement.trim() !== '');
    
    if (!hasAchievements) {
      this.isSavingAchievements = false;
      this.notificationService.warning('Veuillez renseigner au moins une réalisation');
      return;
    }
    
    // Préparer les données pour l'API
    const okrAchievements: OkrAchievement[] = achievements
      .filter(okr => okr.achievement && okr.achievement.trim() !== '')
      .map(okr => ({
        okrId: okr.uniqId,
        achievement: okr.achievement.trim()
      }));
    
    // Convertir le quarter en period (q1 -> 1, q2 -> 2, etc.)
    const quarterToPeriod: { [key: string]: number } = {
      'q1': 1,
      'q2': 2,
      'q3': 3,
      'q4': 4
    };
    const period = quarterToPeriod[this.quarter] || 1;

    const request: SaveAchievementsRequest = {
      objectiveCode: this.objective?.objectiveCode || '',
      quarter: this.quarter,
      period: period,
      achievements: okrAchievements
    };
    // Appeler l'API pour sauvegarder les réalisations
    this.apiVariationsUseCases.saveAchievements(request).subscribe({
      next: (response) => {
        this.isSavingAchievements = false;
        this.notificationService.success('Réalisations enregistrées avec succès');
        this.activeModal.close(true);
        this.refreshList.emit();
      },
      error: (error) => {
        this.isSavingAchievements = false;
        console.error('Erreur lors de la sauvegarde des réalisations:', error);
        this.notificationService.error('Erreur lors de la sauvegarde des réalisations');
      }
    });
  }

  async onSaveEvaluation(): Promise<void> {
    this.isSavingEvaluation = true;
    
    // Récupérer les données d'évaluation depuis le composant enfant
    const evaluationData = this.objectiveDetailComponent?.getEvaluationData?.();
    
    if (!evaluationData) {
      this.isSavingEvaluation = false;
      this.notificationService.error('Aucune donnée d\'évaluation trouvée');
      return;
    }

    // Vérifier qu'un critère d'évaluation est sélectionné ou que l'évaluation est reportée
    if (!evaluationData.selectedEvaluation && !evaluationData.isPostponed) {
      this.isSavingEvaluation = false;
      this.notificationService.warning('Veuillez sélectionner un critère d\'évaluation ou reporter l\'évaluation');
      return;
    }
    
    // Si l'évaluation est reportée, vérifier qu'il y a un commentaire
    if (evaluationData.isPostponed && (!evaluationData.globalComment || evaluationData.globalComment.trim() === '')) {
      this.isSavingEvaluation = false;
      this.notificationService.warning('Veuillez renseigner un commentaire pour reporter l\'évaluation');
      return;
    }

    // Déterminer le type d'évaluation selon le contexte
    let evaluationType = 'normal';
    
    if (this.router.url.includes('/auto-evaluation')) {
      evaluationType = 'submitted';
    } else if (this.router.url.includes('/simulate')) {
      evaluationType = 'simulated';
    }
    
    // Récupérer l'apiEvalNumber selon le contexte
    let apiEvalNumber = '';
    
    if (this.router.url.includes('/auto-evaluation')) {
      // En auto-évaluation, récupérer depuis les données de l'utilisateur connecté
      try {
        const user = await this.storageService.getData('user');
        apiEvalNumber = user?.apiEvalNumber || user?.campaign?.apiEvalNumber || '';
        
        if (!apiEvalNumber) {
          this.isSavingEvaluation = false;
          this.notificationService.error('Numéro d\'évaluation API manquant pour l\'auto-évaluation');
          return;
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des données utilisateur:', error);
        this.isSavingEvaluation = false;
        this.notificationService.error('Erreur lors de la récupération des données utilisateur');
        return;
      }
    } else {
      // Pour les autres contextes, utiliser la construction actuelle
      apiEvalNumber = `API-EVAL${this.objective?.objectiveCode?.split('-')[1] || '2109'}-2025`;
    }
    
    // Utiliser l'API evaluate pour tous les types d'évaluation
    const payload = {
      apiEvalNumber: apiEvalNumber,
      evaluationType: evaluationType,
      isEvaluated: !evaluationData.isPostponed, // false si reporté, true si évalué
      headingEvaluationId: evaluationData.selectedEvaluation,
      supportingDocument: evaluationData.globalJustifFile || null,
      comment: evaluationData.globalComment || ''
    };
    
    this.apiVariationsUseCases.evaluateObjectiveAutoEvaluation(this.objective?.objectiveCode, payload).subscribe({
      next: (response: any) => {
        this.isSavingEvaluation = false;
        this.notificationService.success('Évaluation enregistrée avec succès');
        this.activeModal.close(true);
        this.refreshList.emit();
      },
      error: (error: any) => {
        this.isSavingEvaluation = false;
        console.error('Erreur lors de la sauvegarde de l\'évaluation:', error);
      }
    });
  }

  private determineEvaluationContext(): 'submitted' | 'normal' | 'simulated' {
    const currentPath = window.location.pathname;
    
    // Si c'est une auto-évaluation (URL contient /auto-evaluation)
    if (currentPath.includes('/auto-evaluation')) {
      return 'submitted';
    }
    
    // Si c'est une simulation (URL contient /simulate)
    if (currentPath.includes('/simulate')) {
      return 'simulated';
    }
    
    // Par défaut, c'est une évaluation normale (N1)
    return 'normal';
  }

  private getEvaluationService(): any {
    const currentPath = window.location.pathname;
    
    // Si c'est final-campaign, utiliser FinalCampaignUseCases
    if (currentPath.includes('final-campaign')) {
      return this.injector.get(FinalCampaignUseCases);
    }
    
    // Si c'est halfway-campaign, utiliser HalfwayCampaignUseCases
    if (currentPath.includes('halfway-campaign')) {
      return this.injector.get(HalfwayCampaignUseCases);
    }
    
    // Par défaut, utiliser ApiVariationsUseCases
    return this.apiVariationsUseCases;
  }

  private extractCommentByEvaluationType(objectiveData: any, evaluationContext: string): void {
    let comment = '';
    
    // Déterminer le contexte d'affichage selon l'URL et le mode
    const currentPath = window.location.pathname;
    const isApiAnnuel = currentPath.includes('/api/') && !currentPath.includes('api-variations');
    const isDeclinaison = currentPath.includes('api-variations') || this.context === 'declination';
    
    // Récupérer le commentaire selon le contexte et le type d'évaluation
    if (isDeclinaison) {
      // En mode déclinaison, utiliser le reviewedComment
      comment = objectiveData?.reviewedComment || '';
    } else if (isApiAnnuel) {
      // En mode API Annuel, utiliser le commentaire approprié selon le mode
      switch (this.mode) {
        case 'edit':
        case 'validateReview':
          comment = objectiveData?.reviewedComment || '';
          break;
        case 'accept':
          comment = objectiveData?.acceptedComment || '';
          break;
        case 'approve':
          comment = objectiveData?.approvedComment || '';
          break;
        case 'validate':
          comment = objectiveData?.validatedComment || '';
          break;
        default:
          // Pour les autres modes, utiliser le commentaire selon le contexte d'évaluation
          switch (evaluationContext) {
            case 'submitted':
              comment = objectiveData?.submittedComment || '';
              break;
            case 'simulated':
              comment = objectiveData?.simulatedComment || '';
              break;
            case 'normal':
            default:
              comment = objectiveData?.completedComment || '';
              break;
          }
          break;
      }
    } else {
      // Pour les autres contextes, utiliser la logique par défaut
      switch (evaluationContext) {
        case 'submitted':
          comment = objectiveData?.submittedComment || '';
          break;
        case 'simulated':
          comment = objectiveData?.simulatedComment || '';
          break;
        case 'normal':
        default:
          comment = objectiveData?.completedComment || '';
          break;
      }
    }
    
    // Mettre à jour l'objectif avec le commentaire récupéré
    if (comment) {
      this.objective = { ...this.objective, comment };
    }
  }

}
