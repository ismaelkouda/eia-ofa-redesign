import { Component, OnChanges, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { SearchComponent } from '@components/table/search/search.component';
import { TabViewModule } from 'primeng/tabview';
import { TableComponent } from '@components/table/table.component';
import { CommonModule, Location } from '@angular/common';
import { FilterComponent } from '@components/filter/filter.component';
import { FilterItem } from '@core/interfaces/filter';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Pagination } from '@core/interfaces/pagination';
import { TableModule } from 'primeng/table';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { ButtonModule } from 'primeng/button';
import { AssignmentRequest } from '@data/requests/assignment/assignment.request';
import { NotificationService } from '@core/services/notification.service';
import { EmptyDataComponent } from '@presenter/components/empty-data/empty-data.component';
import { UserProfileService } from '../../data-access/services/user-profile.service';
import { UserService } from '../../../users/data-access/services/user.service';
import { MatriculeUser } from '@domain/entities/user-profile.entity';
import { User } from '../../../users/data-access/interfaces/user';
import { ExportService } from '@core/services/export.service';
import { ConfirmDialogComponent } from '@shared/component/confirm-dialog/confirm-dialog.component';


@Component({
  selector: 'app-user-profile-assignment',
  standalone: true,
  imports: [
    ConfirmDialogComponent,
    TranslateModule,
    ActionButtonsComponent,
    SearchComponent,
    TabViewModule,
    NgxSkeletonLoaderModule,
    TableComponent,
    CommonModule,
    FilterComponent,
    ButtonModule,
    RouterModule,
    TableModule,
    EmptyDataComponent
  ],
  templateUrl: './user-profile-assignment.component.html',
  styleUrl: './user-profile-assignment.component.scss'
})
export class UserProfileAssignmentComponent {
  columns: ColumnDefinition[] = [];
  actionButtons: ActionButton[];
  actionButtonsTable: TableActionButton[];
  users: User[] = [];
  usersSelected: User[] = [];
  globalFilterFields = [
    'nom',
    'prenoms',
    'statut',
    'matricule',
  ];
  searchTerm: string = '';
  filterItems: FilterItem[] = [];
  isLoading: boolean = true;
  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  matricules: MatriculeUser = {
    employeeIdUsers : []
  };
  isDisabled: boolean = true;
  id: string;
  name: string = "";
  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;

  constructor(
    private translate: TranslateService,
    private location: Location,
    private userProfileService: UserProfileService,
    private userService: UserService,
    private notificationService: NotificationService,
    private exportService: ExportService,
    private router: Router,
    private route: ActivatedRoute,
  ) { }

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id')!;
    this.name = this.route.snapshot.paramMap.get('name')!;

    this.getUserWithoutUserProfile(this.data.currentPage);
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.actionButtonsTable = this.initActionButtonsTable();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['usersSelected']) { }
  }

  private initColumns(): ColumnDefinition[] {
    return [
      {
        field: 'matricule',
        header: this.translate.instant('AGENT_OPERATORS.COLUMNS.MATRICULE'),
        centerAlign: true,
      },
      {
        field: 'nom',
        header: this.translate.instant('AGENT_OPERATORS.COLUMNS.FIRSTNAME'),
      },
      {
        field: 'email',
        header: this.translate.instant('AGENT_OPERATORS.COLUMNS.EMAIL'),
      },
      {
        field: 'statut',
        header: this.translate.instant('AGENT_OPERATORS.COLUMNS.STATUS'),
        isBadge: true,
        centerAlign: true,
      },
    ];
  }

  onClose() {
    this.location.back();
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }

  private initFilterItems() {
    this.filterItems = [
      {
        col: 2,
        data: '',
        type: 'input',
        placeholder: this.translate.instant(
          'AGENT_OPERATORS.FILTERS.PLACEHOLDERS.EXAMPLE_MATRICULE',
        ),
        labelText: this.translate.instant(
          'AGENT_OPERATORS.FILTERS.LABELS.MATRICULE',
        ),
      },
      {
        col: 2,
        data: '',
        type: 'dropdown',
        placeholder: this.translate.instant(
          'AGENT_OPERATORS.FILTERS.PLACEHOLDERS.CHOOSE',
        ),
        labelText: this.translate.instant(
          'AGENT_OPERATORS.FILTERS.LABELS.STATUS',
        ),
      },
    ];
  }

  private initActionButtons() {
    return [
      {
        label: this.translate.instant('ASSIGNMENTS.ACTIONS.AFFECT'),
        icon: '',
        disabled: this.isDisabled,
        styleClass: 'p-button-lg p-button-rounded btn-custom-success mr-10',
        action: 'addAgent',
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

  public getActionButtonsForAgent(agent: any): TableActionButton[] {
    const commonButtons: TableActionButton[] = [
    ];
  
    return [...commonButtons];
  }

  private initActionButtonsTable() {
    return [
    ];
  }



  onActionTriggered(action: string) {
    switch (action) {
      case 'addAgent':
        this.confirmDialog.showAlert();
        break;
      case 'refresh':
        this.getUserWithoutUserProfile(this.data.currentPage);
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.users, this.columns,
          this.translate.instant('OPERATOR_MOVEMENTS.ACTIONS.EXPORT_FILE'));
        break;
      case 'close':
        break;
      case 'export':
        break;
    }
  }

  getUserWithoutUserProfile(currentPage: number): void {
    this.userProfileService.getUserWithoutUserProfile(currentPage).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.data = result.data;
          this.users = result.data.data;
          this.isLoading = false;
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      }
    });
  }

  setUsers(data: User[]) {
    this.usersSelected = data;
    this.isDisabled = this.usersSelected.length <= 0;
    this.actionButtons[0].disabled = this.isDisabled;
  }

  assignUser() {
    for (let user of this.usersSelected) {
      this.matricules.employeeIdUsers                         .push(user.matricule)
    }

    this.userProfileService.assignUser(this.matricules, this.id).subscribe({
      next: (result) => {
        if (result.error === false) {
          this.notificationService.success("Affectation effectuée avec succès!");
          this.matricules.employeeIdUsers                          = [];
          this.usersSelected = [];
          this.getUserWithoutUserProfile(this.data.currentPage);
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
      }
    });
  }
  
  get affectTitle(): string {
    return this.translate.instant('USER_PROFILE.AFFECT', {
      nom: this.name
    });
  }
}
