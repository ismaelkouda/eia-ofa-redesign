import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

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
  
  criteria = [
    {
      level: 'Réaliser à 70%',
      percentage: '50%',
      description: "NON ATTEINT : N'A PAS ATTEINT L'OBJECTIF CONVENU",
    },
    {
      level: 'Réaliser à 70%',
      percentage: '60%',
      description: 'PARTIELLEMENT ATTEINT : DAVANTAGE EST ATTENDU',
    },
    {
      level: 'Réaliser à 70%',
      percentage: '65%',
      description:
        'ATTENTES ATTEINTES / OBJECTIFS ATTEINTS : DANS LES LIMITES DES CONTRAINTES DE COÛT',
    },
    { level: 'Réaliser à 70%', percentage: '90%', description: 'RÉALISÉ PLUS QUE PRÉVU' },
    {
      level: 'Réaliser à 70%',
      percentage: '100%',
      description: 'DÉPASSE LES OBJECTIFS, EXTRA ORDINAIRE',
    },
  ];

  ngOnInit(): void {
    this.initializeCriteria();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['levelsOfAchievement'] && changes['levelsOfAchievement'].currentValue) {
      this.initializeCriteria();
    }
  }

  private initializeCriteria(): void {
    if (this.levelsOfAchievement && this.levelsOfAchievement.length > 0) {
      this.criteria = this.levelsOfAchievement.map(level => ({
        level: level.name || 'Niveau d\'atteinte',
        percentage: level.headingEvaluation?.value ? `${level.headingEvaluation.value}%` : '0%',
        description: level.headingEvaluation?.name || 'Description non disponible',
      }));
    }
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
