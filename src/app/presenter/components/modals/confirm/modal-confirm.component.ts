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
    console.warn('[DEBUG] Modal: Oui, enregistrer cliqué');
    this.confirmAction.emit(this.comment);
    // Suppression de this.activeModal.close()
  }

  onCancel() {
    if (this.isLoading) return; // Empêcher la fermeture pendant le chargement
    this.activeModal.dismiss();
  }
} 