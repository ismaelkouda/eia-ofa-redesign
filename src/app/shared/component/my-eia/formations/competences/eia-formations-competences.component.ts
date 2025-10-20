import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { CompetenceFormationStatus, CompetenceFormationStatusInfo } from '@core/constants/status.enum';
import { TrainingRequestModalService } from '@presenter/components/modals/training-request/training-request-modal.service';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { NotificationService } from '@core/services/notification.service';
import Swal from 'sweetalert2';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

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
      <!-- Notre propre tableau simple -->
      <div class="custom-table-container">
        <table class="custom-table">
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
            @for (item of paginatedData; track item.index) {
              <tr>
                <td>{{ item.index }}</td>
                <td>{{ item.code }}</td>
                <td>{{ item.skillTitle }}</td>
                <td>{{ item.requiredLevel }}</td>
                <td>{{ item.actualLevel }}</td>
                <td>
                  <span class="badge" [ngClass]="getStatusBadgeClass(item.status)">
                    {{ getStatusLabel(item.status) }}
                  </span>
                </td>
                <td>
                  <div class="action-buttons">
                    <!-- Bouton Initier - visible seulement si statut "not-initialized" et pas en mode viewOnly -->
                    @if (item.status === 'not-initialized' && !isViewOnly) {
                      <button 
                        class="btn btn-sm btn-primary me-1" 
                        (click)="initiateFormation(item)"
                        title="Initier la formation">
                        <i class="pi pi-play"></i> Initier
                      </button>
                    }
                    
                    <!-- Bouton Annuler - visible seulement si statut "initialized" et pas en mode viewOnly -->
                    @if (item.status === 'initialized' && !isViewOnly) {
                      <button 
                        class="btn btn-sm btn-danger me-1" 
                        (click)="cancelFormation(item)"
                        title="Annuler la formation">
                        <i class="pi pi-times"></i> Annuler
                      </button>
                    }
                    
                    <!-- Bouton Visualiser - visible seulement si statut "initialized" -->
                    @if (item.status === 'initialized') {
                      <button 
                        class="btn btn-sm btn-info" 
                        (click)="viewFormation(item)"
                        title="Visualiser la formation">
                        <i class="pi pi-eye"></i> Visualiser
                      </button>
                    }
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>

        <!-- Pagination simple -->
        @if (totalPages > 1) {
          <div class="pagination-container">
            <button 
              class="btn btn-outline-primary me-2" 
              [disabled]="currentPage === 1"
              (click)="changePage(currentPage - 1)">
              <i class="pi pi-chevron-left"></i> Précédent
            </button>
            
            <span class="page-info">
              Page {{ currentPage }} sur {{ totalPages }}
            </span>
            
            <button 
              class="btn btn-outline-primary ms-2" 
              [disabled]="currentPage === totalPages"
              (click)="changePage(currentPage + 1)">
              Suivant <i class="pi pi-chevron-right"></i>
            </button>
          </div>
        }
      </div>
    }
  `,
  styleUrls: ['./eia-formations-competences.component.scss'],
  standalone: true,
  imports: [FormsModule, CommonModule]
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
  
  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  
  // Configuration du tableau
  columns: any[] = [
    { field: 'code', header: 'Code' },
    { field: 'skillTitle', header: 'Intitulé Compétence' },
    { field: 'requiredLevel', header: 'Niveau Réquis' },
    { field: 'actualLevel', header: 'Niveau Réel' },
    { field: 'status', header: 'Statut', isBadge: true }
  ];
  
  pagination: any = {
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

  // Getter pour les données paginées
  get paginatedData() {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.formationsData.slice(startIndex, endIndex).map((item, index) => ({
      ...item,
      index: startIndex + index + 1
    }));
  }

  // Getter pour le nombre total de pages
  get totalPages() {
    return Math.ceil(this.formationsData.length / this.itemsPerPage);
  }

  // Méthode pour changer de page
  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  refreshData() {
    this.refreshRequested.emit();
  }

  exportData() {
  }

  allSelected(): boolean {
    return this.formationsData.length > 0 && this.formationsData.every(f => f.status === CompetenceFormationStatus.INITIALIZED);
  }

  getStatusLabel(status: string): string {
    const statusInfo = CompetenceFormationStatusInfo[status as CompetenceFormationStatus];
    return statusInfo ? statusInfo.label : status;
  }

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

  initiateFormation(item: any): void {    
    const payload = {
      eiaNumber: this.eiaNumber,
      trainingDemandId: item.trainingDemandId,
      demandType: this.typeSheet
    };

    this.apiVariations.getTrainingDemandDetails(payload).subscribe({
      next: (response: any) => {
        const modalData = {
          ...response.data,
          eiaNumber: response.data.eiaNumber || this.eiaNumber,
          trainingDemandId: item.trainingDemandId,
          typeSheet: this.typeSheet
        };
        
        this.trainingRequestModalService.openInitiateModal(modalData).subscribe({
          next: (result) => {
            // Rafraîchir le tableau dans tous les cas où le modal se ferme normalement
            if (result && result.success && result.action === 'initiated') {
              // Initiation réussie - rafraîchir et afficher un message de succès
              this.notificationService.success('Formation initiée avec succès');
              this.refreshRequested.emit();
            } else if (result && result.action === 'cancelled') {
              // Annulation - rafraîchir quand même pour s'assurer que les données sont à jour
              this.refreshRequested.emit();
            } else {
              // Autres cas - rafraîchir par précaution
              this.refreshRequested.emit();
            }
          },
          error: (error) => {
            console.error('Erreur lors de l\'ouverture du modal:', error);
            this.notificationService.error('Erreur lors de l\'ouverture du modal d\'initiation');
          }
        });
      },
      error: (error: any) => {
        console.error('Erreur lors de la récupération des détails:', error);
        this.notificationService.error('Erreur lors de la récupération des détails de la formation');
      }
    });
  }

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

    console.log('Payload pour getTrainingDemandDetails (compétences):', payload);

    this.apiVariations.getTrainingDemandDetails(payload).subscribe({
      next: (response: any) => {
        console.log('Réponse de getTrainingDemandDetails (compétences):', response);
        
        // Vérifier que la réponse contient des données
        if (!response || !response.data) {
          console.error('Réponse vide ou invalide (compétences):', response);
          this.notificationService.error('Aucune donnée trouvée pour cette formation');
          return;
        }
        
        // Ajouter le numéro EIA à la réponse si il n'est pas présent
        const modalData = {
          ...response.data,
          eiaNumber: response.data.eiaNumber || this.eiaNumber,
          trainingDemandId: item.trainingDemandId,
          typeSheet: this.typeSheet
        };
        
        console.log('Données passées au modal (compétences):', modalData);
        
        this.trainingRequestModalService.openViewModal(modalData).subscribe({
          next: (result) => {
            console.log('Modal fermé avec résultat (compétences):', result);
          },
          error: (error) => {
            console.error('Erreur lors de l\'ouverture du modal (compétences):', error);
            this.notificationService.error('Erreur lors de l\'ouverture du modal de visualisation');
          }
        });
      },
      error: (error: any) => {
        console.error('Erreur lors de la récupération des détails (compétences):', error);
        this.notificationService.error('Erreur lors de la récupération des détails de la demande');
      }
    });
  }
} 