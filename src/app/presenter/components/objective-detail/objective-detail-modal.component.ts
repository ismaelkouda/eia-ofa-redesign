import { Component, Input, OnInit, OnChanges, SimpleChanges, ViewChild, Output, EventEmitter } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ObjectiveDetailComponent } from '@components/objective-detail/objective-detail.component';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { CommonModule } from '@angular/common';
import { ModalConfirmComponent } from '@components/confirm-dialog/modal-confirm.component';
import { Title } from '@angular/platform-browser';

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

    <app-modal-confirm
      [visible]="showConfirmFixAll"
      title="Confirmation"
      message="Voulez-vous vraiment fixer tous les objectifs ?"
      confirmText="Oui, fixer"
      cancelText="Annuler"
      icon="pi pi-exclamation-triangle"
      (cancel)="showConfirmFixAll = false"
    ></app-modal-confirm>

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
            (click)="showConfirmFixAll = true"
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
  showConfirmFixAll = false;

  @Output() refreshList = new EventEmitter<void>();

  constructor(
    public activeModal: NgbActiveModal,
    private apiVariationsUseCases: ApiVariationsUseCases,
    private titleService: Title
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
    this.apiVariationsUseCases.updateObjective(code, formData)
      .subscribe({
        next: () => {
          this.isSaving = false;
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
}
