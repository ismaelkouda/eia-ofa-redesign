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
  @Input() mode: 'view' | 'create' = 'view';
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
      // Les données sont déjà disponibles via criteriaRefValues
    }
  }

  // Méthode pour obtenir le payload des critères d'évaluation
  getCriteriaPayload(): any[] {
    return this.criteriaRefValues
      .filter(crit => crit.level && crit.level.trim() !== '')
      .map(crit => ({
        name: crit.level.trim(),
        headingEvaluationId: crit.id
      }));
  }

  getNoteColor(percent: string): string {
    const value = parseInt(percent.replace('%', ''), 10);
    if (value >= 80) return 'note-green';
    if (value >= 60) return 'note-orange';
    return 'note-red';
  }

  get isViewMode(): boolean {
    return this.mode === 'view';
  }
}
