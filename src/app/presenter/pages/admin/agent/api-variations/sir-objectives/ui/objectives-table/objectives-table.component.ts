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
  categories = [
    { id: '1', libelle: 'HS3SQE' },
    { id: '2', libelle: 'TECHNIQUE' },
    { id: '3', libelle: 'COMMERCIAL' },
    { id: '4', libelle: 'FINANCES' },
    { id: '5', libelle: 'OBJECTIF(S) OPERATIONNELS LIES AUX POSTES' },
    { id: '6', libelle: 'MANAGEMENT' },
  ];

  selectedCategory = this.categories[0];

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
    this.selectCategory(this.selectedCategory);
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

  selectCategory(category: any): void {
    this.selectedCategory = category;
    this.loadObjectivesByCategory(category.id);
  }

  loadObjectivesByCategory(categoryId: string): void {
    this.objectives = [
      {
        id: 1,
        name: `Objectif A`,
        description: `Objectif lié à la catégorie ${categoryId}`,
        deadline: '2025-12-01',
        status: ObjectifStatus.EnCours,
      },
      {
        id: 2,
        name: `Objectif B`,
        description: `Deuxième objectif pour ${categoryId}`,
        deadline: '2025-11-10',
        status: ObjectifStatus.Termine,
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
      {
        label: 'Télécharger fiche',
        icon: 'pi pi-download',
        styleClass: 'p-button-lg p-button-rounded p-button-secondary',
        action: 'download-fiche',
      },
    ];
  }

  onActionTriggered(action: string) {
    switch (action) {
      case 'refresh':
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.objectives, this.columns, 'Liste des formations');
        break;
      case 'export':
        break;
    }
  }
}
