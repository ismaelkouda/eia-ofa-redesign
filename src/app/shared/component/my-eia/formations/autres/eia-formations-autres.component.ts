import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { TableComponent } from '@presenter/components/table/table.component';
import { ColumnDefinition } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { TrainingRequestModalService } from '@presenter/components/modals/training-request/training-request-modal.service';
import { NotificationService } from '@core/services/notification.service';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import Swal from 'sweetalert2';

interface LocalActionButton {
  label: string;
  icon: string;
  styleClass: string;
  callback: (row: any) => void;
}

@Component({
  selector: 'app-eia-formations-autres',
  template: `
    <!-- Actions bar -->
    <div class="formations-actions">
      <div class="actions-left">
        <h3>DEMANDE AUTRES FORMATIONS [{{ autresFormationsData.length }}]</h3>
      </div>
      <div class="actions-right">
        <button class="btn btn-success" (click)="addFormation()">
          <i class="pi pi-plus"></i> Ajouter formation
        </button>
        <button class="btn btn-refresh" (click)="refreshData()">
          <i class="pi pi-refresh"></i> Rafraichir
        </button>
        <button class="btn btn-success" (click)="exportData()">
          <i class="pi pi-upload"></i> Exporter
        </button>
        @if (!isViewOnly && typeSheet !== 'simulated' && (isSimulated || isSubmitted)) {
          <button class="btn btn-primary" (click)="recoverData()">
            <i class="pi pi-refresh"></i> Recuperer les données
          </button>
        }
      </div>
    </div>

    @if (isLoading) {
      <div class="skeleton-loader">
        <table class="formations-table">
          <thead>
            <tr>
              <th>Date Demande</th>
              <th>Ref. Demande</th>
              <th>Intitulé Formation</th>
              <th>Durée</th>
              <th>Type</th>
              <th>Statut</th>
              <th>Priorité</th>
              <th>Budget</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (item of [1,2,3,4,5]; track item) {
              <tr>
                <td><div class="skeleton-item skeleton-date"></div></td>
                <td><div class="skeleton-item skeleton-ref"></div></td>
                <td><div class="skeleton-item skeleton-text"></div></td>
                <td><div class="skeleton-item skeleton-duration"></div></td>
                <td><div class="skeleton-item skeleton-type"></div></td>
                <td><div class="skeleton-item skeleton-status"></div></td>
                <td><div class="skeleton-item skeleton-priority"></div></td>
                <td><div class="skeleton-item skeleton-budget"></div></td>
                <td><div class="skeleton-item skeleton-actions"></div></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else if (autresFormationsData.length === 0) {
      <div class="no-data-message">
        <p>Aucune demande de formation à afficher.</p>
        <div class="subtitle">Cliquez sur "Ajouter formation" pour créer une nouvelle demande</div>
      </div>
    } @else {
      <app-table
        [columns]="columns"
        [data]="autresFormationsData"
        [totalRecords]="autresFormationsData.length"
        [filterTerm]="searchTerm"
        [paginationItems]="pagination"
        (currentPageChange)="onCurrentPageChanged($event)"
        [globalFilterFields]="globalFilterFields"
        [pagination]="true"
        [hidePlannedLegend]="true"
        [actionButtons]="actionButtons">
      </app-table>
    }
  `,
  styleUrls: ['./eia-formations-autres.component.scss'],
  standalone: true,
  imports: [TableComponent]
})
export class EiaFormationsAutresComponent implements OnInit {
  @Input() eiaNumber: string = '';
  @Input() typeSheet: string = 'normal';
  @Input() isViewOnly: boolean = false;
  @Input() autresFormationsData: any[] = [];
  @Input() isLoading: boolean = false;
  @Input() isSimulated: boolean = false;
  @Input() isSubmitted: boolean = false;
  @Input() currentUser: any = null; // Informations de l'utilisateur connecté
  @Input() selectedAgent: any = null; // Informations de l'agent sélectionné
  @Input() isAutoEvaluation: boolean = false; // Mode auto-évaluation
  
  @Output() refreshRequested = new EventEmitter<void>();
  @Output() addFormationRequested = new EventEmitter<void>();
  @Output() exportRequested = new EventEmitter<void>();
  @Output() recoverDataRequested = new EventEmitter<void>();
  @Output() openRecoverModalRequested = new EventEmitter<void>();
  
  searchTerm = '';
  globalFilterFields = ['dateDemande', 'refDemande', 'intitule', 'duree', 'lieu', 'status', 'priority', 'budget'];
  
  // Configuration du tableau
  columns: ColumnDefinition[] = [
    { field: 'dateDemande', header: 'DATE DEMANDE' },
    { field: 'refDemande', header: 'REF. DEMANDE' },
    { field: 'intitule', header: 'INTITULE FORMATION' },
    { field: 'duree', header: 'DUREE' },
    { field: 'lieu', header: 'TYPE' },
    { field: 'status', header: 'STATUT' },
    { field: 'priority', header: 'PRIORITE' },
    { field: 'budget', header: 'BUDGET' },
    { field: 'actions', header: 'ACTIONS' }
  ];
  
  actionButtons: LocalActionButton[] = [
    {
      label: 'Visualiser',
      icon: 'pi pi-eye',
      styleClass: 'btn-info',
      callback: (row: any) => this.viewFormation(row)
    },
    {
      label: 'Supprimer',
      icon: 'pi pi-trash',
      styleClass: 'btn-danger',
      callback: (row: any) => this.deleteFormation(row)
    }
  ];
  
  pagination: Pagination = {
    count: 10,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };

  constructor(
    private trainingRequestModalService: TrainingRequestModalService,
    private notificationService: NotificationService,
    private apiVariations: ApiVariationsUseCases
  ) {}

  ngOnInit() {
  }

  onCurrentPageChanged(page: number) {
    this.pagination.currentPage = page;
    this.refreshRequested.emit();
  }

  refreshData() {
    this.refreshRequested.emit();
  }

  addFormation() {
    // Déterminer les informations selon le contexte
    let requester: any;
    let beneficiary: any;
    let eiaNumber: string;

    if (this.isAutoEvaluation) {
      // Mode auto-évaluation : utiliser les infos de l'utilisateur connecté
      requester = {
        matricule: this.currentUser?.employeeId || this.currentUser?.matricule || '',
        nom: `${this.currentUser?.lastName || ''} ${this.currentUser?.firstName || ''}`.trim(),
        poste: this.currentUser?.position || this.currentUser?.positionString || '',
        email: this.currentUser?.email || '',
        date: new Date().toISOString().split('T')[0]
      };

      beneficiary = {
        matricule: this.currentUser?.employeeId || this.currentUser?.matricule || '',
        nom: `${this.currentUser?.lastName || ''} ${this.currentUser?.firstName || ''}`.trim(),
        poste: this.currentUser?.position || this.currentUser?.positionString || '',
        email: this.currentUser?.email || ''
      };

      // Récupérer le eiaNumber depuis l'utilisateur connecté
      eiaNumber = this.currentUser?.eiaNumber || this.currentUser?.eia || '';
    } else {
      // Mode N+1, N+2, All-my-collaborators : utiliser les infos de l'agent sélectionné
      requester = {
        matricule: this.selectedAgent?.employeeId || this.selectedAgent?.matricule || '',
        nom: `${this.selectedAgent?.lastName || ''} ${this.selectedAgent?.firstName || ''}`.trim(),
        poste: this.selectedAgent?.position || this.selectedAgent?.positionString || '',
        email: this.selectedAgent?.email || '',
        date: new Date().toISOString().split('T')[0]
      };

      beneficiary = {
        matricule: this.selectedAgent?.employeeId || this.selectedAgent?.matricule || '',
        nom: `${this.selectedAgent?.lastName || ''} ${this.selectedAgent?.firstName || ''}`.trim(),
        poste: this.selectedAgent?.position || this.selectedAgent?.positionString || '',
        email: this.selectedAgent?.email || ''
      };

      // Récupérer le eiaNumber depuis l'agent sélectionné avec fallback vers l'eiaNumber du composant
      eiaNumber = this.selectedAgent?.eiaNumber || this.selectedAgent?.eia || this.eiaNumber || '';
    }

    console.log('addFormation - eiaNumber récupéré:', eiaNumber, {
      isAutoEvaluation: this.isAutoEvaluation,
      currentUser: this.currentUser,
      selectedAgent: this.selectedAgent,
      componentEiaNumber: this.eiaNumber
    });

    this.trainingRequestModalService.openCreateModal(requester, beneficiary, eiaNumber).subscribe({
      next: (result) => {
        if (result) {
          this.notificationService.success('Demande de formation créée avec succès');
          this.refreshRequested.emit();
        }      },
      error: (error) => {
        console.error('Erreur lors de la création:', error);
      }
    });
  }

  exportData() {
    this.exportRequested.emit();
  }

  recoverData() {
    this.openRecoverModalRequested.emit();
  }

  viewFormation(item: any): void {
    const payload = {
      eiaNumber: this.eiaNumber,
      trainingDemandId: item.id,
      demandType: this.typeSheet
    };

    this.apiVariations.getTrainingDemandDetails(payload).subscribe({
      next: (response: any) => {        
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
        this.notificationService.error('Erreur lors de la récupération des détails de la demande');
      }
    });
  }

  deleteFormation(item: any): void {
    Swal.fire({
      title: 'Confirmer la suppression',
      text: `Êtes-vous sûr de vouloir supprimer la demande de formation "${item.intitule}" ?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Non, annuler'
    }).then((result) => {
      if (result.isConfirmed) {
        this.apiVariations.deleteTrainingDemand(item.id).subscribe({
          next: (response: any) => {
            this.notificationService.success('Demande de formation supprimée avec succès');
            this.refreshRequested.emit();
          },
          error: (error: any) => {
            console.error('Erreur lors de la suppression:', error);
            this.notificationService.error('Erreur lors de la suppression de la demande');
          }
        });
      }
    });
  }
} 