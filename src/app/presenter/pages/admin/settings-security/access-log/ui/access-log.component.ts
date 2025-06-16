import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { ActionButtonsComponent } from '@presenter/components/action-buttons/action-buttons.component';
import { SearchComponent } from '@presenter/components/table/search/search.component';
import { TableComponent } from '@presenter/components/table/table.component';
import { FilterItem } from '@core/interfaces/filter';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FilterComponent } from '@presenter/components/filter/filter.component';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { AccessLog } from '../data-access/interfaces/access-log';
import { AccessLogService } from '../services/access-log.service';
import { UserService } from '../../users/data-access/services/user.service';
import { User } from '../../users/data-access/interfaces/user';
import { ExportService } from '@core/services/export.service';
import { Pagination } from '@core/interfaces/pagination';

@Component({
  selector: 'app-access-log',
  standalone: true,
  imports: [
    ActionButtonsComponent,
    SearchComponent,
    NgxSkeletonLoaderModule,
    TableComponent,
    CommonModule,
    FilterComponent,
    TranslateModule,
  ],
  templateUrl: './access-log.component.html',
  styleUrls: ['./access-log.component.scss'],
})
export class AccessLogComponent implements OnInit {
  bodyTitle: string;
  globalFilterFields = ['matriculeUtilise', 'nomCompletUtilise', 'agentUtilise', 'adresseIP'];
  searchTerm: string = '';
  columns: ColumnDefinition[] = [];
  actionButtons: ActionButton[];
  action: string = '';
  accessLogs: AccessLog[] = [];
  users: User[] = [];
  filterItems: FilterItem[] = [];
  isLoading: boolean = true;
  accessLogSelected: AccessLog;
  endDate: string;
  startDate: string;
  matricule: string;
  email: string;
  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };

  constructor(
    private translate: TranslateService,
    private accessLogService: AccessLogService,
    private userService: UserService,
    private exportService: ExportService,
    private title: Title,
    private route: ActivatedRoute,
  ) {}

  ngOnInit() {
    this.bodyTitle = this.translate.instant('ACCESS_LOG.TITLE');
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();

    this.loadAccessLogDatas(this.data.currentPage);
    this.loadUsersData();
    this.initFilterItems();

    this.route.data.subscribe((data) => {
      this.title.setTitle(data['title']);
    });
  }

  private initColumns(): ColumnDefinition[] {
    return [
      {
        field: 'matriculeUtilise',
        header: this.translate.instant('ACCESS_LOG.COLUMNS.MATRICULE'),
        centerAlign: true,
      },
      { field: 'nomCompletUtilise', header: this.translate.instant('ACCESS_LOG.COLUMNS.USER') },
      {
        field: 'emailUtilise',
        header: this.translate.instant('ACCESS_LOG.COLUMNS.EMAIL'),
        centerAlign: true,
      },
      {
        field: 'agentUtilise',
        header: this.translate.instant('ACCESS_LOG.COLUMNS.BROWSER'),
        width: '400',
      },
      {
        field: 'adresseIP',
        header: this.translate.instant('ACCESS_LOG.COLUMNS.IP_ADDRESS'),
        centerAlign: true,
      },
      { field: 'action', header: this.translate.instant('ACCESS_LOG.COLUMNS.ACTION') },
      {
        field: 'createdAt',
        header: this.translate.instant('ACCESS_LOG.COLUMNS.DATE'),
        centerAlign: true,
      },
    ];
  }

  private initFilterItems() {
    this.filterItems = [
      {
        col: 2,
        data: this.users,
        value: this.matricule,
        optionFilterLabel: 'nomComplet',
        callbackFunction: this.callbackFunctionUser.bind(this),
        type: 'dropdown',
        placeholder: this.translate.instant('ACCESS_LOG.FILTERS.PLACEHOLDERS.CHOOSE'),
        labelText: this.translate.instant('ACCESS_LOG.FILTERS.LABELS.USER'),
      },
      {
        col: 2,
        data: [],
        type: 'input',
        value: this.email,
        callbackFunction: this.callbackFunctionEmail.bind(this),
        placeholder: this.translate.instant('ACCESS_LOG.FILTERS.PLACEHOLDERS.EXAMPLE_EMAIL'),
        labelText: this.translate.instant('ACCESS_LOG.FILTERS.LABELS.EMAIL'),
      },
      {
        col: 2,
        data: '',
        type: 'date',
        callbackFunction: this.callbackFunctionStartDate.bind(this),
        value: this.startDate,
        placeholder: this.translate.instant('MM/JJ/AAAA'),
        labelText: this.translate.instant('ACCESS_LOG.FILTERS.LABELS.START_DATE'),
      },
      {
        col: 2,
        data: '',
        type: 'date',
        callbackFunction: this.callbackFunctionEndDate.bind(this),
        value: this.endDate,
        placeholder: this.translate.instant('MM/JJ/AAAA'),
        labelText: this.translate.instant('ACCESS_LOG.FILTERS.LABELS.END_DATE'),
      },
    ];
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

  onFilter() {
    this.isLoading = true;

    this.accessLogService
      .searchAccessLog(
        this.matricule ?? '',
        this.email ?? '',
        this.startDate ?? '',
        this.endDate ?? '',
      )
      .subscribe({
        next: (result) => {
          if (!result.error && result.data) {
            this.accessLogs = result.data.data;
            this.data = result.data;
          }
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Erreur de requête', err);
          this.isLoading = false;
        },
      });
  }

  loadAccessLogDatas(currentPage: number): void {
    this.isLoading = true;
    this.accessLogService.loadAccessLogData(currentPage).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.accessLogs = result.data.data;
          this.data = result.data;
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      },
    });
  }

  loadUsersData(): void {
    this.userService.loadUsersDataSelectField().subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.users = result.data;
          this.initFilterItems();
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      },
    });
  }

  onActionTriggered(action: string) {
    switch (action) {
      case 'refresh':
        this.loadAccessLogDatas(this.data.currentPage);
        break;
      case 'export-xls':
        this.exportService.exportToExcel(
          this.accessLogs,
          this.columns,
          this.translate.instant('ACCESS_LOG.ACTIONS.EXPORT_FILE'),
        );
        break;
      case 'export':
        break;
    }
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }

  callbackFunctionUser(value: any) {
    this.matricule = value ? value.matricule : '';
  }

  callbackFunctionEmail(value: string) {
    this.email = value;
  }

  callbackFunctionEndDate(value: Date) {
    this.endDate = value.toISOString().slice(0, 10);
  }

  callbackFunctionStartDate(value: Date) {
    this.startDate = value.toISOString().slice(0, 10);
  }
}
