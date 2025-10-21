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
  ChangeDetectionStrategy,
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
import { TooltipModule } from 'primeng/tooltip';
import { SplitButtonModule } from 'primeng/splitbutton';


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
    SplitButtonModule,
    PaginationComponent,
    TooltipModule,
    OverlayPanelModule,
    EmptyDataComponent,
    PlanificationDialogComponent,
    MobileCardTableComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['./table.component.scss'],
})
export class TableComponent implements OnChanges, OnInit {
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
  hasServerSidePagination: boolean = false;
  selectedRowActions: any[] = [];
  constructor(private cdr: ChangeDetectorRef, private router: Router,
    private breakpointObserver: BreakpointObserver) {
  }

  ngOnInit() {
    this.breakpointObserver.observe([Breakpoints.Handset]).subscribe(result => {
      this.isMobile = result.matches;
    });

    // Initialiser la pagination au démarrage
    this.initializePagination();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] || changes['filterTerm'] || changes['paginationItems']) {
      this.applyFilter();
      this.paginate();
      this.cdr.detectChanges();
    }
    if (changes['currentPage'] || changes['itemsPerPage']) {
      this.paginate();
    }
  }

  onActionTriggered(event: { action: any; row: any }) {
    event.action.callback?.(event.row);
  }

  initializePagination(): void {
    // Détecter le type de données et initialiser en conséquence
    this.detectDataTypeAndInitialize();

    if (this.data && this.data.length > 0) {
      this.applyFilter();
      this.paginate();
    }
  }

  private detectDataTypeAndInitialize(): void {
    // Si on a des données de pagination côté serveur, ne rien faire de plus
    if (this.hasServerSidePagination) {
      return;
    }

    // Pour les données simples, s'assurer que totalRecords est correct
    if (this.data && Array.isArray(this.data)) {
      this.totalRecords = this.data.length;
    }
  }

  get totalPages(): number {
    if (this.data) {
      return Math.ceil(this.data.length / this.itemsPerPage);
    }
    return 0
  }

  paginate(): void {
    // Si on a des données de pagination côté serveur, ne pas paginer côté client
    if (this.hasServerSidePagination) {
      this.filteredData = this.data || []; // Utiliser directement les données de l'API
      this.totalRecords = this.paginationItems.total || (this.data?.length || 0);
      return;
    }

    // Pagination côté client
    const dataToPaginate = this.filterTerm ? this.filteredData : (this.data || []);
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    if (this.data && this.data.length > 0) {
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
      return column.formatter(this.getNestedValue(row, column.field));
    }
    return this.getNestedValue(row, column.field);
  }

  getTruncatedValue(row: any, column: ColumnDefinition): string {
    const value = this.getFormattedValue(row, column);
    if (!value) return '';

    const maxLength = column.maxLength || 30;
    const stringValue = String(value);

    if (stringValue.length <= maxLength) {
      return stringValue;
    }

    return stringValue.substring(0, maxLength) + '...';
  }

  getTooltipValue(row: any, column: ColumnDefinition): string | undefined {
    // Vérifier si les tooltips sont activés pour cette colonne
    if (!column.hasTooltip) {
      return undefined;
    }

    const value = this.getFormattedValue(row, column);
    if (!value) return undefined;

    // Retourner le texte complet si les tooltips sont activés
    // Le tooltip s'affichera même si le texte n'est pas tronqué
    return String(value);
  }

  getMultiFieldValue(row: any, column: ColumnDefinition): string {
    if (!column.displayFields || column.displayFields.length === 0) {
      return '';
    }

    const values: string[] = [];
    column.displayFields.forEach(field => {
      const value = this.getNestedValue(row, field);
      if (value != null) {
        if (this.containsValue(field)) {
          values.push('[' + value + ']');
        } else {
          values.push(value);
        }
      }
    });

    return values.join(' ');
  }

  getMultiFieldTruncatedValue(row: any, column: ColumnDefinition): string {
    const fullText = this.getMultiFieldValue(row, column);
    if (!fullText) return '';

    const maxLength = column.maxLength || 30;

    if (fullText.length <= maxLength) {
      return fullText;
    }

    return fullText.substring(0, maxLength) + '...';
  }

  getMultiFieldTooltip(row: any, column: ColumnDefinition): string | undefined {
    if (!column.displayFields || column.displayFields.length === 0) {
      return undefined;
    }

    // Vérifier si les tooltips sont activés pour cette colonne
    if (!column.hasTooltip) {
      return undefined;
    }

    const fullText = this.getMultiFieldValue(row, column);

    // Retourner le texte complet si les tooltips sont activés
    // Le tooltip s'affichera même si le texte n'est pas tronqué
    return fullText || undefined;
  }

  onCurrentPageChange(currentPage: number) {
    this.currentPage = currentPage;

    // Mettre à jour paginationItems si il existe
    if (this.paginationItems) {
      this.paginationItems.currentPage = currentPage;
    }

    // Si on a des données de pagination côté serveur, émettre l'événement
    if (this.hasServerSidePagination) {
      this.currentPageChange.emit(currentPage);
      return;
    }

    // Sinon, paginer côté client
    this.paginate();
    this.cdr.detectChanges();

    // Émettre l'événement pour notifier le composant parent
    this.currentPageChange.emit(currentPage);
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

    // Réinitialiser à la première page lors du filtrage
    this.currentPage = 1;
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

    this.selectedRow = row;
    this.selectedRowActions = row.actions ?? row.splitActions;

    // Utiliser un resolver pour s'assurer que l'overlay panel est initialisé
    this.resolveOverlayPanel().then(() => {
      if (this.actionOverlay) {

        this.actionOverlay.toggle(event);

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

            resolve();
          } else {

            setTimeout(checkOverlay, 100);
          }
        };
        checkOverlay();
      }
    });
  }
}