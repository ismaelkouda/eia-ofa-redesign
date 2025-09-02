import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { SearchComponent } from '@components/table/search/search.component';
import { TableComponent } from '@components/table/table.component';
import { TranslateModule } from '@ngx-translate/core';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { ExportService } from '@core/services/export.service';
import { FilterComponent } from '@components/filter/filter.component';
import { FilterItem } from '@core/interfaces/filter';
import { ApiHistoryService, ApiHistoryItem, ApiHistoryResponse } from '@core/services/api-history.service';

// Interface locale pour compatibilité avec l'ancien code
interface ApiHistory {
  id: number;
  apiNumber: string;
  fullName: string;
  organizationalEntity: string;
  position: string;
  classification: string;
  campaignName: string;
  campaignYear: string;
  status: string;
  normalScore: string;
  normalAppreciation: string;
  createdAt: string;
  updatedAt: string;
}

interface Campaign {
  id: number;
  name: string;
  year: number;
}

interface YearOption {
  name: string;
  value: number;
}

@Component({
  selector: 'app-api-history',
  templateUrl: './api-history.component.html',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SearchComponent,
    TableComponent,
    TranslateModule,
    FilterComponent,
    ActionButtonsComponent,
  ],
  styleUrls: ['./api-history.component.scss']
})
export class ApiHistoryComponent implements OnInit {
  // Données disponibles
  yearOptions: YearOption[] = [];
  campaignOptions: Campaign[] = [];
  historiqueRecords: ApiHistory[] = [];
  
  // Configuration du tableau
  columns: ColumnDefinition[] = [];
  globalFilterFields = ['apiNumber', 'fullName', 'organizationalEntity', 'position', 'classification', 'normalAppreciation'];
  searchTerm: string = '';
  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  filterItems: FilterItem[] = [];
  actionButtons: ActionButton[];
  actionButtonsTable: TableActionButton[];
  
  // Filtres sélectionnés
  selectedYear: number | null = null;
  selectedCampaign: Campaign | null = null;
  
  // Données filtrées
  filteredRecords: ApiHistory[] = [];
  
  // États de chargement et d'erreur
  isLoading: boolean = true;
  error: string | null = null;
  
  constructor(
    private titleService: Title,
    private exportService: ExportService,
    private apiHistoryService: ApiHistoryService
  ) { }

  ngOnInit(): void {
    this.titleService.setTitle('Historique des accords de performance individuels - EIA OFA');
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.initFilterItems();
    
    // Charger les données par défaut sans filtre d'année
    this.loadApiHistory();
  }
  
  // Initialiser les colonnes du tableau
  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'apiNumber', header: 'N° API', width: '150' },
      { field: 'fullName', header: 'NOM', width: '180' },
      { field: 'organizationalEntity', header: 'ENTITE', width: '180' },
      { field: 'position', header: 'POSTE', width: '160' },
      { field: 'classification', header: 'CLASS', centerAlign: true, width: '100' },
      { field: 'campaignName', header: 'CAMPAGNE', width: '130' },
      { field: 'campaignYear', header: 'ANNEE', centerAlign: true, width: '80' },
      { field: 'status', header: 'STATUT', centerAlign: true, width: '100', isBadge: true },
      { field: 'normalScore', header: 'SCORE', centerAlign: true, width: '80' },
      { field: 'normalAppreciation', header: 'APPRECIATION', centerAlign: true, width: '130', isBadge: true },
      { field: 'createdAt', header: 'CREATION', centerAlign: true, width: '120' },
    ];
  }

  // Initialiser les boutons d'action
  private initActionButtons() {
    return [
      {
        label: 'Rafraichir',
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

  // Initialiser les filtres
  private initFilterItems() {
    this.filterItems = [
      {
        col: 2,
        data: [],
        type: 'input',
        value: '',
        placeholder: 'Ex : 2025',
        labelText: 'Année',
        callbackFunction: (value: any) => {
          this.selectedYear = parseInt(value) || null;
        }
      }
    ];
  }

  // Charger l'historique API
  loadApiHistory(): void {
    this.isLoading = true;
    this.error = null;
    
    // Appel API avec ou sans année selon la sélection
    const year = this.selectedYear ? this.selectedYear.toString() : undefined;
    
    this.apiHistoryService.getApiHistory(year).subscribe({
       next: (response: ApiHistoryResponse) => {
         try {
           // Vérifier si la réponse contient des erreurs
           if (response.error) {
             this.error = response.message || 'Erreur lors du chargement de l\'historique API';
             this.isLoading = false;
             return;
           }
           
           // Mapper les données de l'API vers notre interface locale
           this.historiqueRecords = response.data.data.map((item: ApiHistoryItem, index: number) => {
             return {
               id: index + 1, // Générer un ID local
               apiNumber: item.apiNumber,
               fullName: item.fullName,
               organizationalEntity: item.organizationalEntity,
               position: item.position,
               classification: item.classification,
               campaignName: item.campaign.name,
               campaignYear: item.campaign.year,
               status: item.status,
               normalScore: item.normalScore,
               normalAppreciation: item.normalAppreciation,
               createdAt: this.formatDate(item.createdAt),
               updatedAt: this.formatDate(item.updatedAt)
             };
           });
          
          // Initialiser les données filtrées
          this.filteredRecords = [...this.historiqueRecords];
          
          // Mettre à jour la pagination depuis la réponse API
          this.data.total = response.data.total;
          this.data.count = response.data.count;
          this.data.perPage = response.data.perPage;
          this.data.currentPage = response.data.currentPage;
          this.data.lastPage = response.data.lastPage;
          
          this.isLoading = false;
        } catch (error) {
          this.error = 'Erreur lors du traitement des données de l\'historique API';
          this.isLoading = false;
        }
      },
      error: (error) => {
        console.error('Erreur API API History:', error);
        this.error = 'Erreur lors du chargement de l\'historique API. Veuillez réessayer.';
        this.isLoading = false;
      }
    });
  }

  // Appliquer les filtres
  onFilter(): void {
    // Recharger les données avec le nouveau filtre
    this.loadApiHistory();
  }

  // Gérer la recherche
  onSearch(term: string): void {
    this.searchTerm = term;
  }

  // Formater une date ISO en format français
  private formatDate(dateString: string): string {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  }

  // Gérer les actions des boutons
  onActionTriggered(action: string): void {
    switch (action) {
      case 'refresh':
        this.loadApiHistory();
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.filteredRecords, this.columns, 'Historique API');
        break;
    }
  }
}
