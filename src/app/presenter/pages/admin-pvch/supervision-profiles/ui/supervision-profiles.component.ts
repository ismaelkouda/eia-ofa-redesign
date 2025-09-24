import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { FilterItem } from '@core/interfaces/filter';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ActionButtonsComponent } from '@presenter/components/action-buttons/action-buttons.component';
import { SearchComponent } from '@presenter/components/table/search/search.component';
import { TableComponent } from '@presenter/components/table/table.component';
import { CommonModule } from '@angular/common';
import { FilterComponent } from '@presenter/components/filter/filter.component';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { EmptyDataComponent } from '@presenter/components/empty-data/empty-data.component';
import { SupervisionProfilesService } from '../data-access/services/supervision-profiles.service';
import { SupervisionProfile } from '../data-access/interfaces/supervision-profile';
import { ConfirmDialogComponent } from '@presenter/components/confirm-dialog/confirm-dialog.component';
import { NotificationService } from '@core/services/notification.service';
import { ExportService } from '@core/services/export.service';
import { TabViewModule } from 'primeng/tabview';
import { HistoryComponent } from 'src/app/shared/component/history/history.component';
import { Pagination } from '@core/interfaces/pagination';
import { HistoryService } from '@core/services/history.service';
import { History } from '@core/interfaces/history';

@Component({
  selector: 'app-supervision-profiles',
  standalone: true,
  imports: [
    ActionButtonsComponent,
    SearchComponent,
    TableComponent,
    CommonModule,
    FilterComponent,
    RouterModule,
    TranslateModule,
    NgxSkeletonLoaderModule,
    ConfirmDialogComponent,
    TabViewModule,
    HistoryComponent
  ],
  templateUrl: './supervision-profiles.component.html',
  styleUrl: './supervision-profiles.component.scss'
})
export class SupervisionProfilesComponent implements OnInit {
  bodyTitle: string;
  visible: boolean = false;
  columns: ColumnDefinition[] = [];
  actionButtons: ActionButton[];
  actionButtonsTable: TableActionButton[];
  supervisionProfiles: SupervisionProfile[] = [];
  supervisionProfileSelected: SupervisionProfile;
  globalFilterFields = [
    'date',
    'description',
    'nom',
    'isDeployed',
  ];
  searchTerm: string = '';
  title: string = '';
  text: string = '';
  filterItems: FilterItem[] = [];
  isLoading: boolean = true;
  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;
  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  histories: History[] = [];
  startDate: string; 
  endDate: string; 
  userValue: string; 
  typeAction: string;
  
  constructor(
    private translate: TranslateService,
    private supervisionProfilesService: SupervisionProfilesService,
    private notificationService: NotificationService,
    private exportService: ExportService,
    private historyService: HistoryService,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) { }
  
  ngOnInit(): void {
    this.bodyTitle = this.translate.instant('SUPERVISION_PROFILES.TITLE');
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.actionButtonsTable = this.initActionButtonsTable();

    this.loadSupervisionProfileDatas();
    this.initFilterItems();
  }

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'nom', header: this.translate.instant('SUPERVISION_PROFILES.COLUMNS.NAME'), },
      {
        field: 'description',
        header: this.translate.instant('SUPERVISION_PROFILES.COLUMNS.DESCRIPTION'),
        width: '400'
      },
      {
        field: 'createdAt',
        header: this.translate.instant('SUPERVISION_PROFILES.COLUMNS.DATE'),
        centerAlign: true
      },
      {
        field: 'totalAgents',
        header: this.translate.instant('SUPERVISION_PROFILES.COLUMNS.ASSIGNED_AGENTS'),
        isButton: true,
        width: '200'
      },
      {
        field: 'statut',
        header: this.translate.instant('AGENT_OPERATORS.COLUMNS.STATUS'),
        isBadge: true,
        centerAlign: true,
      },
    ];
  }

  private initFilterItems() {
    this.filterItems = [
      {
        col: 4,
        data: [],
        optionFilterLabel: 'nom',
        value: '',
        type: 'dropdown',
        placeholder: this.translate.instant(
          'AGENT_OPERATORS.FILTERS.PLACEHOLDERS.CHOOSE',
        ),
        labelText: this.translate.instant(
          'AGENT_OPERATORS.FILTERS.LABELS.POSITION',
        ),
      },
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

  private initActionButtonsTable() {
    return [];
  }

  public getActionButtonsForTeam(r: any): TableActionButton[] {
    const commonButtons: TableActionButton[] = [
      {
        label: '',
        icon: 'pi pi-eye',
        styleClass:
          'p-button p-button-secondary p-button-sm p-button-dark p-button-rounded mr-10',
        callback: (rowData: SupervisionProfile) =>
          this.navigateByUrl(rowData, 'view'),
      },
      {
        label: '',
        icon: 'pi pi-arrow-right-arrow-left',
        styleClass:
          'p-button p-button-info p-button-sm p-button-rounded mr-10',
        callback: (rowData: SupervisionProfile) => this.navigateByUrl(rowData, 'assignment'),
      },
    ];
  
    const statusButton: TableActionButton = r.statut === 'actif'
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

  enableDisableSupervisionProfile() {
    if (this.supervisionProfileSelected.statut == 'inactif') {

      this.enableSupervisionProfile(this.supervisionProfileSelected.uniqId);
    } else {
      this.disableSupervisionProfile(this.supervisionProfileSelected.uniqId);
    }

    setTimeout(() => {
      this.loadSupervisionProfileDatas();
    }, 1000);
  }

  confirm(data: SupervisionProfile) {
    this.supervisionProfileSelected = data;

    if (this.supervisionProfileSelected.statut == 'inactif') {
      this.title = "Confirmation d'activation";
      this.text = "Êtes vous sûr(e) de vouloir d'activer le profil de supervision "
        + this.supervisionProfileSelected.nom + " ?";
    } else {
      this.title = "Confirmation de désactivation";
      this.text = "Êtes vous sûr(e) de vouloir désactiver le profil de supervision "
        + this.supervisionProfileSelected.nom + " ?";
    }
    this.cdr.detectChanges();

    this.confirmDialog.showAlert();
  }

  onActionTriggered(action: string) {
    switch (action) {
      case 'refresh':
        this.loadSupervisionProfileDatas();
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.supervisionProfiles, this.columns,
          this.translate.instant('OPERATOR_MOVEMENTS.ACTIONS.EXPORT_FILE'));
          break;
      case 'close':
        console.log('closed');
        break;
      case 'export':
        break;
    }
  }

  navigateByUrl(data: SupervisionProfile, action: 'edit' | 'view' | 'assignment' | 'view-agent' = 'view-agent'): void {
    const routePath =
      action === 'edit'
        ? `${data?.uniqId}/edit`
        : action === 'view-agent'
          ? `${data?.uniqId}/${data?.nom}/agents`
          : action === 'assignment'
            ? `${data?.uniqId}/${data?.nom}/agents/assignment`
            : `${data?.uniqId}/details`;
    this.router.navigate([routePath], { relativeTo: this.activatedRoute });
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }

  onTabChange(event: any) {
    this.data.currentPage = 1;
    const activeIndex = event.index;
    if (activeIndex === 0) {
      this.loadSupervisionProfileDatas();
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

    this.historyService.loadHistoryDatas(page, this.startDate ?? '', this.endDate ?? '', 'profils-supervisions', '', '', this.userValue ?? '', this.typeAction ?? '').subscribe({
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

  loadSupervisionProfileDatas(): void {
    this.supervisionProfilesService.loadSupervisionProfileDatas(1)
      .subscribe({
        next: (result) => {
          if (!result.error && result.data) {
            this.supervisionProfiles = result.data.map((team: any) => {
              return {
                ...team,
                actions: this.getActionButtonsForTeam(team),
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

  enableSupervisionProfile(uniqId: string): void {
    this.supervisionProfilesService.enableSupervisionProfile(uniqId)
      .subscribe({
        next: (result) => {
          if (!result.error) {
            this.notificationService.success("Profil de supervision activé avec succès");
          }
        },
        error: (err) => {
          console.error('Erreur de requête', err);
        },
      });
  }

  disableSupervisionProfile(uniqId: string): void {
    this.supervisionProfilesService.disableSupervisionProfile(uniqId)
      .subscribe({
        next: (result) => {
          if (!result.error) {
            this.notificationService.success("Profil de supervision desactivé avec succès");
          }
        },
        error: (err) => {
          console.error('Erreur de requête', err);
        },
      });
  }
}
