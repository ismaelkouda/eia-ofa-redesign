import { Component, Input, OnInit, OnChanges, SimpleChanges, ViewChild, Output, EventEmitter } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ObjectiveDetailComponent } from '@components/objective-detail/objective-detail.component';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { CommonModule } from '@angular/common';
import { ModalConfirmComponent } from '@components/modals/confirm/modal-confirm.component';
import { Title } from '@angular/platform-browser';
import { NotificationService } from '@core/services/notification.service';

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
            [disabled]="isSaving || isUpdating || isFixingAll"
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
            [disabled]="isUpdating || !objectiveDetailComponent?.isFormValid || !isParentObjectiveSelected"
          >
            <span *ngIf="isUpdating" class="spinner-border spinner-border-sm me-1"></span>
            <i class="pi pi-save me-1"></i> Modifier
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
  @Input() mode: 'view' | 'create' | 'edit' | 'comment' | 'fixAll' | 'fix' = 'view';
  @Input() objective: any;
  @Input() category: any;
  @Input() employee: any;
  @Input() actionTitle?: string;
  public annee: string = '2025';
  
  @ViewChild(ObjectiveDetailComponent) objectiveDetailComponent!: ObjectiveDetailComponent;

  isSaving = false;
  isUpdating = false;
  isFixingAll = false;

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
      const code = this.objective.objectiveCode || this.objective.reference || '';
      const desc = this.objective.description || '';
      return `${action} l'objectif ${code}`;
    }
    switch (this.mode) {
      case 'fix':
        return "Fixer l'objectif";
      case 'edit':
        return "Modification de l'objectif";
      case 'create':
        return "Création d'un objectif";
      case 'view':
        return "Détails de l'objectif";
      case 'comment':
        return 'Ajouter un commentaire';
      default:
        return '';
    }
  }

  get showActionButtons(): boolean {
    return this.mode === 'edit' || this.mode === 'comment' || this.mode === 'create' || this.mode === 'fixAll' || this.mode === 'fix';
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
    if (supportingDocument) {
      formData.append('supportingDocument', supportingDocument);
    }
    const code = this.objective?.objectiveCode;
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

  onUpdate(): void {
    this.isUpdating = true;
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
    if (supportingDocument) {
      formData.append('supportingDocument', supportingDocument);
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

  onCancel(): void {
    this.activeModal.dismiss();
  }

  onValidateComment(): void {
    this.activeModal.close({ comment: this.objectiveDetailComponent.comment });
  }

  openConfirmFixAll() {
    const modalRef = this.modalService.open(ModalConfirmComponent, {
      backdrop: 'static',
      centered: true,
    });
    modalRef.componentInstance.title = 'Confirmation';
    modalRef.componentInstance.message = 'Voulez-vous vraiment fixer tous les objectifs ?';
    modalRef.componentInstance.confirmText = 'Oui, fixer';
    modalRef.componentInstance.cancelText = 'Annuler';
    modalRef.componentInstance.icon = 'pi pi-exclamation-triangle';

    modalRef.result.then(() => {
      this.onFixAllObjectives();
    }).catch(() => {});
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
}
