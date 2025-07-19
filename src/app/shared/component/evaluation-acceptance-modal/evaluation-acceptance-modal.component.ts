import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule, NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface EvaluationRating {
  evaluationRatingByAgent: number;
  platformEvaluationRatingByAgent: number;
  comment: string;
}

@Component({
  selector: 'app-evaluation-acceptance-modal',
  templateUrl: './evaluation-acceptance-modal.component.html',
  styleUrls: ['./evaluation-acceptance-modal.component.scss'],
  imports: [CommonModule, NgFor, FormsModule],
  standalone: true
})
export class EvaluationAcceptanceModalComponent {
  @Input() employeeName: string = '';
  @Input() eiaNumber: string = '';
  @Output() evaluationSubmit = new EventEmitter<EvaluationRating>();

  evaluationRatingByAgent: number = 0;
  platformEvaluationRatingByAgent: number = 0;
  comment: string = '';
  isLoading: boolean = false;

  constructor(public activeModal: NgbActiveModal) {}

  // Méthode pour définir la note d'évaluation du déroulement de l'entretien
  setEvaluationRating(rating: number): void {
    this.evaluationRatingByAgent = rating;
  }

  // Méthode pour définir la note d'évaluation de la plateforme digitale
  setPlatformEvaluationRating(rating: number): void {
    this.platformEvaluationRatingByAgent = rating;
  }

  // Méthode pour soumettre l'évaluation
  submitEvaluation(): void {
    if (this.evaluationRatingByAgent === 0 || this.platformEvaluationRatingByAgent === 0) {
      return; // Empêcher la soumission si les notes ne sont pas définies
    }

    this.isLoading = true;
    
    const evaluationData: EvaluationRating = {
      evaluationRatingByAgent: this.evaluationRatingByAgent,
      platformEvaluationRatingByAgent: this.platformEvaluationRatingByAgent,
      comment: this.comment
    };

    this.evaluationSubmit.emit(evaluationData);
  }

  // Méthode pour fermer le modal
  close(): void {
    this.activeModal.dismiss();
  }

  // Méthode pour obtenir la classe CSS des étoiles
  getStarClass(rating: number, currentRating: number): string {
    if (currentRating >= rating) {
      return 'star filled';
    }
    return 'star';
  }

  // Méthode pour obtenir le texte de la note
  getRatingText(rating: number): string {
    switch (rating) {
      case 1: return 'Très insuffisant';
      case 2: return 'Insuffisant';
      case 3: return 'Satisfaisant';
      case 4: return 'Bon';
      case 5: return 'Excellent';
      default: return 'Non évalué';
    }
  }
} 