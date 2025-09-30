import { Component, Input, Output, EventEmitter } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { BadgeComponent } from '@components/badge/badge.component';

@Component({
  selector: 'app-mobile-card-table',
  templateUrl: './mobile-card-table.component.html',
  standalone: true,
  imports: [ButtonModule, TooltipModule, BadgeComponent],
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

  getTruncatedValue(row: any, col: any): string {
    const value = this.getFormattedValue(row, col);
    if (!value) return '';
    
    const maxLength = col.maxLength || 30;
    const stringValue = String(value);
    
    if (stringValue.length <= maxLength) {
      return stringValue;
    }
    
    return stringValue.substring(0, maxLength) + '...';
  }

  getTooltipValue(row: any, col: any): string | undefined {
    const value = this.getFormattedValue(row, col);
    if (!value) return undefined;
    
    const maxLength = col.maxLength || 30;
    const stringValue = String(value);
    
    if (stringValue.length <= maxLength) {
      return undefined; // Pas de tooltip si le texte n'est pas tronqué
    }
    
    return stringValue;
  }
}
