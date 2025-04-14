import { CommonModule, NgFor } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { fakeEvaluation } from './evaluation-data';

@Component({
  selector: 'app-my-eia',
  templateUrl: './my-eia.component.html',
  styleUrls: ['./my-eia.component.scss'],
  imports: [FormsModule, NgFor, CommonModule],
  standalone: true,
})
export class MyEiaComponent implements OnInit {
  evaluation = fakeEvaluation;
  evaluationGrid = [
    { label: 'Insuffisant', score: 50 },
    { label: 'Point à améliorer', score: 75 },
    { label: 'Adéquat / Normal / Réalisé', score: 100 },
    { label: 'Point fort', score: 125 },
    { label: 'Exceptionnel', score: 150 },
  ];

  selectedCategoryIndex = 0;
  selectedSectionIndex = 0;

  ngOnInit() {
  }

  selectCategory(index: number) {
    this.selectedCategoryIndex = index;
    this.selectedSectionIndex = 0;
  }

  selectSection(index: number) {
    this.selectedSectionIndex = index;
  }

  getSelectedLabel(score: number | null): string {
    if (score === null) return '';
    const found = this.evaluationGrid.find(option => option.score === score);
    return found ? `${found.label} (${found.score})` : '';
  }
  

  selectBlockScore(block: any, score: number): void {
    block.selectedScore = score;
    this.calculateResults();
  }
  

  getStatusClass(status: string): string {
    switch ((status || '').toLowerCase()) {
      case 'ouvert':
        return 'status-card status-open';
      case 'planifié':
        return 'status-card status-planned';
      case 'clôturé':
        return 'status-card status-closed';
      case 'en attente':
        return 'status-card status-pending';
      default:
        return 'status-card';
    }
  }
  calculateResults(): void {
    let totalScore = 0;
    let blockCount = 0;
  
    for (const category of this.evaluation.categories) {
      for (const section of category.sections) {
        for (const block of section.blocks) {
          if (block.selectedScore) {
            totalScore += block.selectedScore;
            blockCount++;
          }
        }
      }
    }
  
    this.evaluation.global_result = blockCount > 0 ? parseFloat((totalScore / blockCount).toFixed(2)) : 0;
  }
  
}
