import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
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
  
  criteriaRefValues: any[] = [];
  isLoading = true;

  constructor(private http: HttpClient, private headingEvaluationUseCases: HeadingEvaluationUseCases) {}

  ngOnInit(): void {
    this.headingEvaluationUseCases.getHeadingEvaluationsForIPA().subscribe({
      next: (res) => {
        this.criteriaRefValues = res?.data || [];
        this.isLoading = false;
      },
      error: () => {
        this.criteriaRefValues = [];
        this.isLoading = false;
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['levelsOfAchievement'] && changes['levelsOfAchievement'].currentValue) {
    }
  }

  // Méthode pour obtenir le payload des critères d'évaluation
  getCriteriaPayload(): any[] {
    return this.displayedCriteria
      .filter(crit => crit.level && crit.level.trim() !== '')
      .map(crit => ({
        name: crit.level.trim(),
        headingEvaluationId: crit.id
      }));
  }

  getNoteColor(value: string | number): string {
    const val = typeof value === 'string' ? parseFloat(value) : value;
    if (val >= 100) return 'note-green';
    if (val >= 60) return 'note-orange';
    return 'note-red';
  }
  

  get isViewMode(): boolean {
    return this.mode === 'view';
  }

  get displayedCriteria(): any[] {
    // Mappe chaque critère de référence
    return this.criteriaRefValues.map((item) => {
      // Si un niveau d'atteinte existe déjà pour ce critère, on le récupère
      const existing = this.levelsOfAchievement.find(
        (la) => la.headingEvaluation?.id === item.id
      );
  
      return {
        id: item.id,
        name: item.name,
        value: item.value,
        level: existing?.name || item.level || ''
      };
    });
  }
  
  
  
}
