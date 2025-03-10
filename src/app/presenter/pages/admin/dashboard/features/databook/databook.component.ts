import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

interface EmployeeData {
  direction: string;
  structure1: string;
  structure2: string;
  structure3: string;
  fullName: string;
  birthDate: string;
  hireDate: string;
  employeeId: string;
  currentPosition: string;
  currentCategory: string;
  age: string;
  seniority: string;
  positionSince: string;
  categorySince: string;
}

interface HistoryRecord {
  promotionDate: string;
  promotion: string;
  increaseDate: string;
  increaseAmount: string;
  monthlySalary: string;
  actualSalary: string;
  bonusDate: string;
  bonusRate: string;
  eiaAppreciation: string;
}

interface Experience {
  period: string;
  title: string;
  company: string;
  description: string;
}

interface Training {
  id: number;
  title: string;
  provider: string;
  startDate: string;
  endDate: string;
  duration: string;
  status: 'completed' | 'in-progress' | 'planned';
  certificationObtained: boolean;
  skills: string[];
  description: string;
}

@Component({
  selector: 'app-databook',
  templateUrl: './databook.component.html',
  styleUrls: ['./databook.component.scss'],
  standalone: true,
  imports: [CommonModule]
})
export class DatabookComponent implements OnInit {
  // Tabs
  activeTab: 'infos' | 'parcours' | 'formation' = 'infos';
  ofahistoryTab: 'historique-ofa' | 'historique-hors-ofa' = 'historique-ofa';
  
  // Données de l'employé
  employeeData: EmployeeData = {
    direction: 'DG',
    structure1: 'DG',
    structure2: 'DG',
    structure3: 'DG',
    fullName: 'SORO TIOTIOMO',
    birthDate: '1964-03-04',
    hireDate: '1990-01-01',
    employeeId: '1561',
    currentPosition: 'DIRECTEUR GENERAL',
    currentCategory: 'N/A',
    age: '61 ans',
    seniority: '35 ans, 2 mois',
    positionSince: '3 ans, 7 mois',
    categorySince: '3 ans, 7 mois'
  };
  
  // Historique OFA
  historyRecordsOFA: HistoryRecord[] = [
    {
      promotionDate: '2020-01-01',
      promotion: 'Directeur Général',
      increaseDate: '2020-01-01',
      increaseAmount: '1 500 000 XOF',
      monthlySalary: '8 500 000 XOF',
      actualSalary: '8 500 000 XOF',
      bonusDate: '2020-12-25',
      bonusRate: '15%',
      eiaAppreciation: 'Excellent'
    },
    {
      promotionDate: '2022-01-01',
      promotion: 'Directeur Général',
      increaseDate: '2022-01-01',
      increaseAmount: '500 000 XOF',
      monthlySalary: '9 000 000 XOF',
      actualSalary: '9 000 000 XOF',
      bonusDate: '2022-12-25',
      bonusRate: '15%',
      eiaAppreciation: 'Très bon'
    },
    {
      promotionDate: '2024-01-01',
      promotion: 'Directeur Général',
      increaseDate: '2024-01-01',
      increaseAmount: '750 000 XOF',
      monthlySalary: '9 750 000 XOF',
      actualSalary: '9 750 000 XOF',
      bonusDate: '2024-12-25',
      bonusRate: '20%',
      eiaAppreciation: 'Excellent'
    }
  ];
  
  // Historique Hors OFA
  historyRecordsHorsOFA: HistoryRecord[] = [
    {
      promotionDate: '2015-06-01',
      promotion: 'Directeur Commercial',
      increaseDate: '2015-06-01',
      increaseAmount: '800 000 XOF',
      monthlySalary: '5 800 000 XOF',
      actualSalary: '5 800 000 XOF',
      bonusDate: '2015-12-25',
      bonusRate: '10%',
      eiaAppreciation: 'Très bon'
    },
    {
      promotionDate: '2017-03-15',
      promotion: 'Directeur des Opérations',
      increaseDate: '2017-03-15',
      increaseAmount: '700 000 XOF',
      monthlySalary: '6 500 000 XOF',
      actualSalary: '6 500 000 XOF',
      bonusDate: '2017-12-25',
      bonusRate: '12%',
      eiaAppreciation: 'Excellent'
    },
    {
      promotionDate: '2019-01-01',
      promotion: 'Directeur Général Adjoint',
      increaseDate: '2019-01-01',
      increaseAmount: '500 000 XOF',
      monthlySalary: '7 000 000 XOF',
      actualSalary: '7 000 000 XOF',
      bonusDate: '2019-12-25',
      bonusRate: '12%',
      eiaAppreciation: 'Excellent'
    }
  ];
  
  // Données personnelles complémentaires
  personalData = {
    firstName: 'TIOTIOMO',
    lastName: 'SORO',
    birthDate: '04/03/1964',
    ssn: '1 64 03 04 123 456',
    address: '23 Rue des Trois Frontières, Abidjan',
    email: 'soro.tiotiomo@example.com',
    phone: '+225 07 12 34 56 78',
    maritalStatus: 'Marié(e)',
    children: '3'
  };
  
  // Expériences professionnelles
  experiences: Experience[] = [
    {
      period: '2015 - 2019',
      title: 'Directeur Commercial puis Directeur des Opérations',
      company: 'SIR',
      description: 'Responsable de la stratégie commerciale puis de la supervision des opérations de l\'entreprise.'
    },
    {
      period: '2010 - 2015',
      title: 'Directeur Régional',
      company: 'SIR',
      description: 'Management des opérations régionales et développement commercial.'
    },
    {
      period: '1990 - 2010',
      title: 'Diverses fonctions',
      company: 'SIR',
      description: 'Progression au sein de l\'entreprise à travers différents postes de responsabilité.'
    }
  ];
  
  // Formations
  trainings: Training[] = [
    {
      id: 1,
      title: 'Leadership et management stratégique',
      provider: 'HEC Paris',
      startDate: '2018-05-10',
      endDate: '2018-07-15',
      duration: '10 semaines',
      status: 'completed',
      certificationObtained: true,
      skills: ['Leadership', 'Management stratégique', 'Prise de décision'],
      description: 'Formation executive sur les principes avancés du leadership et de la gestion stratégique d\'entreprise.'
    },
    {
      id: 2,
      title: 'Transformation digitale des entreprises',
      provider: 'MIT Sloan School of Management',
      startDate: '2019-03-20',
      endDate: '2019-04-30',
      duration: '6 semaines',
      status: 'completed',
      certificationObtained: true,
      skills: ['Transformation digitale', 'Innovation', 'Gestion du changement'],
      description: 'Programme intensif sur la conduite de la transformation numérique au sein d\'organisations complexes.'
    },
    {
      id: 3,
      title: 'Gouvernance d\'entreprise et RSE',
      provider: 'INSEAD',
      startDate: '2021-09-15',
      endDate: '2021-12-01',
      duration: '12 semaines',
      status: 'completed',
      certificationObtained: true,
      skills: ['Gouvernance d\'entreprise', 'RSE', 'Développement durable'],
      description: 'Formation sur les principes modernes de gouvernance d\'entreprise et la responsabilité sociétale des entreprises.'
    },
    {
      id: 4,
      title: 'Gestion de crise et résilience organisationnelle',
      provider: 'Harvard Business School',
      startDate: '2023-02-10',
      endDate: '2023-04-20',
      duration: '8 semaines',
      status: 'completed',
      certificationObtained: true,
      skills: ['Gestion de crise', 'Résilience', 'Communication de crise'],
      description: 'Programme de haut niveau sur la gestion des crises et le développement de la résilience organisationnelle.'
    },
    {
      id: 5,
      title: 'Intelligence Artificielle pour dirigeants',
      provider: 'Stanford University',
      startDate: '2024-06-01',
      endDate: '2024-08-15',
      duration: '10 semaines',
      status: 'planned',
      certificationObtained: false,
      skills: ['IA', 'Stratégie d\'entreprise', 'Innovation technologique'],
      description: 'Programme avancé sur l\'intégration de l\'intelligence artificielle dans la stratégie d\'entreprise.'
    }
  ];

  constructor() { }

  ngOnInit(): void { }
  
  // Change l'onglet actif
  setActiveTab(tab: 'infos' | 'parcours' | 'formation'): void {
    this.activeTab = tab;
  }
  
  // Change l'onglet d'historique
  setOFAHistoryTab(tab: 'historique-ofa' | 'historique-hors-ofa'): void {
    this.ofahistoryTab = tab;
  }
  
  // Méthode pour styliser les appréciations EIA
  getAppreciationClass(appreciation: string): string {
    const normalized = appreciation.toLowerCase();
    if (normalized.includes('excellent')) {
      return 'excellent';
    } else if (normalized.includes('très bon') || normalized.includes('tres bon')) {
      return 'tres-bon';
    } else if (normalized.includes('bon')) {
      return 'bon';
    } else if (normalized.includes('moyen')) {
      return 'moyen';
    } else if (normalized.includes('insuffisant')) {
      return 'insuffisant';
    }
    return '';
  }
  
  // Méthode pour obtenir la classe CSS correspondant au statut de la formation
  getTrainingStatusClass(status: string): string {
    switch(status) {
      case 'completed': return 'status-completed';
      case 'in-progress': return 'status-in-progress';
      case 'planned': return 'status-planned';
      default: return '';
    }
  }
  
  // Méthode pour obtenir le libellé du statut de la formation
  getTrainingStatusLabel(status: string): string {
    switch(status) {
      case 'completed': return 'Terminée';
      case 'in-progress': return 'En cours';
      case 'planned': return 'Planifiée';
      default: return status;
    }
  }
}