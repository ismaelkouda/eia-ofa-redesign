import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { ActionButtonsComponent } from '@presenter/components/action-buttons/action-buttons.component';
import { SearchComponent } from '@presenter/components/table/search/search.component';
import { TableComponent } from '@presenter/components/table/table.component';
import { User } from '../data-access/interfaces/user';
import { FilterItem } from '@core/interfaces/filter';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { UserService } from '../data-access/services/user.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Pagination } from '@core/interfaces/pagination';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { NotificationService } from '@core/services/notification.service';
import { ExportService } from '@core/services/export.service';
import { TabViewModule } from 'primeng/tabview';
import { HistoryComponent } from 'src/app/shared/component/history/history.component';
import { HistoryService } from '@core/services/history.service';
import { History } from '@core/interfaces/history';
import { ConfirmDialogComponent } from '@shared/component/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    ActionButtonsComponent,
    SearchComponent,
    NgxSkeletonLoaderModule,
    TableComponent,
    CommonModule,
    TranslateModule,
    ConfirmDialogComponent,
    TabViewModule,
    HistoryComponent,
  ],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss'],
})
export class UsersComponent implements OnInit {
  bodyTitle: string = 'Gestion des utilisateurs';
  globalFilterFields = ['profil', 'nom', 'prenom', 'nomConnexion', 'contact', 'status', 'maj'];
  searchTerm: string = '';
  columns: ColumnDefinition[] = [];
  actionButtons: ActionButton[];
  actionButtonsTable: TableActionButton[];
  action: string = '';
  users: User[] = [];
  filterItems: FilterItem[] = [];
  isLoading: boolean = true;
  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  userSelected: User;
  dialogTitle: string;
  text: string;
  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;
  histories: History[] = [];
  startDate: string;
  endDate: string;
  userValue: string;
  typeAction: string;

  constructor(
    private translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private titleService: Title,
    private router: Router,
    private userService: UserService,
    private exportService: ExportService,
    private historyService: HistoryService,
    private notificationService: NotificationService,
    private title: Title,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
  ) { }

  ngOnInit() {
    this.titleService.setTitle('Liste des utilisateurs - HrValue centralise la gestion des utilisateurs');
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.actionButtonsTable = this.initActionButtonsTable();
    this.loadUSerDatas(this.data.currentPage);
    this.initFilterItems();

    this.route.data.subscribe((data) => {
      this.title.setTitle(data['title']);
    });
  }

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'employeeId', header: 'Matricule', centerAlign: true, width: '150' },
      { field: 'firstName', header: 'Nom' },
      { field: 'lastName', header: 'Prénom(s)' },
      { field: 'profile', header: 'Profil'},
      {
        field: 'status',
        header: this.translate.instant('AGENT_OPERATORS.COLUMNS.STATUS'),
        isBadge: true,
        centerAlign: true,
      },
    ];
  }

  private initFilterItems() {
    this.filterItems = [
      {
        col: 2,
        data: [],
        value: '',
        optionFilterLabel: 'nom',
        // callbackFunction: this.callbackFunction.bind(this),
        type: 'dropdown',
        placeholder: this.translate.instant('AGENT_OPERATORS.FILTERS.PLACEHOLDERS.CHOOSE'),
        labelText: this.translate.instant('AGENT_OPERATORS.FILTERS.LABELS.SECTOR'),
      },
      {
        col: 2,
        data: '',
        type: 'dropdown',
        placeholder: this.translate.instant('AGENT_OPERATORS.FILTERS.PLACEHOLDERS.CHOOSE'),
        labelText: this.translate.instant('AGENT_OPERATORS.FILTERS.LABELS.STATUS'),
      },
    ];
  }

  private initActionButtons() {
    return [
      {
        label: 'Ajouter utilisateur',
        icon: 'pi pi-plus',
        styleClass: 'p-button-lg p-button-rounded btn-custom-success mr-10',
        action: 'addUser',
      },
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

  onFilter() { }

  private initActionButtonsTable() {
    return [];
  }

  onTabChange(event: any) {
    this.data.currentPage = 1;
    const activeIndex = event.index;
    if (activeIndex === 0) {
      this.loadUSerDatas(this.data.currentPage);
    } else if (activeIndex === 1) {
      this.loadHistoryDatas(this.data.currentPage);
    }
  }

  onSearchHistory(values: [string, string, string, string]) {
    const [startDate, endDate, userValue, typeAction] = values;
    this.startDate = startDate;
    this.endDate = endDate;
    this.userValue = userValue;
    this.typeAction = typeAction;
  }

  loadHistoryDatas(page: number): void {
    this.isLoading = true;

    this.cdr.detectChanges();

    this.historyService
      .loadHistoryDatas(
        page,
        this.startDate ?? '',
        this.endDate ?? '',
        'utilisateurs',
        '',
        '',
        this.userValue ?? '',
        this.typeAction ?? '',
      )
      .subscribe({
        next: (result) => {
          if (!result.error && result.data) {
            this.histories = result.data.data;
            this.data = result.data;

            this.isLoading = false;
          }
        },
        error: (err) => {
          console.error('Erreur de requête', err);
          this.isLoading = false;
        },
      });
  }

  public getActionButtonsForUser(r: any): TableActionButton[] {
    const commonButtons: TableActionButton[] = [

      {
        label: '',
        icon: 'pi pi-eye',
        styleClass: 'btn btn-info btn-sm action-btn',
        callback: (rowData: any) => this.navigateByUrl(rowData, 'view')
      },
      {
        label: '',
        icon: 'pi pi-pencil',
        styleClass: 'btn btn-warning btn-sm action-btn',
        callback: (rowData: any) => this.navigateByUrl(rowData, 'edit')
      },
    ];

    const statusButton: TableActionButton =
      r.status === 'actif'
        ? {
          label: '',
          icon: 'pi pi-lock',
          styleClass: 'btn btn-danger btn-sm action-btn',
          callback: () => this.confirm(r),
        }
        : {
          label: '',
          icon: 'pi pi-unlock',
          styleClass: 'btn btn-success btn-sm action-btn',
          callback: () => this.confirm(r),
        };

    return [...commonButtons, statusButton];
  }

  navigateByUrl(data: User, action: 'edit' | 'view'): void {
    const routePath = action === 'edit' ? `${data?.employeeId}/edit` : `${data?.employeeId}/details`;
    this.router.navigate([routePath], { relativeTo: this.activatedRoute });
  }

  enableDisableUser() {
    if (this.userSelected.status == 'inactif') {
      this.enableUser(this.userSelected.employeeId);
    } else {
      this.disableUser(this.userSelected.employeeId);
    }

    setTimeout(() => {
      this.loadUSerDatas(this.data.currentPage);
    }, 500);
  }

  enableUser(employeeId: string) {
    this.userService.enableUser(employeeId).subscribe({
      next: (result) => {
        if (!result.error) {
          this.notificationService.success('Compte utilisateur desactivé avec succès');
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
      },
    });
  }

  disableUser(employeeId: string) {
    this.userService.disableUser(employeeId).subscribe({
      next: (result) => {
        if (!result.error) {
          this.notificationService.success('Compte utilisateur desactivé avec succès');
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
      },
    });
  }

  confirm(data: User) {
    this.userSelected = data;

    if (this.userSelected.status == 'inactif') {
      this.dialogTitle = "Confirmation d'activation";
      this.text =
        `Êtes vous sûr(e) de vouloir d'activer le compte de [${this.userSelected.employeeId}] ${this.userSelected.lastName} ${this.userSelected.firstName} ?`;
    } else {
      this.dialogTitle = 'Confirmation de désactivation';
      this.text =
        `Êtes vous sûr(e) de vouloir désactiver le compte de [${this.userSelected.employeeId}] ${this.userSelected.lastName} ${this.userSelected.firstName} ?`;
    }
    this.cdr.detectChanges();

    this.confirmDialog.showAlert();
  }

  loadUSerDatas(currentPage: number): void {
    this.isLoading = true;

    this.userService.getUsers(currentPage).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.data = result.data;
          this.users = result.data.data.map((user: any) => {
            return {
              ...user,
              actions: this.getActionButtonsForUser(user),
            };
          });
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
      case 'addUser':
        this.router.navigate(['add'], { relativeTo: this.activatedRoute });
        break;
      case 'refresh':
        this.loadUSerDatas(this.data.currentPage);
        break;
      case 'export-xls':
        this.exportService.exportToExcel(
          this.users,
          this.columns,
          this.translate.instant('USER.ACTIONS.EXPORT_FILE'),
        );
        break;
      case 'export':
        break;
    }
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }
}
