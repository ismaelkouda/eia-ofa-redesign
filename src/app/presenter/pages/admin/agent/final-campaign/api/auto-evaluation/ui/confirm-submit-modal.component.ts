import { Component, Input, Output, EventEmitter } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-submit-modal',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './confirm-submit-modal.component.html',
  styleUrl: './confirm-submit-modal.component.scss'
})
export class ConfirmSubmitModalComponent {
  @Input() isSubmitting = false;
  @Output() confirmed = new EventEmitter<string>();
  
  comment = '';

  constructor(public activeModal: NgbActiveModal) {}

  confirm(): void {
    this.confirmed.emit(this.comment);
    // Ne pas fermer le modal ici, il sera fermé par le composant parent en cas de succès
  }

  dismiss(): void {
    this.activeModal.dismiss();
  }
}

