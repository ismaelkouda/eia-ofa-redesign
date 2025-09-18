import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StarRatingComponent } from '@components/star-rating/star-rating.component';

@Component({
  selector: 'app-evaluation-accept-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, StarRatingComponent],
  template: `
    <div class="modal-overlay" (click)="onCancel()">
      <div class="modal-container" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3 class="modal-title">
            <i [class]="icon" class="me-2"></i>
            {{ title }}
          </h3>
          <button class="close-btn" (click)="onCancel()">
            <i class="pi pi-times"></i>
          </button>
        </div>
        
        <div class="modal-body">
          <div class="message-section">
            <p class="modal-message">{{ message }}</p>
          </div>

          <!-- Evaluation Section -->
          <div class="evaluation-section">
            <h4 class="section-title">Évaluation</h4>
            
            <div class="rating-group">
              <app-star-rating
                label="Évaluation par l'agent"
                [(ngModel)]="evaluationRatingByAgent"
                [maxStars]="5"
                [showValue]="true"
                [disabled]="isLoading"
                (ratingChange)="onEvaluationChange($event)">
              </app-star-rating>
            </div>

            <div class="rating-group">
              <app-star-rating
                label="Évaluation de la plateforme"
                [(ngModel)]="platformEvaluationRatingByAgent"
                [maxStars]="5"
                [showValue]="true"
                [disabled]="isLoading"
                (ratingChange)="onPlatformEvaluationChange($event)">
              </app-star-rating>
            </div>
          </div>

          <!-- Agent Comment Section -->
          <div *ngIf="submittedComment" class="agent-comment-section">
            <h4 class="section-title">Commentaire de l'agent</h4>
            <div class="agent-comment-display">
              <p class="agent-comment-text">{{ submittedComment }}</p>
            </div>
          </div>

          <!-- Comment Section -->
          <div class="comment-section">
            <h4 class="section-title">Votre commentaire</h4>
            <div class="form-group">
              <textarea 
                class="form-control textarea-no-resize" 
                [(ngModel)]="comment"
                placeholder="Saisir un commentaire..."
                rows="3"
                maxlength="500"
                [disabled]="isLoading">
              </textarea>
              <div class="char-counter">{{ comment.length }}/500</div>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn btn-cancel" (click)="onCancel()" [disabled]="isLoading">
            {{ cancelText }}
          </button>
          <button 
            class="btn btn-confirm" 
            (click)="onConfirm()" 
            [disabled]="!isFormValid() || isLoading">
            <span *ngIf="isLoading" class="spinner-border spinner-border-sm me-1"></span>
            {{ isLoading ? 'Traitement en cours...' : confirmText }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1050;
    }

    .modal-container {
      background: #fff;
      border-radius: 10px;
      padding: 24px;
      min-width: 500px;
      max-width: 90vw;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 8px 32px rgba(0,0,0,0.18);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      padding-bottom: 12px;
      border-bottom: 1px solid #e5e7eb;
    }

    .modal-title {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: #19915a;
      display: flex;
      align-items: center;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 1.2rem;
      color: #6b7280;
      cursor: pointer;
      padding: 4px;
      border-radius: 4px;
      transition: all 0.2s;
    }

    .close-btn:hover {
      background: #f3f4f6;
      color: #374151;
    }

    .modal-body {
      margin-bottom: 20px;
    }

    .message-section {
      margin-bottom: 20px;
    }

    .modal-message {
      margin: 0;
      color: #374151;
      font-size: 0.95rem;
    }

    .evaluation-section {
      margin-bottom: 20px;
      padding: 16px;
      background: #f9fafb;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
    }

    .section-title {
      margin: 0 0 16px 0;
      font-size: 1rem;
      font-weight: 600;
      color: #374151;
    }

    .rating-group {
      margin-bottom: 16px;
    }

    .rating-group:last-child {
      margin-bottom: 0;
    }

    .agent-comment-section {
      margin-bottom: 20px;
      padding: 16px;
      background: #f0f9ff;
      border-radius: 8px;
      border: 1px solid #bae6fd;
    }

    .agent-comment-display {
      background: #ffffff;
      border: 1px solid #e0f2fe;
      border-radius: 6px;
      padding: 12px;
    }

    .agent-comment-text {
      margin: 0;
      color: #1e40af;
      font-size: 0.9rem;
      line-height: 1.5;
      font-style: italic;
    }

    .comment-section {
      margin-bottom: 20px;
    }

    .form-group {
      margin-bottom: 0;
    }

    .form-control {
      width: 100%;
      padding: 8px 12px;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      font-size: 0.875rem;
      transition: border-color 0.2s;
    }

    .form-control:focus {
      outline: none;
      border-color: #19915a;
      box-shadow: 0 0 0 3px rgba(25, 145, 90, 0.1);
    }

    .textarea-no-resize {
      resize: none !important;
      min-height: 80px;
    }

    .char-counter {
      text-align: right;
      font-size: 0.75rem;
      color: #6b7280;
      margin-top: 4px;
    }

    .modal-footer {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      padding-top: 16px;
      border-top: 1px solid #e5e7eb;
    }

    .btn {
      padding: 8px 16px;
      border-radius: 6px;
      border: none;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
      font-size: 0.875rem;
    }

    .btn-cancel {
      background: #f3f4f6;
      color: #374151;
    }

    .btn-cancel:hover:not(:disabled) {
      background: #e5e7eb;
    }

    .btn-confirm {
      background: #19915a;
      color: #fff;
    }

    .btn-confirm:hover:not(:disabled) {
      background: #15803d;
    }

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .spinner-border-sm {
      width: 1rem;
      height: 1rem;
    }
  `]
})
export class EvaluationAcceptModalComponent {
  @Input() title = 'Évaluation et acceptation';
  @Input() message = 'Veuillez noter l\'évaluation avant d\'accepter.';
  @Input() confirmText = 'Accepter';
  @Input() cancelText = 'Annuler';
  @Input() icon = 'pi pi-check-circle';
  @Input() isLoading = false;
  @Input() submittedComment = ''; // Nouveau: commentaire soumis par l'agent
  @Output() confirm = new EventEmitter<any>();
  @Output() cancel = new EventEmitter<void>();

  comment = '';
  evaluationRatingByAgent = 0;
  platformEvaluationRatingByAgent = 0;

  onEvaluationChange(rating: number) {
    console.log('Evaluation rating changed:', rating);
    this.evaluationRatingByAgent = rating;
  }

  onPlatformEvaluationChange(rating: number) {
    console.log('Platform evaluation rating changed:', rating);
    this.platformEvaluationRatingByAgent = rating;
  }

  isFormValid(): boolean {
    return this.evaluationRatingByAgent > 0 && this.platformEvaluationRatingByAgent > 0;
  }

  onConfirm() {
    if (!this.isFormValid() || this.isLoading) return;
    
    const data = {
      comment: this.comment,
      evaluationRatingByAgent: this.evaluationRatingByAgent,
      platformEvaluationRatingByAgent: this.platformEvaluationRatingByAgent
    };
    
    this.confirm.emit(data);
  }

  onCancel() {
    if (this.isLoading) return;
    console.log('Modal cancelled');
    this.cancel.emit();
  }
}
