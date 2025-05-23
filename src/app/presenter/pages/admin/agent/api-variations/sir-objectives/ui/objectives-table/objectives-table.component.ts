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
import { ObjectiveDetailsModalComponent } from '@pages/admin/agent/api-variations/employees/modals/objective-details-modal/objective-details-modal.component';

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
  imports: [
    ActionButtonsComponent,
    SearchComponent,
    TableComponent,
    TranslateModule,
    ObjectiveDetailsModalComponent,
  ],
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

  // Propriétés manquantes pour le modal
  showObjectiveModal: boolean = false;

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
    this.showObjectiveModal = true;
  }

  onViewJournal(row: any): void {
    this.selectedObjective = row;
    this.showJournalModal = true;
  }

  // Nouvelles méthodes pour le modal d'objectif
  openObjectiveDetails(objective?: Objectif): void {
    this.selectedObjective = objective || null;
    this.showObjectiveModal = true;
  }

  closeObjectiveModal(): void {
    this.showObjectiveModal = false;
    this.selectedObjective = null;
  }

  saveObjective(objectiveData: any): void {
    console.log('💾 Objectif sauvegardé:', objectiveData);

    if (this.selectedObjective) {
      // Mode édition - mettre à jour l'objectif existant
      const index = this.objectives.findIndex((obj) => obj.id === this.selectedObjective!.id);
      if (index !== -1) {
        this.objectives[index] = {
          ...this.objectives[index],
          ...objectiveData,
          // Garder l'ID existant
          id: this.selectedObjective.id,
        };
      }
    } else {
      // Mode création - ajouter un nouvel objectif
      const newObjective: Objectif = {
        id: Math.max(...this.objectives.map((o) => o.id)) + 1,
        reference: objectiveData.code || '',
        description: objectiveData.description || '',
        cible: objectiveData.cible || '',
        indicateur: objectiveData.indicateur || '',
        date: objectiveData.dateLimite
          ? new Date(objectiveData.dateLimite).toLocaleDateString()
          : '',
        statut: Status.ACCEPTE,
      };

      this.objectives.push(newObjective);
    }

    this.closeObjectiveModal();

    // Optionnel: Afficher un message de succès
    // this.messageService.add({
    //   severity: 'success',
    //   summary: 'Succès',
    //   detail: this.selectedObjective ? 'Objectif mis à jour' : 'Objectif créé'
    // });
  }

  // Méthode appelée depuis les actions du tableau
  editObjective(objective: Objectif): void {
    this.openObjectiveDetails(objective);
  }

  // Méthode pour créer un nouvel objectif
  createNewObjective(): void {
    this.openObjectiveDetails();
  }

  private initActionButtons() {
    return [
      {
        label: 'Nouveau',
        icon: 'pi pi-plus',
        styleClass: 'p-button-lg p-button-rounded p-button-success mr-10',
        action: 'new-objective',
      },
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
        // Logique pour télécharger la fiche
        console.log('Téléchargement de la fiche...');
        break;
      case 'export':
        break;
    }
  }
}
