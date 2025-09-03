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
  @Input() mode: 'view' | 'create' | 'edit' | 'comment' | 'fixAll' | 'fix' | 'accept' | 'approve' | 'validateReview' = 'view';
  @Input() levelsOfAchievement: any[] = [];
  @Output() levelsChange = new EventEmitter<any[]>();
  
  criteriaRefValues: any[] = [];
  isLoading = true;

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
    
    // Couleurs selon les niveaux 1-4 comme dans la grille d'évaluation
    switch (val) {
      case 1:
        return 'note-red';      // Insuffisante
      case 2:
        return 'note-orange';   // Normal/Adéquat
      case 3:
        return 'note-green';    // Significatif
      case 4:
        return 'note-blue';     // Exceptionnelle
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
}
