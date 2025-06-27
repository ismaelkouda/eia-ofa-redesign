import { Component, Input, OnInit, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { ObjectiveDefinitionComponent } from '@components/objective-detail/components/objective-definition/objective-definition.component';
import { KeyResultsComponent } from '@components/objective-detail/components/key-results/key-results.component';
import { EvaluationCriteriaComponent } from '@components/objective-detail/components/evaluation-criteria/evaluation-criteria.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';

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
  @Input() mode: 'view' | 'create' | 'edit' | 'comment' | 'fixAll' = 'view';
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
  parentObjectives = [
    {
      label: 'Mettre en place une stratégie commerciale régionale innovante et mesurable',
      value: 1,
    },
    { label: 'Améliorer la performance des équipes terrain', value: 2 },
    { label: 'Réduire les coûts opérationnels de 10%', value: 3 },
    { label: 'Augmenter la satisfaction client de 20%', value: 4 },
    { label: 'Renforcer la présence digitale de la marque', value: 5 },
    { label: 'Optimiser la chaîne logistique', value: 6 },
    { label: 'Développer de nouveaux partenariats stratégiques', value: 7 },
    { label: 'Accroître les ventes dans les zones rurales', value: 8 },
  ];
  selectedParentObjective: any = null;
  accordionState: { [key: string]: boolean } = {};
  comment: string = '';

  @ViewChild(KeyResultsComponent) keyResultsComponent!: KeyResultsComponent;
  @ViewChild(EvaluationCriteriaComponent) evaluationCriteriaComponent!: EvaluationCriteriaComponent;
  @ViewChild(ObjectiveDefinitionComponent) objectiveDefinitionComponent!: ObjectiveDefinitionComponent;

  ngOnInit(): void {
    this.initializeFromObjective();
    this.setInitialAccordionState();
    this.updateKrCounter();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['objective'] && changes['objective'].currentValue) {
      this.initializeFromObjective();
    }
    if (changes['mode'] && !changes['mode'].firstChange) {
      this.setInitialAccordionState();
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
          accordion2: false,
          accordion3: true,
        };
        break;
      case 'edit':
        this.accordionState = {
          accordion1: true,
          accordion2: true,
          accordion3: true,
        };
        break;
      case 'comment':
        this.accordionState = {
          accordion1: false,
          accordion2: false,
          accordion3: true,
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
    return this.mode === 'create' || this.mode === 'edit';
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
        return 'create'; // Mode édition traité comme création pour les composants enfants
      case 'comment':
        return 'view'; // Mode commentaire traité comme vue pour les composants enfants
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
}
