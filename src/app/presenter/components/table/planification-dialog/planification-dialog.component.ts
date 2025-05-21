import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-planification-dialog',
  standalone: true,
  templateUrl: './planification-dialog.component.html',
  styleUrl: './planification-dialog.component.scss',
})
export class PlanificationDialogComponent {
  @Input() visible = false;
  @Input() date = '';
  @Output() close = new EventEmitter<void>();

  closeDialog() {
    this.close.emit();
  }
}
