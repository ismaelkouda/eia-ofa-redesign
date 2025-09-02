import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';

import { StorageService } from '@core/services/storage.service';
import { DatabookService, DatabookHistoryResponse } from '../databook.service';

interface UserField {
  key: keyof UserData;
  label: string;
  icon: string;
}

interface UserData {
  firstName: string;
  lastName: string;
  fullName: string;
  direction: string;
  birthDate: string;
  hireDate: string;
  position: string;
  category: string;
  structure1: string;
  structure2: string;
  structure3: string;
  matricule: string;
  age: string;
  seniority: string;
  since: string;
  since2: string;
  [key: string]: string;
}

@Component({
  selector: 'app-my-information',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './my-information.component.html',
  styleUrls: ['./my-information.component.scss'],
  providers: [DatabookService]
})
export class MyInformationComponent implements OnInit {

  // États de chargement et d'erreur
  isLoading: boolean = true;
  error: string | null = null;

  userData: UserData = {
    firstName: '',
    lastName: '',
    fullName: '',
    direction: '',
    birthDate: '',
    hireDate: '',
    position: '',
    category: '',
    structure1: '',
    structure2: '',
    structure3: '',
    matricule: '',
    age: '',
    seniority: '',
    since: '',
    since2: ''
  };

  // Définir les champs à afficher avec leurs icônes et labels
  userFields: UserField[] = [
    { key: 'direction', label: 'Direction', icon: 'fa-building' },
    { key: 'fullName', label: 'Nom & Prénoms', icon: 'fa-user' },
    { key: 'birthDate', label: 'Date de naissance', icon: 'fa-calendar' },
    { key: 'hireDate', label: 'Date d\'embauche', icon: 'fa-calendar-check' },
    { key: 'position', label: 'Fonction actuelle', icon: 'fa-id-badge' },
    { key: 'category', label: 'Catégorie actuelle', icon: 'fa-layer-group' },
    { key: 'structure1', label: 'Structure 1', icon: 'fa-sitemap' },
    { key: 'structure2', label: 'Structure 2', icon: 'fa-sitemap' },
    { key: 'structure3', label: 'Structure 3', icon: 'fa-sitemap' },
    { key: 'matricule', label: 'Matricule', icon: 'fa-id-card' },
    { key: 'since', label: 'Depuis le', icon: 'fa-clock' },
    { key: 'seniority', label: 'Ancienneté', icon: 'fa-history' }
  ];

  constructor(
    private storageService: StorageService,
    private databookService: DatabookService,
    private titleService: Title
  ) {}

  ngOnInit() {
    this.titleService.setTitle('Mon DataBook - EIA OFA');
    this.loadDatabookData();
  }

  /**
   * Charge les données du databook depuis l'API
   */
  loadDatabookData(): void {
    this.isLoading = true;
    this.error = null;
    
    console.log('🔄 Chargement des données du databook...');
    
    this.databookService.getDatabookHistory().subscribe({
      next: (response: DatabookHistoryResponse) => {
        console.log('✅ Données du databook reçues:', response);
        
        if (response.success && response.data) {
          // Mapper les données de l'API vers notre interface
          this.userData = {
            firstName: response.data.employeeData.fullName?.split(' ')[0] || '',
            lastName: response.data.employeeData.fullName?.split(' ').slice(1).join(' ') || '',
            fullName: response.data.employeeData.fullName || '',
            direction: response.data.employeeData.direction || '',
            birthDate: response.data.employeeData.birthDate || '',
            hireDate: response.data.employeeData.hireDate || '',
            position: response.data.employeeData.currentPosition || '',
            category: response.data.employeeData.currentCategory || '',
            structure1: response.data.employeeData.structure1 || '',
            structure2: response.data.employeeData.structure2 || '',
            structure3: response.data.employeeData.structure3 || '',
            matricule: response.data.employeeData.employeeId || '',
            age: response.data.employeeData.age || '',
            seniority: response.data.employeeData.seniority || '',
            since: response.data.employeeData.positionSince || '',
            since2: response.data.employeeData.categorySince || ''
          };
          
          console.log('✅ Données mises à jour avec succès');
        } else {
          this.error = response.message || 'Erreur lors du chargement des données';
          console.error('❌ Erreur API:', response.message);
        }
        
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Erreur lors du chargement du databook:', error);
        this.error = 'Erreur de connexion au serveur. Veuillez réessayer plus tard.';
        this.isLoading = false;
        
        // Fallback vers le storage local en cas d'erreur
        this.loadUserDataFromStorage();
      }
    });
  }

  /**
   * Fallback vers le storage local en cas d'erreur API
   */
  async loadUserDataFromStorage() {
    try {
      // Récupérer les données utilisateur depuis le storage
      const userDataFromStorage = await this.storageService.getData('user');
      
      if (userDataFromStorage) {
        // Mapper les données du storage vers notre interface
        this.userData = {
          firstName: userDataFromStorage.firstName || '',
          lastName: userDataFromStorage.lastName || '',
          fullName: userDataFromStorage.firstName && userDataFromStorage.lastName 
            ? `${userDataFromStorage.firstName} ${userDataFromStorage.lastName}` 
            : '',
          direction: userDataFromStorage.orgEntity?.name || '',
          birthDate: '', // Pas disponible dans l'API
          hireDate: '', // Pas disponible dans l'API
          position: userDataFromStorage.position?.name || '',
          category: '', // Pas disponible dans l'API
          structure1: userDataFromStorage.orgEntity?.code || '',
          structure2: userDataFromStorage.orgEntity?.name || '',
          structure3: userDataFromStorage.orgEntity?.fullName || '',
          matricule: userDataFromStorage.employeeId || '',
          age: '', // Pas disponible dans l'API
          seniority: '', // Pas disponible dans l'API
          since: '', // Pas disponible dans l'API
          since2: '' // Pas disponible dans l'API
        };
      }
    } catch (error) {
      console.error('Erreur lors du chargement des données utilisateur depuis le storage:', error);
    }
  }

  /**
   * Méthode pour rafraîchir les données
   */
  refreshData(): void {
    this.loadDatabookData();
  }

  getUserInitials(): string {
    if (this.userData.firstName && this.userData.lastName) {
      return `${this.userData.firstName.charAt(0)}${this.userData.lastName.charAt(0)}`;
    }
    return 'N/A';
  }

  // Méthode sécurisée pour accéder aux propriétés avec fallback "N/A" et mise en majuscules
  getFieldValue(key: keyof UserData): string {
    const value = this.userData[key];
    if (value && value.trim() !== '') {
      return value.toUpperCase();
    }
    return 'N/A';
  }
}