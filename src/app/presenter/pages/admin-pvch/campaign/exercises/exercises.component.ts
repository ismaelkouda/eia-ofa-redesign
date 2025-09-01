import { Component, OnInit } from '@angular/core';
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

// Interfaces
export interface Exercise {
  id: number;
  uuid: string;
  label: string;
  startDate: string;
  endDate: string;
  year: number;
  nbCampaigns: number;
  nbActive: number;
  nbClosed: number;
  nbPending: number;
  createdAt?: string;
  updatedAt?: string;
}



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
})
export class ExercisesComponent implements OnInit {
  exercises: Exercise[] = [];
  columns: ColumnDefinition[] = [];
  globalFilterFields = ['label', 'year', 'startDate', 'endDate'];
  
  searchTerm: string = '';
  
  data: Pagination = {
    count: 10,
    currentPage: 1,
    lastPage: 1,
    perPage: 10,
    total: 0,
  };
  
  actionButtons: ActionButton[] = [];
  filterItems: FilterItem[] = [];
  
  isLoadingExercises = false;
  loading = false;

  form: FormGroup;

  constructor(
    private modalService: NgbModal,
    private notificationService: NotificationService,
    private formBuilder: FormBuilder,
    private titleService: Title,
    private router: Router,
    private route: ActivatedRoute,
    private exportService: ExportService
  ) {
    this.form = this.formBuilder.group({
      label: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      year: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.titleService.setTitle('Exercices - HrValue');
    this.initColumns();
    this.initActionButtons();
    this.initFilterItems();
    this.loadExercises();
  }

  initColumns(): void {
    this.columns = [
      { field: 'label', header: 'Libellé' },
      { field: 'year', header: 'Année' },
      { field: 'startDate', header: 'Date début' },
      { field: 'endDate', header: 'Date fin' },
      { field: 'nbCampaigns', header: 'Nb Campagnes' },
      { field: 'nbActive', header: 'Actives' },
      { field: 'nbClosed', header: 'Fermées' },
      { field: 'nbPending', header: 'En attente' },
      { field: 'actions', header: 'Actions' }
    ];
  }

  initActionButtons(): void {
    this.actionButtons = [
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
    this.isLoadingExercises = true;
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
      this.isLoadingExercises = false;
    }, 1000);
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
