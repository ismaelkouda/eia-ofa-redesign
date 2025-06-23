import { CommonModule, NgFor } from '@angular/common';
import { Component, OnInit, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TooltipModule } from 'primeng/tooltip';
import { EiaCompetencesComponent } from './competences/eia-competences.component';

@Component({
  selector: 'app-my-eia',
  templateUrl: './my-eia.component.html',
  styleUrls: ['./my-eia.component.scss'],
  imports: [FormsModule, NgFor, CommonModule, TooltipModule, EiaCompetencesComponent],
  standalone: true,
})
export class MyEiaComponent implements OnInit {
  @Input() evaluation: any;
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
    let globalScored = 0;
    let globalMaxScore = 0;
  
    this.evaluation.categories.forEach((category: any) => {
      let categoryScored = 0;
      let categoryMaxScore = 0;
  
      category.sections.forEach((section: any) => {
        section.blocks.forEach((block: any) => {
          if (block.selectedScore !== null && block.selectedScore !== undefined) {
            categoryScored += block.selectedScore;
            categoryMaxScore += 150;
          }
        });
      });
  
      (category as any).category_result = categoryScored;
      (category as any).category_max_score = categoryMaxScore;
  
      globalScored += categoryScored;
      globalMaxScore += categoryMaxScore;
    });
  
    this.evaluation.globalScored = globalScored;
    this.evaluation.globalMaxScore = globalMaxScore;
  }

  getGlobalScoreDisplay(): string {
    const scored = this.evaluation.globalScored || 0;
    const max = this.evaluation.globalMaxScore || 0;
  
    return `${scored} / ${max || 150}`;
  }

  getCategoryScoreDisplay(category: any): string {
    if (!category.sections || !Array.isArray(category.sections)) {
      return '—';
    }
  
    const totalSelected = category.sections
      .flatMap((section: any) => section.blocks)
      .filter((block: any) => block.selectedScore !== null);
  
    const scored = totalSelected.reduce((sum: number, block: any) => sum + (block.selectedScore || 0), 0);
    const maxScore = totalSelected.length * 150;
  
    return `${scored} / ${maxScore || 150}`;
  }
  

  getAppreciation(result: number | null, max: number | null): string {
    if (result === null || max === null || max === 0) {
      return 'Non évalué';
    }
    
    const pourcentage = (result / max) * 100;
  
    if (pourcentage >= 85) {
      return 'Exceptionnelle';
    } else if (pourcentage >= 70) {
      return 'Significative';
    } else if (pourcentage >= 50) {
      return 'Normale / Conforme';
    } else {
      return 'Insuffisante';
    }
  }
  

  getAppreciationBadgeClass(result: number, max: number): string {
    if (result === null || max === null || max === 0) {
      return 'badge-insuffisante';
    }
    const percentage = (result / max) * 100;
  
    if (percentage >= 85) {
      return 'badge-exceptionnelle';
    } else if (percentage >= 70) {
      return 'badge-significative';
    } else if (percentage >= 50) {
      return 'badge-normale';
    } else {
      return 'badge-insuffisante';
    }
  }

  saveEvaluation(): void {
    console.log('Données à enregistrer :', this.evaluation);
  }

  submitEvaluation(): void {
    console.log('Soumission de la fiche d\'évaluation');
    // TODO: Implémenter la logique de soumission
    // - Validation des données
    // - Appel API pour soumettre
    // - Gestion des erreurs
  }

  validateEvaluation(): void {
    console.log('Validation de la fiche d\'évaluation');
    // TODO: Implémenter la logique de validation
    // - Vérification des scores
    // - Appel API pour valider
    // - Gestion des erreurs
  }
  
  
  
}
