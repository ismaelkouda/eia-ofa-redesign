import { Component, Input, OnInit, OnChanges, SimpleChanges, ViewChild, Output, EventEmitter } from '@angular/core';
import { ObjectiveDefinitionComponent } from '@components/objective-detail/components/objective-definition/objective-definition.component';
import { KeyResultsComponent } from '@components/objective-detail/components/key-results/key-results.component';
import { EvaluationCriteriaComponent } from '@components/objective-detail/components/evaluation-criteria/evaluation-criteria.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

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
  @Input() mode: 'view' | 'create' | 'edit' | 'comment' | 'fixAll' | 'fix' | 'accept' | 'approve' | 'validateReview' | 'validate' | 'define-achievements' | 'evaluate' | 'simulate' | 'submitted' = 'view';
  @Input() objective: any;
  @Input() category: any;
  @Input() employee: any;
  @Input() isSirView: boolean = false;
  @Input() quarter: string = 'q1';
  @Input() context: 'evaluation' | 'declination' = 'evaluation'; // Nouveau: contexte pour différencier évaluation vs déclinaison
  @Input() strategicAxisUniqId: string = ''; // ID de l'axe stratégique pour récupérer les objectifs parents

  // Propriété calculée pour déterminer si l'objectif est de type SIR
  get isSirType(): boolean {
    const result = this.isSirView || (this.objective && this.objective.type === 'sir');
    
    return result;
  }

  // Propriété calculée pour déterminer si on est dans le contexte monitoring-achievements
  get isMonitoringAchievements(): boolean {
    return this.mode === 'define-achievements';
  }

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
  @Output() commentChange = new EventEmitter<string>();
  comment: string = '';

  // Propriétés pour le mode define-achievements
  okrAchievements: any[] = [];
  okrAccordionState: { [key: number]: boolean } = {};
  
  // Propriétés pour les accordéons par trimestre
  quartersWithData: string[] = [];
  quarterAccordionState: { [key: string]: boolean } = {};
  
  // Cache pour les données des trimestres
  quarterDataCache: { [quarter: string]: any[] } = {};
  
  // État des accordéons OKR par trimestre
  okrAccordionStateByQuarter: { [quarter: string]: { [key: number]: boolean } } = {};

  // Propriétés pour les documents

  @ViewChild(KeyResultsComponent) keyResultsComponent!: KeyResultsComponent;
  @ViewChild(EvaluationCriteriaComponent) evaluationCriteriaComponent!: EvaluationCriteriaComponent;
  @ViewChild(ObjectiveDefinitionComponent) objectiveDefinitionComponent!: ObjectiveDefinitionComponent;

  constructor(
    private apiVariationsUseCases: ApiVariationsUseCases,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    // this.loadMinioUrl(); // Supprimé : ne plus appeler l'API campaign-and-base-settings/v1.0/variables
    this.initializeFromObjective();
    this.setInitialAccordionState();
    this.updateKrCounter();
    if ((this.mode === 'create' || this.mode === 'fix') && this.context === 'declination') {
      this.loadParentObjectives();
    }
    if (this.mode === 'define-achievements') {
      // Attendre un peu pour que l'objectif soit bien défini
      setTimeout(() => {
        this.initializeOkrAchievements();
      }, 100);
    }
    
    // Debug pour voir les données de l'objectif
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['objective'] && changes['objective'].currentValue) {
      this.initializeFromObjective();
      this.setInitialAccordionState(); // Mettre à jour l'état des accordéons après changement d'objectif
      // Si on est en mode define-achievements, initialiser les données
      if (this.mode === 'define-achievements') {
        this.initializeOkrAchievements();
      }
    }
    if (changes['mode'] && !changes['mode'].firstChange) {
      this.setInitialAccordionState();
      if ((changes['mode'].currentValue === 'create' || changes['mode'].currentValue === 'fix') && this.context === 'declination') {
        this.loadParentObjectives();
      }
      if (changes['mode'].currentValue === 'define-achievements') {
        // Attendre un peu pour que l'objectif soit bien défini
        setTimeout(() => {
          this.initializeOkrAchievements();
        }, 100);
      }
    }
    if (changes['isSirView'] && !changes['isSirView'].firstChange) {
      this.setInitialAccordionState();
    }
  }

  setInitialAccordionState(): void {
    // Pour le mode define-achievements, ouvrir seulement l'accordéon des réalisations
    if (this.mode === 'define-achievements') {
      this.accordionState = {
        parentObjective: false, // Fermer l'accordéon de l'objectif parent
        accordion1: false, // Fermer la définition de l'objectif
        accordion2: false,
        accordion3: false, // Les accordéons de réalisations sont gérés par quarterAccordionState
        accordion4: false,
      };
      return;
    }

    // Pour le mode evaluate, ouvrir seulement l'accordéon des critères d'évaluation
    if (this.mode === 'evaluate') {
      this.accordionState = {
        parentObjective: false, // Fermer l'accordéon de l'objectif parent
        accordion1: false, // Fermer la définition de l'objectif
        accordion2: false, // Fermer les OKR
        accordion3: true, // Ouvrir l'accordéon des critères d'évaluation
        accordion4: this.context === 'evaluation' ? true : false, // Ouvrir l'accordéon des commentaires en contexte évaluation
      };
      return;
    }

    // Pour le mode simulate, ouvrir seulement l'accordéon des critères d'évaluation
    if (this.mode === 'simulate') {
      this.accordionState = {
        parentObjective: false, // Fermer l'accordéon de l'objectif parent
        accordion1: false, // Fermer la définition de l'objectif
        accordion2: false, // Fermer les OKR
        accordion3: true, // Ouvrir l'accordéon des critères d'évaluation
        accordion4: this.context === 'evaluation' ? true : false, // Ouvrir l'accordéon des commentaires en contexte évaluation
      };
      return;
    }

    // Pour le mode accept, ouvrir seulement l'accordéon des critères d'évaluation
    if (this.mode === 'accept') {
      this.accordionState = {
        parentObjective: false, // Fermer l'accordéon de l'objectif parent
        accordion1: false, // Fermer la définition de l'objectif
        accordion2: false, // Fermer les OKR
        accordion3: true, // Ouvrir l'accordéon des critères d'évaluation
        accordion4: this.context === 'evaluation' ? true : false, // Ouvrir l'accordéon des commentaires en contexte évaluation
      };
      return;
    }

    // Pour le mode submitted (auto-évaluation), ouvrir l'accordéon des critères d'évaluation
    if (this.mode === 'submitted') {
      this.accordionState = {
        parentObjective: false, // Fermer l'accordéon de l'objectif parent
        accordion1: false, // Fermer la définition de l'objectif
        accordion2: false, // Fermer les OKR
        accordion3: true, // Ouvrir l'accordéon des critères d'évaluation
        accordion4: this.context === 'evaluation' ? true : false, // Ouvrir l'accordéon des commentaires en contexte évaluation
      };
      return;
    }
    
    // Pour la vue SIR, ne montrer que l'accordéon 1 (Définition SMART)
    if (this.isSirView) {
      this.accordionState = {
        parentObjective: false, // Fermer l'accordéon de l'objectif parent
        accordion1: true,
        accordion2: false,
        accordion3: false,
        accordion4: false,
      };
      return;
    }
    
    // Déterminer si l'accordéon des critères doit être ouvert
    const shouldOpenCriteria = (this.mode === 'edit' || this.mode === 'view');
    
    switch (this.mode) {
      case 'view':
        this.accordionState = {
          parentObjective: !!(this.selectedParentObjective || this.objective?.parentObjective), // Ouvrir l'accordéon de l'objectif parent s'il existe
          accordion1: true,
          accordion2: true,
          accordion3: shouldOpenCriteria,
          accordion4: true, // Ouvrir l'accordéon commentaires par défaut en mode view
        };
        break;
      case 'create':
        this.accordionState = {
          parentObjective: false, // Fermer l'accordéon de l'objectif parent par défaut
          accordion1: true,
          accordion2: true,
          accordion3: false,
          accordion4: false,
        };
        break;
      case 'edit':
        this.accordionState = {
          parentObjective: false, // Fermer l'accordéon de l'objectif parent par défaut
          accordion1: true,
          accordion2: true,
          accordion3: shouldOpenCriteria,
          accordion4: true, // Ouvrir l'accordéon commentaires par défaut en mode edit
        };
        break;
      case 'fix':
        this.accordionState = {
          parentObjective: false, // Fermer l'accordéon de l'objectif parent par défaut
          accordion1: true,
          accordion2: true,
          accordion3: false,
          accordion4: false,
        };
        break;
      case 'comment':
      case 'approve':
      case 'validateReview':
      case 'validate':
        this.accordionState = {
          parentObjective: false, // Fermer l'accordéon de l'objectif parent par défaut
          accordion1: true, // Ouvrir le premier accordéon pour voir les détails de l'objectif
          accordion2: false,
          accordion3: shouldOpenCriteria,
          accordion4: true, // Ouvrir l'accordéon commentaires par défaut pour les actions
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
          target: this.objective.parentObjective.target,
          indicator: this.objective.parentObjective.indicator,
          deadline: this.objective.parentObjective.deadline
        };
      } else {
        this.selectedParentObjective = null;
      }

      // Mettre à jour le compteur de KR
      this.krCount = this.objective.okr ? this.objective.okr.length : 0;

      // Initialiser le commentaire selon le mode
      this.initializeComment();
    }
  }

  private initializeComment(): void {
    // Réinitialiser le commentaire
    this.comment = '';
    
    // D'abord, vérifier si l'objectif a un commentaire générique défini par le modal
    if (this.objective?.comment && this.objective.comment.trim() !== '') {
      this.comment = this.objective.comment;
      return; // Utiliser le commentaire du modal en priorité
    }
    
    // Sinon, charger le commentaire existant selon le mode
    switch (this.mode) {
      case 'edit':
        // Pour le mode edit (validation de revue), charger le reviewedComment s'il existe
        if (this.objective?.reviewedComment && this.objective.reviewedComment.trim() !== '') {
          this.comment = this.objective.reviewedComment;
        }
        break;
      case 'accept':
        // Pour l'acceptation, charger le acceptedComment s'il existe
        if (this.objective?.acceptedComment && this.objective.acceptedComment.trim() !== '') {
          this.comment = this.objective.acceptedComment;
        }
        break;
      case 'approve':
        // Pour l'approbation, charger le approvedComment s'il existe
        if (this.objective?.approvedComment && this.objective.approvedComment.trim() !== '') {
          this.comment = this.objective.approvedComment;
        }
        break;
      case 'validate':
        // Pour la validation, charger le validatedComment s'il existe
        if (this.objective?.validatedComment && this.objective.validatedComment.trim() !== '') {
          this.comment = this.objective.validatedComment;
        }
        break;
      case 'validateReview':
        // Pour la validation de revue, charger le reviewedComment s'il existe
        if (this.objective?.reviewedComment && this.objective.reviewedComment.trim() !== '') {
          this.comment = this.objective.reviewedComment;
        }
        break;
      case 'view':
        // En mode vue, afficher le commentaire approprié selon le contexte
        if (this.context === 'declination') {
          // En déclinaison, afficher le reviewedComment
          if (this.objective?.reviewedComment && this.objective.reviewedComment.trim() !== '') {
            this.comment = this.objective.reviewedComment;
          }
        } else {
          // En évaluation, afficher le commentaire selon le statut de l'objectif
          if (this.objective?.completedComment && this.objective.completedComment.trim() !== '') {
            this.comment = this.objective.completedComment;
          } else if (this.objective?.submittedComment && this.objective.submittedComment.trim() !== '') {
            this.comment = this.objective.submittedComment;
          } else if (this.objective?.acceptedComment && this.objective.acceptedComment.trim() !== '') {
            this.comment = this.objective.acceptedComment;
          } else if (this.objective?.validatedComment && this.objective.validatedComment.trim() !== '') {
            this.comment = this.objective.validatedComment;
          } else if (this.objective?.approvedComment && this.objective.approvedComment.trim() !== '') {
            this.comment = this.objective.approvedComment;
          }
        }
        break;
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

  private formatDateForAPI(dateString: string): string {
    if (!dateString) return '';
    
    try {
      // Si la date contient des slashes, la convertir en format ISO
      if (dateString.includes('/')) {
        const parts = dateString.split('/');
        if (parts.length === 3) {
          const day = parts[0];
          const month = parts[1];
          const year = parts[2];
          return `${year}-${month}-${day}`;
        }
      }
      
      // Si c'est déjà au format ISO ou autre, essayer de le convertir
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      
      return date.toISOString().split('T')[0]; // Format YYYY-MM-DD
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
    // Pour le mode 'edit', vérifier si le statut n'est pas 'fixé'
    if (this.mode === 'edit') {
      return this.objective?.status !== 'FIXE' && this.objective?.status !== 'fixed';
    }
    
    return this.mode === 'comment' || this.mode === 'accept' || this.mode === 'approve' || this.mode === 'validateReview' || this.mode === 'validate';
  }

  get isViewMode(): boolean {
    return this.mode === 'view';
  }

  // Méthode pour mapper les modes vers les modes acceptés par les composants enfants
  getChildMode(): 'view' | 'create' | 'accept' {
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
      case 'accept':
        return 'accept';
      case 'approve':
      case 'validateReview':
      case 'validate':
      case 'evaluate':
        return 'view';
      default:
        return 'view';
    }
  }

  // Méthode spécifique pour le composant evaluation-criteria
  getEvaluationCriteriaMode(): 'view' | 'create' | 'edit' | 'comment' | 'fixAll' | 'fix' | 'accept' | 'approve' | 'validateReview' | 'evaluate' | 'simulate' | 'submitted' {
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
      case 'accept':
        return 'accept';
      case 'approve':
      case 'validateReview':
      case 'validate':
        return 'view';
      case 'evaluate':
        return 'evaluate';
      case 'simulate':
        return 'simulate';
      case 'submitted':
        return 'submitted';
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
    const hasAtLeastOneLevel = this.levelsOfAchievementArray.length > 0;
    
    
    // Pour le mode "create", seuls les champs SMART sont obligatoires
    if (this.mode === 'create') {
      return hasSmartFields;
    }
    
    // Pour le mode "fix", seuls les champs SMART sont obligatoires (pas d'OKR requis)
    if (this.mode === 'fix') {
      return hasSmartFields;
    }
    
    // Pour le mode "edit", ne pas exiger les niveaux d'atteinte
    if (this.mode === 'edit') {
      return hasSmartFields && hasAtLeastOneOKR && hasCriteria;
    }
    
    // Pour les autres modes, exiger tous les champs si l'objectif est évalué
    return hasSmartFields && hasAtLeastOneOKR && hasCriteria && hasAtLeastOneLevel;
  }

  get deadlineForAPI(): string {
    return this.formatDateForAPI(this.smartDefinition.delai || '');
  }

  get levelsOfAchievementArray(): any[] {
    // Retourne le payload formaté avec name et headingEvaluationId
    // Vérifier que le composant est initialisé et que les critères sont chargés
    if (!this.evaluationCriteriaComponent || this.evaluationCriteriaComponent.isLoading) {
      return [];
    }
    
    const payload = this.evaluationCriteriaComponent.getCriteriaPayload();
    const displayedCriteria = this.evaluationCriteriaComponent.displayedCriteria;

    return payload || [];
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
    if (!this.strategicAxisUniqId) {
      console.warn('strategicAxisUniqId is required to load parent objectives');
      this.parentObjectives = [];
      return;
    }

    this.apiVariationsUseCases.getMyParentsObjectives(this.strategicAxisUniqId).subscribe({
      next: (response) => {
        const data = response?.data || [];
        this.parentObjectives = data.map((obj: any) => ({
          label: obj.description,
          value: obj.objectiveCode,
          target: obj.target,
          indicator: obj.indicator,
          deadline: obj.deadline
        }));
      },
      error: () => {
        this.parentObjectives = [];
      }
    });
  }

  setComment(value: string) {
    this.comment = value;
    this.commentChange.emit(this.comment);
  }

  onLevelsChange(levels: any[]): void {
    // Les niveaux sont maintenant mis à jour dans le composant enfant
    // Cette méthode peut être utilisée pour des actions supplémentaires si nécessaire
  }

  // Méthode pour vérifier si le commentaire de l'agent existe
  get hasAgentComment(): boolean {
    return !!(this.objective?.acceptedComment && this.objective.acceptedComment.trim() !== '');
  }

  // Méthode pour récupérer les commentaires à afficher selon le mode
  get commentsToDisplay(): { label: string; content: string }[] {
    if (!this.objective) return [];

    const comments: { label: string; content: string }[] = [];

    // Si on est dans le contexte d'évaluation, gérer les commentaires d'évaluation
    if (this.context === 'evaluation') {
      return this.getEvaluationComments();
    }

    switch (this.mode) {
      case 'view':
        // Pour la visualisation, afficher tous les commentaires disponibles
        if (this.objective.fixedComment && this.objective.fixedComment.trim() !== '') {
          comments.push({
            label: 'Commentaire de fixation (N+1) :',
            content: this.objective.fixedComment
          });
        }
        if (this.hasAgentComment) {
          comments.push({
            label: 'Commentaire de l\'agent :',
            content: this.objective.acceptedComment
          });
        }
        
        // Déterminer le contexte pour afficher le bon champ de validation
        const currentPath = window.location.pathname;
        const isApiAnnuel = currentPath.includes('/api/') && !currentPath.includes('api-variations');
        
        if (isApiAnnuel) {
          // En API Annuel, toujours afficher le champ de validation (N+1)
          comments.push({
            label: 'Commentaire de validation (N+1) :',
            content: this.objective.reviewedComment || ''
          });
        } else {
          // En déclinaison, afficher seulement si le commentaire existe
          if (this.objective.validatedComment && this.objective.validatedComment.trim() !== '') {
            comments.push({
              label: 'Commentaire de validation (N+1) :',
              content: this.objective.validatedComment
            });
          }
          if (this.objective.reviewedComment && this.objective.reviewedComment.trim() !== '') {
            comments.push({
              label: 'Commentaire de revue (N+1) :',
              content: this.objective.reviewedComment
            });
          }
        }
        
        if (this.objective.approvedComment && this.objective.approvedComment.trim() !== '') {
          comments.push({
            label: 'Commentaire d\'approbation (N+2) :',
            content: this.objective.approvedComment
          });
        }
        break;
      case 'accept':
        // Pour l'acceptation, afficher le commentaire de fixation (N+1)
        if (this.objective.fixedComment && this.objective.fixedComment.trim() !== '') {
          comments.push({
            label: 'Commentaire de fixation (N+1) :',
            content: this.objective.fixedComment
          });
        }
        break;
      case 'validateReview':
        // Pour la validation de revue, afficher le commentaire d'acceptation (agent)
        if (this.hasAgentComment) {
          comments.push({
            label: 'Commentaire de l\'agent :',
            content: this.objective.acceptedComment
          });
        }
        break;
      case 'validate':
        // Pour la validation, afficher le commentaire de l'agent ET le commentaire de revue
        if (this.hasAgentComment) {
          comments.push({
            label: 'Commentaire de l\'agent :',
            content: this.objective.acceptedComment
          });
        }
        // Toujours afficher le champ de validation (N+1), même s'il est vide
        comments.push({
          label: 'Commentaire de validation (N+1) :',
          content: this.objective.validatedComment || ''
        });
        break;
      case 'approve':
        // Pour l'approbation, afficher TOUS les commentaires du processus dans l'ordre chronologique
        // 1. Commentaire de fixation (N+1)
        if (this.objective.fixedComment && this.objective.fixedComment.trim() !== '') {
          comments.push({
            label: 'Commentaire de fixation (N+1) :',
            content: this.objective.fixedComment
          });
        }
        // 2. Commentaire de l'agent (acceptation)
        if (this.hasAgentComment) {
          comments.push({
            label: 'Commentaire de l\'agent :',
            content: this.objective.acceptedComment
          });
        }
        // 3. Commentaire de revue (N+1)
        if (this.objective.reviewedComment && this.objective.reviewedComment.trim() !== '') {
          comments.push({
            label: 'Commentaire de revue (N+1) :',
            content: this.objective.reviewedComment
          });
        }
        // 4. Commentaire de validation (N+1)
        if (this.objective.validatedComment && this.objective.validatedComment.trim() !== '') {
          comments.push({
            label: 'Commentaire de validation (N+1) :',
            content: this.objective.validatedComment
          });
        }
        break;
      case 'edit':
        // Pour le mode edit, afficher le commentaire seulement si le statut n'est pas 'fixé'
        if (this.objective?.status !== 'FIXE' && this.objective?.status !== 'fixed') {
          // Pour le mode edit (validation de revue), afficher le commentaire d'acceptation (agent)
          if (this.hasAgentComment) {
            comments.push({
              label: 'Commentaire de l\'agent :',
              content: this.objective.acceptedComment
            });
          }
        }
        break;
      case 'comment':
        // Pour les commentaires génériques, afficher tous les commentaires disponibles
        if (this.objective.fixedComment && this.objective.fixedComment.trim() !== '') {
          comments.push({
            label: 'Commentaire de fixation (N+1) :',
            content: this.objective.fixedComment
          });
        }
        if (this.hasAgentComment) {
          comments.push({
            label: 'Commentaire de l\'agent :',
            content: this.objective.acceptedComment
          });
        }
        if (this.objective.validatedComment && this.objective.validatedComment.trim() !== '') {
          comments.push({
            label: 'Commentaire de validation (N+1) :',
            content: this.objective.validatedComment
          });
        }
        break;
    }
    return comments;
  }

  // Méthode pour récupérer les commentaires spécifiques à la section évaluation
  private getEvaluationComments(): { label: string; content: string }[] {
    if (!this.objective) return [];

    const comments: { label: string; content: string }[] = [];

    // Commentaire d'évaluation (commentaire global de l'évaluation)
    if (this.objective.comment && this.objective.comment.trim() !== '') {
      comments.push({
        label: 'Commentaire d\'évaluation :',
        content: this.objective.comment
      });
    }

    // Commentaire de fixation (N+1) si disponible
    if (this.objective.fixedComment && this.objective.fixedComment.trim() !== '') {
      comments.push({
        label: 'Commentaire de fixation (N+1) :',
        content: this.objective.fixedComment
      });
    }

    // Commentaire de l'agent si disponible
    if (this.hasAgentComment) {
      comments.push({
        label: 'Commentaire de l\'agent :',
        content: this.objective.acceptedComment
      });
    }

    // Commentaire de validation (N+1) si disponible
    if (this.objective.validatedComment && this.objective.validatedComment.trim() !== '') {
      comments.push({
        label: 'Commentaire de validation (N+1) :',
        content: this.objective.validatedComment
      });
    }

    // Commentaire de revue (N+1) si disponible
    if (this.objective.reviewedComment && this.objective.reviewedComment.trim() !== '') {
      comments.push({
        label: 'Commentaire de revue (N+1) :',
        content: this.objective.reviewedComment
      });
    }

    // Commentaire d'approbation (N+2) si disponible
    if (this.objective.approvedComment && this.objective.approvedComment.trim() !== '') {
      comments.push({
        label: 'Commentaire d\'approbation (N+2) :',
        content: this.objective.approvedComment
      });
    }

    return comments;
  }

  // Méthodes pour le mode define-achievements
  private initializeOkrAchievements(): void {
    if (this.objective && this.objective.okr) {
      // Vider le cache pour forcer la relecture des données
      this.quarterDataCache = {};
      
      // Initialiser l'état de l'accordion (tous fermés par défaut)
      this.okrAccordionState = {};
      
      // Déterminer quels trimestres ont des données
      this.determineQuartersWithData();
    }
  }

  private determineQuartersWithData(): void {
    this.quartersWithData = [];
    this.quarterAccordionState = {};
    
    if (!this.objective || !this.objective.okr) return;
    
    // Mapping correct des trimestres vers les champs
    const quarterFieldMap: { [key: string]: string } = {
      'q1': 'achievementOne',
      'q2': 'achievementTwo', 
      'q3': 'achievementThree',
      'q4': 'achievementFour'
    };
    
    const quarters = ['q1', 'q2', 'q3', 'q4'];
    
    quarters.forEach(quarter => {
      const achievementField = quarterFieldMap[quarter];
      const hasData = this.objective.okr.some((okr: any) => {
        return okr[achievementField] && okr[achievementField].trim() !== '';
      });
      
      // Inclure le trimestre s'il a des données OU s'il s'agit du trimestre actuel
      if (hasData || quarter === this.quarter) {
        this.quartersWithData.push(quarter);
        // Ouvrir par défaut le trimestre actuel, fermer les autres
        this.quarterAccordionState[quarter] = quarter === this.quarter;
      }
    });
  }

  // Méthode pour déterminer si un trimestre est éditable
  isQuarterEditable(quarter: string): boolean {
    // Seul le trimestre actuel est éditable
    return quarter === this.quarter;
  }

  toggleOkrAccordion(index: number): void {
    this.okrAccordionState[index] = !this.okrAccordionState[index];
  }

  toggleOkrAccordionForQuarter(quarter: string, index: number): void {
    if (!this.okrAccordionStateByQuarter[quarter]) {
      this.okrAccordionStateByQuarter[quarter] = {};
    }
    this.okrAccordionStateByQuarter[quarter][index] = !this.okrAccordionStateByQuarter[quarter][index];
  }

  isOkrAccordionOpenForQuarter(quarter: string, index: number): boolean {
    return this.okrAccordionStateByQuarter[quarter]?.[index] || false;
  }

  toggleQuarterAccordion(quarter: string): void {
    this.quarterAccordionState[quarter] = !this.quarterAccordionState[quarter];
  }

  getOkrsForQuarter(quarter: string): any[] {
    if (!this.objective || !this.objective.okr) return [];
    
    // Mapping correct des trimestres vers les champs
    const quarterFieldMap: { [key: string]: string } = {
      'q1': 'achievementOne',
      'q2': 'achievementTwo', 
      'q3': 'achievementThree',
      'q4': 'achievementFour'
    };
    
    const achievementField = quarterFieldMap[quarter];
    if (!achievementField) return [];
    // Vérifier le cache d'abord
    if (this.quarterDataCache[quarter]) {
      return this.quarterDataCache[quarter];
    }
    
    // Créer les données pour ce trimestre
    const quarterData = this.objective.okr.map((okr: any, index: number) => {
      const achievementValue = okr[achievementField] || '';
      // Initialiser l'état de l'accordéon pour ce trimestre si nécessaire
      if (!this.okrAccordionStateByQuarter[quarter]) {
        this.okrAccordionStateByQuarter[quarter] = {};
      }
      if (this.okrAccordionStateByQuarter[quarter][index] === undefined) {
        this.okrAccordionStateByQuarter[quarter][index] = false;
      }
      
      const okrWithAchievement = {
        ...okr,
        achievement: achievementValue,
        // Méthode pour sauvegarder la valeur
        saveAchievement: (value: string) => {
          okr[achievementField] = value;
          // Mettre à jour la propriété achievement aussi
          okrWithAchievement.achievement = value;
        }
      };
      
      return okrWithAchievement;
    });
    // Mettre en cache
    this.quarterDataCache[quarter] = quarterData;
    
    return quarterData;
  }

  getAchievementDate(okr: any, quarter: string): string | null {
    if (!okr || this.mode !== 'define-achievements') return null;
    
    const quarterFieldMap: { [key: string]: string } = {
      'q1': 'achievementOneAt',
      'q2': 'achievementTwoAt', 
      'q3': 'achievementThreeAt',
      'q4': 'achievementFourAt'
    };
    
    const dateField = quarterFieldMap[quarter];
    return okr[dateField] || null;
  }

  formatAchievementDate(dateString: string): string {
    if (!dateString) return '';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return dateString;
    }
  }

  getQuarterLabel(quarter: string): string {
    const quarterMap: { [key: string]: string } = {
      'q1': 'Q1',
      'q2': 'Q2', 
      'q3': 'Q3',
      'q4': 'Q4'
    };
    return quarterMap[quarter] || quarter.toUpperCase();
  }

  getEvaluationData(): any {
    // Cette méthode sera appelée par le composant evaluation-criteria
    // Elle retourne les données d'évaluation collectées
    return this.evaluationCriteriaComponent?.getEvaluationData?.() || null;
  }

  // Méthode pour gérer le changement de report
  onPostponeChange(isPostponed: boolean): void {
    // Cette méthode peut être utilisée pour des actions supplémentaires
    // quand l'état de report change
    console.log('Évaluation reportée:', isPostponed);
  }

  // Méthode pour obtenir le commentaire approprié selon le mode et le contexte
  getAppropriateComment(): string {
    if (!this.objective) return '';

    // D'abord, vérifier si l'objectif a un commentaire générique défini par le modal
    if (this.objective.comment && this.objective.comment.trim() !== '') {
      return this.objective.comment;
    }

    // Sinon, retourner le commentaire spécifique selon le mode et le contexte
    switch (this.mode) {
      case 'edit':
      case 'validateReview':
        return this.objective.reviewedComment || '';
      case 'accept':
        return this.objective.acceptedComment || '';
      case 'approve':
        return this.objective.approvedComment || '';
      case 'validate':
        return this.objective.validatedComment || '';
      case 'view':
        // En mode vue, afficher le commentaire approprié selon le contexte
        if (this.context === 'declination') {
          return this.objective.reviewedComment || '';
        } else {
          // En évaluation, afficher le commentaire selon le statut de l'objectif
          return this.objective.completedComment || 
                 this.objective.submittedComment || 
                 this.objective.acceptedComment || 
                 this.objective.validatedComment || 
                 this.objective.approvedComment || '';
        }
      case 'evaluate':
      case 'simulate':
      case 'submitted':
        // Pour les modes d'évaluation, utiliser le commentaire d'évaluation approprié
        return this.objective.completedComment || 
               this.objective.submittedComment || 
               this.objective.simulatedComment || '';
      default:
        return this.objective.completedComment || '';
    }
  }


  // Méthode pour construire l'URL du document de référence
  getDocumentUrl(document: any): string {
    if (!document) {
      return '#';
    }
    
    // Si le document a déjà une URL complète, l'utiliser directement
    if (document.url && document.url.startsWith('http')) {
      return document.url;
    }
    
    // Sinon, retourner le chemin relatif
    return document.path || document.url || '#';
  }

  // Méthode pour vérifier si l'URL du document est prête
  isDocumentUrlReady(document: any): boolean {
    return !!(document && (document.path || document.url));
  }

  // Méthode pour gérer le clic sur le document
  onDocumentClick(event: Event, document: any): void {
    if (!this.isDocumentUrlReady(document)) {
      event.preventDefault();
      console.warn('⚠️ Document URL not ready, preventing default action');
      return;
    }

    const url = this.getDocumentUrl(document);
    // Forcer l'ouverture dans un nouvel onglet
    window.open(url, '_blank');
  }
}
