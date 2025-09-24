import { ChangeDetectorRef, Component, EventEmitter, inject, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FilterItem } from '@core/interfaces/filter';
import { Pagination } from '@core/interfaces/pagination';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ActionButtonsComponent } from '@presenter/components/action-buttons/action-buttons.component';
import { FilterComponent } from '@presenter/components/filter/filter.component';
import { TableComponent } from '@presenter/components/table/table.component';
import { User } from '@presenter/pages/admin/settings-security/users/data-access/interfaces/user';
import { UserService } from '@presenter/pages/admin/settings-security/users/data-access/services/user.service';
import { SearchComponent } from '@presenter/components/table/search/search.component';
import { EmptyDataComponent } from '@presenter/components/empty-data/empty-data.component';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { History } from '@core/interfaces/history';
import { CommonModule } from '@angular/common';
import { ModalHistoryComponent } from '@presenter/components/modal-history/modal-history.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { HistoryService } from '@core/services/history.service';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [
    FilterComponent,
    ActionButtonsComponent,
    NgxSkeletonLoaderModule,
    EmptyDataComponent,
    TableComponent,
    TranslateModule,
    SearchComponent,
    CommonModule,
    ModalHistoryComponent
  ],
  templateUrl: './history.component.html',
  styleUrls: ['./history.component.scss']
})
export class HistoryComponent implements OnInit {
  filterItems: FilterItem[] = [];
  endDate: string;
  columns: ColumnDefinition[] = [];
  @Input() histories: History[] = [];
  searchTerm: string = '';
  @Input() isLoading: boolean = true;
  actionButtons: ActionButton[];
  actionButtonsTable: TableActionButton[];
  startDate: string;
  users: User[] = [];
  userValue: string;
  @Input() data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0
  };
  globalFilterFields = [
    'created_at',
    'event',
    'action',
    'ip'
  ];
  historySelected: History;
  @Input() addUserField: boolean = true;
  @Output() refreshData = new EventEmitter<number>();
  @ViewChild('modalHistory') modalHistory!: ModalHistoryComponent;
  private modalService = inject(NgbModal);
  @Output() valueSearch = new EventEmitter<[string, string, string, string, string]>();
  typeAction: string;
  ipAdress: string;
  types: any[] = [
    { nom: "Évèvement" },
    { nom: "Création" },
    { nom: "Mise à jour" }
  ];
  @Output() actionTriggered = new EventEmitter<void>();

  constructor(
    private translate: TranslateService,
    private userService: UserService,
    private historyService: HistoryService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
          this.initFilterItems();
    this.actionButtonsTable = this.initActionButtonsTable();
    this.loadUSerDatas(this.data.currentPage);
    this.actionButtons = this.initActionButtons();
    this.columns = this.initColumns();
  }

  onFilter() {
    this.refreshData.emit(this.data.currentPage);
  }

  callbackFunctionEndDate(value: Date) {
    this.endDate = value.toISOString().slice(0, 10);

    this.valueSearch.emit([
      this.startDate ?? '',
      this.endDate ?? '',
      this.userValue ?? '',
      this.typeAction ?? '',
      this.ipAdress ?? ''
    ]);
  }

  callbackFunctionStartDate(value: Date) {
    this.startDate = value.toISOString().slice(0, 10);

    this.valueSearch.emit([
      this.startDate ?? '',
      this.endDate ?? '',
      this.userValue ?? '',
      this.typeAction ?? '',
      this.ipAdress ?? ''
    ]);
  }

  callbackFunctionUserSelect(value : any) {
    this.userValue = value !== null ? value.matricule : '';

    this.valueSearch.emit([
      this.startDate ?? '',
      this.endDate ?? '',
      this.userValue ?? '',
      this.typeAction ?? '',
      this.ipAdress ?? ''
    ]);
  }

  callbackFunctionTypeAction(value: any) {
    this.typeAction = value !== null ? value.nom : '';
    
    this.valueSearch.emit([
      this.startDate ?? '',
      this.endDate ?? '',
      this.userValue ?? '',
      this.typeAction ?? '',
      this.ipAdress ?? ''
    ]);
  }

  private initActionButtonsTable() {
    return [
      {
        label: '',
        icon: 'pi pi-eye',
        styleClass: 'p-button-rounded p-button-dark p-button-text p-button-sm mr',
        callback: (rowData: History) => this.openModalHistory(rowData)
      },
    ];
  }

  openModalHistory(data: History) {
    this.historySelected = data;
    const modalContent = this.modalHistory.getTemplate();
    
    this.historyService.getHistory(this.historySelected.idModel!,
      this.historySelected.typeModel!).subscribe({
        next: (result) => {
          if (!result.error && result.data) {
            this.historySelected = result.data;
            this.cdr.detectChanges()
            
            this.modalService.open(modalContent, {
              fullscreen: true,
              windowClass: 'dark-modal',
            });
            this.isLoading = false;
          }
        },
        error: (err) => {
          console.error('Erreur de requête', err);
          this.isLoading = false;
        },
      });
  }

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'createdAt', header: this.translate.instant('HISTORY.COLUMNS.DATE_TIME'), centerAlign: true },
      { field: 'typeAction', header: this.translate.instant('HISTORY.COLUMNS.OPERATION'), width: '200' },
      { field: 'action', header: this.translate.instant('HISTORY.COLUMNS.OPERATION_DETAILS') },
      { field: 'source', header: this.translate.instant('HISTORY.COLUMNS.SOURCE') },
    ];
  }

  private initFilterItems() {
    this.filterItems = [
      {
        col: 2,
        data: '',
        type: 'date',
        callbackFunction: this.callbackFunctionStartDate.bind(this),
        value: this.startDate,
        placeholder: this.translate.instant('MM/JJ/AAAA'),
        labelText: this.translate.instant('GENERAL.LABELS.START_DATE'),
      },
      {
        col: 2,
        data: '',
        type: 'date',
        isObject: true,
        callbackFunction: this.callbackFunctionEndDate.bind(this),
        value: this.endDate,
        placeholder: this.translate.instant('MM/JJ/AAAA'),
        labelText: this.translate.instant('GENERAL.LABELS.END_DATE'),
      },
      {
        col: 3,
        data: this.types,
        value: this.typeAction,
        type: 'dropdown',
        isObject: false,
        optionFilterLabel: "nom",
        callbackFunction: this.callbackFunctionTypeAction.bind(this),
        placeholder: this.translate.instant(
          'HISTORY.FILTERS.PLACEHOLDERS.CHOOSE'
        ),
        labelText: this.translate.instant('Type action'),
      }
      
    ];

    if (this.addUserField) {
      this.filterItems.push({
        col: 3,
        data: this.users,
        value: this.userValue,
        optionFilterLabel: "prenoms",
        type: 'dropdown',
        callbackFunction: this.callbackFunctionUserSelect.bind(this),
        placeholder: this.translate.instant(
          'HISTORY.FILTERS.PLACEHOLDERS.CHOOSE'
        ),
        labelText: this.translate.instant('HISTORY.FILTERS.LABELS.USERS'),
      });
    }
  }

  private initActionButtons() {
    return [
      {
        label: this.translate.instant('GENERAL.ACTIONS.REFRESH'),
        icon: 'pi pi-refresh',
        styleClass: 'p-button-lg p-button-rounded btn-custom-dark mr-10',
        action: 'refresh',
      },
      {
        label: this.translate.instant('GENERAL.ACTIONS.XLS'),
        icon: 'pi pi-file-excel',
        styleClass: 'p-button-lg p-button-rounded btn-excel mr-10',
        action: 'export-xls',
      },
    ];
  }

  onActionTriggered(action: string) {
    switch (action) {
      case 'refresh':
        this.refreshData.emit(this.data.currentPage);
        break;
      case 'export-xls':
        break;
    }
  }

  loadUSerDatas(currentPage: number): void {
    this.userService.loadUsersData(currentPage).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.users = result.data.data;
          this.users.forEach(element => {
            element.fullName = `${element.nom} ${element.prenoms}`
          });
          this.initFilterItems();
          this.isLoading = false;
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      },
    });
  }

  onSearch(ev: any) {
    console.info(ev)
  }
}
