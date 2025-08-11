import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StorageService } from '@core/services/storage.service';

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
  styleUrls: ['./my-information.component.scss']
})
export class MyInformationComponent implements OnInit {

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

  constructor(private storageService: StorageService) {}

  ngOnInit() {
    this.loadUserData();
  }

  async loadUserData() {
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
      console.error('Erreur lors du chargement des données utilisateur:', error);
    }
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