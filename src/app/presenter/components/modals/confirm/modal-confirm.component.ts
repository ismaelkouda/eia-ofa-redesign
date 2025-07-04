import { Component, Input, Output, EventEmitter } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-modal-confirm',
  standalone: true,
  templateUrl: './modal-confirm.component.html',
  styleUrl: './modal-confirm.component.scss',
  imports: [CommonModule, FormsModule]
})
export class ModalConfirmComponent {
  @Input() title = 'Confirmation';
  @Input() message = 'Êtes-vous sûr ?';
  @Input() confirmText = 'Oui';
  @Input() cancelText = 'Non';
  @Input() icon: string = 'pi pi-question-circle';
  @Input() showCommentInput = false;
  @Input() isLoading = false;
  @Output() confirmAction = new EventEmitter<string>();
  comment: string = '';

  constructor(public activeModal: NgbActiveModal) {}

  get isConfirmDisabled(): boolean {
    return this.isLoading || (this.showCommentInput && (!this.comment || this.comment.trim() === ''));
  }

  onConfirm() {
    if (this.isConfirmDisabled) return;
    // Émettre l'événement de confirmation sans fermer le modal
    this.confirmAction.emit(this.comment);
  }

  onCancel() {
    if (this.isLoading) return; // Empêcher la fermeture pendant le chargement
    this.activeModal.dismiss();
  }
} 