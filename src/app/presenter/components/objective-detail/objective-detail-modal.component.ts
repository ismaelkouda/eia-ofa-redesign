import { Component, Input, OnInit, OnChanges, SimpleChanges, ViewChild, Output, EventEmitter } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ObjectiveDetailComponent } from '@components/objective-detail/objective-detail.component';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { CommonModule } from '@angular/common';
import { ModalConfirmComponent } from '@components/modals/confirm/modal-confirm.component';
import { NotificationService } from '@core/services/notification.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-objective-detail-modal',
  template: `
    <div
      class="modal-header bg-success text-white d-flex justify-content-between align-items-center position-relative"
    >
      <h4 class="modal-title text-uppercase text-white fw-bold m-0">
        {{ modalTitle }}
      </h4>

      <div class="campaign-title-wrapper position-absolute start-50 translate-middle-x">
        <span class="campaign-title"> CAMPAGNE API {{ annee }} </span>
      </div>

      <button
        type="button"
        class="btn-close btn-close-white"
        aria-label="Close"
        (click)="onCancel()"
      ></button>
    </div>

    <div class="modal-body p-0">
      <app-objective-detail
        [mode]="mode"
        [objective]="objective"
        [employee]="employee"
        [category]="category"
      ></app-objective-detail>
    </div>

    @if (showActionButtons) {
      <div class="modal-footer d-flex flex-column align-items-end gap-2">
        <div *ngIf="(!objectiveDetailComponent?.isFormValid && (isSaving || isUpdating))" class="alert alert-danger w-100 mb-2">
          Merci de remplir tous les champs obligatoires, d'ajouter au moins un OKR et de définir au moins un critère d'évaluation.
        </div>
        <div class="d-flex justify-content-end gap-2 w-100">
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
            [disabled]="!objectiveDetailComponent?.comment || objectiveDetailComponent?.comment?.trim() === '' || isAccepting"
          >
            <span *ngIf="isAccepting" class="spinner-border spinner-border-sm me-1"></span>
            <i class="pi pi-thumbs-up me-1"></i> Accepter
          </button>
          <button
            *ngIf="mode === 'approve'"
            type="button"
            class="btn btn-success"
            (click)="onApproveObjective()"
            [disabled]="!objectiveDetailComponent?.comment || objectiveDetailComponent?.comment?.trim() === '' || isApproving"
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
            [disabled]="!objectiveDetailComponent?.comment || objectiveDetailComponent?.comment?.trim() === '' || isValidating"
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
      }

      ::ng-deep .modal-body {
        height: 100%;
        padding: 0;
        overflow: hidden;
      }

      .fw-800 {
        font-weight: 800;
      }

      .campaign-title-wrapper {
        z-index: 1;
        pointer-events: none;
      }

      .campaign-title {
        font-size: 1.2rem;
        font-weight: 700;
        padding: 0.25rem 1rem;
        border: 2px solid #fff;
        border-radius: 30px;
        color: #fff;
        background: rgba(255, 255, 255, 0.1);
        white-space: nowrap;
      }

      .btn-close-white {
        filter: invert(1) grayscale(100%) brightness(200%);
        opacity: 1;

        &:hover,
        &:focus {
          opacity: 0.8;
        }
      }
    `,
  ],
  standalone: true,
  imports: [ObjectiveDetailComponent, CommonModule, ModalConfirmComponent],
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl }
  ],
})
export class ObjectiveDetailModalComponent implements OnInit, OnChanges {
  @Input() mode: 'view' | 'create' | 'edit' | 'comment' | 'fixAll' | 'fix' | 'accept' | 'approve' | 'validateReview' | 'validate' = 'view';
  @Input() objective: any;
  @Input() category: any;
  @Input() employee: any;
  @Input() actionTitle?: string;
  @Input() isBulkAction: boolean = false;
  @Input() isBulkLoading: boolean = false;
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

  @Output() refreshList = new EventEmitter<void>();

  constructor(
    public activeModal: NgbActiveModal,
    private apiVariationsUseCases: ApiVariationsUseCases, private notificationService: NotificationService,
    private modalService: NgbModal
  ) {}

  ngOnInit(): void {
    this.updateAnnee();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['objective'] && changes['objective'].currentValue) {
      this.updateAnnee();
    }
  }

  private updateAnnee(): void {
    if (this.objective && this.objective.year) {
      this.annee = this.objective.year.toString();
    } else {
      // Fallback sur l'année courante si pas d'année dans l'objectif
      this.annee = new Date().getFullYear().toString();
    }
  }

  get modalTitle(): string {
    if (this.actionTitle) return this.actionTitle;
    
    const code = this.objective?.objectiveCode || this.objective?.reference || '';
    const codeDisplay = code ? ` ${code}` : '';
    
    if (this.mode === 'comment' && this.objective) {
      // Déterminer l'action selon le contexte
      let action = 'Ajouter un commentaire';
      if (this.objective.status === 'reviewed' || this.objective.status === 'REVU') {
        action = 'Accepter';
      } else if (this.objective.status === 'validated' || this.objective.status === 'VALIDE') {
        action = 'Approuver';
      } else if (this.objective.status === 'fixed' || this.objective.status === 'FIXE') {
        action = 'Valider';
      }
      return `${action} l'objectif${codeDisplay}`;
    }
    
    switch (this.mode) {
      case 'fix':
        return `Fixer l'objectif${codeDisplay}`;
      case 'edit':
        return `Modification de l'objectif${codeDisplay}`;
      case 'create':
        return "Création d'un objectif";
      case 'view':
        return `Détails de l'objectif${codeDisplay}`;
      case 'comment':
        return `Ajouter un commentaire${codeDisplay}`;
      case 'accept':
        return `Accepter l'objectif${codeDisplay}`;
      case 'approve':
        return `Approuver l'objectif${codeDisplay}`;
      case 'validateReview':
        return `Valider la revue de l'objectif${codeDisplay}`;
      case 'validate':
        return `Valider l'objectif${codeDisplay}`;
      default:
        return '';
    }
  }

  get showActionButtons(): boolean {
    return this.mode === 'edit' || this.mode === 'comment' || this.mode === 'create' || this.mode === 'fixAll' || this.mode === 'fix' || this.mode === 'accept' || this.mode === 'approve' || this.mode === 'validateReview' || this.mode === 'validate';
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
    formData.append('deadline', smart.delai || '');
    formData.append('indicator', smart.indicateurs || '');
    formData.append('employeeId', this.employee?.employeeId || '');
    formData.append('strategicAxisUniqId', this.category?.uniqId || '');
    formData.append('parentObjectiveCode', parent?.value || '');
    formData.append('type', type);
    formData.append('okrArray', JSON.stringify(okrArray));
    formData.append('levelsOfAchievementArray', JSON.stringify(levelsOfAchievementArray));
    formData.append('isEvaluated', this.objectiveDetailComponent.isEvaluated.toString());
    if (supportingDocument) {
      formData.append('supportingDocument', supportingDocument);
    }
    const code = this.objective?.objectiveCode;
    
    if (this.mode === 'fix') {
      // Utiliser l'API fixObjective pour la fixation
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
      // Utiliser l'API create pour la création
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
    formData.append('deadline', smart.delai || '');
    formData.append('indicator', smart.indicateurs || '');
    formData.append('employeeId', this.employee?.employeeId || '');
    formData.append('strategicAxisUniqId', this.category?.uniqId || '');
    formData.append('parentObjectiveCode', parent?.value || '');
    formData.append('type', type);
    formData.append('okrArray', JSON.stringify(okrArray));
    formData.append('levelsOfAchievementArray', JSON.stringify(levelsOfAchievementArray));
    formData.append('isEvaluated', this.objectiveDetailComponent.isEvaluated.toString());
    if (supportingDocument) {
      formData.append('supportingDocument', supportingDocument);
    }
    
    // Si c'est une validation de revue (détecté par le titre d'action), utiliser l'API review
    if (this.actionTitle && this.actionTitle.includes('Valider la revue')) {
      if (!comment || comment.trim() === '') {
        this.isUpdating = false;
        this.notificationService.error('Veuillez ajouter un commentaire pour la validation de la revue');
        return;
      }
      
      // Pour la validation de revue, envoyer toutes les données modifiées + le commentaire
      const reviewPayload = new FormData();
      reviewPayload.append('description', smart.description || '');
      reviewPayload.append('target', smart.cible || '');
      reviewPayload.append('deadline', smart.delai || '');
      reviewPayload.append('indicator', smart.indicateurs || '');
      reviewPayload.append('employeeId', this.employee?.employeeId || '');
      reviewPayload.append('strategicAxisUniqId', this.category?.uniqId || '');
      reviewPayload.append('parentObjectiveCode', parent?.value || '');
      reviewPayload.append('type', type);
      reviewPayload.append('okrArray', JSON.stringify(okrArray));
      reviewPayload.append('levelsOfAchievementArray', JSON.stringify(levelsOfAchievementArray));
      reviewPayload.append('isEvaluated', this.objectiveDetailComponent.isEvaluated.toString());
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
            this.notificationService.error('Erreur lors de la validation de la revue');
            console.error('Erreur lors de la validation de la revue:', error);
          }
        });
    } else {
      // Mise à jour normale - ajouter le commentaire s'il existe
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
    const comment = this.objectiveDetailComponent?.comment;
    if (!comment || comment.trim() === '') {
      return;
    }

    if (this.isBulkAction) {
      // Action en masse : activer le loading et fermer le modal avec le commentaire
      this.isBulkProcessing = true;
      this.activeModal.close({ 
        action: 'accept', 
        comment: comment,
        objectiveCode: this.objective?.objectiveCode 
      });
    } else {
      // Action individuelle : confirmation avec SweetAlert2 et appel API direct
      this.isAccepting = true;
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
        showLoaderOnConfirm: true,
        preConfirm: () => {
          const payload = {
            apiNumber: this.objective?.objectiveCode,
            employeeId: this.employee?.employeeId || this.employee?.matricule,
            year: this.objective?.year,
            acceptedComment: comment
          };
          
          return this.apiVariationsUseCases.acceptObjective(this.objective?.objectiveCode, payload).toPromise()
            .then(() => {
              return { success: true };
            })
            .catch((error) => {
              // Ne pas afficher l'erreur dans SweetAlert, juste la relancer
              throw error;
            });
        },
        allowOutsideClick: () => !Swal.isLoading()
      }).then((result) => {
        this.isAccepting = false;
        if (result.isConfirmed && result.value?.success) {
          this.notificationService.success('Objectif accepté avec succès');
          this.activeModal.close({ success: true });
          this.refreshList.emit();
        }
      }).catch((error) => {
        this.isAccepting = false;
        // En cas d'erreur, on ne ferme pas le modal et on affiche une notification d'erreur
        this.notificationService.error('Erreur lors de l\'acceptation');
        console.error('Erreur lors de l\'acceptation:', error);
      });
    }
  }

  onApproveObjective(): void {
    const comment = this.objectiveDetailComponent?.comment;
    if (!comment || comment.trim() === '') {
      return;
    }

    if (this.isBulkAction) {
      // Action en masse : activer le loading et fermer le modal avec le commentaire
      this.isBulkProcessing = true;
      this.activeModal.close({ 
        action: 'approve', 
        comment: comment,
        objectiveCode: this.objective?.objectiveCode 
      });
    } else {
      // Action individuelle : confirmation avec SweetAlert2 et appel API direct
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
              // Ne pas afficher l'erreur dans SweetAlert, juste la relancer
              throw error;
            });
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
        // En cas d'erreur, on ne ferme pas le modal et on affiche une notification d'erreur
        this.notificationService.error('Erreur lors de l\'approbation');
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
      // Action en masse : activer le loading et fermer le modal avec le commentaire
      this.isBulkProcessing = true;
      this.activeModal.close({ 
        action: 'validateReview', 
        comment: comment,
        objectiveCode: this.objective?.objectiveCode 
      });
    } else {
      // Action individuelle : confirmation avec SweetAlert2 et appel API direct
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
          const payload = {
            apiNumber: this.objective?.objectiveCode,
            employeeId: this.employee?.employeeId || this.employee?.matricule,
            year: this.objective?.year,
            reviewedComment: comment
          };
          
          return this.apiVariationsUseCases.reviewObjective(this.objective?.objectiveCode, payload).toPromise()
            .then(() => {
              return { success: true };
            })
            .catch((error) => {
              // Ne pas afficher l'erreur dans SweetAlert, juste la relancer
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
        // En cas d'erreur, on ne ferme pas le modal et on affiche une notification d'erreur
        this.notificationService.error('Erreur lors de la validation de la revue');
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
        // Si l'utilisateur annule, désactiver le loading
        this.isBulkProcessing = false;
      }
    }).catch(() => {
      // En cas d'erreur, désactiver le loading
      this.isBulkProcessing = false;
    });
  }

  onValidateObjective(): void {
    const comment = this.objectiveDetailComponent?.comment;
    if (!comment || comment.trim() === '') {
      return;
    }

    if (this.isBulkAction) {
      // Action en masse : activer le loading et fermer le modal avec le commentaire
      this.isBulkProcessing = true;
      this.activeModal.close({ 
        action: 'validate', 
        comment: comment,
        objectiveCode: this.objective?.objectiveCode 
      });
    } else {
      // Action individuelle : confirmation avec SweetAlert2 et appel API direct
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
              // Ne pas afficher l'erreur dans SweetAlert, juste la relancer
              throw error;
            });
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
        // En cas d'erreur, on ne ferme pas le modal et on affiche une notification d'erreur
        this.notificationService.error('Erreur lors de la validation');
        console.error('Erreur lors de la validation:', error);
      });
    }
  }
}
