import { Component, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TableComponent } from '@presenter/components/table/table.component';
import { ColumnDefinition } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';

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
          
          <button class="btn btn-refresh" (click)="refreshData()">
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

  globalFilterFields = ['annee', 'typeFormation', 'intituleFormation', 'lieuFormation', 'dateDebut', 'dateFin'];

  pagination: Pagination = {
    count: 10,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };

  constructor() {}

  ngOnInit() {
    this.loadTrainingTypes();
    this.loadHistoriqueData();
  }

  loadTrainingTypes() {
    // TODO: Appeler l'API pour charger les types de formation
    // this.apiVariations.getTrainingCatalogTypes().subscribe({
    //   next: (response) => {
    //     this.trainingTypes = response.data || [];
    //   },
    //   error: (error) => {
    //     console.error('Erreur lors du chargement des types de formation:', error);
    //   }
    // });

    // Données mockées pour l'exemple
    this.trainingTypes = [
      { id: '1', name: 'FORMATION LOCALE' },
      { id: '2', name: 'FORMATION A L\'ETRANGER' },
      { id: '3', name: 'FORMATION INTERNE' },
      { id: '4', name: 'FORMATION EXTERNE' }
    ];
  }

  loadHistoriqueData() {
    this.isLoading = true;
    
    // TODO: Appeler l'API pour charger l'historique des formations
    // Simuler un délai de chargement
    setTimeout(() => {
      // Données mockées basées sur l'image
      this.historiqueData = [
        {
          annee: '2023',
          typeFormation: 'FORMATION LOCALE',
          intituleFormation: 'FORM. A L\' IDENTIF. DES AES DS LE CADRE DE L\'ANALYSE ENVIIRO',
          lieuFormation: '2D CONSULTING',
          dateDebut: '2023-11-06',
          dateFin: '2023-11-07'
        },
        {
          annee: '2023',
          typeFormation: 'FORMATION LOCALE',
          intituleFormation: 'FORM. A L\' IDENTIF. DES AES DS LE CADRE DE L\'ANALYSE ENVIIRO',
          lieuFormation: '2D CONSULTING',
          dateDebut: '2023-11-06',
          dateFin: '2023-11-07'
        },
        {
          annee: '2023',
          typeFormation: 'FORMATION A L\'ETRANGER',
          intituleFormation: 'Mise à jour des process /matrice des risques et opportunités',
          lieuFormation: '',
          dateDebut: '2023-05-23',
          dateFin: '2023-06-15'
        },
        {
          annee: '2023',
          typeFormation: 'FORMATION LOCALE',
          intituleFormation: 'Mise à jour des process /matrice des risques et opportunités',
          lieuFormation: '',
          dateDebut: '2023-05-23',
          dateFin: '2023-06-15'
        }
      ];
      
      this.isLoading = false;
    }, 1000);
  }

  applyFilters() {
    console.log('Application des filtres:', {
      year: this.yearFilter,
      date: this.dateFilter,
      type: this.selectedType
    });
    
    // TODO: Appliquer les filtres et recharger les données
    this.loadHistoriqueData();
  }

  refreshData() {
    console.log('Rafraîchissement des données');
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