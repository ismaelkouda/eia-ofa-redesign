import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { TableComponent } from '@presenter/components/table/table.component';
import { ColumnDefinition, ActionButton } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { CompetenceFormationStatus, CompetenceFormationStatusInfo } from '@core/constants/status.enum';
import { TrainingRequestModalService } from '@presenter/components/modals/training-request/training-request-modal.service';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { NotificationService } from '@core/services/notification.service';
import Swal from 'sweetalert2';

// Définition locale de TableActionButton pour éviter les conflits
interface TableActionButton {
  label: string;
  icon: string;
  styleClass?: string;
  tooltipLabel?: string;
  callback: (rowData: any) => void;
}

@Component({
  selector: 'app-eia-formations-competences',
  template: `
    <!-- Actions bar -->
    <div class="formations-actions">
      <div class="actions-left">
        <h3>INITIATION DES DEMANDES DE FORMATIONS [{{ formationsData.length }}]</h3>
      </div>
      <div class="actions-right">
        <button class="btn btn-refresh" (click)="refreshData()">
          <i class="pi pi-refresh"></i> Rafraichir
        </button>
        <button class="btn btn-success" (click)="exportData()">
          <i class="pi pi-upload"></i> Exporter
        </button>
      </div>
    </div>

    @if (isLoading) {
      <div class="skeleton-loader">
        <table class="formations-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Code</th>
              <th>Intitulé Compétence</th>
              <th>Niveau Réquis</th>
              <th>Niveau Réel</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (item of [1,2,3,4,5]; track item) {
              <tr>
                <td><div class="skeleton-item skeleton-number"></div></td>
                <td><div class="skeleton-item skeleton-code"></div></td>
                <td><div class="skeleton-item skeleton-text"></div></td>
                <td><div class="skeleton-item skeleton-level"></div></td>
                <td><div class="skeleton-item skeleton-level"></div></td>
                <td><div class="skeleton-item skeleton-status"></div></td>
                <td><div class="skeleton-item skeleton-actions"></div></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else if (formationsData.length === 0) {
      <div class="no-data-message">
        <p>Aucune demande de formation de compétences à afficher.</p>
        <div class="subtitle">Les demandes de formation apparaîtront ici une fois créées</div>
      </div>
    } @else {
        <app-table
          [columns]="columns"
          [data]="processedFormationsData"
          [totalRecords]="formationsData.length"
          [filterTerm]="searchTerm"
          [paginationItems]="pagination"
          (currentPageChange)="onCurrentPageChanged($event)"
          [globalFilterFields]="globalFilterFields"
          [pagination]="true"
          [hidePlannedLegend]="true"
          [actionButtons]="getActionButtons()">
        </app-table>
    }
  `,
  styleUrls: ['./eia-formations-competences.component.scss'],
  standalone: true,
  imports: [TableComponent]
})
export class EiaFormationsCompetencesComponent {
  @Input() formationsData: any[] = [];
  @Input() isLoading: boolean = false;
  @Input() eiaNumber: string = '';
  @Input() typeSheet: string = 'normal';
  @Input() isViewOnly: boolean = false;
  
  @Output() refreshRequested = new EventEmitter<void>();
  @Output() selectionChange = new EventEmitter<boolean>();
  
  searchTerm = '';
  globalFilterFields = ['code', 'skillTitle', 'requiredLevel', 'actualLevel', 'status'];
  
  // Configuration du tableau
  columns: ColumnDefinition[] = [
    { field: 'code', header: 'Code' },
    { field: 'skillTitle', header: 'Intitulé Compétence' },
    { field: 'requiredLevel', header: 'Niveau Réquis' },
    { field: 'actualLevel', header: 'Niveau Réel' },
    { field: 'status', header: 'Statut', isBadge: true },
    { field: 'actions', header: 'Actions' }
  ];
  
  // Boutons d'action dynamiques selon le statut
  getActionButtons(): TableActionButton[] {
    return [
      {
        label: 'Initier',
        icon: 'pi pi-play',
        styleClass: 'btn-primary',
        callback: (item: any) => {
          if (item.status === CompetenceFormationStatus.NOT_INITIALIZED) {
            this.initiateFormation(item);
          }
        }
      },
      {
        label: 'Annuler',
        icon: 'pi pi-times',
        styleClass: 'btn-danger',
        callback: (item: any) => {
          if (item.status === CompetenceFormationStatus.INITIALIZED) {
            this.cancelFormation(item);
          }
        }
      },
      {
        label: 'Visualiser',
        icon: 'pi pi-eye',
        styleClass: 'btn-info',
        callback: (item: any) => {
          if (item.status === CompetenceFormationStatus.INITIALIZED) {
            this.viewFormation(item);
          }
        }
      }
    ];
  }
  
  pagination: Pagination = {
    count: 10,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };

  constructor(
    private trainingRequestModalService: TrainingRequestModalService,
    private apiVariations: ApiVariationsUseCases,
    private notificationService: NotificationService
  ) {}

  ngOnInit() {
  }

  // Getter pour traiter les données avec index et statuts traduits
  get processedFormationsData() {
    return this.formationsData.map((item, index) => ({
      ...item,
      index: index + 1,
      status: this.getStatusLabel(item.status)
    }));
  }

  onCurrentPageChanged(page: number) {
    this.pagination.currentPage = page;
    this.refreshRequested.emit();
  }

  refreshData() {
    this.refreshRequested.emit();
  }

  exportData() {
    console.log('Exporting competences formations data...');
  }

  allSelected(): boolean {
    return this.formationsData.length > 0 && this.formationsData.every(f => f.status === CompetenceFormationStatus.INITIALIZED);
  }

  // Méthode pour traduire les statuts
  getStatusLabel(status: string): string {
    const statusInfo = CompetenceFormationStatusInfo[status as CompetenceFormationStatus];
    return statusInfo ? statusInfo.label : status;
  }

  // Méthode pour obtenir la classe CSS du badge selon le statut
  getStatusBadgeClass(status: string): string {
    const statusInfo = CompetenceFormationStatusInfo[status as CompetenceFormationStatus];
    if (!statusInfo) return 'badge-secondary';
    
    switch (status) {
      case CompetenceFormationStatus.INITIALIZED:
        return 'badge-success';
      case CompetenceFormationStatus.NOT_INITIALIZED:
        return 'badge-warning';
      default:
        return 'badge-secondary';
    }
  }

  // Action Initier
  initiateFormation(item: any): void {
    console.log('Initier formation:', item);
    
    const payload = {
      eiaNumber: this.eiaNumber,
      trainingDemandId: item.trainingDemandId,
      demandType: this.typeSheet
    };

    this.apiVariations.getTrainingDemandDetails(payload).subscribe({
      next: (response: any) => {
        // Ouvrir le modal en mode initiate avec les données récupérées
        this.trainingRequestModalService.openInitiateModal(response.data).subscribe({
          next: (result) => {
            if (result) {
              this.notificationService.success('Demande de formation initiée avec succès');
              this.refreshRequested.emit();
            }
          },
          error: (error) => {
            console.error('Erreur lors de l\'ouverture du modal:', error);
          }
        });
      },
      error: (error: any) => {
        console.error('Erreur lors de la récupération des détails:', error);
        this.notificationService.error('Erreur lors de la récupération des détails de la formation');
      }
    });
  }

  // Action Annuler
  cancelFormation(item: any): void {
    Swal.fire({
      title: 'Confirmer l\'annulation',
      text: `Êtes-vous sûr de vouloir annuler la demande de formation "${item.skillTitle}" ?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, annuler',
      cancelButtonText: 'Non, garder'
    }).then((result) => {
      if (result.isConfirmed) {
        this.apiVariations.cancelTrainingDemand(item.trainingDemandId).subscribe({
          next: (response: any) => {
            this.notificationService.success('Demande de formation annulée avec succès');
            this.refreshRequested.emit();
          },
          error: (error: any) => {
            console.error('Erreur lors de l\'annulation:', error);
          }
        });
      }
    });
  }

  // Action Visualiser
  viewFormation(item: any): void {
    const payload = {
      eiaNumber: this.eiaNumber,
      trainingDemandId: item.trainingDemandId,
      demandType: this.typeSheet
    };

    this.apiVariations.getTrainingDemandDetails(payload).subscribe({
      next: (response: any) => {
        console.log('Détails de la demande:', response);
        
        // Ouvrir le modal en mode visualisation avec les données récupérées
        this.trainingRequestModalService.openViewModal(response.data).subscribe({
          next: (result) => {
            console.log('Modal fermé:', result);
          },
          error: (error) => {
            console.error('Erreur lors de l\'ouverture du modal:', error);
          }
        });
      },
      error: (error: any) => {
        console.error('Erreur lors de la récupération des détails:', error);
        this.notificationService.error('Erreur lors de la récupération des détails de la demande');
      }
    });
  }
} 