import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { Router, ActivatedRoute } from '@angular/router';
import { SearchComponent } from '@components/table/search/search.component';
import { TableComponent } from '@components/table/table.component';
import { TranslateModule } from '@ngx-translate/core';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { ExportService } from '@core/services/export.service';
import { FilterComponent } from '@components/filter/filter.component';
import { FilterItem } from '@core/interfaces/filter';
import { TabViewModule } from 'primeng/tabview';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { FileUploadModule } from 'primeng/fileupload';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { BulkUploadModalComponent, BulkUploadConfig } from '@shared/components/bulk-upload-modal';

import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NotificationService } from '@core/services/notification.service';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

import {
  CreateExerciseModalComponent,
  EditExerciseModalComponent
} from './modals';
import Swal from 'sweetalert2';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { FinalCampaignUseCases } from '@application/use-cases/modules/final-campaign/final-campaign.usecases';
import { FINAL_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/final-campaign/final-campaign-repository.token';
import { HalfwayCampaignUseCases } from '@application/use-cases/modules/halfway-campaign/halfway-campaign.usecases';
import { HALFWAY_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/halfway-campaign/halfway-campaign-repository.token';
import { HalfwayCampaignRepositoryImpl } from '@data/repositories/modules/halfway-campaign/halfway-campaign.repository.impl';
import { REPORTING_REPOSITORY } from '@core/tokens/reporting-base-url.token';
import { ReportingRepositoryImpl } from '@data/repositories/modules/reporting/reporting.repository.impl';
import { FinalCampaignRepositoryImpl } from '@data/repositories/modules/final-campaign/final-campaign.repository.impl';
import { CampaignSettingsRepositoryImpl } from '@data/repositories/modules/campaign-settings/campaign-settings.repository.impl';
import { CAMPAIGN_SETTINGS_REPOSITORY } from '@core/tokens/modules/campaign-settings/campaign-settings-repository.token';
import { FilterDataService } from '@shared/services/filter-data.service';
import { ReportingUseCases } from '@application/use-cases/modules/reporting/reporting.usecases';
import { CampaignSettingsUseCases } from '@application/use-cases/modules/campaign-settings/campaign-settings.usecases';
import { ExercisesService } from './services/exercises.service';
import { AgentsService } from '@presenter/pages/admin-pvch/agent-repository/agents/services/agents.service';
import { Exercise } from './interfaces/exercises';


@Component({
  selector: 'app-exercises',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SearchComponent,
    TableComponent,
    TranslateModule,
    FilterComponent,
    ActionButtonsComponent,
    TabViewModule,
    DialogModule,
    ButtonModule,
    FileUploadModule,
    TableModule,
    InputTextModule,
    TooltipModule,
    BulkUploadModalComponent,
    ReactiveFormsModule,

  ],
  templateUrl: './exercises.component.html',
  styleUrls: ['./exercises.component.scss'],
    providers: [
      // Default providers for API variations
      ApiVariationsUseCases,
      { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
      // Campaign providers
      FinalCampaignUseCases,
      { provide: FINAL_CAMPAIGN_REPOSITORY, useClass: FinalCampaignRepositoryImpl },
      HalfwayCampaignUseCases,
      { provide: HALFWAY_CAMPAIGN_REPOSITORY, useClass: HalfwayCampaignRepositoryImpl },
      ReportingUseCases,
      { provide: REPORTING_REPOSITORY, useClass: ReportingRepositoryImpl },
      CampaignSettingsUseCases,
      { provide: CAMPAIGN_SETTINGS_REPOSITORY, useClass: CampaignSettingsRepositoryImpl },
      FilterDataService,
    ],
})
export class ExercisesComponent implements OnInit {

  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  exercises: Exercise[] = [];
  filterItems: FilterItem[] = [];
  actionButtons: ActionButton[];
  columns: ColumnDefinition[] = [];
  actionButtonsTable: TableActionButton[];
  globalFilterFields = ['employeeId', 'fullName', 'organizationalEntityName', 'gender', 'contractType', 'organizationalEntityName', 'direction', 'classification'];
  loading = false;
  searchTerm: string = '';
  filteredExercises: any[] = [];
  generalDirections: any[] = [];
  form: any = {};
  private exercisesService = inject(ExercisesService);
    private agentsService = inject(AgentsService);

  constructor(
    private modalService: NgbModal,
    private notificationService: NotificationService,
    private titleService: Title,
    private router: Router,
    private route: ActivatedRoute,
    private exportService: ExportService
  ) {}

  ngOnInit(): void {
    this.titleService.setTitle('Exercices - HrValue');
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.actionButtonsTable = this.initActionButtonsTable();
    this.initFilterItems();
    this.loadExercisesData(this.data.currentPage);

    this.loadGeneralDirectionsDatas();
  }

  private loadGeneralDirectionsDatas(): void {
    this.agentsService.loadCategories().subscribe({
      next: (result: any) => {
        if (!result.error && result.data) {
          this.generalDirections = result.data;
          this.initFilterItems();
        }
      },
      error: (err: any) => {
        console.error('Erreur de requête', err);
      },
    });
  }

  initColumns(): ColumnDefinition[] {
    return [
      {
        field: 'name',
        header: 'Nom'
      },
      {
        field: 'description',
        header: 'Description'
      },
      {
        field: 'status',
        header: 'Statut'
      }
    ];
  }

  initActionButtons(): ActionButton[] {
    return [
      {
        label: 'Nouvel exercice',
        icon: 'plus',
        styleClass: 'p-button-success',
        action: 'create'
      },
      {
        label: 'Exporter',
        icon: 'download',
        styleClass: 'btn-outline-success',
        action: 'export'
      }
    ];
  }

  initActionButtonsTable(): TableActionButton[] {
    return [
      {
        label: 'Modifier',
        icon: 'pi pi-pencil',
        styleClass: 'p-button-warning',
        callback: (rowData: any) => this.editExercise(rowData)
      },
      {
        label: 'Supprimer',
        icon: 'pi pi-trash',
        styleClass: 'p-button-danger',
        callback: (rowData: any) => this.deleteExercise(rowData)
      }
    ];
  }

  initFilterItems(): void {
    this.filterItems = [
      {
        col: 2,
        data: [
          { label: 'Toutes', value: '' },
          { label: '2024', value: '2024' },
          { label: '2023', value: '2023' },
          { label: '2022', value: '2022' }
        ],
        type: 'dropdown',
        placeholder: 'Sélectionner',
        labelText: 'Année'
      },
      {
        col: 2,
        data: [
          { label: 'Tous', value: '' },
          { label: 'Actif', value: 'active' },
          { label: 'Fermé', value: 'closed' },
          { label: 'En attente', value: 'pending' }
        ],
        type: 'dropdown',
        placeholder: 'Sélectionner',
        labelText: 'Statut'
      }
    ];
  }

  loadExercises(): void {
    this.loading = true;
    // TODO: Appel API pour charger les exercices
    // Simulation de données
    setTimeout(() => {
      const exercisesData: Exercise[] = [
        {
          id: 1,
          uuid: 'ex-2024-001',
          label: 'Exercice EIA 2024',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          year: 2024,
          nbCampaigns: 4,
          nbActive: 1,
          nbClosed: 1,
          nbPending: 2,
          createdAt: '2024-01-01',
          updatedAt: '2024-01-01'
        },
        {
          id: 2,
          uuid: 'ex-2023-001',
          label: 'Exercice EIA 2023',
          startDate: '2023-01-01',
          endDate: '2023-12-31',
          year: 2023,
          nbCampaigns: 4,
          nbActive: 0,
          nbClosed: 4,
          nbPending: 0,
          createdAt: '2023-01-01',
          updatedAt: '2023-12-31'
        }
      ];

      this.exercises = exercisesData.map(exercise => ({
        ...exercise,
        actions: this.getExerciseActions(exercise)
      }));

      this.data.total = this.exercises.length;
      this.loading = false;
    }, 1000);
  }

  loadExercisesData(page: number): void {
    this.loadExercises();
  }

  getExerciseActions(exercise: Exercise): TableActionButton[] {
    return [
      {
        label: 'Voir campagnes',
        icon: 'eye',
        styleClass: 'btn-info btn-sm',
        callback: () => this.viewCampaigns(exercise)
      },
      {
        label: 'Modifier',
        icon: 'pencil',
        styleClass: 'btn-warning btn-sm',
        callback: () => this.editExercise(exercise)
      },
      {
        label: 'Supprimer',
        icon: 'trash',
        styleClass: 'btn-danger btn-sm',
        callback: () => this.deleteExercise(exercise)
      }
    ];
  }



  onActionTriggered(action: string): void {
    switch (action) {
      case 'create':
        this.createExercise();
        break;
      case 'import':
        this.importExercises();
        break;
      case 'export':
        this.exportExercises();
        break;
    }
  }

  onTableActionTriggered(action: string, data: any): void {
    switch (action) {
      case 'view-campaigns':
        this.viewCampaigns(data);
        break;
      case 'edit':
        this.editExercise(data);
        break;
      case 'delete':
        this.deleteExercise(data);
        break;
    }
  }

  createExercise(): void {
    const modalRef = this.modalService.open(CreateExerciseModalComponent, {
      size: 'lg',
      centered: true,
      backdrop: 'static',
      keyboard: false
    });
    modalRef.componentInstance.form = this.form;

    modalRef.result.then((result) => {
      if (result.success) {
        this.notificationService.success('Exercice créé avec succès');
        this.loadExercises();
      }
    }).catch(() => {
      // Modal fermé sans action
    });
  }

  editExercise(exercise: Exercise): void {
    const modalRef = this.modalService.open(EditExerciseModalComponent, {
      size: 'lg',
      centered: true,
      backdrop: 'static',
      keyboard: false
    });

    modalRef.componentInstance.exerciseId = exercise.id;
    modalRef.componentInstance.exerciseLabel = exercise.label;
    modalRef.componentInstance.exerciseStartDate = exercise.startDate;
    modalRef.componentInstance.exerciseEndDate = exercise.endDate;

    modalRef.result.then((result) => {
      if (result.success) {
        this.notificationService.success('Date de fin de l\'exercice modifiée avec succès');
        this.loadExercises();
      }
    }).catch(() => {
      // Modal fermé sans action
    });
  }

  deleteExercise(exercise: Exercise): void {
    Swal.fire({
      title: 'Confirmer la suppression',
      text: `Êtes-vous sûr de vouloir supprimer l'exercice "${exercise.label}" ?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler',
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {
        // TODO: Appel API pour supprimer l'exercice
        this.notificationService.success('Exercice supprimé avec succès');
        this.loadExercises();
      }
    });
  }

  viewCampaigns(exercise: Exercise): void {
    this.router.navigate([exercise.id, 'campaigns'], { relativeTo: this.route });
  }

  importExercises(): void {
    // TODO: Implémenter l'import
    this.notificationService.warning('Fonctionnalité en cours de développement');
  }

  exportExercises(): void {
    // TODO: Implémenter l'export
    this.notificationService.warning('Fonctionnalité en cours de développement');
  }

  onSearch(term: string): void {
    this.searchTerm = term;
    // TODO: Implémenter la recherche
  }

  onFilter(): void {
    // TODO: Implémenter le filtrage
    this.notificationService.warning('Filtres appliqués');
  }


}
