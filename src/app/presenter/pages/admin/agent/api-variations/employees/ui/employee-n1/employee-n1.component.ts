import { Component, OnInit } from '@angular/core';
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

@Component({
  selector: 'app-employee-n1',
  standalone: true,
  imports: [
    EmployeeStatisticsComponent,
    ActionButtonsComponent,
    FilterComponent,
    SearchComponent,
    TableComponent,
    TranslateModule,
  ],
  templateUrl: './employee-n1.component.html',
  styleUrl: './employee-n1.component.scss',
})
export class EmployeeN1Component implements OnInit {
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
      cardBgColor: '#e0e0e0',
      cardBorderColor: '#9e9e9e',
      legendColor: '#000000',
      countColor: '#000000',
    },
    {
      legend: 'Fixés',
      count: 2,
      taux: 20,
      cardBgColor: '#90caf9',
      cardBorderColor: '#42a5f5',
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
      cardBgColor: '#00cba9',
      cardBorderColor: '#00cba9',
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
      cardBgColor: '#ff3c00',
      cardBorderColor: '#ff3c00',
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
  constructor(
    private title: Title,
    private route: ActivatedRoute,
    private exportService: ExportService,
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
    }));

    this.initFilterItems();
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
}
