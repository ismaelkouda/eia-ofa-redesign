import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableComponent } from '@components/table/table.component';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { SearchComponent } from '@components/table/search/search.component';
import { TranslateModule } from '@ngx-translate/core';
import { ColumnDefinition, ActionButton } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NotificationService } from '@core/services/notification.service';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CalendarModule } from 'primeng/calendar';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { CreateExerciseModalComponent } from './create-exercise-modal.component';
import { ConfirmDialogComponent } from './confirm-dialog.component';
import { Status } from '@core/constants/status.enum';
import { Title } from '@angular/platform-browser';
import { Router, ActivatedRoute } from '@angular/router';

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

export interface Campaign {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  year: number;
  status: Status.PENDING | Status.ACTIVE | Status.CLOSED;
  exerciseId: number;
  actions?: any[];
}

@Component({
  selector: 'app-exercises',
  standalone: true,
  imports: [
    CommonModule,
    TableComponent,
    ActionButtonsComponent,
    SearchComponent,
    TranslateModule,
    ReactiveFormsModule,
    CalendarModule,
    InputTextModule,
    ButtonModule
  ],
  templateUrl: './exercises.component.html',
  styleUrls: ['./exercises.component.scss']
})
export class ExercisesComponent implements OnInit {
  exercises: Exercise[] = [];
  campaigns: Campaign[] = [];
  columns: ColumnDefinition[] = [];
  campaignColumns: ColumnDefinition[] = [];
  globalFilterFields = ['label', 'year', 'startDate', 'endDate'];
  campaignFilterFields = ['name', 'year', 'startDate', 'endDate', 'status'];
  
  searchTerm: string = '';
  campaignSearchTerm: string = '';
  
  data: Pagination = {
    count: 10,
    currentPage: 1,
    lastPage: 1,
    perPage: 10,
    total: 0,
  };
  
  campaignData: Pagination = {
    count: 10,
    currentPage: 1,
    lastPage: 1,
    perPage: 10,
    total: 0,
  };
  
  actionButtons: ActionButton[] = [];
  campaignActionButtons: ActionButton[] = [];
  
  isLoadingExercises = false;
  isLoadingCampaigns = false;
  selectedExercise: Exercise | null = null;
  showCampaignsView = false;

  form: FormGroup;

  constructor(
    private modalService: NgbModal,
    private notificationService: NotificationService,
    private formBuilder: FormBuilder,
    private titleService: Title,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.form = this.formBuilder.group({
      label: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      year: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.initColumns();
    this.initActionButtons();
    this.loadExercises();
    this.titleService.setTitle('Gestion des exercices EIA - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.');
    this.route.queryParams.subscribe(params => {
      const uuid = params['exercise'];
      if (uuid) {
        // On attend que les exercices soient chargés
        const trySelect = () => {
          const found = this.exercises.find(e => e.uuid === uuid);
          if (found) {
            this.viewExercise(found);
          } else {
            setTimeout(trySelect, 100);
          }
        };
        trySelect();
      }
    });
  }

  private initColumns(): void {
    this.columns = [
      { field: 'label', header: 'Libellé', width: '200' },
      { field: 'startDate', header: 'Date début', centerAlign: true, width: '120' },
      { field: 'endDate', header: 'Date fin', centerAlign: true, width: '120' },
      { field: 'year', header: 'Année', centerAlign: true, width: '80' },
      { field: 'nbCampaigns', header: '#Campagnes', centerAlign: true, width: '100' },
      { field: 'nbPending', header: '#En attente', centerAlign: true, width: '100' },
      { field: 'nbActive', header: '#Actif', centerAlign: true, width: '80' },
      { field: 'nbClosed', header: '#Clôturé', centerAlign: true, width: '100' },
    ];

    this.campaignColumns = [
      { field: 'name', header: 'Campagne', width: '150' },
      { field: 'startDate', header: 'Date début', centerAlign: true, width: '120' },
      { field: 'endDate', header: 'Date fin', centerAlign: true, width: '120' },
      { field: 'year', header: 'Année', centerAlign: true, width: '80' },
      { field: 'status', header: 'Statut', isBadge: true, centerAlign: true, width: '100' },
    ];
  }

  private initActionButtons(): void {
    this.actionButtons = [
      {
        label: 'Nouvel exercice',
        icon: 'pi pi-plus',
        styleClass: 'btn btn-success text-white',
        action: 'create-exercise',
      },
      {
        label: 'Rafraîchir',
        icon: 'pi pi-refresh',
        styleClass: 'btn btn-custom-dark text-white',
        action: 'refresh',
      }
    ];

    this.campaignActionButtons = [
      {
        label: 'Rafraîchir',
        icon: 'pi pi-refresh',
        styleClass: 'btn btn-custom-dark text-white',
        action: 'refresh-campaigns',
      }
    ];
  }

  loadExercises(): void {
    this.isLoadingExercises = true;
    // TODO: Appel API pour charger les exercices
    // Simulation de données
    setTimeout(() => {
      const exercisesData = [
        {
          id: 1,
          uuid: '11111111-1111-4111-8111-111111111111',
          label: 'Exercice EIA 2024',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          year: 2024,
          nbCampaigns: 4,
          nbActive: 2,
          nbClosed: 1,
          nbPending: 1
        },
        {
          id: 2,
          uuid: '22222222-2222-4222-8222-222222222222',
          label: 'Exercice EIA 2023',
          startDate: '2023-01-01',
          endDate: '2023-12-31',
          year: 2023,
          nbCampaigns: 4,
          nbActive: 0,
          nbClosed: 4,
          nbPending: 0
        }
      ];
      
      // Ajouter les actions à chaque exercice
      this.exercises = exercisesData.map(exercise => ({
        ...exercise,
        actions: this.getExerciseActions(exercise)
      }));
      
      this.data.total = this.exercises.length;
      this.isLoadingExercises = false;
    }, 1000);
  }

  loadCampaigns(exerciseId: number): void {
    this.isLoadingCampaigns = true;
    // TODO: Appel API pour charger les campagnes de l'exercice
    // Simulation de données avec les 4 campagnes par défaut
    setTimeout(() => {
      const campaignsData: Campaign[] = [
        {
          id: 1,
          name: 'EIA à Mi-Parcours',
          startDate: '2024-01-15',
          endDate: '2024-02-15',
          year: 2024,
          status: Status.PENDING,
          exerciseId: exerciseId
        },
        {
          id: 2,
          name: 'API à Mi-Parcours',
          startDate: '2024-02-01',
          endDate: '2024-03-01',
          year: 2024,
          status: Status.ACTIVE,
          exerciseId: exerciseId
        },
        {
          id: 3,
          name: 'EIA Finale',
          startDate: '2024-03-01',
          endDate: '2024-04-01',
          year: 2024,
          status: Status.PENDING,
          exerciseId: exerciseId
        },
        {
          id: 4,
          name: 'API Finale',
          startDate: '2024-04-01',
          endDate: '2024-05-01',
          year: 2024,
          status: Status.CLOSED,
          exerciseId: exerciseId
        }
      ];
      
      // Ajouter les actions à chaque campagne
      this.campaigns = campaignsData.map(campaign => ({
        ...campaign,
        actions: this.getCampaignActions(campaign)
      }));
      
      this.campaignData.total = this.campaigns.length;
      this.isLoadingCampaigns = false;
    }, 1000);
  }

  onSearch(term: string): void {
    this.searchTerm = term;
  }

  onCampaignSearch(term: string): void {
    this.campaignSearchTerm = term;
  }

  onCurrentPageChanged(page: number): void {
    this.data.currentPage = page;
    this.loadExercises();
  }

  onCampaignPageChanged(page: number): void {
    this.campaignData.currentPage = page;
    if (this.selectedExercise) {
      this.loadCampaigns(this.selectedExercise.id);
    }
  }

  onActionTriggered(action: string): void {
    switch (action) {
      case 'create-exercise':
        this.createNewExercise();
        break;
      case 'refresh':
        this.loadExercises();
        break;
      case 'refresh-campaigns':
        if (this.selectedExercise) {
          this.loadCampaigns(this.selectedExercise.id);
        }
        break;
    }
  }

  createNewExercise(): void {
    // Préremplir l'année avec l'année en cours
    this.form.patchValue({
      year: new Date().getFullYear()
    });
    
    // Ouvrir le modal de création
    const modalRef = this.modalService.open(CreateExerciseModalComponent, {
      backdrop: 'static',
      size: 'lg',
      scrollable: true,
      centered: true,
    });
    
    modalRef.componentInstance.form = this.form;
    
    modalRef.result.then((result: any) => {
      if (result && result.success) {
        // Ajout du nouvel exercice avec uuid simulé
        const newExercise: Exercise = {
          ...result.data,
          id: this.exercises.length + 1,
          uuid: this.generateUUID(),
          nbCampaigns: 4,
          nbActive: 0,
          nbClosed: 0,
          nbPending: 4
        };
        this.exercises.push({
          ...newExercise
        });
        // Met à jour les actions pour l'affichage
        this.exercises = this.exercises.map(ex => ({
          ...ex,
          actions: this.getExerciseActions(ex)
        }));
        this.notificationService.success('Exercice créé avec succès');
        this.data.total = this.exercises.length;
      }
    }).catch(() => {
      // Modal fermé sans action
    });
  }

  viewExercise(exercise: Exercise): void {
    this.selectedExercise = exercise;
    this.showCampaignsView = true;
    this.loadCampaigns(exercise.id);
    this.titleService.setTitle('Campagnes de l\'exercice : ' + exercise.label);
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { exercise: exercise.uuid },
      queryParamsHandling: 'merge',
    });
  }

  getExerciseActions(exercise: Exercise): any[] {
    return [
      {
        label: '',
        icon: 'pi pi-eye',
        tooltipLabel: 'Visualiser',
        styleClass: 'p-button-info p-button-sm',
        callback: () => this.viewExercise(exercise),
      }
    ];
  }

  getCampaignActions(campaign: Campaign): any[] {
    const actions = [];
    
    // Action pour activer une campagne en attente
    if (campaign.status === Status.PENDING) {
      actions.push({
        tooltipLabel: 'Activer',
        icon: 'pi pi-play',
        styleClass: 'btn btn-success btn-sm action-button',
        callback: () => this.activateCampaign(campaign),
      });
    }
    
    // Action pour clôturer une campagne active
    if (campaign.status === Status.ACTIVE) {
      actions.push({
        tooltipLabel: 'Clôturer',
        icon: 'pi pi-stop',
        styleClass: 'btn btn-warning btn-sm action-button',
        callback: () => this.closeCampaign(campaign),
      });
    }
    
    return actions;
  }

  activateCampaign(campaign: Campaign): void {
    const modalRef = this.modalService.open(ConfirmDialogComponent, {
      backdrop: 'static',
      size: 'md',
      centered: true,
    });
    
    modalRef.componentInstance.message = `Êtes-vous sûr de vouloir activer la campagne "${campaign.name}" ?`;
    
    modalRef.result.then((confirmed: boolean) => {
      if (confirmed) {
        // TODO: Appel API pour activer la campagne
        campaign.status = Status.ACTIVE;
        this.notificationService.success(`Campagne "${campaign.name}" activée avec succès`);
        this.loadCampaigns(campaign.exerciseId);
      }
    }).catch(() => {
      // Modal fermé sans action
    });
  }

  closeCampaign(campaign: Campaign): void {
    const modalRef = this.modalService.open(ConfirmDialogComponent, {
      backdrop: 'static',
      size: 'md',
      centered: true,
    });
    
    modalRef.componentInstance.message = `Êtes-vous sûr de vouloir clôturer la campagne "${campaign.name}" ?`;
    
    modalRef.result.then((confirmed: boolean) => {
      if (confirmed) {
        // TODO: Appel API pour clôturer la campagne
        campaign.status = Status.CLOSED;
        this.notificationService.success(`Campagne "${campaign.name}" clôturée avec succès`);
        this.loadCampaigns(campaign.exerciseId);
      }
    }).catch(() => {
      // Modal fermé sans action
    });
  }

  selectCampaign(campaign: Campaign): void {
    // TODO: Implémenter la logique de sélection de campagne
    this.notificationService.success(`Campagne sélectionnée: ${campaign.name}`);
  }

  closeCampaignsView() {
    this.showCampaignsView = false;
    this.selectedExercise = null;
    this.titleService.setTitle('Gestion des exercices EIA - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.');
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { exercise: null },
      queryParamsHandling: 'merge',
    });
  }

  generateUUID(): string {
    // Simple UUID v4-like (pour tests uniquement)
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
} 