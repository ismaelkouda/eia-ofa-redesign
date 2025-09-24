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
import { ExportService } from '@core/services/export.service';
import { AgentsEntityService } from '../services/agent-entity.service';
import { ConfirmDialogComponent } from '@shared/component/confirm-dialog/confirm-dialog.component';
import { AgentOperatorEntity } from '@domain/entities/agent-operator.entity';

@Component({
  selector: 'app-assignment-agents',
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
    TableModule
  ],
  templateUrl: './assignment-agents.component.html',
  styleUrl: './assignment-agents.component.scss'
})
export class AssignmentAgentsComponent implements OnInit, OnChanges {
  columns: ColumnDefinition[] = [];
  actionButtons: ActionButton[];
  actionButtonsTable: TableActionButton[];
  agents: AgentOperatorEntity[] = [];
  agentsSelected: AgentOperatorEntity[] = [];
  globalFilterFields = ['employeeId', 'fullName', 'email', 'status'];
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
  payload: any = {
    employees: [],
    organizationalEntityCode: ""
  };
  isDisabled: boolean = true;
  id: string;
  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;
  nomProfil: string = '';

  constructor(
    private translate: TranslateService,
    private location: Location,
    private agentsEntityService: AgentsEntityService,
    private notificationService: NotificationService,
    private exportService: ExportService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id')!;
    this.nomProfil = this.route.snapshot.paramMap.get('nomProfil')!;
    this.payload.organizationalEntityCode = this.id;
    
    this.getAgentWithoutSupervisionProfile();
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.actionButtonsTable = this.initActionButtonsTable();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['agentsSelected']) {
    }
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
        disabled: this.agentsSelected.length <= 0,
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
        this.getAgentWithoutSupervisionProfile();
        break;
       case 'export-xls':
        this.exportService.exportToExcel(this.agents, this.columns,
          this.translate.instant('TRIGGER_ELEMENT.ACTIONS.EXPORT_FILE'));
          break;
      case 'close':
        console.log('closed');
        break;
      case 'export':
        break;
    }
  }

  getAgentWithoutSupervisionProfile(): void {
    this.agentsEntityService.getAgentWithoutEntity().subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.data = result.data;
          this.agents = result.data;
          // this.agents = result.data.data;
          this.isLoading = false;
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
        this.isLoading = false;
      }
    });
  }

  setAgents(data: AgentOperatorEntity[]) {
    this.agentsSelected = data;
    this.isDisabled = this.agentsSelected.length <= 0;
    this.actionButtons[0].disabled = this.isDisabled;
  }

  private updateActionButtons() {
    const assignButton = this.actionButtons.find(button => button.action === 'addAgent');

    if (assignButton) {
      assignButton.disabled = this.agentsSelected.length === 0;
    }
  }

  assignmentAgents() {
    for (let agent of this.agentsSelected) {
      this.payload.employees.push({employeeId: agent.employeeId})
    }

    this.agentsEntityService.assignmentAgent(this.payload).subscribe({
      next: (result: any) => {
        if (result.error === false) {
          this.notificationService.success("Affectation effectuée avec succès!");
          this.payload.employees = [];
          this.agentsSelected = [];
          this.updateActionButtons();
          
          this.getAgentWithoutSupervisionProfile();
        }
      },
      error: (err: any) => {
        console.error('Erreur de requête', err);
      }
    });
  }
  
  get affectTitle(): string {
    return this.translate.instant('SUPERVISION_PROFILES.AFFECT', {
      nom: this.nomProfil
    });
  }
}
