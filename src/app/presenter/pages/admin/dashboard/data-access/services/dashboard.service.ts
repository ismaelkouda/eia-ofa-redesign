import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { AuthService } from 'src/app/application/services/auth/auth.service';

export interface Application {
  id: string;
  name: string;
  icon: string;
  description?: string;
  category?: string;
  profiles: string[]; // Liste des profils autorisés ('agent', 'vch', ou les deux)
  requiredPermissions?: string[]; // Permissions requises pour accéder à cette application
  settings?: any; // Paramètres spécifiques à l'application
}

export type UserProfile = 'agent' | 'vch';

@Injectable({
  providedIn: 'root'
})
export class ApplicationService {
  // Liste des applications disponibles avec descriptions en français
  private applications: Application[] = [
    // Modules pour les agents
    { 
      id: 'databook', 
      name: 'DataBook', 
      icon: 'assets/icons/databook.svg',
      description: 'Consultez vos données personnelles et professionnelles',
      category: 'Personnel',
      profiles: ['agent'],
    },
    { 
      id: 'historique-eia', 
      name: 'Historique EIA', 
      icon: 'assets/icons/history.png',
      description: 'Consultez l\'historique de vos entretiens individuels annuels',
      category: 'Évaluations',
      profiles: ['agent']
    },
    { 
      id: 'historique-api', 
      name: 'Historique API', 
      icon: 'assets/icons/history.png',
      description: 'Consultez l\'historique de vos appréciations intermédiaires',
      category: 'Évaluations',
      profiles: ['agent']
    },
    { 
      id: 'historique-ofa', 
      name: 'Historique OFA', 
      icon: 'assets/icons/history.png',
      description: 'Consultez l\'historique de vos offres de formation et actions',
      category: 'Formation',
      profiles: ['agent']
    },
    { 
      id: 'campagnes', 
      name: 'Campagnes', 
      icon: 'assets/icons/campaign.svg',
      description: 'Participez aux campagnes d\'évaluation en cours',
      category: 'Évaluations',
      profiles: ['agent']
    },
    { 
      id: 'contrat-eia-agent', 
      name: 'Contrat EIA', 
      icon: 'assets/icons/contract.svg',
      description: 'Gérez vos contrats d\'entretien individuel annuel',
      category: 'Contrats',
      profiles: ['agent']
    },
    { 
      id: 'contrat-api-agent', 
      name: 'Contrat API', 
      icon: 'assets/icons/contract.svg',
      description: 'Gérez vos contrats d\'appréciation intermédiaire',
      category: 'Contrats',
      profiles: ['agent']
    },
    { 
      id: 'evaluation-eia-agent', 
      name: 'Évaluation EIA', 
      icon: 'assets/icons/evaluation.svg',
      description: 'Participez à vos évaluations d\'entretien individuel annuel',
      category: 'Évaluations',
      profiles: ['agent']
    },
    { 
      id: 'evaluation-api-agent', 
      name: 'Évaluation API', 
      icon: 'assets/icons/evaluation.svg',
      description: 'Participez à vos évaluations d\'appréciation intermédiaire',
      category: 'Évaluations',
      profiles: ['agent']
    },
    { 
      id: 'proposition-ofa-agent', 
      name: 'Proposition OFA', 
      icon: 'assets/icons/proposal.svg',
      description: 'Proposez des offres de formation et actions',
      category: 'Formation',
      profiles: ['agent']
    },
    
    // Modules pour VCH
    { 
      id: 'parametrage', 
      name: 'Paramétrage', 
      icon: 'assets/icons/settings.svg',
      description: 'Configurez les paramètres du système',
      category: 'Administration',
      profiles: ['vch']
    },
    { 
      id: 'structure-organisationnelle', 
      name: 'Structure organisationnelle', 
      icon: 'assets/icons/organization.svg',
      description: 'Gérez la structure organisationnelle de l\'entreprise',
      category: 'Organisation',
      profiles: ['vch']
    },
    { 
      id: 'referentiel-competences', 
      name: 'Référentiel de compétences', 
      icon: 'assets/icons/skills.svg',
      description: 'Gérez le référentiel de compétences de l\'entreprise',
      category: 'Compétences',
      profiles: ['vch']
    },
    { 
      id: 'referentiel-evaluations', 
      name: 'Référentiel d\'évaluations', 
      icon: 'assets/icons/evaluation.svg',
      description: 'Gérez le référentiel d\'évaluations',
      category: 'Évaluations',
      profiles: ['vch']
    },
    { 
      id: 'capital-humain', 
      name: 'Capital Humain', 
      icon: 'assets/icons/users.svg',
      description: 'Gérez le capital humain de l\'entreprise',
      category: 'RH',
      profiles: ['vch']
    },
    { 
      id: 'gestion-campagnes', 
      name: 'Gestion des Campagnes', 
      icon: 'assets/icons/campaign.svg',
      description: 'Créez et gérez les campagnes d\'évaluation',
      category: 'Évaluations',
      profiles: ['vch']
    },
    { 
      id: 'contrat-eia-vch', 
      name: 'Contrat EIA', 
      icon: 'assets/icons/contract.svg',
      description: 'Gérez les contrats d\'entretien individuel annuel',
      category: 'Contrats',
      profiles: ['vch']
    },
    { 
      id: 'contrat-api-vch', 
      name: 'Contrat API', 
      icon: 'assets/icons/contract.svg',
      description: 'Gérez les contrats d\'appréciation intermédiaire',
      category: 'Contrats',
      profiles: ['vch']
    },
    { 
      id: 'proposition-ofa-vch', 
      name: 'Proposition OFA', 
      icon: 'assets/icons/proposal.svg',
      description: 'Gérez les propositions d\'offres de formation et actions',
      category: 'Formation',
      profiles: ['vch']
    },
    { 
      id: 'evaluation-eia-vch', 
      name: 'Évaluation EIA', 
      icon: 'assets/icons/evaluation.svg',
      description: 'Gérez les évaluations d\'entretien individuel annuel',
      category: 'Évaluations',
      profiles: ['vch']
    },
    { 
      id: 'evaluation-api-vch', 
      name: 'Évaluation API', 
      icon: 'assets/icons/evaluation.svg',
      description: 'Gérez les évaluations d\'appréciation intermédiaire',
      category: 'Évaluations',
      profiles: ['vch']
    },
    { 
      id: 'analyse-ofa', 
      name: 'Analyse OFA', 
      icon: 'assets/icons/analysis.svg',
      description: 'Analysez les offres de formation et actions',
      category: 'Formation',
      profiles: ['vch']
    }
  ];
  
  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}
  
  // Récupérer le profil de l'utilisateur actuel
  getCurrentUserProfile(): UserProfile {
    const user = this.authService.getCurrentUser();
    return user?.profile || 'agent'; // Par défaut, on retourne 'agent' si le profil n'est pas défini
  }
  
  // Récupérer toutes les applications pour le profil actuel
  getApplicationsForCurrentProfile(): Observable<Application[]> {
    const currentProfile = this.getCurrentUserProfile();
    
    // Filtrer les applications uniquement selon le profil de l'utilisateur
    const filteredApps = this.applications.filter(app => 
      app.profiles.includes(currentProfile)
    );
    
    return of(filteredApps);
  }
  
  // Récupérer toutes les applications pour un profil spécifique
  getApplicationsForProfile(profile: UserProfile): Observable<Application[]> {
    const filteredApps = this.applications.filter(app => 
      app.profiles.includes(profile)
    );
    return of(filteredApps);
  }
  
  // Récupérer les applications par catégorie pour le profil actuel
  getApplicationsByCategory(): Observable<{[key: string]: Application[]}> {
    return new Observable(observer => {
      this.getApplicationsForCurrentProfile().subscribe(apps => {
        const categorizedApps: {[key: string]: Application[]} = {};
        
        apps.forEach(app => {
          const category = app.category || 'Autre';
          if (!categorizedApps[category]) {
            categorizedApps[category] = [];
          }
          categorizedApps[category].push(app);
        });
        
        observer.next(categorizedApps);
        observer.complete();
      });
    });
  }
  
  // Récupérer une application par son ID
  getApplicationById(id: string): Observable<Application | undefined> {
    const app = this.applications.find(app => app.id === id);
    return of(app);
  }
  
  // Récupérer les applications récemment utilisées (simulation)
  getRecentApplications(limit: number = 5): Observable<Application[]> {
    // Dans un cas réel, cela viendrait d'un historique stocké
    // Ici on simule des données aléatoires
    const currentProfile = this.getCurrentUserProfile();
    const profileApps = this.applications.filter(app => app.profiles.includes(currentProfile));
    
    // Prendre quelques applications au hasard
    const shuffled = [...profileApps].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, Math.min(limit, shuffled.length));
    
    return of(selected);
  }
  
  // Récupérer les applications favorites (simulation)
  getFavoriteApplications(): Observable<Application[]> {
    // Dans un cas réel, cela viendrait des préférences utilisateur
    // Ici on simule des données aléatoires
    const currentProfile = this.getCurrentUserProfile();
    const profileApps = this.applications.filter(app => app.profiles.includes(currentProfile));
    
    // Prendre quelques applications au hasard
    const shuffled = [...profileApps].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, Math.min(3, shuffled.length));
    
    return of(selected);
  }
}