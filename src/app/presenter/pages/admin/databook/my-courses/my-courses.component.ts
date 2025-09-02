import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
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

import { DatabookService, TrainingHistoryResponse } from '../databook.service';

interface Course {
  year: string; // ANNEE
  employeeId: string; // ID EMPLOYÉ
  lastName: string; // NOM
  firstName: string; // PRÉNOM
  trainingTitle: string; // INTITULÉ FORMATION
  location: string; // LIEU FORMATION
  category: string; // CATÉGORIE
  trainingType: string; // TYPE FORMATION
  startDate: string; // DATE DEBUT
  endDate: string; // DATE FIN
  createdAt: string; // DATE CRÉATION
  updatedAt: string; // DATE MODIFICATION
}

@Component({
  selector: 'app-my-courses',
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
  templateUrl: './my-courses.component.html',
  styleUrls: ['./my-courses.component.scss'],
  providers: [DatabookService]
})
export class MyCoursesComponent implements OnInit {
  courses: Course[] = [];
  columns: ColumnDefinition[] = [];
  globalFilterFields = ['year', 'trainingType', 'trainingTitle', 'location', 'category', 'startDate', 'endDate'];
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
  
  // États de chargement et d'erreur
  isLoading: boolean = true;
  error: string | null = null;
  selectedYear: string = '';

  constructor(
    private exportService: ExportService,
    private databookService: DatabookService,
    private titleService: Title
  ) {}

  ngOnInit(): void {
    this.titleService.setTitle('Mes formations - EIA OFA');
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.initFilterItems();
    
    // Charger les données depuis l'API
    this.loadTrainingHistory();
  }

  onFilter() {
    // Appliquer le filtre année
    if (this.selectedYear) {
      this.loadTrainingHistory(this.selectedYear);
    } else {
      this.loadTrainingHistory();
    }
  }

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'year', header: 'ANNEE', centerAlign: true, width: '100' },
      { field: 'trainingType', header: 'TYPE FORMATION', width: '150' },
      { field: 'trainingTitle', header: 'INTITULÉ FORMATION' },
      { field: 'location', header: 'LIEU FORMATION', width: '200' },
      { field: 'category', header: 'CATÉGORIE', centerAlign: true, width: '120' },
      { field: 'startDate', header: 'DATE DEBUT', centerAlign: true, width: '120' },
      { field: 'endDate', header: 'DATE FIN', centerAlign: true, width: '120' },
    ];
  }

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

  private initFilterItems() {
    this.filterItems = [
      {
        col: 2,
        data: [],
        type: 'input',
        value: '',
        placeholder: 'Ex : 2024',
        labelText: 'Année',
        callbackFunction: (value: any) => {
          this.selectedYear = value;
        }
      }
    ];
  }

  /**
   * Charge l'historique des formations depuis l'API
   */
  loadTrainingHistory(year?: string): void {
    this.isLoading = true;
    this.error = null;
    
    console.log('🔄 Chargement de l\'historique des formations...', year ? `pour l'année ${year}` : '');
    
    this.databookService.getTrainingHistory(year).subscribe({
      next: (response: TrainingHistoryResponse) => {
        console.log('✅ Données des formations reçues:', response);
        
        if (!response.error && response.data) {
          // Mapper les données de l'API vers notre interface
          this.courses = response.data.data.map(item => ({
            year: item.year,
            employeeId: item.employeeId,
            lastName: item.lastName,
            firstName: item.firstName,
            trainingTitle: item.trainingTitle,
            location: item.location,
            category: item.category,
            trainingType: item.trainingType,
            startDate: item.startDate,
            endDate: item.endDate,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt
          }));
          
          // Mettre à jour la pagination avec les données de l'API
          this.data.total = response.data.total;
          this.data.count = response.data.count;
          this.data.perPage = response.data.perPage;
          this.data.currentPage = response.data.currentPage;
          this.data.lastPage = response.data.lastPage;
          
          console.log('✅ Formations mises à jour avec succès:', this.courses.length);
        } else {
          this.error = response.message || 'Erreur lors du chargement des formations';
          console.error('❌ Erreur API:', response.message);
        }
        
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Erreur lors du chargement des formations:', error);
        this.error = 'Erreur de connexion au serveur. Veuillez réessayer plus tard.';
        this.isLoading = false;
        
        // Fallback vers les données fictives en cas d'erreur
        this.loadCoursesFallback();
      }
    });
  }

  /**
   * Fallback vers les données fictives en cas d'erreur API
   */
  loadCoursesFallback(): void {
    this.courses = [
      {
        year: '2023',
        employeeId: '1561',
        lastName: 'SORO',
        firstName: 'TIOTIOHO',
        trainingTitle: "FORM. A L' IDENTIF. DES AES DS LE CADRE DE L'ANALYSE ENVIRO",
        location: '2D CONSULTING',
        category: 'LOCAL',
        trainingType: 'FORMATION LOCALE',
        startDate: '2023-11-06',
        endDate: '2023-11-07',
        createdAt: '2023-11-06T00:00:00.000000Z',
        updatedAt: '2023-11-07T00:00:00.000000Z'
      },
      {
        year: '2023',
        employeeId: '1561',
        lastName: 'SORO',
        firstName: 'TIOTIOHO',
        trainingTitle: 'Mise à jour des process /matrice des risques et opportunités',
        location: 'SAP FRANCE',
        category: 'ETRAN',
        trainingType: 'FORMATION A L\'ETRANGER',
        startDate: '2023-05-23',
        endDate: '2023-06-15',
        createdAt: '2023-05-23T00:00:00.000000Z',
        updatedAt: '2023-06-15T00:00:00.000000Z'
      },
      {
        year: '2022',
        employeeId: '1561',
        lastName: 'SORO',
        firstName: 'TIOTIOHO',
        trainingTitle: 'GRC: ELABORER ET PILOTER SON DISPOSITIF DE CONTROLE INTERNE',
        location: 'CIAGE',
        category: 'LOCAL',
        trainingType: 'FORMATION LOCALE',
        startDate: '2022-09-27',
        endDate: '2022-09-30',
        createdAt: '2022-09-27T00:00:00.000000Z',
        updatedAt: '2022-09-30T00:00:00.000000Z'
      },
      {
        year: '2022',
        employeeId: '1561',
        lastName: 'SORO',
        firstName: 'TIOTIOHO',
        trainingTitle: 'SAP MIGRATION',
        location: 'CONSEILS PLUS',
        category: 'LOCAL',
        trainingType: 'FORMATION LOCALE',
        startDate: '2022-03-09',
        endDate: '2022-03-09',
        createdAt: '2022-03-09T00:00:00.000000Z',
        updatedAt: '2022-03-09T00:00:00.000000Z'
      }
    ];
    
    // Mettre à jour la pagination
    this.data.total = this.courses.length;
    this.data.count = this.courses.length;
    this.data.perPage = 15;
    this.data.currentPage = 1;
    this.data.lastPage = 1;
  }



  onSearch(term: string) {
    this.searchTerm = term;
  }

  onActionTriggered(action: string) {
    switch (action) {
      case 'refresh':
        this.loadTrainingHistory(this.selectedYear);
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.courses, this.columns, 'Liste des formations');
        break;
      case 'export':
        // Géré par le composant enfant si on l'adapte
        break;
    }
  }

  // Le composant est maintenant adapté à la structure de l'API
  // Les données incluent year, trainingType, trainingTitle, location, category, startDate, endDate
}
