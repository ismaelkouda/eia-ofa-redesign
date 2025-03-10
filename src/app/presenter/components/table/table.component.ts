import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import { BadgeComponent } from '@components/badge/badge.component';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { PaginationComponent } from '../pagination/pagination.component';
import { Pagination } from '@core/interfaces/pagination';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { ColumnDefinition } from '@core/interfaces/table';
import { EmptyDataComponent } from '../empty-data/empty-data.component';


interface TableActionButton {
  label: string;
  icon: string;
  styleClass?: string;
  tooltipLabel?: string;
  callback: (rowData: any) => void;
}

@Component({
  selector: 'app-table',
  templateUrl: './table.component.html',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    BadgeComponent,
    PaginationComponent,
    NgbTooltipModule,
    EmptyDataComponent
  ],
  styleUrls: ['./table.component.scss'],
})
export class TableComponent implements OnChanges, OnInit {
  @Input() columns: ColumnDefinition[] = [];
  @Input() data: any[] = [];
  @Input() totalRecords: number = 0;
  @Input() globalFilterFields: string[] = [];
  @Input() filterTerm: string = '';
  @Input() actionButtons: TableActionButton[] = [];
  @Input() paginationItems: Pagination;
  @Input() pagination: boolean = true;
  @Input() checkboxExist: boolean = false;
  @Input() stateEffectiveCo: boolean = false;
  @Input() addPadding: boolean = false;
  @Input() showSort: boolean = true;
  @Input() widthColumnAction: string;
  @Input() addAction: boolean;
  selectedArray: any[] = [];
  @Input() dataKey: string;
  @Output() currentPageChange: EventEmitter<number> =
    new EventEmitter<number>();
  @Output() selectionChange: EventEmitter<any[]> = new EventEmitter<any[]>();
  @Input() callbackFunction!: (data: any) => void;
  showEmptyMessage: boolean = false;
  valuePossible: string[] = ["anciennete-co", "age-co", "duree-sur-quart", "demande-motivee"]

  filteredData: any[] = [];

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] || changes['filterTerm']) {
      this.applyFilter();
      this.cdr.detectChanges();
    }
  }

  ngOnInit(): void {}

  triggerFunction(data: any) {
    if (this.callbackFunction) {
      this.callbackFunction(data);
    }
  }

  getFormattedValue(row: any, column: ColumnDefinition): any {
    if (column.formatter) {
      return column.formatter(row[column.field]);
    }
    return row[column.field];
  }
  
  getRowActions(row: any): TableActionButton[] {
    return row.actions || [];
  }

  onCurrentPageChange(currentPage: number) {
    this.currentPageChange.emit(currentPage);
  }

  onSelect(event: any) {
    this.selectionChange.emit(this.selectedArray);
  }

  isFunction(property: any): boolean {
    return typeof property === 'function';
  }

  applyFilter() {
    if (this.filterTerm) {
      this.filteredData = this.data.filter((item) =>
        this.globalFilterFields.some((field) =>
          (item[field] ?? '')
            .toLowerCase()
            .includes(this.filterTerm.toLowerCase()),
        ),
      );
    } else {
      this.filteredData = [...this.data];
    }
    this.totalRecords = this.filteredData.length;
  
    this.showEmptyMessage = false;
    setTimeout(() => {
      this.showEmptyMessage = this.filteredData.length <= 0;
      this.cdr.detectChanges();
    }, 100);
  }
  
  getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((acc, key) => acc && acc[key], obj);
  }

  containsValue(value: string): boolean {
    if (value.includes('matricule'))
      return true;
    return false;
  }
}