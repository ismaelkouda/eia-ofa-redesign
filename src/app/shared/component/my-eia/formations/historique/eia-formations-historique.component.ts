import { Component, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TableComponent } from '@presenter/components/table/table.component';
import { ColumnDefinition } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';

@Component({
  selector: 'app-eia-formations-historique',
  template: `
    <div class="filters-section">
      <h3>LISTE DES DERNIÈRES DEMANDES DE FORMATIONS [{{ historiqueData.length }}]</h3>
      
      <div class="filters-row">
        <div class="filter-group filter-year">
          <label for="yearFilter">ANNÉE</label>
          <input 
            type="number" 
            id="yearFilter"
            [(ngModel)]="yearFilter" 
            placeholder="Ex : 2025"
            class="form-control">
        </div>
        
        <div class="filter-group filter-date">
          <label for="dateFilter">DATE</label>
          <div class="date-input-wrapper">
            <input 
              type="date" 
              id="dateFilter"
              [(ngModel)]="dateFilter" 
              placeholder="jj/mm/aaaa"
              class="form-control">
          </div>
        </div>
        
        <div class="filter-group filter-type">
          <label for="typeFilter">TYPE FORMATION</label>
          <select 
            id="typeFilter"
            [(ngModel)]="selectedType" 
            class="form-control">
            <option value="">Selectionner un type</option>
            @for (type of trainingTypes; track type.id) {
              <option [value]="type.id">{{ type.name }}</option>
            }
          </select>
        </div>
        
        <div class="filter-buttons">
          <button class="btn btn-filter" (click)="applyFilters()">
            <i class="pi pi-filter"></i>
          </button>
          
          <button class="btn btn-reset" (click)="resetFilters()">
            <i class="pi pi-refresh"></i>
          </button>
        </div>
        
        <div class="actions-group">
          <button class="btn btn-success" (click)="exportData()">
            <i class="pi pi-upload"></i> Exporter
          </button>
          
          <div class="search-wrapper">
            <input 
              type="text" 
              [(ngModel)]="searchTerm" 
              placeholder="Recherche..." 
              class="search-input">
            <i class="pi pi-search search-icon"></i>
          </div>
        </div>
      </div>
    </div>

    <!-- Tableau des données -->
    @if (isLoading) {
      <div class="skeleton-loader">
        <table class="historique-table">
          <thead>
            <tr>
              <th>ANNEE</th>
              <th>TYPE FORMATION</th>
              <th>INTITULE FORMATION</th>
              <th>LIEU FORMATION</th>
              <th>DATE DEBUT</th>
              <th>DATE FIN</th>
            </tr>
          </thead>
          <tbody>
            @for (item of [1,2,3,4]; track item) {
              <tr>
                <td><div class="skeleton-item skeleton-year"></div></td>
                <td><div class="skeleton-item skeleton-type"></div></td>
                <td><div class="skeleton-item skeleton-title"></div></td>
                <td><div class="skeleton-item skeleton-location"></div></td>
                <td><div class="skeleton-item skeleton-date"></div></td>
                <td><div class="skeleton-item skeleton-date"></div></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else if (historiqueData.length === 0) {
      <div class="no-data-message">
        <p>Aucun historique de formation disponible.</p>
        <div class="subtitle">L'historique de vos formations apparaîtra ici</div>
      </div>
    } @else {
      <app-table
        [columns]="columns"
        [data]="historiqueData"
        [totalRecords]="historiqueData.length"
        [filterTerm]="searchTerm"
        [paginationItems]="pagination"
        (currentPageChange)="onCurrentPageChanged($event)"
        [globalFilterFields]="globalFilterFields"
        [pagination]="true"
        [hidePlannedLegend]="true">
      </app-table>
    }
  `,
  styleUrls: ['./eia-formations-historique.component.scss'],
  standalone: true,
  imports: [FormsModule, TableComponent]
})
export class EiaFormationsHistoriqueComponent implements OnInit {
  @Input() eiaNumber: string = '';
  @Input() typeSheet: string = 'normal';
  @Input() isViewOnly: boolean = false;

  // Filtres
  yearFilter: string = '';
  dateFilter: string = '';
  selectedType: string = '';
  searchTerm: string = '';

  // Données
  historiqueData: any[] = [];
  trainingTypes: any[] = [];
  isLoading: boolean = false;

  // Configuration du tableau
  columns: ColumnDefinition[] = [
    { field: 'annee', header: 'ANNEE' },
    { field: 'typeFormation', header: 'TYPE FORMATION' },
    { field: 'intituleFormation', header: 'INTITULE FORMATION' },
    { field: 'lieuFormation', header: 'LIEU FORMATION' },
    { field: 'dateDebut', header: 'DATE DEBUT' },
    { field: 'dateFin', header: 'DATE FIN' }
  ];

  globalFilterFields = ['annee', 'typeFormation', 'intituleFormation', 'lieuFormation', 'dateDebut', 'dateFin', 'category', 'employeeName'];

  pagination: Pagination = {
    count: 10,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };

  constructor(private apiVariations: ApiVariationsUseCases) {}

  ngOnInit() {
    this.loadTrainingTypes();
    this.loadHistoriqueData();
  }

  loadTrainingTypes() {
    this.apiVariations.getTrainingCatalogTypes().subscribe({
      next: (response: any) => {
        if (response && response.data && response.data.data) {
          this.trainingTypes = response.data.data;
        } else {
          this.trainingTypes = [];
        }
      },
      error: (error) => {
        console.error('Erreur lors du chargement des types de formation:', error);
        this.trainingTypes = [];
      }
    });
  }

  loadHistoriqueData() {
    this.isLoading = true;
    
    if (this.eiaNumber) {
      // Extraire l'employeeId de l'eiaNumber (supposons que c'est la partie après le dernier tiret)
      const employeeId = this.eiaNumber.split('-').pop() || '2399';
      
      // Construire le payload avec les filtres
      const payload: any = {
        employeeId: employeeId
      };

      // Ajouter les filtres si ils sont définis
      if (this.yearFilter) {
        payload.year = this.yearFilter;
      }
      
      if (this.dateFilter) {
        payload.date = this.dateFilter;
      }
      
      if (this.selectedType) {
        payload.trainingType = this.selectedType;
      }
      
      console.log('Payload pour l\'historique:', payload);
      
      this.apiVariations.getTrainingHistory(payload).subscribe({
        next: (response: any) => {
          console.log('Historique des formations chargé:', response);
          
          if (response && response.data && response.data.data) {
            // Utiliser la structure correcte de l'API: response.data.data
            const apiData = response.data.data;
            this.historiqueData = apiData.map((item: any, index: number) => ({
              index: index + 1,
              annee: item.year || '',
              typeFormation: item.trainingType || '',
              intituleFormation: item.trainingTitle || '',
              lieuFormation: item.location || '',
              dateDebut: this.formatDate(item.startDate) || '',
              dateFin: this.formatDate(item.endDate) || '',
              // Ajouter des champs supplémentaires si nécessaire
              category: item.category || '',
              employeeName: `${item.lastName} ${item.firstName}` || ''
            }));
            
            // Mettre à jour la pagination avec les données de l'API
            this.pagination = {
              count: response.data.count || 0,
              currentPage: response.data.currentPage || 1,
              lastPage: response.data.lastPage || 1,
              perPage: response.data.perPage || 50,
              total: response.data.total || 0,
            };
          } else {
            this.historiqueData = [];
          }
          
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Erreur lors du chargement de l\'historique des formations:', error);
          this.historiqueData = [];
          this.isLoading = false;
        }
      });
    } else {
      this.historiqueData = [];
      this.isLoading = false;
    }
  }

  private formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toISOString().split('T')[0];
  }

  applyFilters() {
    console.log('Application des filtres:', {
      year: this.yearFilter,
      date: this.dateFilter,
      type: this.selectedType
    });
    
    // Recharger les données avec les filtres appliqués
    this.loadHistoriqueData();
  }

  refreshData() {
    console.log('Rafraîchissement des données');
    this.loadHistoriqueData();
  }

  resetFilters() {
    console.log('Réinitialisation des filtres');
    this.clearFilters();
    this.loadHistoriqueData();
  }

  clearFilters() {
    this.yearFilter = '';
    this.dateFilter = '';
    this.selectedType = '';
    this.searchTerm = '';
  }

  exportData() {
    console.log('Export des données');
    // TODO: Implémenter l'export
  }

  onCurrentPageChanged(page: number) {
    this.pagination.currentPage = page;
    // TODO: Charger les données pour la nouvelle page
  }
} 