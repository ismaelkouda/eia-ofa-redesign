import { CommonModule, Location } from '@angular/common';
import { Component, inject, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Pagination } from '@core/interfaces/pagination';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { NotificationService } from '@core/services/notification.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ActionButtonsComponent } from '@presenter/components/action-buttons/action-buttons.component';
import { EmptyDataComponent } from '@presenter/components/empty-data/empty-data.component';
import { SearchComponent } from '@presenter/components/table/search/search.component';
import { TableComponent } from '@presenter/components/table/table.component';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { UserProfileService } from '../../data-access/services/user-profile.service';
import { User } from '../../../users/data-access/interfaces/user';
import { MatriculeUser } from '@domain/entities/user-profile.entity';
import { FilterItem } from '@core/interfaces/filter';
import { ReassignUserComponent } from '../reassign-user/reassign-user.component';
import { ExportService } from '@core/services/export.service';
import { ConfirmDialogComponent } from '@shared/component/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    ActionButtonsComponent,
    SearchComponent,
    TableComponent,
    CommonModule,
    TranslateModule,
    TableModule,
    NgxSkeletonLoaderModule,
    ButtonModule,
    EmptyDataComponent,
    ConfirmDialogComponent,
    ReassignUserComponent
  ],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.scss'
})
export class UserListComponent implements OnInit {
  columns: ColumnDefinition[] = [];
  actionButtons: ActionButton[];
  actionButtonsTable: TableActionButton[];
  users: User[] = [];
  usersSelected: User[] = [];
  globalFilterFields = [
    'nom',
    'prenoms',
    'status',
    'employeeId',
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
  matricules: MatriculeUser;
  isDisabled: boolean = true;
  id: string;
  name: string = '';
  @ViewChild('modal') modal!: ReassignUserComponent;
  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;
  private modalService = inject(NgbModal);

  constructor(
    private translate: TranslateService,
    private location: Location,
    private userProfileService: UserProfileService,
    // private userService: UserService,
    private notificationService: NotificationService,
    private exportService: ExportService,
    private router: Router,
    private route: ActivatedRoute,
  ) { }

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id')!;
    this.name = this.route.snapshot.paramMap.get('name')!;

    this.getUserByUserProfile(this.data.currentPage, this.id);
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.actionButtonsTable = this.initActionButtonsTable();
  }


  private initColumns(): ColumnDefinition[] {
    return [
      {
        field: 'employeeId',
        header: 'CODE',
        centerAlign: true,
      },
      {
        field: 'fullName',
        header: this.translate.instant('USER_PROFILE.COLUMNS.NAME'),
      },
       {
        field: 'email',
        header: this.translate.instant('USER_PROFILE.COLUMNS.EMAIL'),
      },
      {
        field: 'status',
        header: this.translate.instant('USER_PROFILE.COLUMNS.STATUS'),
        isBadge: true,
        centerAlign: true,
      },
    ];
  }

  setUsers(data: User[]) {    
    this.usersSelected = data;
    this.updateActionButtons();
  }

  updateActionButtons() {
    const reassignButton = this.actionButtons.find(button => button.action === 'reassign');

    if (reassignButton) {
      reassignButton.disabled = this.usersSelected.length === 0;
    }
  }

  reloadDisable() {
    this.matricules.employeeIdUsers = [];
    this.usersSelected = [];

    this.updateActionButtons();
  }

  onClose() {
    this.location.back();
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }

  onActionTriggered(action: string) {
    switch (action) {
      case 'reassign':
        this.openFullscreen('custom');
        break;
      case 'refresh':
        this.getUserByUserProfile(this.data.currentPage, this.id);
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.users, this.columns,
          this.translate.instant('OPERATOR_MOVEMENTS.ACTIONS.EXPORT_FILE'));
          break;
      case 'export':
        break;
    }
  }

  private initActionButtonsTable() {
    return [
    ];
  }

  private initActionButtons() {
    return [
      {
        label: this.translate.instant('ASSIGNMENTS.ACTIONS.REASSIGN'),
        icon: '',
        disabled: true,
        styleClass: 'p-button-lg p-button-rounded btn-custom-success mr-10',
        action: 'reassign',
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

  openFullscreen(size: 'sm' | 'lg' | 'custom') {
    const modalContent = this.modal.getTemplate();
    let modalSize = '';
    if (size === 'custom') {
      modalSize = 'modal-custom-size';
    } else if (size === 'sm') {
      modalSize = 'modal-sm-size';
    } else if (size === 'lg') {
      modalSize = 'modal-lg-size';
    }

    this.modalService.open(modalContent, {
      windowClass: modalSize,
      centered: true
    });
  }

  getUserByUserProfile(currentPage: number, unikId: string): void {
    this.userProfileService.getUserByUserProfile(currentPage, unikId).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.data = result.data;
          this.users = result.data.data.map((user: any) => {
            return {
              ...user,
              fullName: `${user.lastName} ${user.firstName}`,
            };
          });
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      }
    });
  }

   get affectListTitle(): string {
    return this.translate.instant('USER_PROFILE.LIST_AFFECTED', {
      nom: this.name
    });
  }

}
