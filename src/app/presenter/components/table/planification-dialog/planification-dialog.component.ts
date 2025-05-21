import { Component, Input, Output, EventEmitter, OnInit, OnChanges } from '@angular/core';
import { formatDate } from '@angular/common';

@Component({
  selector: 'app-planification-dialog',
  standalone: true,
  templateUrl: './planification-dialog.component.html',
  styleUrl: './planification-dialog.component.scss',
})
export class PlanificationDialogComponent implements OnInit, OnChanges {
  @Input() visible = false;
  @Input() date: string = '';
  @Output() close = new EventEmitter<void>();

  formattedDate = '';

  ngOnInit(): void {
    this.formatPlanificationDate();
  }

  ngOnChanges(): void {
    this.formatPlanificationDate();
  }

  formatPlanificationDate() {
    if (this.date && !isNaN(Date.parse(this.date))) {
      this.formattedDate = formatDate(this.date, 'EEEE dd MMMM yyyy à HH:mm:ss', 'fr');
    } else {
      this.formattedDate = 'Date invalide';
    }
  }

  closeDialog() {
    this.close.emit();
  }
}
