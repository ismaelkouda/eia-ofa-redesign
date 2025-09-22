import { Component, Input, OnInit, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { HeadingEvaluationUseCases } from '@application/use-cases/heading-evaluation.usecases';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-evaluation-criteria',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './evaluation-criteria.component.html',
  styleUrls: ['./evaluation-criteria.component.scss'],
})
export class EvaluationCriteriaComponent implements OnInit, OnChanges {
  @Input() mode: 'view' | 'create' | 'edit' | 'comment' | 'fixAll' | 'fix' | 'accept' | 'approve' | 'validateReview' | 'evaluate' | 'simulate' = 'view';
  @Input() levelsOfAchievement: any[] = [];
  @Input() context: 'evaluation' | 'declination' = 'evaluation'; // Nouveau: contexte pour différencier évaluation vs déclinaison
  @Input() objectiveStatus: string = ''; // Nouveau: statut de l'objectif pour déterminer si la description est modifiable
  @Input() note: any = null; // Nouveau: note sélectionnée pour pré-sélectionner le critère
  @Input() completedComment: string = ''; // Nouveau: commentaire d'évaluation pour pré-remplir la zone de commentaire
  @Input() supportingEvaluationDocument: any = null; // Document d'évaluation
  @Output() levelsChange = new EventEmitter<any[]>();
  
  criteriaRefValues: any[] = [];
  isLoading = true;
  
  // Propriétés pour les nouvelles colonnes - un seul critère peut être sélectionné
  selectedEvaluation: string | null = null;
  
  // Propriétés pour les zones globales (rowspan)
  globalComment = '';
  globalJustifName = '';
  globalJustifFile: File | null = null;

  // Propriétés pour les documents
  minioUrl: string = '';

  constructor(private http: HttpClient, private headingEvaluationUseCases: HeadingEvaluationUseCases) {}

  ngOnInit(): void {
    this.loadMinioUrl();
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
    console.log('🔄 ngOnChanges called with changes:', Object.keys(changes));
    console.log('🔄 Current note:', this.note);
    console.log('🔄 Current context:', this.context);
    console.log('🔄 Current isLoading:', this.isLoading);
    console.log('🔄 Current criteriaRefValues length:', this.criteriaRefValues?.length);
    
    if (changes['levelsOfAchievement'] && changes['levelsOfAchievement'].currentValue && !this.isLoading) {
      console.log('levelsOfAchievement changed:', this.levelsOfAchievement);
      this.applyExistingLevels();
    }
    
    // Charger les données d'évaluation existantes en mode 'accept'
    if (changes['mode'] && this.mode === 'accept' && this.levelsOfAchievement?.length > 0) {
      this.loadExistingEvaluationData();
    }
    
    // Pré-sélectionner la note en mode évaluation
    if (changes['note'] && this.note && this.context === 'evaluation') {
      console.log('🎯 Note changed, attempting to select:', this.note);
      setTimeout(() => {
        this.selectExistingNote();
      }, 100);
    }
    
    // Aussi essayer de sélectionner si les critères sont déjà chargés
    if (changes['note'] && this.note && this.context === 'evaluation' && !this.isLoading && this.criteriaRefValues?.length > 0) {
      console.log('🎯 Note changed and criteria loaded, attempting to select:', this.note);
      setTimeout(() => {
        this.selectExistingNote();
      }, 100);
    }
    
    // Essayer de sélectionner la note même si elle n'a pas "changé" mais qu'elle existe
    if (this.note && this.context === 'evaluation' && !this.isLoading && this.criteriaRefValues?.length > 0) {
      console.log('🎯 Note exists and criteria loaded, attempting to select:', this.note);
      setTimeout(() => {
        this.selectExistingNote();
      }, 100);
    }
    
    // Initialiser le commentaire global avec completedComment
    if (changes['completedComment'] && this.completedComment) {
      console.log('💬 Completed comment changed:', this.completedComment);
      this.globalComment = this.completedComment;
    }
    
    // Aussi initialiser si le commentaire existe mais n'a pas "changé"
    if (this.completedComment && !this.globalComment) {
      console.log('💬 Initializing global comment with completedComment:', this.completedComment);
      this.globalComment = this.completedComment;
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
        console.log(`Applied existing level for ${criteria.name}: ${criteria.level}`);
      }
    });
  }

  onLevelChange(criteria: any): void {
    console.log(`Level changed for ${criteria.name}: ${criteria.level}`);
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
    
    console.log(`Evaluation changed for ${criteriaId}: selected=${this.selectedEvaluation}`);
  }

  onGlobalCommentChange(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.globalComment = target.value;
    console.log('Global comment changed:', this.globalComment);
  }

  onGlobalJustificationChange(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    this.globalJustifName = file ? file.name : '';
    this.globalJustifFile = file || null;
    console.log('Global justification changed:', file);
  }

  downloadJustificationFile(): void {
    if (this.globalJustifFile) {
      // Créer un lien de téléchargement pour le fichier
      const url = URL.createObjectURL(this.globalJustifFile);
      const link = document.createElement('a');
      link.href = url;
      link.download = this.globalJustifName || 'justification.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } else if (this.globalJustifName) {
      // Si on a seulement le nom du fichier, essayer de télécharger depuis l'API
      console.log('Téléchargement du fichier:', this.globalJustifName);
      // TODO: Implémenter le téléchargement depuis l'API si nécessaire
    }
  }

  get isEvaluateMode(): boolean {
    const result = this.context === 'declination' 
      ? (this.mode === 'evaluate' || this.mode === 'simulate')
      : this.context === 'evaluation' 
        ? (this.mode !== 'view' || this.shouldShowEvaluationInViewMode())
        : (this.mode === 'evaluate' || this.mode === 'simulate');
    
    console.log('🎯 Evaluation Criteria isEvaluateMode:', {
      mode: this.mode,
      context: this.context,
      isEvaluateMode: result,
      willShowEvaluationColumns: result
    });
    
    return result;
  }

  private shouldShowEvaluationInViewMode(): boolean {
    // Pour le contexte d'évaluation, afficher les colonnes d'évaluation 
    // même en mode view si l'objectif est dans un état qui nécessite l'évaluation
    const status = (this.objectiveStatus || '').toLowerCase();
    return status === 'accepted' || status === 'validated' || status === 'approved' || 
           status === 'completed' || status === 'submitted';
  }

  get isLevelInputDisabled(): boolean {
    console.log('🔍 isLevelInputDisabled - Input values:', {
      mode: this.mode,
      context: this.context,
      objectiveStatus: this.objectiveStatus,
      contextType: typeof this.context,
      objectiveStatusType: typeof this.objectiveStatus
    });
    
    // En mode view, toujours désactiver tout
    if (this.mode === 'view') {
      console.log('🔒 Mode is view - disabling everything');
      return true;
    }
    
    // Si le contexte est 'evaluation', toujours désactiver
    if (this.context === 'evaluation') {
      console.log('🔒 Context is evaluation - disabling');
      return true;
    }
    
    // Si le contexte est 'declination', vérifier le statut de l'objectif
    if (this.context === 'declination') {
      console.log('🔍 Context is declination - checking status');
      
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
      // Ne pas vérifier le mode car on veut permettre l'édition dans tous les modes en declination
      const result = isFinalStatus;
      
      console.log('🔒 Level Input Disabled (declination):', {
        mode: this.mode,
        context: this.context,
        objectiveStatus: this.objectiveStatus,
        isFinalStatus: isFinalStatus,
        isLevelInputDisabled: result,
        willDisableLevelInput: result
      });
      
      return result;
    }
    
    // Par défaut, désactiver
    console.log('🔒 Default case - disabling');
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

  // Méthode pour obtenir les données d'évaluation complètes
  getEvaluationData(): any {
    return {
      selectedEvaluation: this.selectedEvaluation,
      globalComment: this.globalComment,
      globalJustifName: this.globalJustifName,
      globalJustifFile: this.globalJustifFile
    };
  }

  // Méthode pour initialiser le commentaire global
  private initializeGlobalComment(): void {
    console.log('💬 initializeGlobalComment called:', {
      completedComment: this.completedComment,
      globalComment: this.globalComment,
      context: this.context
    });
    
    if (this.completedComment && this.completedComment.trim() !== '') {
      this.globalComment = this.completedComment;
      console.log('✅ Global comment initialized with completedComment:', this.completedComment);
    }
  }

  // Méthode pour pré-sélectionner la note existante
  private selectExistingNote(): void {
    console.log('🔍 selectExistingNote called:', {
      note: this.note,
      noteType: typeof this.note,
      noteKeys: this.note ? Object.keys(this.note) : 'no note',
      criteriaRefValues: this.criteriaRefValues,
      criteriaRefValuesLength: this.criteriaRefValues?.length,
      context: this.context
    });
    
    if (!this.note) {
      console.log('❌ No note found');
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
    
    console.log('🔍 Note ID extracted:', noteId);
    
    if (!noteId) {
      console.log('❌ No valid note ID found in note object:', this.note);
      return;
    }
    
    console.log('🎯 Selecting existing note with ID:', noteId);
    
    // Trouver le critère correspondant à la note sélectionnée
    const matchingCriteria = this.criteriaRefValues.find(crit => crit.id === noteId);
    console.log('🔍 Matching criteria search:', {
      noteId: noteId,
      criteriaIds: this.criteriaRefValues.map(c => c.id),
      matchingCriteria: matchingCriteria
    });
    
    if (matchingCriteria) {
      this.selectedEvaluation = noteId;
      console.log('✅ Note pre-selected:', noteId, 'for criteria:', matchingCriteria.name);
    } else {
      console.warn('⚠️ No matching criteria found for note ID:', noteId);
    }
  }

  // Méthode pour charger l'URL MinIO depuis l'API variables
  private loadMinioUrl(): void {
    this.http.get(`${environment.apiBaseUrl}campaign-and-base-settings/v1.0/variables`).subscribe({
      next: (response: any) => {
        if (response?.data?.minioUrl) {
          this.minioUrl = response.data.minioUrl;
          console.log('MinIO URL loaded:', this.minioUrl);
        }
      },
      error: (error) => {
        console.error('Erreur lors du chargement de l\'URL MinIO:', error);
      }
    });
  }

  // Méthode pour construire l'URL du document d'évaluation
  getEvaluationDocumentUrl(): string {
    if (!this.supportingEvaluationDocument || !this.minioUrl) {
      return '#';
    }
    
    const documentPath = this.supportingEvaluationDocument.path || this.supportingEvaluationDocument.url || '';
    return `${this.minioUrl}/${documentPath}`;
  }
}
