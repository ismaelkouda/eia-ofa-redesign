import { Component, Input, OnInit, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { HeadingEvaluationUseCases } from '@application/use-cases/heading-evaluation.usecases';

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
  @Output() levelsChange = new EventEmitter<any[]>();
  
  criteriaRefValues: any[] = [];
  isLoading = true;
  
  // Propriétés pour les nouvelles colonnes - un seul critère peut être sélectionné
  selectedEvaluation: string | null = null;
  
  // Propriétés pour les zones globales (rowspan)
  globalComment = '';
  globalJustifName = '';
  globalJustifFile: File | null = null;

  constructor(private http: HttpClient, private headingEvaluationUseCases: HeadingEvaluationUseCases) {}

  ngOnInit(): void {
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
      },
      error: () => {
        this.criteriaRefValues = [];
        this.isLoading = false;
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['levelsOfAchievement'] && changes['levelsOfAchievement'].currentValue && !this.isLoading) {
      console.log('levelsOfAchievement changed:', this.levelsOfAchievement);
      this.applyExistingLevels();
    }
    
    // Charger les données d'évaluation existantes en mode 'accept'
    if (changes['mode'] && this.mode === 'accept' && this.levelsOfAchievement?.length > 0) {
      this.loadExistingEvaluationData();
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
    
    // Si on décoche, on désélectionne
    if (!target.checked) {
      this.selectedEvaluation = null;
    } else {
      // Si on coche, on sélectionne ce critère et on désélectionne les autres
      this.selectedEvaluation = criteriaId;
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
        ? (this.mode !== 'view')
        : (this.mode === 'evaluate' || this.mode === 'simulate');
    
    console.log('🎯 Evaluation Criteria isEvaluateMode:', {
      mode: this.mode,
      context: this.context,
      isEvaluateMode: result,
      willShowEvaluationColumns: result
    });
    
    return result;
  }

  get isLevelInputDisabled(): boolean {
    const result = this.context === 'declination' 
      ? (this.mode !== 'evaluate' && this.mode !== 'simulate')
      : this.context === 'evaluation' 
        ? (this.mode === 'view')
        : (this.mode === 'view');
    
    console.log('🔒 Level Input Disabled:', {
      mode: this.mode,
      context: this.context,
      isLevelInputDisabled: result,
      willDisableLevelInput: result
    });
    
    return result;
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
}
