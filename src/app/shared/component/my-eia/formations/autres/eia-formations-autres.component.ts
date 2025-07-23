import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { TableComponent } from '@presenter/components/table/table.component';
import { ColumnDefinition, ActionButton } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { TrainingRequestModalService } from '@presenter/components/modals/training-request/training-request-modal.service';
import { NotificationService } from '@core/services/notification.service';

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
        [hidePlannedLegend]="true">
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
  
  actionButtons: ActionButton[] = [
    {
      label: 'Modifier',
      icon: 'pi pi-pencil',
      action: 'modifier',
      styleClass: 'btn-secondary'
    },
    {
      label: 'Supprimer',
      icon: 'pi pi-trash',
      action: 'supprimer',
      styleClass: 'btn-danger'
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
    private notificationService: NotificationService
  ) {}

  ngOnInit() {
    // Les données sont chargées par le parent
  }

  onCurrentPageChanged(page: number) {
    this.pagination.currentPage = page;
    this.refreshRequested.emit();
  }

  refreshData() {
    console.log('=== EiaFormationsAutresComponent: refreshData CALLED ===');
    console.log('EiaFormationsAutresComponent: Refresh requested');
    this.refreshRequested.emit();
  }

  addFormation() {
    // Données d'exemple pour le demandeur et le bénéficiaire
    const requester = {
      matricule: '1561',
      nom: 'SORO TIOTIOHO',
      poste: 'DIRECTEUR GENERAL',
      email: '1561@sir.ci',
      date: new Date().toISOString().split('T')[0]
    };

    const beneficiary = {
      matricule: '1695',
      nom: 'COULIBALY IBRAHIM NANGUIN',
      poste: 'RESPONSABLE ACHATS',
      email: '1695@sir.ci'
    };

    this.trainingRequestModalService.openCreateModal(requester, beneficiary).subscribe({
      next: (result) => {
        console.log('Demande de formation créée:', result);
        this.notificationService.success('Demande de formation créée avec succès');
        this.refreshRequested.emit();
      },
      error: (error) => {
        console.error('Erreur lors de la création:', error);
        this.notificationService.error('Erreur lors de la création de la demande');
      }
    });
  }

  exportData() {
    this.exportRequested.emit();
  }

  recoverData() {
    console.log('=== EiaFormationsAutresComponent: recoverData CALLED ===');
    console.log('EiaFormationsAutresComponent: Opening recover modal');
    this.openRecoverModalRequested.emit();
  }
} 