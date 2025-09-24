import { CommonModule, Location } from '@angular/common';
import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Pagination } from '@core/interfaces/pagination';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { NotificationService } from '@core/services/notification.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ActionButtonsComponent } from '@presenter/components/action-buttons/action-buttons.component';
import { ConfirmDialogComponent } from '@presenter/components/confirm-dialog/confirm-dialog.component';
import { SearchComponent } from '@presenter/components/table/search/search.component';
import { TableComponent } from '@presenter/components/table/table.component';
import { AgentOperator } from '@presenter/pages/admin/management/human-capital-operators/agent-operators/data-access/interfaces/agent-operator';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { SupervisionProfilesService } from '../../data-access/services/supervision-profiles.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AssignmentRequest } from '@data/requests/assignment/assignment.request';
import { ReassignAgentComponent } from '../reassign-agent/reassign-agent.component';
import { ExportService } from '@core/services/export.service';

@Component({
  selector: 'app-supervision-profile-display-agent',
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
    ConfirmDialogComponent,
    ReassignAgentComponent
  ],
  templateUrl: './supervision-profile-display-agent.component.html',
  styleUrl: './supervision-profile-display-agent.component.scss'
})
export class SupervisionProfileDisplayAgentComponent implements OnInit {
  globalFilterFields = [
    'nom',
    'prenoms',
    'secteurNom',
    'posteNom',
    'statut',
    'matricule',
  ];
  id: string;
  nomProfil: string;
  columns: ColumnDefinition[] = [];
  actionButtons: ActionButton[];
  actionButtonsTable: TableActionButton[];
  agents: AgentOperator[] = [];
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
  agentsSelected: AgentOperator[] = [];
  matricules: AssignmentRequest = {
    matriculeAgents: [],
    niveauHUniqId: ''
  };
  @ViewChild('modal') modal!: ReassignAgentComponent;
  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;
  private modalService = inject(NgbModal);

  constructor(
    private translate: TranslateService,
    private supervisionProfileService: SupervisionProfilesService,
    private exportService: ExportService,
    private location: Location,
    private router: Router,
    private route: ActivatedRoute,
    private notificationService: NotificationService
  ) { }

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id')!;
    this.nomProfil = this.route.snapshot.paramMap.get('nomProfil')!;
     
    this.getAgentBySupervisionProfile(this.data.currentPage, this.id)
  
    this.actionButtonsTable = this.initActionButtonsTable();
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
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
        field: 'prenoms',
        header: this.translate.instant('AGENT_OPERATORS.COLUMNS.LASTNAME'),
      },
      {
        field: 'secteurNom',
        header: this.translate.instant('AGENT_OPERATORS.COLUMNS.SECTOR'),
        centerAlign: true,
      },
      {
        field: 'posteNom',
        header: this.translate.instant('AGENT_OPERATORS.COLUMNS.POSITION'),
      },
      {
        field: 'statut',
        header: this.translate.instant('AGENT_OPERATORS.COLUMNS.STATUS'),
        isBadge: true,
        centerAlign: true,
      },
    ];
  }

  setAgents(data: AgentOperator[]) {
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
    this.matricules.matriculeAgents = [];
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
        this.getAgentBySupervisionProfile(this.data.currentPage, this.id);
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
    this.supervisionProfileService.getAgentBySupervisionProfile(currentPage, unikId).subscribe({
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
      this.matricules.matriculeAgents.push(agent.matricule)
    }

    this.supervisionProfileService.removeAgent(this.matricules, this.id).subscribe({
      next: (result) => {
        if (!result.error) {
          this.notificationService.success("Agent(s) retiré(s) avec succès!");
          this.matricules.matriculeAgents = [];
          this.agentsSelected = [];
          this.updateActionButtons();
          this.getAgentBySupervisionProfile(1, this.id);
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
}