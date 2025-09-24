import { Component, Input, Output, EventEmitter } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { BadgeComponent } from '@components/badge/badge.component';

@Component({
  selector: 'app-mobile-card-table',
  templateUrl: './mobile-card-table.component.html',
  standalone: true,
  imports: [ButtonModule, BadgeComponent],
  styleUrls: ['./mobile-card-table.component.scss'],
})
export class MobileCardTableComponent {
  @Input() data: any[] | null = [];
  @Input() columns: any[] = [];
  @Input() actionButtons: any[] = [];

  @Output() actionTriggered = new EventEmitter<{ action: any; row: any }>();

  triggerAction(action: any, row: any) {
    this.actionTriggered.emit({ action, row });
  }

  getFormattedValue(row: any, col: any): any {
    if (col.displayFields?.length) {
      return col.displayFields.map((field: any) => row[field]).join(' - ');
    }
    return row[col.field] ?? '—';
  }
}
