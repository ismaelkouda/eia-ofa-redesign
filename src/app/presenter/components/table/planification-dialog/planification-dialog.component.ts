import { Component, Input, Output, EventEmitter, OnInit, OnChanges } from '@angular/core';
import { formatDate } from '@angular/common';

@Component({
  selector: 'app-planification-dialog',
  standalone: true,
  templateUrl: './planification-dialog.component.html',
  styleUrl: './planification-dialog.component.scss',
})
export class PlanificationDialogComponent implements OnInit {
  @Input() visible = false;
  @Input() date: string = '';
  @Input() plannedAgents: any[] = [];
  @Output() close = new EventEmitter<void>();

  formattedDate = '';

  ngOnInit(): void {
    this.formatDate();
  }

  ngOnChanges(): void {
    this.formatDate();
  }

  private formatDate(): void {
    if (this.date) {
      try {
        const dateObj = new Date(this.date);
        if (!isNaN(dateObj.getTime())) {
          const year = dateObj.getFullYear();
          const month = String(dateObj.getMonth() + 1).padStart(2, '0');
          const day = String(dateObj.getDate()).padStart(2, '0');
          const hours = String(dateObj.getHours()).padStart(2, '0');
          const minutes = String(dateObj.getMinutes()).padStart(2, '0');
          const seconds = String(dateObj.getSeconds()).padStart(2, '0');
          
          this.formattedDate = `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
        } else {
          this.formattedDate = this.date;
        }
      } catch (error) {
        this.formattedDate = this.date;
      }
    } else {
      this.formattedDate = '';
    }
  }

  closeDialog() {
    this.close.emit();
  }
}
