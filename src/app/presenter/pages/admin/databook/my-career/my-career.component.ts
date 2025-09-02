import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';

interface CareerExperience {
  id: number;
  title: string;
  company: string;
  startDate: string;
  endDate: string | null;
  duration: string;
  description: string;
  skills?: string[];
  location?: string;
  department?: string;
  achievements?: string[];
  isCurrentPosition?: boolean;
}

@Component({
  selector: 'app-my-career',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './my-career.component.html',
  styleUrls: ['./my-career.component.scss']
})
export class MyCareerComponent implements OnInit {
  experiences: CareerExperience[] = [
    {
      id: 1,
      title: 'DIRECTEUR GENERAL',
      company: 'Direction Générale',
      startDate: '2022-01-01',
      endDate: null,
      duration: '3 ans, 7 mois',
      description: 'Responsable de la direction générale et de la stratégie globale de l\'entreprise.',
      department: 'Direction Générale',
      location: 'Abidjan',
      isCurrentPosition: true,
      achievements: [
        'Développement et mise en œuvre du plan stratégique 2022-2025',
        'Supervision de l\'ensemble des opérations',
        'Direction des équipes de management'
      ]
    },
    {
      id: 2,
      title: 'DIRECTEUR DES OPERATIONS',
      company: 'Direction des Opérations',
      startDate: '2018-05-15',
      endDate: '2021-12-31',
      duration: '3 ans, 7 mois',
      description: 'Responsable de l\'ensemble des opérations et de la production.',
      department: 'Direction des Opérations',
      location: 'Abidjan',
      achievements: [
        'Optimisation des processus opérationnels',
        'Réduction des coûts de production de 15%',
        'Amélioration de l\'efficacité des équipes'
      ]
    },
    {
      id: 3,
      title: 'CHEF DE DÉPARTEMENT',
      company: 'Département Production',
      startDate: '2012-07-01',
      endDate: '2018-05-14',
      duration: '5 ans, 10 mois',
      description: 'Supervision du département de production et coordination des équipes.',
      department: 'Production',
      location: 'Yamoussoukro',
      achievements: [
        'Mise en place d\'un système de gestion de la qualité',
        'Augmentation de la productivité de 25%',
        'Formation et développement des équipes'
      ]
    },
    {
      id: 4,
      title: 'INGÉNIEUR PRODUCTION',
      company: 'Service Production',
      startDate: '2005-03-10',
      endDate: '2012-06-30',
      duration: '7 ans, 3 mois',
      description: 'Responsable de la planification et de l\'exécution des projets de production.',
      department: 'Production',
      location: 'San Pedro',
      skills: ['Management de projet', 'Analyse de production', 'Optimisation des processus']
    },
    {
      id: 5,
      title: 'ASSISTANT INGÉNIEUR',
      company: 'Service Technique',
      startDate: '2001-09-15',
      endDate: '2005-03-09',
      duration: '3 ans, 6 mois',
      description: 'Support technique et assistance aux projets d\'ingénierie.',
      department: 'Service Technique',
      location: 'Abidjan'
    }
  ];

  constructor(private titleService: Title) { }

  ngOnInit(): void {
    this.titleService.setTitle('Mon parcours - EIA OFA');
    // Tri des expériences par date (la plus récente en premier)
    this.experiences.sort((a, b) => {
      const dateA = a.endDate ? new Date(a.endDate) : new Date();
      const dateB = b.endDate ? new Date(b.endDate) : new Date();
      return dateB.getTime() - dateA.getTime();
    });
  }

  // Formatage de la date pour l'affichage
  formatDate(dateString: string | null): string {
    if (!dateString) return 'Présent';

    const date = new Date(dateString);
    const month = date.toLocaleString('fr-FR', { month: 'short' });
    const year = date.getFullYear();

    return `${month} ${year}`;
  }
}