import { Component, Input, OnInit, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { ObjectiveDefinitionComponent } from '@components/objective-detail/components/objective-definition/objective-definition.component';
import { KeyResultsComponent } from '@components/objective-detail/components/key-results/key-results.component';
import { EvaluationCriteriaComponent } from '@components/objective-detail/components/evaluation-criteria/evaluation-criteria.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';

@Component({
  selector: 'app-objective-detail',
  standalone: true,
  templateUrl: './objective-detail.component.html',
  imports: [
    ObjectiveDefinitionComponent,
    KeyResultsComponent,
    EvaluationCriteriaComponent,
    CommonModule,
    FormsModule,
    DropdownModule,
  ],
  styleUrls: ['./objective-detail.component.scss'],
})
export class ObjectiveDetailComponent implements OnInit, OnChanges {
  @Input() mode: 'view' | 'create' | 'edit' | 'comment' | 'fixAll' | 'fix' = 'view';
  @Input() objective: any;
  @Input() category: any;
  @Input() employee: any;

  krCount = 0;
  maxKrs = 5;
  smartDefinition: {
    description?: string;
    cible?: string;
    delai?: string;
    indicateurs?: string;
  } = {};
  parentObjectives = [];
  selectedParentObjective: any = null;
  accordionState: { [key: string]: boolean } = {};
  comment: string = '';

  @ViewChild(KeyResultsComponent) keyResultsComponent!: KeyResultsComponent;
  @ViewChild(EvaluationCriteriaComponent) evaluationCriteriaComponent!: EvaluationCriteriaComponent;
  @ViewChild(ObjectiveDefinitionComponent) objectiveDefinitionComponent!: ObjectiveDefinitionComponent;

  constructor(private apiVariationsUseCases: ApiVariationsUseCases) {}

  ngOnInit(): void {
    this.initializeFromObjective();
    this.setInitialAccordionState();
    this.updateKrCounter();
    if (this.mode === 'create' || this.mode === 'fix') {
      this.loadParentObjectives();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['objective'] && changes['objective'].currentValue) {
      this.initializeFromObjective();
    }
    if (changes['mode'] && !changes['mode'].firstChange) {
      this.setInitialAccordionState();
      if (changes['mode'].currentValue === 'create' || changes['mode'].currentValue === 'fix') {
        this.loadParentObjectives();
      }
    }
  }

  private setInitialAccordionState(): void {
    switch (this.mode) {
      case 'view':
        this.accordionState = {
          accordion1: true,
          accordion2: true,
          accordion3: false,
        };
        break;
      case 'create':
        this.accordionState = {
          accordion1: true,
          accordion2: true,
          accordion3: false,
        };
        break;
      case 'edit':
        this.accordionState = {
          accordion1: true,
          accordion2: true,
          accordion3: true,
        };
        break;
      case 'fix':
        this.accordionState = {
          accordion1: true,
          accordion2: true,
          accordion3: false,
        };
        break;
      case 'comment':
        this.accordionState = {
          accordion1: false,
          accordion2: false,
          accordion3: false,
        };
        break;
    }
  }

  private initializeFromObjective(): void {
    if (this.objective) {
      // Initialiser les données SMART à partir de l'objectif
      this.smartDefinition = {
        description: this.objective.description || '',
        cible: this.objective.target || '',
        delai: this.objective.deadline ? this.formatDateForDisplay(this.objective.deadline) : '',
        indicateurs: this.objective.indicator || '',
      };

      // Initialiser l'objectif parent si disponible
      if (this.objective.parentObjective) {
        this.selectedParentObjective = {
          label: this.objective.parentObjective.description,
          value: this.objective.parentObjective.id || this.objective.parentObjective.objectiveCode,
        };
      } else {
        this.selectedParentObjective = null;
      }

      // Mettre à jour le compteur de KR
      this.krCount = this.objective.okr ? this.objective.okr.length : 0;
    }
  }

  private formatDateForDisplay(dateString: string): string {
    if (!dateString) return '';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      
      return `${day}/${month}/${year}`;
    } catch (error) {
      return dateString;
    }
  }

  toggleAccordion(id: string): void {
    // Inverse l'état de l'accordéon cliqué
    this.accordionState[id] = !this.accordionState[id];
  }

  updateKrCounter(): void {
    const krCountSpan = document.getElementById('krCount');
    const addBtn = document.getElementById('addKrBtn') as HTMLButtonElement;
    const emptyState = document.getElementById('emptyKrState');

    if (krCountSpan) krCountSpan.textContent = this.krCount.toString();
    if (addBtn) {
      addBtn.disabled = this.krCount >= this.maxKrs;
      addBtn.textContent =
        this.krCount >= this.maxKrs ? 'Limite atteinte (5/5)' : '+ Ajouter un Résultat Clé';
    }
    if (emptyState) {
      emptyState.style.display = this.krCount === 0 ? 'block' : 'none';
    }
  }

  get isEditable(): boolean {
    return this.mode === 'create' || this.mode === 'edit' || this.mode === 'fix';
  }

  get isCommentMode(): boolean {
    return this.mode === 'comment';
  }

  get isViewMode(): boolean {
    return this.mode === 'view';
  }

  // Méthode pour mapper les modes vers les modes acceptés par les composants enfants
  getChildMode(): 'view' | 'create' {
    switch (this.mode) {
      case 'view':
        return 'view';
      case 'create':
        return 'create';
      case 'edit':
        return 'create';
      case 'fix':
        return 'create';
      case 'comment':
        return 'view';
      default:
        return 'view';
    }
  }

  get okrArray(): string[] {
    return this.keyResultsComponent?.keyResults?.map(kr => kr.value) || [];
  }

  get isFormValid(): boolean {
    const smart = this.smartDefinition;
    const hasSmartFields = !!smart.description && !!smart.cible && !!smart.delai && !!smart.indicateurs;
    const hasAtLeastOneOKR = this.okrArray.length > 0 && this.okrArray.every(val => !!val && val.trim() !== '');
    const hasCriteria = this.evaluationCriteriaComponent?.criteriaRefValues?.length > 0;
    return hasSmartFields && hasAtLeastOneOKR && hasCriteria;
  }

  get levelsOfAchievementArray(): any[] {
    // Retourne le payload formaté avec name et headingEvaluationId
    return this.evaluationCriteriaComponent?.getCriteriaPayload() || [];
  }

  get supportingDocument(): File | null {
    return this.objectiveDefinitionComponent?.supportingDocument || null;
  }

  get isParentObjectiveSelected(): boolean {
    if (this.mode === 'create') {
      return !!this.selectedParentObjective;
    }
    if (this.mode === 'edit') {
      return !!this.selectedParentObjective || !!this.objective?.parentObjective;
    }
    return true;
  }

  private loadParentObjectives(): void {
    this.apiVariationsUseCases.getMyParentsObjectives().subscribe({
      next: (response) => {
        const data = response?.data || [];
        this.parentObjectives = data.map((obj: any) => ({
          label: obj.description,
          value: obj.objectiveCode
        }));
      },
      error: () => {
        this.parentObjectives = [];
      }
    });
  }
}
