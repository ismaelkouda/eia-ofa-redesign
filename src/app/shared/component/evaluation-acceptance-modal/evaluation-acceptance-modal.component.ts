import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule, NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StarRatingComponent } from '@components/star-rating/star-rating.component';

export interface EvaluationRating {
  evaluationRatingByAgent: number;
  platformEvaluationRatingByAgent: number;
  comment: string;
}

@Component({
  selector: 'app-evaluation-acceptance-modal',
  templateUrl: './evaluation-acceptance-modal.component.html',
  styleUrls: ['./evaluation-acceptance-modal.component.scss'],
  imports: [CommonModule, NgFor, FormsModule, StarRatingComponent],
  standalone: true
})
export class EvaluationAcceptanceModalComponent {
  @Input() employeeName: string = '';
  @Input() eiaNumber: string = '';
  @Input() submittedComment: string = '';
  @Input() title = 'Évaluation de l\'entretien EIA';
  @Input() message = 'Veuillez noter l\'évaluation avant d\'accepter.';
  @Input() confirmText = 'Accepter l\'évaluation';
  @Input() cancelText = 'Annuler';
  @Input() icon = 'pi pi-star-fill';
  @Input() isLoading = false;
  @Output() evaluationSubmit = new EventEmitter<EvaluationRating>();
  @Output() confirm = new EventEmitter<any>();
  @Output() cancel = new EventEmitter<void>();

  evaluationRatingByAgent: number = 0;
  platformEvaluationRatingByAgent: number = 0;
  comment: string = '';

  constructor(public activeModal: NgbActiveModal) {}

  // Méthode pour définir la note d'évaluation du déroulement de l'entretien
  setEvaluationRating(rating: number): void {
    this.evaluationRatingByAgent = rating;
  }

  // Méthode pour définir la note d'évaluation de la plateforme digitale
  setPlatformEvaluationRating(rating: number): void {
    this.platformEvaluationRatingByAgent = rating;
  }

  // Méthodes pour les événements de changement de rating
  onEvaluationChange(rating: number): void {
    this.evaluationRatingByAgent = rating;
  }

  onPlatformEvaluationChange(rating: number): void {
    this.platformEvaluationRatingByAgent = rating;
  }

  // Méthode pour vérifier si le formulaire est valide
  isFormValid(): boolean {
    return this.evaluationRatingByAgent > 0 && this.platformEvaluationRatingByAgent > 0;
  }

  // Méthode pour soumettre l'évaluation (compatible avec l'ancien système)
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
    // Ne pas fermer le modal immédiatement, laisser le parent gérer la fermeture
  }

  // Méthode pour confirmer (compatible avec le modal API)
  onConfirm(): void {
    if (!this.isFormValid() || this.isLoading) return;
    
    this.isLoading = true;
    
    const data = {
      comment: this.comment,
      evaluationRatingByAgent: this.evaluationRatingByAgent,
      platformEvaluationRatingByAgent: this.platformEvaluationRatingByAgent
    };
    
    this.confirm.emit(data);
    // Ne pas fermer le modal immédiatement, laisser le parent gérer la fermeture
  }

  // Méthode pour annuler (compatible avec le modal API)
  onCancel(): void {
    if (this.isLoading) return;
    this.cancel.emit();
    this.activeModal.dismiss();
  }

  // Méthode pour fermer le modal
  close(): void {
    this.activeModal.dismiss();
  }
} 