import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';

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

type UserProfile = 'agent' | 'vch';

@Injectable({
  providedIn: 'root'
})
export class ApplicationService {
  // Liste des applications disponibles organisées par catégories
  private applications: Application[] = [
    // === EXERCICE ===
    { 
      id: 'api-declinaison', 
      name: 'API Déclinaison', 
      icon: 'assets/icons/api-declinaison.svg',
      description: 'Gérez les déclinaisons API',
      category: 'Exercice',
      profiles: ['agent', 'vch'],
    },
    { 
      id: 'eia-mi-parcours', 
      name: 'EIA Mi-Parcours', 
      icon: 'assets/icons/eia-mi-parcours.svg',
      description: 'Entretiens individuels annuels mi-parcours',
      category: 'Exercice',
      profiles: ['agent', 'vch']
    },
    { 
      id: 'eia-annuelle', 
      name: 'EIA Annuelle', 
      icon: 'assets/icons/eia-annuelle.svg',
      description: 'Entretiens individuels annuels',
      category: 'Exercice',
      profiles: ['agent', 'vch']
    },
    { 
      id: 'api-eval-mi-parcours',
      name: 'API Evaluation Mi-Parcours', 
      icon: 'assets/icons/api-evaluation-mi.svg',
      description: 'Évaluations API mi-parcours',
      category: 'Exercice',
      profiles: ['agent', 'vch']
    },
    { 
      id: 'api-eval-annuelle', 
      name: 'API Evaluation Annuelle', 
      icon: 'assets/icons/api-evaluation-annuelle.svg',
      description: 'Évaluations API annuelles',
      category: 'Exercice',
      profiles: ['agent', 'vch']
    },
    
    // === HISTORIQUE ===
    { 
      id: 'mon-databook', 
      name: 'Mon DataBook', 
      icon: 'assets/icons/mon-databook.svg',
      description: 'Consultez vos données personnelles et professionnelles',
      category: 'Historique',
      profiles: ['agent', 'vch']
    },
    { 
      id: 'mes-eia', 
      name: 'Mes EIA', 
      icon: 'assets/icons/mes-eia.svg',
      description: 'Historique de vos entretiens individuels annuels',
      category: 'Historique',
      profiles: ['agent', 'vch']
    },
    { 
      id: 'mes-api', 
      name: 'Mes API', 
      icon: 'assets/icons/mes-api.svg',
      description: 'Historique de vos appréciations intermédiaires',
      category: 'Historique',
      profiles: ['agent', 'vch']
    },
    { 
      id: 'mes-formations', 
      name: 'Mes Formations', 
      icon: 'assets/icons/mes-formations.svg',
      description: 'Historique de vos formations',
      category: 'Historique',
      profiles: ['agent', 'vch']
    },
    { 
      id: 'mes-feedback', 
      name: 'Mes Feedback', 
      icon: 'assets/icons/mes-feedback.svg',
      description: 'Historique de vos feedbacks',
      category: 'Historique',
      profiles: ['agent', 'vch']
    },
    
    // === ADMINISTRATION ===
    { 
      id: 'structure-organisationnelle', 
      name: 'Structure organisationnelle', 
      icon: 'assets/icons/organization.svg',
      description: 'Gérez la structure organisationnelle de l\'entreprise',
      category: 'Administration',
      profiles: ['vch']
    },
    { 
      id: 'campagnes', 
      name: 'Campagnes', 
      icon: 'assets/icons/campaign.svg',
      description: 'Gérez les campagnes d\'évaluation',
      category: 'Administration',
      profiles: ['vch']
    },
    { 
      id: 'reporting', 
      name: 'Reporting', 
      icon: 'assets/icons/reporting.svg',
      description: 'Générez et consultez les rapports',
      category: 'Administration',
      profiles: ['vch']
    },
    { 
      id: 'parametrage', 
      name: 'Paramétrage', 
      icon: 'assets/icons/settings.svg',
      description: 'Configurez les paramètres du système',
      category: 'Administration',
      profiles: ['vch']
    },
    { 
      id: 'referentiel-agents', 
      name: 'Référentiel agents', 
      icon: 'assets/icons/agents.svg',
      description: 'Gérez le référentiel des agents',
      category: 'Administration',
      profiles: ['vch']
    }
  ];
  
  constructor() {}
  
  // Récupérer toutes les applications pour un profil spécifique
  getApplicationsForProfile(profile: UserProfile): Observable<Application[]> {
    const filteredApps = this.applications.filter(app => 
      app.profiles.includes(profile)
    );
    return of(filteredApps);
  }

  // Récupérer les applications groupées par catégorie
  getApplicationsByCategory(profile: UserProfile): Observable<{[key: string]: Application[]}> {
    const filteredApps = this.applications.filter(app => 
      app.profiles.includes(profile)
    );
    
    const groupedApps = filteredApps.reduce((acc, app) => {
      let category = app.category || 'Autre';
      if (category === 'Exercice') category = 'Exercice en cours';
      if (category === 'Historique') category = 'Historiques';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(app);
      return acc;
    }, {} as {[key: string]: Application[]});
    return of(groupedApps);
  }
}