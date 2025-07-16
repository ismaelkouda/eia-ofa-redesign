import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SearchComponent } from '@components/table/search/search.component';
import { TableComponent } from '@components/table/table.component';
import { TranslateModule } from '@ngx-translate/core';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { ExportService } from '@core/services/export.service';
import { FilterComponent } from '@components/filter/filter.component';
import { FilterItem } from '@core/interfaces/filter';
import { CourseStatus, CourseStatusInfo } from '@core/constants/status.enum';

interface Course {
  id: number;
  year: string; // ANNEE
  type: string; // TYPE FORMATION
  title: string; // INTITULE FORMATION
  location?: string; // LIEU FORMATION
  startDate: string; // DATE DEBUT
  endDate: string; // DATE FIN
  status: CourseStatus; // Statut de la formation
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
})
export class MyCoursesComponent implements OnInit {
  courses: Course[] = [];
  columns: ColumnDefinition[] = [];
  globalFilterFields = ['year', 'type', 'title', 'location', 'startDate', 'endDate', 'status'];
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
  constructor(private exportService: ExportService) {}

  ngOnInit(): void {
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();

    this.initFilterItems();
    // Charger les données fictives
    this.loadCourses();
  }

  onFilter() {}

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'year', header: 'ANNEE', centerAlign: true, width: '130' },
      { field: 'type', header: 'TYPE FORMATION' },
      { field: 'title', header: 'INTITULE FORMATION' },
      { field: 'location', header: 'LIEU FORMATION' },
      { field: 'startDate', header: 'DATE DEBUT', centerAlign: true, width: '150' },
      { field: 'endDate', header: 'DATE FIN', centerAlign: true, width: '150' },
      { field: 'status', header: 'STATUT', isBadge: true, centerAlign: true },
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
      },
      {
        col: 2,
        data: '',
        optionFilterLabel: 'nom',
        type: 'dropdown',
        placeholder: 'Sélectionner',
        labelText: 'Type formation',
      },
    ];
  }

  loadCourses(): void {
    this.courses = [
      {
        id: 1,
        year: '2023',
        type: 'FORMATION LOCALE',
        title: "FORM. A L' IDENTIF. DES AES DS LE CADRE DE L'ANALYSE ENVIRO",
        location: '2D CONSULTING',
        startDate: '2023-11-06',
        endDate: '2023-11-07',
        status: CourseStatus.EFFECTUE,
      },
      {
        id: 2,
        year: '2023',
        type: 'FORMATION LOCALE',
        title: "FORM. A L' IDENTIF. DES AES DS LE CADRE DE L'ANALYSE ENVIRO",
        location: '2D CONSULTING',
        startDate: '2023-11-06',
        endDate: '2023-11-07',
        status: CourseStatus.EVALUE,
      },
      {
        id: 3,
        year: '2023',
        type: "FORMATION A L'ETRANGER",
        title: 'Mise à jour des process /matrice des risques et opportunités',
        location: '',
        startDate: '2023-05-23',
        endDate: '2023-06-15',
        status: CourseStatus.EN_COURS,
      },
      {
        id: 4,
        year: '2022',
        type: 'FORMATION LOCALE',
        title: 'GRC: ELABORER ET PILOTER SON DISPOSITIF DE CONTROLE INTERNE',
        location: 'CIAGE',
        startDate: '2022-09-27',
        endDate: '2022-09-30',
        status: CourseStatus.EFFECTUE,
      },
      {
        id: 5,
        year: '2022',
        type: "FORMATION A L'ETRANGER",
        title: 'ETHIQUE DANS UN CONTEXTE DE GOUVERNANCE',
        location: 'EXPERT INTERNATIONAL',
        startDate: '2022-09-07',
        endDate: '2022-09-07',
        status: CourseStatus.EFFECTUE,
      },
      {
        id: 6,
        year: '2022',
        type: 'FORMATION LOCALE',
        title: 'SAP MIGRATION',
        location: 'CONSEILS PLUS',
        startDate: '2022-03-09',
        endDate: '2022-03-09',
        status: CourseStatus.PLANIFIE,
      },
      {
        id: 7,
        year: '2024',
        type: 'FORMATION LOCALE',
        title: 'GESTION DE PROJET AVANCÉE',
        location: 'INSTITUT DE MANAGEMENT',
        startDate: '2024-05-15',
        endDate: '2024-06-30',
        status: CourseStatus.ANNULE,
      },
      {
        id: 8,
        year: '2024',
        type: "FORMATION A L'ETRANGER",
        title: 'INTELLIGENCE ARTIFICIELLE POUR MANAGERS',
        location: 'DIGITAL ACADEMY',
        startDate: '2024-03-01',
        endDate: '2024-04-15',
        status: CourseStatus.ANNULE,
      },
    ];
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }

  onActionTriggered(action: string) {
    switch (action) {
      case 'refresh':
        this.loadCourses();
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.courses, this.columns, 'Liste des formations');
        break;
      case 'export':
        // Géré par le composant enfant si on l'adapte
        break;
    }
  }

  // Adapter l'affichage du badge dans le tableau (dans la colonne status)
  // Si besoin, ajouter une méthode getCourseStatusInfo(status: CourseStatus) { return CourseStatusInfo[status]; }
}
