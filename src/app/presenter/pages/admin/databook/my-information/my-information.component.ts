import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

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
    firstName: 'SORO',
    lastName: 'TIOTIOHO',
    fullName: 'SORO TIOTIOHO',
    direction: 'DG',
    birthDate: '04-03-1964',
    hireDate: '01-01-1990',
    position: 'DIRECTEUR GENERAL',
    category: '18',
    structure1: 'DG',
    structure2: 'DG',
    structure3: 'DG',
    matricule: '1561',
    age: '61 ans',
    seniority: '35 ans, 2 mois',
    since: '3 ans, 7 mois',
    since2: '3 ans, 7 mois'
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
    { key: 'age', label: 'Âge', icon: 'fa-birthday-cake' },
    { key: 'seniority', label: 'Ancienneté', icon: 'fa-history' },
    { key: 'since', label: 'Depuis le', icon: 'fa-clock' },
    { key: 'since2', label: 'Depuis le', icon: 'fa-clock' }
  ];

  constructor() {}

  ngOnInit() {
  }

  getUserInitials(): string {
    return `${this.userData.firstName.charAt(0)}${this.userData.lastName.charAt(0)}`;
  }

  // Méthode sécurisée pour accéder aux propriétés
  getFieldValue(key: keyof UserData): string {
    return this.userData[key];
  }

}