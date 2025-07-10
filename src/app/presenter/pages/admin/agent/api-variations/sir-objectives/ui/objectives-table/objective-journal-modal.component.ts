import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { TableComponent } from '@components/table/table.component';
import { SearchComponent } from '@components/table/search/search.component';
import { ExportService } from '@core/services/export.service';

@Component({
  selector: 'app-objective-journal-modal',
  standalone: true,
  imports: [CommonModule, DialogModule, TableComponent, SearchComponent],
  template: `
    <p-dialog 
      [(visible)]="visible" 
      [modal]="true" 
      [style]="{width: '1200px', minWidth: '600px', maxWidth: '98vw'}" 
      [closable]="true"
      (onHide)="onClose()"
      [header]="headerTitle"
    >
      <app-table
        [columns]="columns"
        [data]="journal"
        [totalRecords]="journal.length"
        [paginationItems]="{ currentPage: currentPage, lastPage: totalPages, count: itemsPerPage, perPage: itemsPerPage, total: journal.length }"
        (currentPageChange)="onPageChange($event)"
        [globalFilterFields]="['createdAt', 'step', 'initiateBy', 'action']"
        [pagination]="true"
        [itemsPerPage]="itemsPerPage"
        [currentPage]="currentPage"
        [hidePlannedLegend]="true"
        [filterTerm]="searchTerm"
      />
    </p-dialog>
  `,
  styles: [`
    :host ::ng-deep .p-dialog .table {
      margin-bottom: 0;
    }
    th, td {
      padding: 8px 12px;
      font-size: 1rem;
    }
    th {
      background: #f8f9fa;
      font-weight: 700;
    }
  `]
})
export class ObjectiveJournalModalComponent {
  @Input() visible = false;
  @Input() journal: any[] = [];
  @Input() objectiveCode: string = '';
  @Output() closed = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();

  columns = [
    { field: 'createdAt', header: 'Date/heure', width: '160' },
    { field: 'step', header: 'Etape', width: '120' },
    { field: 'initiateBy', displayFields: ['initiateBy.firstName', 'initiateBy.lastName'], header: 'Initié par', width: '180' },
    { field: 'action', header: 'Description' }
  ];

  currentPage = 1;
  itemsPerPage = 10;
  searchTerm = '';

  constructor(private exportService: ExportService) {}

  get totalPages() {
    return Math.ceil(this.journal.length / this.itemsPerPage) || 1;
  }

  get headerTitle() {
    if (this.objectiveCode.startsWith('API-')) {
      return `Journal de l'employé${this.objectiveCode ? ' [' + this.objectiveCode + ']' : ''}`;
    }
    return `Journal de l'objectif${this.objectiveCode ? ' [' + this.objectiveCode + ']' : ''}`;
  }

  onPageChange(page: number) {
    this.currentPage = page;
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }

  exportJournal() {
    this.exportService.exportToExcel(this.journal, this.columns, 'Journal Objectif');
  }

  refreshJournal() {
    this.refresh.emit();
  }

  onClose() {
    this.closed.emit();
  }
} 