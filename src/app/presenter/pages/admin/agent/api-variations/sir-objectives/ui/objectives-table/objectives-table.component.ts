import { Component, Input, OnInit } from '@angular/core';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { SearchComponent } from '@components/table/search/search.component';
import { TableComponent } from '@components/table/table.component';
import { TranslateModule } from '@ngx-translate/core';
import { ActionButton, ColumnDefinition } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { ExportService } from '@core/services/export.service';

export enum ObjectifStatus {
  EnCours = 'En cours',
  Termine = 'Terminé',
}

export interface Objectif {
  id: number;
  name: string;
  description: string;
  deadline: string;
  status: ObjectifStatus;
}

@Component({
  selector: 'app-objectives-table',
  standalone: true,
  imports: [ActionButtonsComponent, SearchComponent, TableComponent, TranslateModule],
  templateUrl: './objectives-table.component.html',
  styleUrl: './objectives-table.component.scss',
})
export class ObjectivesTableComponent implements OnInit {
  @Input() title: string = 'Liste de mes objectifs';
  objectives: Objectif[] = [];
  columns: ColumnDefinition[] = [];
  globalFilterFields = ['name', 'description', 'deadline', 'created_at', 'updated_at', 'status'];
  searchTerm: string = '';
  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  actionButtons: ActionButton[];

  constructor(private exportService: ExportService) {}

  ngOnInit(): void {
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.loadObjectives();
  }

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'name', header: 'LIBELLÉ' },
      { field: 'description', header: 'DESCRIPTION' },
      { field: 'deadline', header: 'ÉCHÉANCE', centerAlign: true, width: '140' },
      { field: 'status', header: 'STATUT', isBadge: true, centerAlign: true, width: '120' },
    ];
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }

  private loadObjectives(): void {
    this.objectives = [
      {
        id: 1,
        name: 'Optimiser la logistique',
        description: 'Réduire les coûts',
        deadline: '2025-10-01',
        status: ObjectifStatus.EnCours,
      },
      {
        id: 2,
        name: 'Améliorer la qualité',
        description: 'Nouveau système qualité',
        deadline: '2025-12-31',
        status: ObjectifStatus.Termine,
      },
      {
        id: 3,
        name: 'Digitaliser les processus',
        description: 'Mettre en place un outil de suivi',
        deadline: '2025-09-15',
        status: ObjectifStatus.EnCours,
      },
      {
        id: 4,
        name: 'Renforcer le support client',
        description: 'Réduire les délais de traitement des tickets',
        deadline: '2025-11-30',
        status: ObjectifStatus.EnCours,
      },
    ];
  }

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

  onActionTriggered(action: string) {
    switch (action) {
      case 'refresh':
        this.loadObjectives();
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.objectives, this.columns, 'Liste des formations');
        break;
      case 'export':
        break;
    }
  }
}
