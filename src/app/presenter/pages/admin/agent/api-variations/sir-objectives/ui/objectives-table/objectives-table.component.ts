import { Component, Input, OnInit } from '@angular/core';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { SearchComponent } from '@components/table/search/search.component';
import { TableComponent } from '@components/table/table.component';
import { TranslateModule } from '@ngx-translate/core';
import { ActionButton, ColumnDefinition } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { ExportService } from '@core/services/export.service';
import { Status } from '@core/constants/status.enum';
import { MOCK_OBJECTIFS } from '@mock/objectives.mock';
import { ActionResolverService } from '@core/resolvers/action-resolver.service';

export interface Objectif {
  id: number;
  reference: string;
  description: string;
  cible: string;
  indicateur: string;
  date: string;
  statut: Status;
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

  selectedObjective: Objectif | null = null;
  showViewModal: boolean = false;
  showJournalModal: boolean = false;

  constructor(
    private exportService: ExportService,
    private actionResolver: ActionResolverService,
  ) {}

  ngOnInit(): void {
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.selectCategory(this.selectedCategory);
  }

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'reference', header: 'Réference', centerAlign: true, width: '50' },
      { field: 'description', header: 'Description objectif' },
      { field: 'cible', header: 'Cibles & Délais' },
      { field: 'indicateur', header: 'Indicateurs de mesure' },
      { field: 'date', header: 'Date', centerAlign: true, width: '180' },
      { field: 'statut', header: 'Statut', isBadge: true, centerAlign: true, width: '120' },
    ];
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }

  selectCategory(category: any): void {
    this.selectedCategory = category;
    this.loadObjectivesByCategory();
  }

  loadObjectivesByCategory(): void {
    this.objectives = MOCK_OBJECTIFS.map((item, index) => ({
      ...item,
      actions: this.actionResolver.getObjectiveActions(item, this),
    }));
  }

  onViewObjective(row: any): void {
    this.selectedObjective = row;
    this.showViewModal = true;
  }

  onViewJournal(row: any): void {
    this.selectedObjective = row;
    this.showJournalModal = true;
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
