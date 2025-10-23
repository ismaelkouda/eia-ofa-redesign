import { Component, inject, OnInit } from '@angular/core';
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
import { Pagination } from '@core/interfaces/pagination';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { ExercisesService } from './services/exercises.service';
import { ExportService } from '@core/services/export.service';
import { TableComponent } from '@components/table/table.component';
import { AgentsListComponent } from './agents-list.component';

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
  id: string;
  name: string;
  type: string;
  category: string;
  description: string;
  startDate: string;
  endDate: string;
  year: number;
  status: Status.PENDING | Status.STARTED | Status.CLOSED;
  exerciseYear: number;
}

@Component({
  selector: 'app-campaigns-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SearchComponent,
    TableComponent,
    TableModule,
    InputTextModule,
    ButtonModule,
    TranslateModule,
  ],
  templateUrl: './campaigns-list.component.html',
  styleUrls: ['./campaigns-list.component.scss'],
})
export class CampaignsListComponent implements OnInit {
  // exercise: Exercise | null = null;
  campaigns: Campaign[] = [];
  exerciseYear: string;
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

  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  actionButtons: ActionButton[];
  columns: ColumnDefinition[] = [];
  actionButtonsTable: TableActionButton[];
  globalFilterFields = ['name', 'year', 'startDate', 'endDate', 'status'];
  loading = false;
  searchTerm: string = '';
  private exercisesService = inject(ExercisesService);

  constructor(
    private modalService: NgbModal,
    private notificationService: NotificationService,
    private titleService: Title,
    private router: Router,
    private route: ActivatedRoute,
    private exportService: ExportService,
  ) { }

  ngOnInit(): void {

    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.actionButtonsTable = this.initActionButtonsTable();
    // this.initFilterItems();
    this.loadExerciseAndCampaigns();
  }

  loadExerciseAndCampaigns(): void {
    this.exerciseYear = this.route.snapshot.paramMap.get('exerciseYear') as string;
    if (!this.exerciseYear) {
      this.notificationService.error('ID de l\'exercice manquant');
      this.router.navigate(['/admin-pvch/campaign/exercises']);
      return;
    }

    this.loadCampaignsData(this.data.currentPage);
  }

  loadCampaignsData(currentPage: any): void {
    this.loading = true;
    this.exercisesService.getCampaigns(currentPage, this.exerciseYear)
      .subscribe({
        next: (result) => {
          if (!result.error && result.data) {
            this.data = result.data;
            this.campaigns = result.data.data.map((user: any) => {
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

  public getActionButtonsForUserProfile(r: any): TableActionButton[] {
    const commonButtons: TableActionButton[] = [
      {
        label: '',
        icon: 'pi pi-users',
        tooltipLabel: 'Agents',
        styleClass: 'btn btn-outline-secondary btn-sm action-btn',
        callback: (rowData: any) => this.agentCampaign(rowData)
      },
      {
        label: '',
        icon: 'pi pi-pencil',
        tooltipLabel: 'Editer',
        styleClass: 'btn btn-warning btn-sm action-btn',
        callback: (rowData: any) => this.editCampaign(rowData)
      },
    ];

    const statusButton: TableActionButton =
      r.status === "started"
        ? {
          label: '',
          icon: 'pi pi-lock',
          tooltipLabel: 'Stopper',
          styleClass: 'btn btn-danger btn-sm action-btn',
          callback: () => this.toggleCampaignStatus(r)
        }
        : {
          label: '',
          icon: 'pi pi-unlock',
          tooltipLabel: 'Demarrer',
          styleClass: 'btn btn-success btn-sm action-btn',
          callback: () => this.toggleCampaignStatus(r)
        };

    return [...commonButtons, statusButton];
  }

  refreshData(): void {
    this.loadCampaignsData(this.data.currentPage);
  }

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'description', header: 'Description', width: '400' },
      {
        field: 'name',
        header: 'ANNÉE',
        width: '200'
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
        field: 'status',
        header: 'STATUT',
        centerAlign: true,
        isBadge: true,
        width: '150'
      }
    ];
  }

  private initActionButtonsTable() {
    return [

    ];
  }

  onActionTriggered(action: string) {
    switch (action) {
      case 'add-campaign':
        this.createCampaign();
        break;
      case 'refresh':
        this.loadCampaignsData(this.data.currentPage);
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.campaigns, this.columns, 'Liste des campagnes');
        break;
      case 'export':
        this.exportCampaigns();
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

  // getCampaignActions(campaign: Campaign): TableActionButton[] {
  //   const actions: TableActionButton[] = [];

  //   // Bouton Modifier - toujours disponible
  //   actions.push({
  //     label: 'Modifier',
  //     icon: 'pencil',
  //     styleClass: 'btn-warning btn-sm',
  //     callback: () => this.editCampaign(campaign)
  //   });

  //   // Bouton Activer/Désactiver - selon le statut
  //   if (campaign.status === Status.ACTIVE) {
  //     actions.push({
  //       label: 'Désactiver',
  //       icon: 'pause',
  //       styleClass: 'btn-warning btn-sm',
  //       callback: () => this.toggleCampaignStatus(campaign)
  //     });
  //   } else if (campaign.status === Status.PENDING) {
  //     actions.push({
  //       label: 'Activer',
  //       icon: 'play',
  //       styleClass: 'btn-success btn-sm',
  //       callback: () => this.toggleCampaignStatus(campaign)
  //     });
  //   } else if (campaign.status === Status.CLOSED) {
  //     actions.push({
  //       label: 'Réactiver',
  //       icon: 'replay',
  //       styleClass: 'btn-info btn-sm',
  //       callback: () => this.toggleCampaignStatus(campaign)
  //     });
  //   }

  //   return actions;
  // }

  createCampaign(): void {
    if (!this.exerciseYear) {
      this.notificationService.error('Aucun exercice sélectionné');
      return;
    }

    const modalRef = this.modalService.open(CreateCampaignModalComponent, {
      size: 'lg',
      centered: true,
      backdrop: 'static',
      keyboard: false
    });

    modalRef.componentInstance.exerciseYear = this.exerciseYear;
    modalRef.result.then((result) => {
      if (result.success) {
        this.notificationService.success('Campagne créée avec succès');
        this.loadCampaignsData(this.data.currentPage);
      }
    }).catch(() => {
      // Modal fermé sans action
    });
  }

  agentCampaign(campaign: Campaign): void {
    this.router.navigate([campaign.id], { relativeTo: this.route });
  }

  editCampaign(campaign: Campaign): void {
    const modalRef = this.modalService.open(EditCampaignModalComponent, {
      size: 'lg',
      centered: true,
      backdrop: 'static',
      keyboard: false
    });

    modalRef.componentInstance.exerciseYear = this.exerciseYear;
    modalRef.componentInstance.campaignId = campaign.id;
    modalRef.componentInstance.campaignName = campaign.name;
    modalRef.componentInstance.campaignCategory = campaign.category;
    modalRef.componentInstance.campaignType = campaign.type;
    modalRef.componentInstance.campaignDescription = campaign.description;
    modalRef.componentInstance.campaignStartDate = campaign.startDate;
    modalRef.componentInstance.campaignEndDate = campaign.endDate;

    modalRef.result.then((result) => {
      if (result.success) {
        this.notificationService.success('Date de fin de la campagne modifiée avec succès');
        this.loadCampaignsData(this.data.currentPage);
      }
    }).catch(() => {
      // Modal fermé sans action
    });
  }

  exportCampaigns(): void {
    this.exportService.exportToExcel(this.campaigns, this.columns, 'Liste des campagnes');
  }

  toggleCampaignStatus(campaign: Campaign): void {
    let message: string;
    let confirmTitle: string;
    let confirmText: string;

    if (campaign.status === Status.STARTED) {
      message = 'Campagne désactivée et fermée';
      confirmTitle = 'Désactiver la campagne';
      confirmText = `Êtes-vous sûr de vouloir désactiver et fermer la campagne "${campaign.name}" ?`;
    } else if (campaign.status === Status.PENDING) {
      message = 'Campagne démarrée';
      confirmTitle = 'Démarrer la campagne';
      confirmText = `Êtes-vous sûr de vouloir demarrer la campagne "${campaign.name}" ?`;
    } else if (campaign.status === Status.CLOSED) {
      message = 'Campagne réactivée et mise en attente';
      confirmTitle = 'Réactiver la campagne';
      confirmText = `Êtes-vous sûr de vouloir réactiver la campagne "${campaign.name}" ?`;
    } else {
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
        if (campaign.status === Status.PENDING || campaign.status === Status.CLOSED) {
          this.exercisesService.startCampaign(campaign.id).subscribe({
            next: (result) => {
              if (!result.error) {
                this.notificationService.success(result.message as string);
                this.loadCampaignsData(this.data.currentPage);
              }
            },
            error: (err) => {
              console.error('Erreur de requête', err);
            },
          });
        } else if (campaign.status === Status.STARTED) {
          this.exercisesService.closeCampaign(campaign.id).subscribe({
            next: (result) => {
              if (!result.error) {
                this.notificationService.success(result.message as string);
                this.loadCampaignsData(this.data.currentPage);
              }
            },
            error: (err) => {
              console.error('Erreur de requête', err);
            },
          });
        }
      }
    });
  }

  backToExercises(): void {
    this.router.navigate([`/campaign/exercises`]);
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
