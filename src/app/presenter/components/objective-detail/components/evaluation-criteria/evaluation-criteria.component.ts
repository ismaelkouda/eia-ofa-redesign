import { Component, Input, OnInit, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { HeadingEvaluationUseCases } from '@application/use-cases/heading-evaluation.usecases';
import { environment } from 'src/environments/environment';
import { NotificationService } from '@core/services/notification.service';

@Component({
  selector: 'app-evaluation-criteria',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './evaluation-criteria.component.html',
  styleUrls: ['./evaluation-criteria.component.scss'],
})
export class EvaluationCriteriaComponent implements OnInit, OnChanges {
  @Input() mode: 'view' | 'create' | 'edit' | 'comment' | 'fixAll' | 'fix' | 'accept' | 'approve' | 'validateReview' | 'evaluate' | 'simulate' | 'submitted' = 'view';
  @Input() levelsOfAchievement: any[] = [];
  @Input() context: 'evaluation' | 'declination' = 'evaluation'; // Nouveau: contexte pour différencier évaluation vs déclinaison
  @Input() objectiveStatus: string = ''; // Nouveau: statut de l'objectif pour déterminer si la description est modifiable
  @Input() note: any = null; // Nouveau: note sélectionnée pour pré-sélectionner le critère
  @Input() completedComment: string = ''; // Nouveau: commentaire d'évaluation pour pré-remplir la zone de commentaire
  @Input() supportingEvaluationDocument: any = null; // Document d'évaluation
  @Input() objective: any = null; // Objectif complet pour accéder à isEvaluated
  @Output() levelsChange = new EventEmitter<any[]>();
  @Output() postponeChange = new EventEmitter<boolean>();

  criteriaRefValues: any[] = [];
  isLoading = true;

  // Propriétés pour les nouvelles colonnes - un seul critère peut être sélectionné
  selectedEvaluation: string | null = null;

  // Propriétés pour les zones globales (rowspan)
  globalComment = '';
  globalJustifName = '';
  globalJustifFile: File | null = null;

  // Propriété pour le report d'évaluation
  isPostponed = false;

  // Propriétés pour les documents

  constructor(private http: HttpClient, private headingEvaluationUseCases: HeadingEvaluationUseCases,
    private notificationService: NotificationService,
  ) { }

  ngOnInit(): void {
    // this.loadMinioUrl();
    this.headingEvaluationUseCases.getHeadingEvaluationsForIPA().subscribe({
      next: (res) => {
        // S'assurer que la structure respecte l'API et ajouter la propriété level
        this.criteriaRefValues = (res?.data || []).map((item: any) => ({
          id: item.id,
          name: item.name,
          value: item.value,
          description: item.description,
          level: ''
        }));
        this.isLoading = false;
        // Appliquer les niveaux d'atteinte existants après le chargement
        this.applyExistingLevels();
        // Pré-sélectionner la note après le chargement des critères
        setTimeout(() => {
          this.selectExistingNote();
        }, 100);

        // Initialiser le commentaire global
        this.initializeGlobalComment();
      },
      error: () => {
        this.criteriaRefValues = [];
        this.isLoading = false;
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['levelsOfAchievement'] && changes['levelsOfAchievement'].currentValue && !this.isLoading) {
      this.applyExistingLevels();
    }

    // Charger les données d'évaluation existantes en mode 'accept'
    if (changes['mode'] && this.mode === 'accept' && this.levelsOfAchievement?.length > 0) {
      this.loadExistingEvaluationData();
    }

    // Pré-sélectionner la note en mode évaluation
    if (changes['note'] && this.note && this.context === 'evaluation') {
      setTimeout(() => {
        this.selectExistingNote();
      }, 100);
    }

    // Initialiser isPostponed basé sur isEvaluated
    if (changes['objective'] && this.objective) {
      this.initializePostponeState();
      this.initializeGlobalCommentFromObjective();
    }

    // Réinitialiser le report si ce n'est pas le mode evaluate
    if (changes['mode'] && this.mode !== 'evaluate') {
      this.isPostponed = false;
    }

    // Aussi essayer de sélectionner si les critères sont déjà chargés
    if (changes['note'] && this.note && this.context === 'evaluation' && !this.isLoading && this.criteriaRefValues?.length > 0) {
      setTimeout(() => {
        this.selectExistingNote();
      }, 100);
    }

    // Essayer de sélectionner la note même si elle n'a pas "changé" mais qu'elle existe
    if (this.note && this.context === 'evaluation' && !this.isLoading && this.criteriaRefValues?.length > 0) {
      setTimeout(() => {
        this.selectExistingNote();
      }, 100);
    }

    // Initialiser le commentaire global avec completedComment
    if (changes['completedComment']) {
      this.globalComment = this.completedComment || '';
    }

    // Aussi initialiser si le commentaire n'a pas "changé" mais qu'il existe
    if (this.completedComment !== undefined && this.globalComment === '') {
      this.globalComment = this.completedComment || '';
    }
  }

  private applyExistingLevels(): void {
    if (!this.levelsOfAchievement || this.levelsOfAchievement.length === 0) return;

    this.criteriaRefValues.forEach(criteria => {
      const existing = this.levelsOfAchievement.find(
        (la) => la.headingEvaluation?.id === criteria.id
      );
      if (existing) {
        criteria.level = existing.name || '';
      }
    });
  }

  onLevelChange(criteria: any): void {
    // Émettre les changements pour notifier le parent
    this.levelsChange.emit(this.getCriteriaPayload());
  }

  // Méthode pour obtenir le payload des critères d'évaluation
  getCriteriaPayload(): any[] {
    const criteriaWithLevels = this.criteriaRefValues
      .filter(crit => crit.level && crit.level.trim() !== '')
      .map(crit => ({
        name: crit.level.trim(),
        headingEvaluationId: crit.id
      }));

    return criteriaWithLevels;
  }

  getNoteColor(value: string | number): string {
    const val = typeof value === 'string' ? parseInt(value) : value;

    // Couleurs selon les points 50, 75, 100, 125, 150
    switch (val) {
      case 50:
        return 'note-red';      // 50 points - Rouge
      case 75:
        return 'note-orange';   // 75 points - Orange
      case 100:
        return 'note-yellow';   // 100 points - Jaune
      case 125:
        return 'note-green';    // 125 points - Vert
      case 150:
        return 'note-blue';     // 150 points - Bleu
      // Fallback pour les anciens niveaux 1-4
      case 1:
        return 'note-red';
      case 2:
        return 'note-orange';
      case 3:
        return 'note-green';
      case 4:
        return 'note-blue';
      default:
        return 'note-orange';
    }
  }


  get isViewMode(): boolean {
    return this.mode === 'view';
  }

  get displayedCriteria(): any[] {
    // Retourner directement criteriaRefValues pour que les modifications soient persistées
    return this.criteriaRefValues;
  }

  // Méthodes pour les nouvelles colonnes
  onEvaluationChange(criteriaId: string, event: Event): void {
    const target = event.target as HTMLInputElement;

    // Pour les boutons radio, on sélectionne directement le critère
    if (target.checked) {
      this.selectedEvaluation = criteriaId;
    } else {
      // Si on décoche (peu probable avec les radio), on désélectionne
      this.selectedEvaluation = null;
    }

  }

  onGlobalCommentChange(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.globalComment = target.value;
  }

  onGlobalJustificationChange(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    this.globalJustifName = file ? file.name : '';
    this.globalJustifFile = file || null;
  }

  downloadJustificationFile(): void {
    console.log('🔍 downloadJustificationFile - globalJustifFile:', this.supportingEvaluationDocument);
    const file = this.globalJustifFile as File | null;
    const defaultFile = this.supportingEvaluationDocument;

    if (!file && !defaultFile) {
      this.notificationService.success('Aucun fichier à afficher');
      return;
    }
    if (file) window.open(URL.createObjectURL(file as File), '_blank');
    if (defaultFile) window.open(defaultFile, '_blank');

    // if (this.globalJustifFile) {
    //   // Créer un lien de téléchargement pour le fichier
    //   const url = URL.createObjectURL(this.globalJustifFile);
    //   const link = document.createElement('a');
    //   alert()
    //   link.href = url;
    //   link.download = this.globalJustifName || 'justification.pdf';
    //   document.body.appendChild(link);
    //   link.click();
    //   document.body.removeChild(link);
    //   URL.revokeObjectURL(url);
    // } else if (this.globalJustifName) {
    //   // Si on a seulement le nom du fichier, essayer de télécharger depuis l'API
    //   // TODO: Implémenter le téléchargement depuis l'API si nécessaire
    // }
  }

  get isEvaluateMode(): boolean {
    const result = this.context === 'declination'
      ? (this.mode === 'evaluate' || this.mode === 'simulate')
      : this.context === 'evaluation'
        ? (this.mode !== 'view' && this.mode !== 'submitted' || this.shouldShowEvaluationInViewMode())
        : (this.mode === 'evaluate' || this.mode === 'simulate');


    return result;
  }

  private shouldShowEvaluationInViewMode(): boolean {
    // Pour le contexte d'évaluation, toujours afficher les colonnes d'évaluation 
    // même en mode view pour permettre la visualisation des données d'évaluation
    console.log('🔍 shouldShowEvaluationInViewMode - objectiveStatus:', this.objectiveStatus);
    console.log('🔍 shouldShowEvaluationInViewMode - context:', this.context);
    console.log('🔍 shouldShowEvaluationInViewMode - mode:', this.mode);

    // En mode évaluation, toujours afficher les colonnes d'évaluation
    return this.context === 'evaluation';
  }

  get isLevelInputDisabled(): boolean {
    // En mode view, toujours désactiver tout
    if (this.mode === 'view') {
      return true;
    }

    // En mode accept, désactiver les descriptions des niveaux de réalisation
    if (this.mode === 'accept') {
      return true;
    }

    // En mode create, toujours permettre l'édition
    if (this.mode === 'create') {
      return false;
    }

    // Si le contexte est 'evaluation', désactiver sauf en mode create
    if (this.context === 'evaluation') {
      return (this.mode as any) !== 'create';
    }

    // Si le contexte est 'declination', vérifier le statut de l'objectif
    if (this.context === 'declination') {
      // Désactiver si le statut est accepté, validé ou approuvé
      const isFinalStatus = !!(this.objectiveStatus && (
        this.objectiveStatus.toLowerCase() === 'accepted' ||
        this.objectiveStatus.toLowerCase() === 'accepté' ||
        this.objectiveStatus.toLowerCase() === 'validated' ||
        this.objectiveStatus.toLowerCase() === 'validé' ||
        this.objectiveStatus.toLowerCase() === 'approved' ||
        this.objectiveStatus.toLowerCase() === 'approuvé'
      ));

      // En mode declination, permettre l'édition sauf si le statut est final
      return isFinalStatus;
    }

    // Par défaut, désactiver
    return true;
  }

  // Méthode pour charger les données d'évaluation existantes en mode 'accept'
  private loadExistingEvaluationData(): void {
    if (!this.levelsOfAchievement || this.levelsOfAchievement.length === 0) return;

    // Charger l'évaluation sélectionnée
    const evaluation = this.levelsOfAchievement.find(level => level.isSelected);
    if (evaluation) {
      this.selectedEvaluation = evaluation.criteriaId;
    }

    // Charger le commentaire global
    const commentLevel = this.levelsOfAchievement.find(level => level.comment);
    if (commentLevel) {
      this.globalComment = commentLevel.comment;
    }

    // Charger la justification
    const justifLevel = this.levelsOfAchievement.find(level => level.justification);
    if (justifLevel) {
      this.globalJustifName = justifLevel.justification;
    }
  }


  // Méthode pour initialiser le commentaire global
  private initializeGlobalComment(): void {
    this.globalComment = this.completedComment || '';
  }

  // Méthode pour pré-sélectionner la note existante
  private selectExistingNote(): void {
    if (!this.note) {
      return;
    }

    // Vérifier différentes structures possibles de l'objet note
    let noteId = null;
    if (this.note.headingEvaluation && this.note.headingEvaluation.id) {
      // Structure: { id: "criteriaId", headingEvaluation: { id: "evaluationId" } }
      noteId = this.note.headingEvaluation.id;
    } else if (this.note.headingEvaluationId) {
      noteId = this.note.headingEvaluationId;
    } else if (this.note.id) {
      noteId = this.note.id;
    } else if (this.note.criteriaId) {
      noteId = this.note.criteriaId;
    } else if (typeof this.note === 'string' || typeof this.note === 'number') {
      noteId = this.note;
    }

    if (!noteId) {
      return;
    }

    // Trouver le critère correspondant à la note sélectionnée
    const matchingCriteria = this.criteriaRefValues.find(crit => crit.id === noteId);

    if (matchingCriteria) {
      this.selectedEvaluation = noteId;
    }
  }


  // Méthode pour construire l'URL du document d'évaluation
  getEvaluationDocumentUrl(): string {
    if (!this.supportingEvaluationDocument) {
      return '#';
    }

    // Si supportingEvaluationDocument est une chaîne (URL directe), l'utiliser
    if (typeof this.supportingEvaluationDocument === 'string') {
      return this.supportingEvaluationDocument;
    }

    // Si c'est un objet avec une propriété url
    if (this.supportingEvaluationDocument.url) {
      return this.supportingEvaluationDocument.url;
    }

    // Sinon, utiliser le chemin relatif
    return this.supportingEvaluationDocument.path || '#';
  }

  // Méthode pour obtenir le nom du document d'évaluation
  getEvaluationDocumentName(): string {
    if (!this.supportingEvaluationDocument) {
      return 'Document d\'évaluation';
    }

    // Si supportingEvaluationDocument est une chaîne, extraire le nom du fichier
    if (typeof this.supportingEvaluationDocument === 'string') {
      const url = this.supportingEvaluationDocument;
      const fileName = url.split('/').pop() || 'Document d\'évaluation';
      return fileName;
    }

    // Si c'est un objet avec une propriété name
    return this.supportingEvaluationDocument.name || 'Document d\'évaluation';
  }

  // Méthode pour initialiser l'état du report basé sur isEvaluated
  initializePostponeState(): void {
    if (this.objective && this.mode === 'evaluate') {
      // Si isEvaluated est false, cela signifie que l'évaluation a été reportée
      // Si isEvaluated est true, l'évaluation a été faite normalement
      this.isPostponed = this.objective.isEvaluated === false;
    }
  }

  // Méthode pour vérifier si un objectif a été reporté
  hasBeenPostponed(): boolean {
    if (!this.objective) return false;

    // Si isEvaluated est explicitement false, c'est reporté
    return this.objective.isEvaluated === false;
  }

  // Méthode pour initialiser le commentaire global basé sur l'objectif
  initializeGlobalCommentFromObjective(): void {
    if (this.objective && this.mode === 'evaluate') {
      // Si l'évaluation est reportée (isEvaluated: false), afficher le completedComment
      if (this.objective.isEvaluated === false && this.objective.completedComment) {
        this.globalComment = this.objective.completedComment;
      }
      // Sinon, utiliser le completedComment normal
      else if (this.objective.completedComment) {
        this.globalComment = this.objective.completedComment;
      }
    }
  }

  // Méthode pour gérer le changement de report
  onPostponeChange(): void {
    this.postponeChange.emit(this.isPostponed);

    // Si on active le report, désélectionner l'évaluation et vider les niveaux
    if (this.isPostponed) {
      this.selectedEvaluation = null;
      this.criteriaRefValues.forEach(crit => {
        crit.level = '';
      });
      this.levelsChange.emit(this.criteriaRefValues);
    }
  }

  // Méthode pour vérifier si l'évaluation est valide (commentaire obligatoire si reporté)
  isEvaluationValid(): boolean {
    // En mode simulation ou visualisation, ne pas prendre en compte le report
    if (this.mode === 'simulate' || this.mode === 'view') {
      return this.selectedEvaluation !== null;
    }

    if (this.isPostponed) {
      return !!(this.globalComment && this.globalComment.trim() !== '');
    }
    return this.selectedEvaluation !== null;
  }

  // Méthode pour obtenir les données d'évaluation
  getEvaluationData(): any {
    return {
      selectedEvaluation: this.selectedEvaluation,
      globalComment: this.globalComment,
      globalJustifFile: this.globalJustifFile,
      isPostponed: this.isPostponed
    };
  }
}
