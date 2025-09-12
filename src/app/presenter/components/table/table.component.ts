import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  EventEmitter, HostListener,
  Input,
  OnChanges, OnInit, AfterViewInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { BadgeComponent } from '@components/badge/badge.component';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { PaginationComponent } from '../pagination/pagination.component';
import { Pagination } from '@core/interfaces/pagination';

import { ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { EmptyDataComponent } from '../empty-data/empty-data.component';
import { PlanificationDialogComponent } from '@components/table/planification-dialog/planification-dialog.component';
import { DropdownModule } from 'primeng/dropdown';
import { Router } from '@angular/router';
import { MobileCardTableComponent } from '@components/mobile-card-table/mobile-card-table.component';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { OverlayPanel } from 'primeng/overlaypanel';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { PaginatedResponse } from '@domain/models/pagination.model';

@Component({
  selector: 'app-table',
  templateUrl: './table.component.html',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    DropdownModule,
    BadgeComponent,
    PaginationComponent,

    OverlayPanelModule,
    EmptyDataComponent,
    PlanificationDialogComponent,
    MobileCardTableComponent,
  ],
  styleUrls: ['./table.component.scss'],
})
export class TableComponent implements OnChanges, OnInit, AfterViewInit {
  @Input() columns: ColumnDefinition[] = [];
  @Input() data: any[] | null = [];
  @Input() totalRecords: number = 0;
  @Input() globalFilterFields: string[] = [];
  @Input() filterTerm: string = '';
  @Input() actionButtons: TableActionButton[] = [];
  @Input() paginationItems: any;
  @Input() pagination: boolean = true;
  @Input() checkboxExist: boolean = false;
  @Input() stateEffectiveCo: boolean = false;
  @Input() addPadding: boolean = false;
  @Input() showSort: boolean = true;
  @Input() widthColumnAction: string;
  @Input() addAction: boolean;
  @Input() itemsPerPage = 50;
  @Input() currentPage = 1;
  @Input() selectedArray: any[] = [];
  @Input() dataKey: string;
  @Output() currentPageChange: EventEmitter<number> = new EventEmitter<number>();
  @Output() selectionChange: EventEmitter<any[]> = new EventEmitter<any[]>();
  @Input() callbackFunction!: (data: any) => void;
  @Input() showEmptyMessage: boolean = false;
  @Input() filteredData: any[] = [];
  @Input() showDialog = false;
  @Input() selectedDate = '';
  @Input() isMobile = false;
  @Input() hidePlannedLegend: boolean = false;
  @ViewChild('actionOverlay') actionOverlay!: OverlayPanel;
  selectedRow: any = null;
  selectedRowActions: any[] = [];
  constructor(
    private cdr: ChangeDetectorRef,
    private router: Router, private breakpointObserver: BreakpointObserver
  ) { }

  ngOnInit() {
    this.breakpointObserver.observe([Breakpoints.Handset]).subscribe(result => {
      this.isMobile = result.matches;
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] || changes['filterTerm']) {
      this.applyFilter();
      this.paginate();
      this.cdr.detectChanges();
    }
    if (changes['currentPage'] || changes['itemsPerPage']) {
      this.paginate();
    }
  }

  ngAfterViewInit(): void {
    console.log('ActionOverlay initialized:', !!this.actionOverlay);
    console.log("paginationItems", this.paginationItems);
  }

  onActionTriggered(event: { action: any; row: any }) {
    event.action.callback?.(event.row);
  }

  get totalPages(): number {
    if (this.data) {
      return Math.ceil(this.data.length / this.itemsPerPage);
    }
    return 0
  }

  paginate(): void {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    if (this.data) {
      this.filteredData = this.data.slice(start, end);
      this.totalRecords = this.data.length;
    }
  }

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

  onCurrentPageChange(currentPage: number) {
    this.currentPage = currentPage;
    this.currentPageChange.emit(currentPage);
    this.paginate();
  }

  onButtonClick(event: MouseEvent, button: any, row: any): void {
    event.stopPropagation();

    // Fermer l'overlay immédiatement
    if (this.actionOverlay) {
      this.actionOverlay.hide();
    }

    // Exécuter le callback après un court délai pour s'assurer que l'overlay est fermé
    setTimeout(() => {
      button.callback?.(row);
    }, 100);
  }

  onSelect(event: any) {
    this.selectionChange.emit(this.selectedArray);
  }

  applyFilter() {
    if (this.filterTerm && this.data) {
      this.filteredData = this.data.filter((item) =>
        this.globalFilterFields.some((field) =>
          (item[field] ?? '').toLowerCase().includes(this.filterTerm.toLowerCase()),
        ),
      );
    } else {
      // Préserver toutes les propriétés des objets, y compris les actions
      if (this.data) {
        this.filteredData = this.data.map(item => ({ ...item }));
      }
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
    if (value.includes('matricule')) return true;
    return false;
  }

  get isEmployeeN1Route(): boolean {
    return this.router.url.includes('api-variations/employee/n1') ||
      this.router.url.includes('halfway-campaign/eia/employee/n1') ||
      this.router.url.includes('halfway-campaign/api/employee/n1') ||
      this.router.url.includes('final-campaign/api/employee/n1') ||
      this.router.url.includes('final-campaign/eia/employee/n1');
  }

  onRowClick(row: any): void {
    if (this.isEmployeeN1Route) {
      if (row['isPlanned']) {
        this.selectedDate = row['planForDate'];
        this.showDialog = true;
      }
    }
  }

  onCloseDialog(): void {
    this.showDialog = false;
  }

  get plannedAgents(): any[] {
    if (this.data) {
      return this.data.filter(agent => agent.isPlanned);
    }
    return [];
  }

  isNearBottom(index: number): boolean {
    // Affiche dropup pour les 3 dernières lignes
    return index >= this.filteredData.length - 3;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    // Fermer l'overlay si on clique en dehors
    if (this.actionOverlay) {
      const target = event.target as HTMLElement;
      if (!target.closest('.p-overlaypanel') && !target.closest('.btn-dark')) {
        this.actionOverlay.hide();
      }
    }
  }

  showActions(event: Event, row: any) {
    event.stopPropagation();
    console.log('=== DEBUG: showActions called ===');
    console.log('Event:', event);
    console.log('Row:', row);
    console.log('Row.actions:', row.actions);
    console.log('Row.actions length:', row.actions?.length);
    console.log('ActionOverlay exists:', !!this.actionOverlay);

    this.selectedRow = row;
    this.selectedRowActions = row.actions || [];
    console.log('SelectedRowActions:', this.selectedRowActions);
    console.log('SelectedRowActions length:', this.selectedRowActions.length);

    // Utiliser un resolver pour s'assurer que l'overlay panel est initialisé
    this.resolveOverlayPanel().then(() => {
      if (this.actionOverlay) {
        console.log('Trying to toggle overlay panel...');
        this.actionOverlay.toggle(event);
        console.log('Overlay panel toggled');
      } else {
        console.error('ActionOverlay is still not initialized!');
      }
    });
  }

  private resolveOverlayPanel(): Promise<void> {
    return new Promise((resolve) => {
      if (this.actionOverlay) {
        resolve();
      } else {
        // Attendre que l'overlay panel soit initialisé
        const checkOverlay = () => {
          if (this.actionOverlay) {
            console.log('ActionOverlay found after waiting');
            resolve();
          } else {
            console.log('ActionOverlay not found, retrying...');
            setTimeout(checkOverlay, 100);
          }
        };
        checkOverlay();
      }
    });
  }
}
