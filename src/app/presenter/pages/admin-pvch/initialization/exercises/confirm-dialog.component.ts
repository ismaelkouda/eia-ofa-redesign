import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule
  ],
  template: `
    <div class="modal-header">
      <h4 class="modal-title">
        <i class="pi pi-exclamation-triangle text-warning me-2"></i>
        Confirmation
      </h4>
      <button type="button" class="btn-close" aria-label="Close" (click)="onCancel()"></button>
    </div>
    
    <div class="modal-body">
      <p class="confirmation-message">{{ message }}</p>
    </div>
    
    <div class="modal-footer">
      <button type="button" class="btn btn-secondary" (click)="onCancel()">
        <i class="pi pi-times me-1"></i>
        Annuler
      </button>
      <button type="button" class="btn btn-primary" (click)="onConfirm()">
        <i class="pi pi-check me-1"></i>
        Confirmer
      </button>
    </div>
  `,
  styles: [`
    .modal-header {
      background-color: #f8f9fa;
      border-bottom: 1px solid #dee2e6;
    }
    
    .modal-title {
      color: #333;
      font-weight: 600;
      font-size: 1.25rem;
      display: flex;
      align-items: center;
    }
    
    .confirmation-message {
      font-size: 1.1rem;
      color: #495057;
      margin: 0;
      line-height: 1.5;
    }
    
    .modal-body {
      padding: 2rem;
      text-align: center;
    }
    
    .modal-footer {
      padding: 1.5rem 2rem;
      border-top: 1px solid #dee2e6;
      justify-content: center;
      gap: 1rem;
    }
    
    .btn {
      font-size: 1rem;
      padding: 0.75rem 1.5rem;
      font-weight: 500;
      min-width: 120px;
    }
    
    .text-warning {
      color: #ffc107 !important;
    }
  `]
})
export class ConfirmDialogComponent {
  @Input() message: string = 'Êtes-vous sûr de vouloir effectuer cette action ?';

  constructor(public activeModal: NgbActiveModal) {}

  onConfirm(): void {
    this.activeModal.close(true);
  }

  onCancel(): void {
    this.activeModal.dismiss();
  }
} 