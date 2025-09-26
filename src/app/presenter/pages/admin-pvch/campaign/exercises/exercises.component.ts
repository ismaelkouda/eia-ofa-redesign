import { ChangeDetectorRef, Component, inject, OnInit, ViewChild } from '@angular/core';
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
import { Exercise } from './interfaces/exercises';
import { AgentsService } from '@pages/admin-pvch/agent-repository/agents/services/agents.service';
import { ConfirmDialogComponent } from '@shared/component/confirm-dialog/confirm-dialog.component';


@Component({
  selector: 'app-exercises',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SearchComponent,
    TableComponent,
    TranslateModule,
    TabViewModule,
    DialogModule,
    ButtonModule,
    FileUploadModule,
    TableModule,
    InputTextModule,
    TooltipModule,
    ReactiveFormsModule,
    ConfirmDialogComponent,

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
  private year: string = '';
  private status: string = '';
  private listYears = [
    { label: 'Toutes', value: '' },
    { label: '2024', value: '2024' },
    { label: '2023', value: '2023' },
    { label: '2022', value: '2022' },
  ];
  private listStatus = [
    { label: 'Tous', value: '' },
    { label: 'Actif', value: 'active' },
    { label: 'Fermé', value: 'closed' },
    { label: 'En attente', value: 'pending' },
  ];
  dialogTitle: string;
  text: string;
  userProfileSelected: Exercise;
  form!: FormGroup;
  exercises: Exercise[] = [];
  filterItems: FilterItem[] = [];
  actionButtons: ActionButton[];
  columns: ColumnDefinition[] = [];
  actionButtonsTable: TableActionButton[];
  globalFilterFields = ['employeeId', 'fullName', 'organizationalEntityName', 'gender', 'contractType', 'organizationalEntityName', 'direction', 'classification'];
  loading = false;
  searchTerm: string = '';
  filteredExercises: any[] = [];
  private exercisesService = inject(ExercisesService);
  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;

  constructor(
    private fb: FormBuilder,
    private modalService: NgbModal,
    private notificationService: NotificationService,
    private titleService: Title,
    private router: Router,
    private route: ActivatedRoute,
    private exportService: ExportService,
    private cdr: ChangeDetectorRef,
  ) { }

  ngOnInit(): void {
    this.titleService.setTitle('Exercices - HrValue');
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.actionButtonsTable = this.initActionButtonsTable();
    this.initFilterItems();
    this.loadExercisesData(this.data.currentPage);
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', Validators.required],
      duration: [0, [Validators.required, Validators.min(1)]]
    });
  }

  loadExercisesData(currentPage: number): void {
    this.loading = true;
    this.exercisesService.getExercises(
      currentPage)
      .subscribe({
        next: (result) => {
          if (!result.error && result.data) {
            this.data = result.data;
            this.exercises = result.data.map((user: any) => {
              return {
                ...user,
                actions: this.getActionButtonsForUserProfile(user),
              };
            });
          }
          this.loading = false;
        },
        error: (err) => {
          console.error('Erreur de requête', err);
          this.loading = false;
        },
      });
  }

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'label', header: 'LIBELLÉ', width: '400' },
      {
        field: 'year',
        header: 'ANNÉE',
        width: '500'
      },
      {
        field: 'startDate',
        header: 'DATE DÉBUT',
        centerAlign: true,
        width: '200'
      },
      {
        field: 'endDate',
        header: 'DATE FIN',
        centerAlign: true,
        width: '200'
      },
      {
        field: 'nbCampaigns',
        header: 'NB CAMPAGNES',
        centerAlign: true,
        isButton: true,
        width: '200'
      },
      {
        field: 'nbActive',
        header: 'ACTIVES',
        centerAlign: true,
        isButton: true,
        width: '200'
      },
      {
        field: 'nbClosed',
        header: 'FERMÉES',
        centerAlign: true,
        isButton: true,
        width: '200'
      },
      {
        field: 'nbPending',
        header: 'EN ATTENTE',
        centerAlign: true,
        isButton: true,
        width: '200'
      }
    ];
  }

  private initFilterItems() {
    this.filterItems = [
      {
        col: 3,
        data: this.listYears,
        value: this.year,
        optionFilterLabel: 'label',
        type: 'dropdown',
        callbackFunction: this.callbackFunctionYear.bind(this),
        placeholder: 'Sélectionner',
        labelText: 'Année',
      },
      {
        col: 3,
        data: this.listStatus,
        value: this.status,
        optionFilterLabel: 'label',
        type: 'dropdown',
        callbackFunction: this.callbackFunctionStatus.bind(this),
        placeholder: 'Sélectionner',
        labelText: 'Statut',
      }
    ];
  }

  callbackFunctionYear(value: any) {
    this.year = value ? value.code : '';
  }

  callbackFunctionStatus(value: any) {
    this.status = value ? value.code : '';
  }
  private initActionButtonsTable() {
    return [];
  }
  public getActionButtonsForUserProfile(r: any): TableActionButton[] {
    const commonButtons: TableActionButton[] = [
      {
        label: '',
        icon: 'pi pi-eye',
        styleClass: 'btn btn-info btn-sm action-btn',
        callback: (rowData: any) => this.navigateByUrl(rowData, 'view')
      },
      {
        label: '',
        icon: 'pi pi-pencil',
        styleClass: 'btn btn-warning btn-sm action-btn',
        callback: (rowData: any) => this.navigateByUrl(rowData, 'edit')
      },
    ];

    const statusButton: TableActionButton =
      r.statut === 'actif'
        ? {
          label: '',
          icon: 'pi pi-lock',
          styleClass: 'p-button badge-danger p-button-sm p-button-rounded text-white',
          callback: () => this.confirm(r),
        }
        : {
          label: '',
          icon: 'pi pi-unlock',
          styleClass: 'p-button btn-success p-button-sm p-button-rounded  text-white',
          callback: () => this.confirm(r),
        };

    return [...commonButtons, statusButton];
  }

  confirm(data: Exercise) {
    this.userProfileSelected = data;

    if (this.userProfileSelected.statut == 'inactif') {
      this.dialogTitle = "Confirmation d'activation";
      this.text =
        'Êtes vous sûr(e) de vouloir activer le compte de ' + this.userProfileSelected.name + ' ?';
    } else {
      this.dialogTitle = 'Confirmation de désactivation';
      this.text =
        'Êtes vous sûr(e) de vouloir désactiver le compte de ' +
        this.userProfileSelected.name +
        ' ?';
    }
    this.cdr.detectChanges();

    this.confirmDialog.showAlert();
  }

  public navigateByUrl(data: any, action?: 'view' | 'edit' | 'delete'): void {
    switch (action) {
      case 'view':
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

  private initActionButtons() {
    return [
      {
        label: 'Rafraîchir',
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

  // initFilterItems(): void {
  //   this.filterItems = [
  //     {
  //       col: 2,
  //       data: [
  //         { label: 'Toutes', value: '' },
  //         { label: '2024', value: '2024' },
  //         { label: '2023', value: '2023' },
  //         { label: '2022', value: '2022' }
  //       ],
  //       type: 'dropdown',
  //       placeholder: 'Sélectionner',
  //       labelText: 'Année'
  //     },
  //     {
  //       col: 2,
  //       data: [
  //         { label: 'Tous', value: '' },
  //         { label: 'Actif', value: 'active' },
  //         { label: 'Fermé', value: 'closed' },
  //         { label: 'En attente', value: 'pending' }
  //       ],
  //       type: 'dropdown',
  //       placeholder: 'Sélectionner',
  //       labelText: 'Statut'
  //     }
  //   ];
  // }

  // loadExercises(): void {
  //   this.loading = true;
  //   setTimeout(() => {
  //     const exercisesData: Exercise[] = [
  //       {
  //         id: 1,
  //         uuid: 'ex-2024-001',
  //         label: 'Exercice EIA 2024',
  //         startDate: '2024-01-01',
  //         endDate: '2024-12-31',
  //         year: 2024,
  //         nbCampaigns: 4,
  //         nbActive: 1,
  //         nbClosed: 1,
  //         nbPending: 2,
  //         createdAt: '2024-01-01',
  //         updatedAt: '2024-01-01'
  //       },
  //       {
  //         id: 2,
  //         uuid: 'ex-2023-001',
  //         label: 'Exercice EIA 2023',
  //         startDate: '2023-01-01',
  //         endDate: '2023-12-31',
  //         year: 2023,
  //         nbCampaigns: 4,
  //         nbActive: 0,
  //         nbClosed: 4,
  //         nbPending: 0,
  //         createdAt: '2023-01-01',
  //         updatedAt: '2023-12-31'
  //       }
  //     ];

  //     this.exercises = exercisesData.map(exercise => ({
  //       ...exercise,
  //       actions: this.getExerciseActions(exercise)
  //     }));

  //     this.data.total = this.exercises.length;
  //     this.loading = false;
  //   }, 1000);
  // }



  // getExerciseActions(exercise: Exercise): TableActionButton[] {
  //   return [
  //     {
  //       label: 'Voir campagnes',
  //       icon: 'eye',
  //       styleClass: 'btn-info btn-sm',
  //       callback: () => this.viewCampaigns(exercise)
  //     },
  //     {
  //       label: 'Modifier',
  //       icon: 'pencil',
  //       styleClass: 'btn-warning btn-sm',
  //       callback: () => this.editExercise(exercise)
  //     },
  //     {
  //       label: 'Supprimer',
  //       icon: 'trash',
  //       styleClass: 'btn-danger btn-sm',
  //       callback: () => this.deleteExercise(exercise)
  //     }
  //   ];
  // }


  onActionTriggered(action: string) {
    switch (action) {
      case 'add-exercise':
        this.createExercise();
        break;
      case 'refresh':
        this.loadExercisesData(this.data.currentPage);
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.exercises, this.columns, 'Liste des execises');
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

    modalRef.result.then((result) => {
      if (result.success) {
        this.loadExercisesData(this.data.currentPage);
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
    modalRef.componentInstance.exerciseLabel = exercise.name;
    modalRef.componentInstance.exerciseStartDate = exercise.startDate;
    modalRef.componentInstance.exerciseEndDate = exercise.endDate;

    modalRef.result.then((result) => {
      if (result.success) {
        this.notificationService.success('Date de fin de l\'exercice modifiée avec succès');
        this.loadExercisesData(this.data.currentPage);
      }
    }).catch(() => {
      // Modal fermé sans action
    });
  }

  deleteExercise(exercise: Exercise): void {
    Swal.fire({
      title: 'Confirmer la suppression',
      text: `Êtes-vous sûr de vouloir supprimer l'exercice "${exercise.name}" ?`,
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
        this.loadExercisesData(this.data.currentPage);
      }
    });
  }

  enableDisableExercise() {
    if (this.userProfileSelected.statut == 'inactif') {
      this.enableUserProfile(this.userProfileSelected.id);
    } else {
      this.disableUserProfile(this.userProfileSelected.id);
    }

    setTimeout(() => {
      this.loadExercisesData(this.data.currentPage);
    }, 500);
  }

  enableUserProfile(matricule: string) {
    this.exercisesService.enableExercise(matricule).subscribe({
      next: (result) => {
        if (!result.error) {
          this.notificationService.success('Profil utilisateur desactivé avec succès');
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
      },
    });
  }

  disableUserProfile(matricule: string) {
    this.exercisesService.disableExercise(matricule).subscribe({
      next: (result) => {
        if (!result.error) {
          this.notificationService.success('Profil utilisateur desactivé avec succès');
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
      },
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
