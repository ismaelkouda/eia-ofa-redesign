import { Component, Input, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { EmployeeStatisticsComponent } from '@pages/admin/agent/api-variations/employees/ui/employee-statistics/employee-statistics.component';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { FilterComponent } from '@components/filter/filter.component';
import { SearchComponent } from '@components/table/search/search.component';
import { TableComponent } from '@components/table/table.component';
import { TranslateModule } from '@ngx-translate/core';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { ExportService } from '@core/services/export.service';
import { MOCK_N1_EVALUATIONS } from '@mock/n1-evaluations.mock';
import { FilterItem } from '@core/interfaces/filter';
import { ActivatedRoute, Router } from '@angular/router';
import { ActionResolverService } from '@core/resolvers/action-resolver.service';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [
    EmployeeStatisticsComponent,
    ActionButtonsComponent,
    FilterComponent,
    SearchComponent,
    TableComponent,
    TranslateModule,
  ],
  templateUrl: './employee-list.component.html',
  styleUrl: './employee-list.component.scss',
})
export class EmployeeListComponent implements OnInit {
  @Input() type: string;
  statisticsCards = [
    {
      legend: 'Total',
      count: 10,
      taux: 100,
      cardBgColor: '#ffffff',
      cardBorderColor: '#000000',
      legendColor: '#000000',
      countColor: '#000000',
    },
    {
      legend: 'Initialisés',
      count: 2,
      taux: 20,
      cardBgColor: '#2d3436',
      cardBorderColor: '#9e9e9e',
      legendColor: '#fff',
      countColor: '#fff',
    },
    {
      legend: 'Fixés',
      count: 2,
      taux: 20,
      cardBgColor: '#42A5F5',
      cardBorderColor: '#42A5F5',
      legendColor: '#ffffff',
      countColor: '#ffffff',
    },
    {
      legend: 'Revus',
      count: 2,
      taux: 20,
      cardBgColor: '#7986cb',
      cardBorderColor: '#5c6bc0',
      legendColor: '#ffffff',
      countColor: '#ffffff',
    },
    {
      legend: 'Acceptées',
      count: 1,
      taux: 10,
      cardBgColor: '#048C04',
      cardBorderColor: '#048C04',
      legendColor: '#ffffff',
      countColor: '#ffffff',
    },
    {
      legend: 'Validées',
      count: 1,
      taux: 10,
      cardBgColor: '#00936e',
      cardBorderColor: '#00936e',
      legendColor: '#ffffff',
      countColor: '#ffffff',
    },
    {
      legend: 'Approuvées',
      count: 2,
      taux: 20,
      cardBgColor: '#673ab7',
      cardBorderColor: '#673ab7',
      legendColor: '#ffffff',
      countColor: '#ffffff',
    },
  ];
  columns: ColumnDefinition[] = [];
  globalFilterFields = [
    'matricule',
    'fullName',
    'poste',
    'structure',
    'categorie',
    'classification',
    'statut',
  ];
  searchTerm: string = '';
  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  filterItems: FilterItem[] = [];
  actionButtons: ActionButton[];
  actionButtonsTable: TableActionButton[];
  employees: any = [];
  currentUserRole = 'N+1';
  tableTitle: string = '';
  constructor(
    private title: Title,
    private route: ActivatedRoute,
    private exportService: ExportService,
    private actionResolver: ActionResolverService,
    private router: Router,
  ) {
    this.title.setTitle(
      "Mes N-1 - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    );
  }

  ngOnInit() {
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.actionButtonsTable = this.initActionButtonsTable();
    this.employees = MOCK_N1_EVALUATIONS.map((item, index) => ({
      ...item,
      index: index + 1,
      actions: this.actionResolver.getActionsByStatutAndRole(item, this.currentUserRole),
    }));

    this.initFilterItems();
    this.route.paramMap.subscribe((params) => {
      this.type = params.get('type') || '';
      this.setDocumentTitle(this.type);
      this.tableTitle = this.mapTableTitle(this.type);
    });
  }

  mapTableTitle(type: string): string {
    switch (type) {
      case 'n1':
        return 'Liste de mes N-1';
      case 'n2':
        return 'Liste de mes N-2';
      case 'all-my-collaborators':
        return 'Liste de tous mes collaborateurs';
      default:
        return 'Liste des employés';
    }
  }

  private setDocumentTitle(type: string): void {
    const base =
      "HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.";
    let prefix = '';

    switch (type) {
      case 'n1':
        prefix = 'Mes N-1';
        break;
      case 'n2':
        prefix = 'Mes N-2';
        break;
      case 'all-my-collaborators':
        prefix = 'Tous mes collaborateurs';
        break;
      default:
        prefix = 'Employés';
    }

    this.title.setTitle(`${prefix} - ${base}`);
  }

  private initFilterItems() {
    this.filterItems = [
      {
        col: 2,
        type: 'dropdown',
        labelText: 'Structure',
        placeholder: 'Sélectionner',
        data: ['DRHA', 'FORM', 'PGCH'].map((value) => ({ label: value, value })),
        value: null,
        optionFilterLabel: 'label',
      },
      {
        col: 2,
        type: 'dropdown',
        labelText: 'Classification',
        placeholder: 'Sélectionner',
        data: ['IC', 'AM'].map((value) => ({ label: value, value })),
        value: null,
        optionFilterLabel: 'label',
      },
      {
        col: 2,
        type: 'dropdown',
        labelText: 'Catégorie',
        placeholder: 'Sélectionner',
        data: ['13C', '15C', '16A'].map((value) => ({ label: value, value })),
        value: null,
        optionFilterLabel: 'label',
      },
      {
        col: 2,
        type: 'dropdown',
        labelText: 'Poste',
        placeholder: 'Sélectionner',
        data: ['DETACHE SMB SIEGE', 'RESPONSABLE FORMATION'].map((value) => ({
          label: value,
          value,
        })),
        value: null,
        optionFilterLabel: 'label',
      },
    ];
  }

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'matricule', header: 'Mle', centerAlign: true, width: '80' },
      { field: 'fullName', header: 'Nom & Prénoms' },
      { field: 'poste', header: 'Poste' },
      { field: 'structure', header: 'Structure' },
      { field: 'categorie', header: 'Cat.', centerAlign: true, width: '70' },
      { field: 'classification', header: 'Class.', centerAlign: true, width: '70' },
      { field: 'statut', header: 'Statut', isBadge: true, centerAlign: true },
    ];
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }

  onFilter() {}

  private initActionButtons() {
    return [
      {
        label: 'Rafraichir',
        icon: 'pi pi-refresh',
        styleClass: 'p-button-lg p-button-rounded btn-custom-dark mr-10',
        action: 'refresh',
      },
      {
        label: 'Exporter',
        icon: 'pi pi-file-excel',
        styleClass: 'p-button-lg p-button-rounded btn-excel mr-10',
        action: 'export-xls',
      },
    ];
  }

  private initActionButtonsTable(): TableActionButton[] {
    return [
      {
        label: '',
        icon: 'pi pi-eye',
        styleClass: 'p-button-rounded p-button-dark p-button-text p-button-sm mr-10',
        callback: (rowData: any) => {
          const matricule = rowData.matricule;
          this.router.navigate(['details', matricule], { relativeTo: this.route });
        },
      },
      {
        label: '',
        icon: 'pi pi-pencil',
        styleClass: 'p-button btn-light text-dark p-button-sm p-button-rounded',
        callback: (rowData: any) => {
          console.log('Modifier :', rowData);
        },
      },
    ];
  }

  onActionTriggered(action: string) {
    switch (action) {
      case 'refresh':
        // this.loadObjectives();
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.employees, this.columns, 'Liste des N-1');
        break;
      case 'export':
        break;
    }
  }

  private getActionsByStatut(row: any): TableActionButton[] {
    const statut = row.statut;
    const role = this.currentUserRole;

    const actions: TableActionButton[] = [];

    const viewBtn: TableActionButton = {
      label: '',
      icon: 'pi pi-eye',
      styleClass: 'p-button-rounded p-button-dark p-button-text p-button-sm mr-10',
      callback: () => this.router.navigate(['details', row.matricule], { relativeTo: this.route }),
    };

    const editBtn: TableActionButton = {
      label: '',
      icon: 'pi pi-pencil',
      styleClass: 'p-button btn-light text-dark p-button-sm p-button-rounded',
      callback: () => console.log('Modifier :', row),
    };

    const planBtn: TableActionButton = {
      label: '',
      icon: 'pi pi-calendar-plus',
      styleClass: 'p-button p-button-warning p-button-sm p-button-rounded',
      callback: () => console.log('Planifier :', row),
    };

    const validateBtn: TableActionButton = {
      label: '',
      icon: 'pi pi-check',
      styleClass: 'p-button p-button-success p-button-sm p-button-rounded',
      callback: () => console.log('Valider :', row),
    };

    const reviewBtn: TableActionButton = {
      label: '',
      icon: 'pi pi-refresh',
      styleClass: 'p-button p-button-info p-button-sm p-button-rounded',
      callback: () => console.log('Faire la Revue :', row),
    };

    const acceptBtn: TableActionButton = {
      label: '',
      icon: 'pi pi-thumbs-up',
      styleClass: 'p-button p-button-success p-button-sm p-button-rounded',
      callback: () => console.log('Accepter :', row),
    };

    const commentBtn: TableActionButton = {
      label: '',
      icon: 'pi pi-comment',
      styleClass: 'p-button p-button-secondary p-button-sm p-button-rounded',
      callback: () => console.log('Commenter :', row),
    };

    switch (statut) {
      case 'initialisé':
        if (role === 'N+1') actions.push({ ...planBtn });
        if (['Agent', 'PVCH'].includes(role)) actions.push({ ...viewBtn });
        break;

      case 'fixé':
        if (role === 'Agent') actions.push({ ...viewBtn });
        if (role === 'N+1') actions.push({ ...editBtn, ...planBtn });
        if (['N+2', 'GRH'].includes(role)) actions.push({ ...viewBtn, ...planBtn });
        break;

      case 'planifié':
        if (role === 'N+1') actions.push({ ...reviewBtn });
        if (['Agent', 'N+2', 'GRH'].includes(role)) actions.push({ ...viewBtn });
        if (role === 'GRH') actions.push({ ...planBtn });
        break;

      case 'revu':
        if (role === 'Agent') actions.push({ ...viewBtn, ...acceptBtn });
        if (['N+1', 'N+2', 'GRH'].includes(role)) actions.push({ ...viewBtn });
        break;

      case 'accepté':
        if (role === 'N+1') actions.push({ ...validateBtn });
        if (['Agent', 'N+2', 'GRH'].includes(role)) actions.push({ ...viewBtn });
        break;

      case 'validé':
        if (role === 'N+2') actions.push({ ...commentBtn });
        if (['Agent', 'N+1', 'GRH'].includes(role)) actions.push({ ...viewBtn });
        break;

      case 'approuvé':
        if (['Agent', 'N+1', 'N+2', 'GRH'].includes(role)) actions.push({ ...viewBtn });
        break;

      default:
        actions.push({ ...viewBtn });
    }

    return actions;
  }
}
