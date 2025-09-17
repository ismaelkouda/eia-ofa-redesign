import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { TrainingRequestModalService } from '@presenter/components/modals/training-request/training-request-modal.service';
import { NotificationService } from '@core/services/notification.service';
import { ToastManagerService } from '@core/services/toast-manager.service';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import Swal from 'sweetalert2';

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
               <th>Code</th>
               <th>Intitulé Formation</th>
               <th>Durée (jours)</th>
               <th>Période</th>
               <th>Lieu Formation</th>
               <th>Actions</th>
             </tr>
           </thead>
           <tbody>
             @for (item of [1,2,3,4,5]; track item) {
               <tr>
                 <td><div class="skeleton-item skeleton-date"></div></td>
                 <td><div class="skeleton-item skeleton-ref"></div></td>
                 <td><div class="skeleton-item skeleton-code"></div></td>
                 <td><div class="skeleton-item skeleton-text"></div></td>
                 <td><div class="skeleton-item skeleton-duration"></div></td>
                 <td><div class="skeleton-item skeleton-period"></div></td>
                 <td><div class="skeleton-item skeleton-location"></div></td>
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
       <!-- Notre propre tableau simple -->
       <div class="custom-table-container">
         <table class="custom-table">
           <thead>
             <tr>
               <th>#</th>
               <th>Date Demande</th>
               <th>Ref. Demande</th>
               <th>Intitulé Formation</th>
               <th>Durée (jours)</th>
               <th>Période</th>
               <th>Lieu Formation</th>
               <th>Actions</th>
             </tr>
           </thead>
           <tbody>
             @for (item of paginatedData; track item.index) {
               <tr>
                 <td>{{ item.index }}</td>
                 <td>{{ item.dateDemande }}</td>
                 <td>{{ item.refDemande }}</td>
                 <td>{{ item.intitule }}</td>
                 <td class="text-center">{{ item.duree }}</td>
                 <td>{{ item.periode }}</td>
                 <td>{{ item.lieu }}</td>
                 <td>
                   <div class="action-buttons">
                     <button 
                       class="btn btn-sm btn-info me-1" 
                       (click)="viewFormation(item)"
                       title="Visualiser la formation">
                       <i class="pi pi-eye"></i> Visualiser
                     </button>
                     
                     <button 
                       class="btn btn-sm btn-danger" 
                       (click)="deleteFormation(item)"
                       title="Supprimer la formation">
                       <i class="pi pi-trash"></i> Supprimer
                     </button>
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
     styleUrls: ['./eia-formations-autres.component.scss'],
   standalone: true,
   imports: []
})
export class EiaFormationsAutresComponent implements OnInit {
  @Input() eiaNumber: string = '';
  @Input() typeSheet: string = 'normal';
  @Input() isViewOnly: boolean = false;
  @Input() set autresFormationsData(value: any[]) {
    console.log('autresFormationsData changed:', value);
    this._autresFormationsData = value;
  }
  get autresFormationsData(): any[] {
    return this._autresFormationsData;
  }
  private _autresFormationsData: any[] = [];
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
  
        // Pagination
   currentPage = 1;
   itemsPerPage = 10;

  constructor(
    private trainingRequestModalService: TrainingRequestModalService,
    private notificationService: NotificationService,
    private toastManager: ToastManagerService,
    private apiVariations: ApiVariationsUseCases
  ) {}

    ngOnInit() {
      console.log('ngOnInit - autresFormationsData:', this.autresFormationsData);
    }

   // Getter pour les données paginées
     get paginatedData() {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    const paginatedItems = this.autresFormationsData.slice(startIndex, endIndex).map((item, index) => {
      console.log('paginatedData - item original:', item);
      const mappedItem = {
        ...item,
        index: startIndex + index + 1,
        dateDemande: item.demandDate || item.createdAt,
        refDemande: item.code,
        code: item.code,
        intitule: item.trainingTitle || item.skillTitle,
        duree: item.desiredDuration,
        periode: item.demandDate,
        lieu: item.trainingType || 'Non spécifié'
      };
      return mappedItem;
    });
    return paginatedItems;
  }

   // Getter pour le nombre total de pages
   get totalPages() {
     return Math.ceil(this.autresFormationsData.length / this.itemsPerPage);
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

    this.trainingRequestModalService.openCreateModal(requester, beneficiary, eiaNumber, this.typeSheet, false).subscribe({
      next: (result) => {
        console.log('Modal fermé avec résultat:', result);
        
        // Vérifier si la sauvegarde a réussi
        if (result && result.success && result.action === 'saved') {
          this.toastManager.showToast({
            message: 'Demande de formation créée avec succès',
            type: 'success',
            context: 'formation-create'
          });
          this.refreshRequested.emit();
        } else if (result && result.action === 'cancelled') {
          console.log('Modal fermé par l\'utilisateur');
          // Pas de message de succès si l'utilisateur a annulé
        } else {
          console.log('Modal fermé sans action spécifique');
          // Pas de message de succès si pas d'action claire
        }
      },
      error: (error) => {
        console.error('Erreur lors de la création:', error);
        this.toastManager.showToast({
          message: 'Erreur lors de l\'ouverture du modal de création',
          type: 'error',
          context: 'formation-create'
        });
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
    console.log('viewFormation - item reçu:', item);
    console.log('viewFormation - item.id:', item.id);
    console.log('viewFormation - item.trainingDemandId:', item.trainingDemandId);
    
    // Essayer de récupérer l'ID depuis différents champs possibles
    const trainingDemandId = item.id || item.trainingDemandId || item.demandId;
    
    if (!trainingDemandId) {
      console.error('Aucun ID trouvé pour la visualisation:', item);
      this.notificationService.error('Impossible de visualiser : ID manquant');
      return;
    }
    
    const payload = {
      eiaNumber: this.eiaNumber,
      trainingDemandId: trainingDemandId,
      demandType: this.typeSheet
    };

    console.log('viewFormation - payload:', payload);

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
     console.log('deleteFormation - item reçu:', item);
     console.log('deleteFormation - item.id:', item.id);
     console.log('deleteFormation - item.trainingDemandId:', item.trainingDemandId);
     
     // Essayer de récupérer l'ID depuis différents champs possibles
     const trainingDemandId = item.id || item.trainingDemandId || item.demandId;
     
     if (!trainingDemandId) {
       console.error('Aucun ID trouvé pour la suppression:', item);
       this.notificationService.error('Impossible de supprimer : ID manquant');
       return;
     }
     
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
          console.log('deleteFormation - ID utilisé pour suppression:', trainingDemandId);
          this.apiVariations.deleteTrainingDemand(trainingDemandId).subscribe({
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