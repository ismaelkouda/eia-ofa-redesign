import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-planification-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './planification-modal.component.html',
  styleUrls: ['./planification-modal.component.scss'],
})
export class PlanificationModalComponent {
  @Input() visible = false;
  @Output() close = new EventEmitter<void>();
  @Output() submit = new EventEmitter<string>();

  selectedDate: string = '';

  onSubmit() {
    this.submit.emit(this.selectedDate);
  }

  onClose() {
    this.close.emit();
  }
}
