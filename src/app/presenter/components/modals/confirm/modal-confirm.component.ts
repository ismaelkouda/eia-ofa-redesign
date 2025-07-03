import { Component, Input } from '@angular/core';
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
  comment: string = '';

  constructor(public activeModal: NgbActiveModal) {}

  onConfirm() {
    this.activeModal.close(this.comment);
  }
  onCancel() {
    this.activeModal.dismiss();
  }
} 