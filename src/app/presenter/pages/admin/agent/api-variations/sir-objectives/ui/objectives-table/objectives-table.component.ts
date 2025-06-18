import { Component, Input, OnInit } from '@angular/core';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { SearchComponent } from '@components/table/search/search.component';
import { TableComponent } from '@components/table/table.component';
import { TranslateModule } from '@ngx-translate/core';
import { ActionButton, ColumnDefinition } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { ExportService } from '@core/services/export.service';
import { Status } from '@core/constants/status.enum';
import { ActionResolverService } from '@core/resolvers/action-resolver.service';
import { DialogModule } from 'primeng/dialog';
import { ObjectiveDetailModalComponent } from '@components/objective-detail/objective-detail-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';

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
  imports: [ActionButtonsComponent, SearchComponent, TableComponent, TranslateModule, DialogModule],
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
  ],
  templateUrl: './objectives-table.component.html',
  styleUrl: './objectives-table.component.scss',
})
export class ObjectivesTableComponent implements OnInit {
  @Input() title: string = 'Liste de mes objectifs';
  @Input() employee: any;
  objectives: any = [];
  columns: ColumnDefinition[] = [];
  globalFilterFields = ['objectiveCode', 'description', 'deadline', 'target', 'indicator', 'created_at', 'updated_at', 'status'];
  categories: any;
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
  showJournalModal: boolean = false;
  selectedCategory: any;
  isLoadingObjectives = false;
  loadingObjectiveCode: string | null = null;
  loadingJournalCode: string | null = null;
  isLoadingCategories = false;

  constructor(
    private exportService: ExportService,
    private modalService: NgbModal,
    private apiVariations: ApiVariationsUseCases,
    private actionResolver: ActionResolverService,
  ) {}

  ngOnInit(): void {
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.selectCategory(this.selectedCategory);
    this.loadCategories();
  }

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'objectiveCode', header: 'Réference', centerAlign: true, width: '50' },
      { field: 'description', width: '380', header: 'Description objectif' },
      { field: 'target', header: 'Cibles' },
      { field: 'deadline', header: 'Délais' },
      { field: 'indicator', header: 'Indicateurs de mesure' },
      { field: 'date', header: 'Date', centerAlign: true, width: '180' },
      { field: 'status', header: 'Statut', isBadge: true, centerAlign: true, width: '120' },
    ];
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }

  selectCategory(category: any): void {
    this.selectedCategory = category;
    this.loadObjectivesByCategory();
  }

  loadCategories(): void {
    this.isLoadingCategories = true;
    this.apiVariations.getAllStrategicAxis().subscribe({
      next: (response) => {
        this.categories = response.data;
        this.isLoadingCategories = false;
        if (this.categories.length > 0) {
          this.selectedCategory = this.categories[0];
          this.selectCategory(this.selectedCategory);
        }
      },
      error: () => {
        this.categories = [];
        this.isLoadingCategories = false;
      },
    });
  }

  onCurrentPageChanged(page: number): void {
    this.data.currentPage = page;
    this.loadObjectivesByCategory();
  }

  loadObjectivesByCategory(): void {
    if (!this.selectedCategory) return;

    this.isLoadingObjectives = true;

    this.apiVariations.getAll(this.selectedCategory.uniqId).subscribe({
      next: (objectives) => {

        const pagination = objectives?.data;

        this.objectives = objectives?.data?.data?.map((item: any) => ({
          ...item,
          actions: this.actionResolver.getObjectiveActions(item, this),
        }));

        this.data.currentPage = pagination?.currentPage ?? 1;
        this.data.lastPage = pagination?.lastPage ?? 1;
        this.data.total = pagination?.total ?? this.objectives.length;

        this.isLoadingObjectives = false;
      },
      error: () => {
        this.objectives = [];
        this.isLoadingObjectives = false;
      },
    });
  }

  onViewObjective(row: any): void {
    this.loadingObjectiveCode = row.objectiveCode;
    this.updateObjectiveActions(row.objectiveCode);

    this.apiVariations.findOne(row.objectiveCode).subscribe({
      next: (response) => {
        const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
          backdrop: 'static',
          fullscreen: true,
          scrollable: true,
        });
        modalRef.componentInstance.mode = 'view';
        modalRef.componentInstance.objective = response['data'];
      },
      error: () => {
      },
      complete: () => {
        this.loadingObjectiveCode = null;
        this.updateObjectiveActions(row.objectiveCode);
      }
    });
  }

  private updateObjectiveActions(objectiveCode: string): void {
    const objective = this.objectives.find((obj: any) => obj.objectiveCode === objectiveCode);
    if (objective) {
      objective.actions = this.actionResolver.getObjectiveActions(objective, this);
    }
  }

  onViewJournal(row: any): void {
    this.loadingJournalCode = row.objectiveCode;
    this.updateObjectiveActions(row.objectiveCode);
    
    // Simuler un délai pour l'ouverture du modal (vous pouvez ajuster selon vos besoins)
    setTimeout(() => {
      this.selectedObjective = row;
      this.showJournalModal = true;
      this.loadingJournalCode = null;
      this.updateObjectiveActions(row.objectiveCode);
    }, 100);
  }

  createObjectif(objective?: Objectif): void {
    const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
      backdrop: 'static',
      fullscreen: true,
      scrollable: true,
    });
    modalRef.componentInstance.mode = 'create';
    modalRef.componentInstance.category = this.selectedCategory;
    modalRef.componentInstance.employee = this.employee;
    modalRef.componentInstance.objective = objective || null;
  }

  createNewObjective(): void {
    this.createObjectif();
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
      case 'new-objective':
        this.createNewObjective();
        break;
      case 'refresh':
        this.loadObjectivesByCategory();
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.objectives, this.columns, 'Liste des objectifs');
        break;
      case 'download-fiche':
        console.log('Téléchargement de la fiche...');
        break;
      case 'export':
        break;
    }
  }
}
