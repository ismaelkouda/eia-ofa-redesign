import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { Router, ActivatedRoute } from '@angular/router';
import { SearchComponent } from '@components/table/search/search.component';
import { FilterComponent } from '@components/filter/filter.component';
import { FilterItem } from '@core/interfaces/filter';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { Status } from '@core/constants/status.enum';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NotificationService } from '@core/services/notification.service';
import { TranslateModule } from '@ngx-translate/core';
import { 
  CreateCampaignModalComponent,
  EditCampaignModalComponent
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

export interface Campaign {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  year: number;
  status: Status.PENDING | Status.ACTIVE | Status.CLOSED;
  exerciseId: number;
}

export interface TableActionButton {
  label: string;
  icon: string;
  styleClass: string;
  callback: () => void;
}

@Component({
  selector: 'app-campaigns-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SearchComponent,
    FilterComponent,
    TableModule,
    InputTextModule,
    ButtonModule,
    TranslateModule,
  ],
  templateUrl: './campaigns-list.component.html',
  styleUrls: ['./campaigns-list.component.scss'],
})
export class CampaignsListComponent implements OnInit {
  exercise: Exercise | null = null;
  campaigns: Campaign[] = [];
  campaignFilterFields = ['name', 'year', 'startDate', 'endDate', 'status'];
  
  campaignSearchTerm: string = '';
  campaignData = {
    count: 10,
    currentPage: 1,
    lastPage: 1,
    perPage: 10,
    total: 0,
  };
  
  filterItems: FilterItem[] = [];
  isLoadingCampaigns = false;

  constructor(
    private modalService: NgbModal,
    private notificationService: NotificationService,
    private titleService: Title,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.initFilterItems();
    this.loadExerciseAndCampaigns();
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

  loadExerciseAndCampaigns(): void {
    const exerciseId = this.route.snapshot.paramMap.get('exerciseId');
    if (!exerciseId) {
      this.notificationService.error('ID de l\'exercice manquant');
      this.router.navigate(['/admin-pvch/campaign/exercises']);
      return;
    }

    this.loadExercise(parseInt(exerciseId));
    this.loadCampaigns(parseInt(exerciseId));
  }

  loadExercise(exerciseId: number): void {
    // TODO: Appel API pour charger l'exercice
    // Simulation de données
    setTimeout(() => {
      this.exercise = {
        id: exerciseId,
        uuid: `ex-${new Date().getFullYear()}-${exerciseId.toString().padStart(3, '0')}`,
        label: `Exercice EIA ${new Date().getFullYear()}`,
        startDate: `${new Date().getFullYear()}-01-01`,
        endDate: `${new Date().getFullYear()}-12-31`,
        year: new Date().getFullYear(),
        nbCampaigns: 4,
        nbActive: 1,
        nbClosed: 1,
        nbPending: 2,
        createdAt: `${new Date().getFullYear()}-01-01`,
        updatedAt: `${new Date().getFullYear()}-01-01`
      };
      
      this.titleService.setTitle(`Campagnes - ${this.exercise.label} - HrValue`);
    }, 500);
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

  getCampaignActions(campaign: Campaign): TableActionButton[] {
    const actions: TableActionButton[] = [];
    
    // Bouton Modifier - toujours disponible
    actions.push({
      label: 'Modifier',
      icon: 'pencil',
      styleClass: 'btn-warning btn-sm',
      callback: () => this.editCampaign(campaign)
    });
    
    // Bouton Activer/Désactiver - selon le statut
    if (campaign.status === Status.ACTIVE) {
      actions.push({
        label: 'Désactiver',
        icon: 'pause',
        styleClass: 'btn-warning btn-sm',
        callback: () => this.toggleCampaignStatus(campaign)
      });
    } else if (campaign.status === Status.PENDING) {
      actions.push({
        label: 'Activer',
        icon: 'play',
        styleClass: 'btn-success btn-sm',
        callback: () => this.toggleCampaignStatus(campaign)
      });
    } else if (campaign.status === Status.CLOSED) {
      actions.push({
        label: 'Réactiver',
        icon: 'replay',
        styleClass: 'btn-info btn-sm',
        callback: () => this.toggleCampaignStatus(campaign)
      });
    }
    
    return actions;
  }

  createCampaign(): void {
    if (!this.exercise) {
      this.notificationService.error('Aucun exercice sélectionné');
      return;
    }

    const modalRef = this.modalService.open(CreateCampaignModalComponent, { 
      size: 'lg',
      centered: true,
      backdrop: 'static',
      keyboard: false
    });
    
    modalRef.componentInstance.exerciseId = this.exercise.id;
    modalRef.componentInstance.exerciseLabel = this.exercise.label;
    modalRef.componentInstance.exerciseYear = this.exercise.year;
    
    modalRef.result.then((result) => {
      if (result.success) {
        this.notificationService.success('Campagne créée avec succès');
        this.loadCampaigns(this.exercise!.id);
      }
    }).catch(() => {
      // Modal fermé sans action
    });
  }

  editCampaign(campaign: Campaign): void {
    const modalRef = this.modalService.open(EditCampaignModalComponent, { 
      size: 'lg',
      centered: true,
      backdrop: 'static',
      keyboard: false
    });
    
    modalRef.componentInstance.campaignId = campaign.id;
    modalRef.componentInstance.campaignName = campaign.name;
    modalRef.componentInstance.campaignStartDate = campaign.startDate;
    modalRef.componentInstance.campaignEndDate = campaign.endDate;
    
    modalRef.result.then((result) => {
      if (result.success) {
        this.notificationService.success('Date de fin de la campagne modifiée avec succès');
        this.loadCampaigns(this.exercise!.id);
      }
    }).catch(() => {
      // Modal fermé sans action
    });
  }

  toggleCampaignStatus(campaign: Campaign): void {
    let newStatus: Status;
    let message: string;
    let confirmTitle: string;
    let confirmText: string;
    
    // Logique de transition des statuts
    if (campaign.status === Status.ACTIVE) {
      newStatus = Status.CLOSED;
      message = 'Campagne désactivée et fermée';
      confirmTitle = 'Désactiver la campagne';
      confirmText = `Êtes-vous sûr de vouloir désactiver et fermer la campagne "${campaign.name}" ?`;
    } else if (campaign.status === Status.PENDING) {
      newStatus = Status.ACTIVE;
      message = 'Campagne activée';
      confirmTitle = 'Activer la campagne';
      confirmText = `Êtes-vous sûr de vouloir activer la campagne "${campaign.name}" ?`;
    } else if (campaign.status === Status.CLOSED) {
      newStatus = Status.PENDING;
      message = 'Campagne réactivée et mise en attente';
      confirmTitle = 'Réactiver la campagne';
      confirmText = `Êtes-vous sûr de vouloir réactiver la campagne "${campaign.name}" ?`;
    } else {
      newStatus = Status.PENDING;
      message = 'Statut de la campagne modifié';
      confirmTitle = 'Modifier le statut';
      confirmText = `Êtes-vous sûr de vouloir modifier le statut de la campagne "${campaign.name}" ?`;
    }
    
    Swal.fire({
      title: confirmTitle,
      text: confirmText,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#28a745',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Oui, confirmer',
      cancelButtonText: 'Annuler',
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {
        // TODO: Appel API pour changer le statut
        campaign.status = newStatus;
        this.notificationService.success(message);
      }
    });
  }

  backToExercises(): void {
    this.router.navigate(['/campaign/exercises']);
  }

  onSearch(term: string): void {
    this.campaignSearchTerm = term;
    // TODO: Implémenter la recherche
  }

  onFilter(): void {
    // TODO: Implémenter le filtrage
    this.notificationService.warning('Filtres appliqués');
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case Status.ACTIVE:
        return 'badge bg-success';
      case Status.CLOSED:
        return 'badge bg-secondary';
      case Status.PENDING:
        return 'badge bg-warning';
      default:
        return 'badge bg-secondary';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case Status.ACTIVE:
        return 'Actif';
      case Status.CLOSED:
        return 'Fermé';
      case Status.PENDING:
        return 'En attente';
      default:
        return 'Inconnu';
    }
  }
}
