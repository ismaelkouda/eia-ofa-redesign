import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { MyEiaComponent } from 'src/app/presenter/pages/admin/fixation-campaign/my-eia/my-eia.component';
import { TableComponent } from 'src/app/presenter/components/table/table.component';
import { ColumnDefinition, ActionButton } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';

@Component({
  selector: 'app-me-halfway',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule, TableComponent, MyEiaComponent
  ],
  templateUrl: './me-halfway.component.html',
  styleUrl: './me-halfway.component.scss',
})
export class MeHalfwayEiaComponent implements OnInit {
  evaluations: any[] = [];
  selectedEvaluation: any = null;
  columns: ColumnDefinition[] = [
    { field: 'campaignName', header: 'Campagne' },
    { field: 'year', header: 'Année' },
    { field: 'startDate', header: 'Date début' },
    { field: 'endDate', header: 'Date fin' },
    { field: 'rdvDate', header: 'Date de RDV' },
    { field: 'synthese', header: 'Synthèse', isButton: true },
    { field: 'plannedDate', header: 'Date/heure planifiée' },
    { field: 'status', header: 'Statuts', isBadge: true },
  ];
  actionButtons: ActionButton[] = [
    {
      label: 'Rafraîchir',
      icon: 'pi pi-refresh',
      styleClass: 'p-button-lg p-button-rounded btn-custom-dark mr-10',
      action: 'refresh'
    }
  ];
  data: Pagination = {
    count: 10,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  searchTerm = '';
  globalFilterFields = ['campaignName', 'year', 'startDate', 'endDate', 'rdvDate', 'plannedDate', 'status'];
  tableTitle = 'Auto-évaluations';

  constructor(private title: Title) {
    this.title.setTitle(
      'Moi - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.',
    );
  }

  ngOnInit() {
    this.data.total = this.evaluations.length;
    this.data.lastPage = Math.ceil(this.data.total / this.data.perPage) || 1;
    this.evaluations = this.evaluations.map(evaluation => ({
      ...evaluation,
      actions: [
        {
          label: 'Voir',
          icon: 'pi pi-eye',
          styleClass: 'btn btn-primary',
          callback: () => this.onVoir(evaluation)
        }
      ]
    }));
  }

  onVoir(evaluation: any) {
    this.selectedEvaluation = evaluation;
  }

  onCloseEia() {
    this.selectedEvaluation = null;
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }

  onCurrentPageChanged(page: number) {
    this.data.currentPage = page;
  }

  onActionTriggered(event: any) {
    if (event.action === 'voir') {
      this.onVoir(event.row);
    } else if (event.action === 'refresh') {
      this.loadData();
    }
  }

  private loadData() {
    console.log('Rechargement des données...');
  }

} 