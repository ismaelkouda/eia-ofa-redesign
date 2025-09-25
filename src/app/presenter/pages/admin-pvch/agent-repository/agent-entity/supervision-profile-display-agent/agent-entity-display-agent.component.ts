import { CommonModule, Location } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Pagination } from '@core/interfaces/pagination';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { NotificationService } from '@core/services/notification.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ActionButtonsComponent } from '@presenter/components/action-buttons/action-buttons.component';
import { SearchComponent } from '@presenter/components/table/search/search.component';
import { TableComponent } from '@presenter/components/table/table.component';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AssignmentRequest } from '@data/requests/assignment/assignment.request';
import { ReassignAgentComponent } from '../reassign-agent/reassign-agent.component';
import { ExportService } from '@core/services/export.service';
import { ConfirmDialogComponent } from '@shared/component/confirm-dialog/confirm-dialog.component';
import { AgentOperatorEntity } from '@domain/entities/agent-operator.entity';
import { AgentsEntityService } from '../services/agent-entity.service';
import { TabViewModule } from 'primeng/tabview';
import { HistoryService } from '@core/services/history.service';
import { HistoryComponent } from '@shared/component/history/history.component';
import { History } from '@core/interfaces/history';

@Component({
  selector: 'app-agent-entity-display-agent',
  standalone: true,
  imports: [
    ActionButtonsComponent,
    ConfirmDialogComponent,
    SearchComponent,
    TableComponent,
    CommonModule,
    TranslateModule,
    TableModule,
    NgxSkeletonLoaderModule,
    ButtonModule,
    ConfirmDialogComponent,
    ReassignAgentComponent,
    TabViewModule,
    HistoryComponent
  ],
  templateUrl: './agent-entity-display-agent.component.html',
  styleUrl: './agent-entity-display-agent.component.scss'
})
export class AgentEntityDisplayAgentComponent implements OnInit {
  globalFilterFields = ['employeeId', 'fullName', 'email', 'status'];
  code: string;
  nomProfil: string;
  columns: ColumnDefinition[] = [];
  actionButtons: ActionButton[];
  actionButtonsTable: TableActionButton[];
  agents: AgentOperatorEntity[] = [];
  searchTerm: string = '';
  items: any[] = [];
  disabled: boolean = true;
  errorMessage: string | null = null;
  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  isLoading: boolean = true;
  isLoadingButton: boolean = true;
  agentsSelected: AgentOperatorEntity[] = [];
  payload: any = {
    employeeIds: [],
    organizationalEntityCode: '',
  };
  @ViewChild('modal') modal!: ReassignAgentComponent;
  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;
  private modalService = inject(NgbModal);
  activeIndex: number = 0;
  histories: History[] = [];
  startDate: string;
  endDate: string;
  userValue: string;
  typeAction: string;
  ipAdress: string;

  constructor(
    private translate: TranslateService,
    private agentsEntityService: AgentsEntityService,
    private exportService: ExportService,
    private location: Location,
    private router: Router,
    private route: ActivatedRoute,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef,
        private historyService: HistoryService,
  ) { }

  ngOnInit(): void {
    this.code = this.route.snapshot.paramMap.get('id')!;
    this.nomProfil = this.route.snapshot.paramMap.get('nomProfil')!;
    this.payload.organizationalEntityCode = this.code;
    this.getAgentBySupervisionProfile(this.data.currentPage, this.code)

    this.actionButtonsTable = this.initActionButtonsTable();
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
  }

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'employeeId', header: 'CODE', centerAlign: true, width: '120' },
      { field: 'fullName', header: 'NOM & PRENOMS', width: '400' },
      { field: 'email', header: 'EMAIL', centerAlign: true, width: '400' },
      {
        field: 'status',
        header: 'STATUT',
        width: '150',
        isBadge: true,
        centerAlign: true,
      },
    ];
  }

  setAgents(data: AgentOperatorEntity[]) {
    this.agentsSelected = data;
    this.updateActionButtons();
  }

  updateActionButtons() {
    const reassignButton = this.actionButtons.find(button => button.action === 'reassign');
    const retirerButton = this.actionButtons.find(button => button.action === 'retirer');

    if (reassignButton) {
      reassignButton.disabled = this.agentsSelected.length === 0;
    }
    if (retirerButton) {
      retirerButton.disabled = this.agentsSelected.length === 0;
    }
  }

  reloadDisable() {
    this.payload.employeeIds = [];
    this.agentsSelected = [];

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
      case 'retirer':
        this.confirmDialog.showAlert();
        break;
      case 'reassign':
        this.openFullscreen('custom');
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.agents, this.columns,
          this.translate.instant('TRIGGER_ELEMENT.ACTIONS.EXPORT_FILE'));
        break;
      case 'refresh':
        this.getAgentBySupervisionProfile(this.data.currentPage, this.code);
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
        label: this.translate.instant('ASSIGNMENTS.ACTIONS.REMOVE'),
        icon: '',
        disabled: true,
        styleClass: 'p-button-lg p-button-rounded text-white btn-danger mr-10',
        action: 'retirer',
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

  getAgentBySupervisionProfile(currentPage: number, unikId: string): void {
    this.isLoading = true;
    this.agentsEntityService.getAgentByEntityProfile(currentPage, unikId).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.data = result.data;
          this.agents = result.data.data;
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      }
    });
  }

  removeAgents(): void {
    this.isLoadingButton = true;

    for (let agent of this.agentsSelected) {
      this.payload.employeeIds.push(agent.employeeId)
    }

    this.agentsEntityService.removeAgent(this.payload).subscribe({
      next: (result) => {
        if (!result.error) {
          this.notificationService.success("Agent(s) retiré(s) avec succès!");
          this.payload.employeeIds = [];
          this.agentsSelected = [];
          this.updateActionButtons();
          this.getAgentBySupervisionProfile(1, this.code);
        }
        this.isLoadingButton = false;
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoadingButton = false;
      }
    });
  }

  get affectListTitle(): string {
    return this.translate.instant('SUPERVISION_PROFILES.LIST_AFFECTED', {
      nom: this.nomProfil
    });
  }

  onTabChange(event: any) {
    this.data.currentPage = 1;
    const activeIndex = event.index;
    if (activeIndex === 0) {
      this.getAgentBySupervisionProfile(this.data.currentPage, this.code)
    } else if (activeIndex === 1) {
      this.activeIndex = 1;
      this.loadHistoryDatas(this.data.currentPage);
    }
  }

  onSearchHistory(values: [string, string, string, string, string]) {
    const [startDate, endDate, userValue, typeAction, ipAdress] = values;
    this.startDate = startDate;
    this.endDate = endDate;
    this.userValue = userValue;
    this.typeAction = typeAction;
    this.ipAdress = ipAdress
  }

  loadHistoryDatas(page: any): void {
    this.isLoading = true;

    this.cdr.detectChanges();

    this.historyService
      .loadHistoryDatas(
        page,
        this.startDate ?? '',
        this.endDate ?? '',
        'employees',
        '',
        'employees',
        this.userValue ?? '',
        this.typeAction ?? '',
        this.ipAdress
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
}