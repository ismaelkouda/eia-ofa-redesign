import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { TabViewModule } from 'primeng/tabview';
import { ActionButtonsComponent } from '@presenter/components/action-buttons/action-buttons.component';
import { SearchComponent } from '@presenter/components/table/search/search.component';
import { TableComponent } from '@presenter/components/table/table.component';
import { FilterItem } from '@core/interfaces/filter';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FilterComponent } from '@presenter/components/filter/filter.component';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { NotificationService } from '@core/services/notification.service';
import { UserProfileService } from './data-access/services/user-profile.service';
import { UserProfile } from './data-access/interfaces/user-profile';
import { ExportService } from '@core/services/export.service';
import { HistoryComponent } from 'src/app/shared/component/history/history.component';
import { HistoryService } from '@core/services/history.service';
import { History } from '@core/interfaces/history';
import { Pagination } from '@core/interfaces/pagination';
import { ConfirmDialogComponent } from '@shared/component/confirm-dialog/confirm-dialog.component';


@Component({
  selector: 'app-profiles-authorizations',
  standalone: true,
  imports: [
    TabViewModule,
    ActionButtonsComponent,
    SearchComponent, 
    NgxSkeletonLoaderModule,
    TableComponent,
    CommonModule,
    FilterComponent,
    TranslateModule,
    ConfirmDialogComponent,
    TabViewModule,
    HistoryComponent
  ],
  templateUrl: './profiles-authorizations.component.html',
  styleUrls: ['./profiles-authorizations.component.scss']
})
export class ProfilesAuthorizationsComponent implements OnInit {
  bodyTitle: string;
  globalFilterFields = ['name', 'description', 'status'];
  searchTerm: string = '';
  columns: ColumnDefinition[] = [];
  actionButtons: ActionButton[];
  actionButtonsTable: TableActionButton[];
  action: string = '';
  userProfiles: UserProfile[] = [];
  filterItems: FilterItem[] = [];
  isLoading: boolean = true;
  userProfileSelected: UserProfile;
  dialogTitle: string;
  text: string;
  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;
  histories: History[] = [];
  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  startDate: string; 
  endDate: string; 
  userValue: string; 
  typeAction: string;
  
  constructor(
    private translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private userProfileService: UserProfileService,
    private exportService: ExportService,
    private historyService: HistoryService,
    private notificationService: NotificationService,
    private title: Title,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    this.bodyTitle = this.translate.instant('USER_PROFILE.TITLE');
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.actionButtonsTable = this.initActionButtonsTable();
    this.loadUserProfileDatas(this.data.currentPage);
    this.initFilterItems();

    this.route.data.subscribe(data => {
      this.title.setTitle(data['title']);
    });
  }

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'name', header: this.translate.instant('USER_PROFILE.COLUMNS.NAME'), width: '200' },
      { field: 'description', header: this.translate.instant('USER_PROFILE.COLUMNS.DESCRIPTION'), width: '550' },
      { field: 'totalUsers', header: 'Total utilisateur', isButton: true, centerAlign: true },
      { field: 'status', header: this.translate.instant('USER_PROFILE.COLUMNS.STATUS'), isBadge: true, centerAlign: true },
    ];
  }

  private initFilterItems() {
    this.filterItems = [
      {
        col: 2,
        data: [],
        value: '',
        optionFilterLabel: 'name',
        // callbackFunction: this.callbackFunction.bind(this),
        type: 'dropdown',
        placeholder: this.translate.instant(
          'AGENT_OPERATORS.FILTERS.PLACEHOLDERS.CHOOSE',
        ),
        labelText: this.translate.instant(
          'AGENT_OPERATORS.FILTERS.LABELS.SECTOR',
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
        label: this.translate.instant('USER_PROFILE.AJOUT'),
        icon: 'pi pi-plus',
        styleClass: 'p-button-lg p-button-rounded btn-custom-success mr-10',
        action: 'addUserProfile'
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

  onFilter() {
  }

  private initActionButtonsTable() {
    return [
    ];
  }

  onTabChange(event: any) {
    this.data.currentPage = 1;
    const activeIndex = event.index;
    if (activeIndex === 0) {
      this.loadUserProfileDatas(this.data.currentPage);
    } else if (activeIndex === 1) {
      this.loadHistoryDatas(this.data.currentPage);
    }
  }

  onSearchHistory(values: any) {
    const [startDate, endDate, userValue, typeAction] = values;
    this.startDate = startDate;
    this.endDate = endDate;
    this.userValue = userValue;
    this.typeAction = typeAction;
  }

  loadHistoryDatas(page: number): void {
    this.cdr.detectChanges();

    this.historyService.loadHistoryDatas(
      page,
      'profils-utilisateurs',
      '',
      '',
      this.userValue ?? '',
      this.typeAction ?? ''
    ).subscribe({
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

  public getActionButtonsForUserProfile(r: any): TableActionButton[] {
    const commonButtons: TableActionButton[] = [
      {
        label: '',
        icon: 'pi pi-eye',
        styleClass: 'p-button-rounded p-button-dark p-button-text p-button-sm mr-10',
        callback: (rowData: UserProfile) => this.navigateByUrl(rowData, 'view')
      },
      {
        label: '',
        icon: 'pi pi-pencil',
        styleClass: 'p-button p-button-secondary p-button-sm p-button-rounded mr-10',
        callback: (rowData: UserProfile) => this.navigateByUrl(rowData, 'edit')
      },
      {
        label: '',
        icon: 'pi pi-arrow-right-arrow-left',
        styleClass:
          'p-button p-button-info p-button-sm p-button-rounded mr-10',
        callback: (rowData: UserProfile) => this.navigateByUrl(rowData, 'assignment'),
      },
    ];
  
    const statusButton: TableActionButton = r.status
      ? {
        label: '',
        icon: 'pi pi-lock',
        styleClass: 'p-button badge-danger p-button-sm p-button-rounded text-white',
        callback: () => this.confirm(r),
      }
      : {
        label: '',
        icon: 'pi pi-unlock',
        styleClass: 'p-button btn-success p-button-sm p-button-rounded  text-white',
        callback: () => this.confirm(r),
      };
  
    return [...commonButtons, statusButton];
  }

  navigateByUrl(data: UserProfile, action: 'edit' | 'view' | 'assignment' | 'view-agent' = 'view-agent'): void {
    const routePath =
      action === 'edit'
        ? `${data?.uniqId}/edit`
        : action === 'view-agent'
          ? `${data?.uniqId}/${data?.name}/agents`
          : action === 'assignment'
            ? `${data?.uniqId}/${data?.name}/assignment`
            : `${data?.uniqId}/details`;
    this.router.navigate([routePath], { relativeTo: this.activatedRoute });
  }

  enableDisableUserProfile() {
    if (this.userProfileSelected.status) {
      this.disableUserProfile(this.userProfileSelected.uniqId);
    } else {
      this.enableUserProfile(this.userProfileSelected.uniqId);
    }

    setTimeout(() => {
      this.loadUserProfileDatas(this.data.currentPage);
    }, 500);
  }

  enableUserProfile(matricule: string) {
    this.userProfileService.enableUserProfile(matricule)
      .subscribe({
        next: (result) => {
          if (!result.error) {
            this.notificationService.success("Profil utilisateur desactivé avec succès");
          }
        },
        error: (err) => {
          console.error('Erreur de requête', err);
        },
      });
  }
  
  disableUserProfile(matricule: string) {
    this.userProfileService.disableUserProfile(matricule)
      .subscribe({
        next: (result) => {
          if (!result.error) {
            this.notificationService.success("Profil utilisateur desactivé avec succès");
          }
        },
        error: (err) => {
          console.error('Erreur de requête', err);
        },
      });
  }

  confirm(data: UserProfile) {
    this.userProfileSelected = data;

    if (this.userProfileSelected.status == 'inactif') {
      this.dialogTitle = "Confirmation d'activation";
      this.text = "Êtes vous sûr(e) de vouloir activer le compte de "
        + this.userProfileSelected.name + " ?";
    } else {
      this.dialogTitle = "Confirmation de désactivation";
      this.text = "Êtes vous sûr(e) de vouloir désactiver le compte de "
        + this.userProfileSelected.name + " ?";
    }
    this.cdr.detectChanges();

    this.confirmDialog.showAlert();
  }

  loadUserProfileDatas(currentPage: number): void {
    this.isLoading = true;

    this.userProfileService.getUserProfiles(currentPage).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.userProfiles = result.data.map((user: any) => {
            return {
              ...user,
              status: user.status ? 'actif' : 'inactif',
              actions: this.getActionButtonsForUserProfile(user),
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
      case 'addUserProfile':
        this.router.navigate(['add'], { relativeTo: this.activatedRoute });
        break;
      case 'refresh':
        this.loadUserProfileDatas(this.data.currentPage);
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.userProfiles, this.columns,
          this.translate.instant('USER_PROFILE.ACTIONS.EXPORT_FILE'));
          break;
      case 'export':
        break;
    }
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }
}
