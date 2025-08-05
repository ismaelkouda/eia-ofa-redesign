import { Injectable } from '@angular/core';
import { Observable, of, map } from 'rxjs';
import { GetDigitalSpaceUseCase } from '@application/use-cases/dashboard/get-digital-space.usecase';
import { DigitalSpaceModule, DigitalSpaceResponse } from '@domain/entities/digital-space.entity';

export interface Application {
  id: string;
  name: string;
  icon: string;
  description?: string;
  category?: string;
  profiles: string[]; // Liste des profils autorisés ('agent', 'vch', ou les deux)
  requiredPermissions?: string[]; // Permissions requises pour accéder à cette application
  settings?: any; // Paramètres spécifiques à l'application
  visible?: boolean; // Contrôle la visibilité selon l'environnement
  active?: boolean; // Indique si le module est actif
  campaign_status?: 'active' | 'inactive' | 'disabled' | 'pending'; // Statut de la campagne
}

type UserProfile = 'agent' | 'vch';

@Injectable({
  providedIn: 'root'
})
export class ApplicationService {
  private applications: Application[] = [];
  private digitalSpaceData: any = null;
  
  constructor(
    private getDigitalSpaceUseCase: GetDigitalSpaceUseCase
  ) {
    // Ne pas charger automatiquement, attendre l'appel explicite
  }

  /**
   * Charge les données de l'espace digital depuis l'API
   */
  private loadDigitalSpaceData(): void {
    if (this.digitalSpaceData) {
      // Les données sont déjà chargées
      return;
    }
    
    // Timeout de sécurité pour éviter les blocages
    const timeout = setTimeout(() => {
      console.warn('ApplicationService: Timeout lors du chargement de l\'espace digital, utilisation des données par défaut');
      this.initializeDefaultApplications();
    }, 5000); // 5 secondes de timeout
    
    this.getDigitalSpaceUseCase.execute().subscribe({
      next: (response: DigitalSpaceResponse) => {
        clearTimeout(timeout);
        this.digitalSpaceData = response.data;
        // Convertir les modules de l'API en format Application
        this.applications = this.extractModulesFromResponse(response.data);
        console.log('ApplicationService: Modules chargés avec succès:', this.applications.length);
      },
      error: (error) => {
        clearTimeout(timeout);
        console.error('Erreur lors du chargement de l\'espace digital:', error);
        // En cas d'erreur, utiliser les données par défaut
        this.initializeDefaultApplications();
      }
    });
  }

  /**
   * Extrait tous les modules de la réponse API
   */
  private extractModulesFromResponse(data: any): Application[] {
    const allModules: Application[] = [];
    
    // Extraire les modules de chaque catégorie
    Object.values(data.modules).forEach((category: any) => {
      if (category.items && Array.isArray(category.items)) {
        category.items.forEach((module: DigitalSpaceModule) => {
          allModules.push({
            id: module.id,
            name: module.name,
            icon: module.icon,
            description: module.description,
            category: module.category,
            profiles: module.profiles,
            visible: module.visible,
            active: module.active,
            campaign_status: module.campaign_status
          });
        });
      }
    });
    
    return allModules;
  }

  /**
   * Initialise les applications par défaut en cas d'erreur API
   */
  private initializeDefaultApplications(): void {
    this.applications = [
      // Applications par défaut en cas d'erreur
      { 
        id: 'mon-databook', 
        name: 'Mon DataBook', 
        icon: 'assets/icons/mon-databook.svg',
        description: 'Consultez vos données personnelles et professionnelles',
        category: 'Historiques',
        profiles: ['agent'],
        visible: true,
        active: true
      },
      {
        id: 'eia-mi-parcours',
        name: 'EIA Mi-Parcours',
        icon: 'assets/icons/eia-mi-parcours.svg',
        description: 'Évaluation Intermédiaire Annuelle à mi-parcours',
        category: 'Exercice en cours',
        profiles: ['agent'],
        visible: true,
        active: true
      },
      {
        id: 'eia-annuelle',
        name: 'EIA Annuelle',
        icon: 'assets/icons/eia-annuelle.svg',
        description: 'Évaluation Intermédiaire Annuelle finale',
        category: 'Exercice en cours',
        profiles: ['agent'],
        visible: true,
        active: true
      },
      {
        id: 'mes-eia',
        name: 'Mes EIA',
        icon: 'assets/icons/mes-eia.svg',
        description: 'Historique des évaluations EIA',
        category: 'Historiques',
        profiles: ['agent'],
        visible: true,
        active: true
      }
    ];
    console.log('ApplicationService: Applications par défaut initialisées:', this.applications.length);
  }
  
  // Récupérer toutes les applications pour un profil spécifique
  getApplicationsForProfile(profile: UserProfile): Observable<Application[]> {
    // S'assurer que les données sont chargées avant de filtrer
    if (this.applications.length === 0) {
      this.loadDigitalSpaceData();
    }
    
    // Retourner un observable qui attend que les données soient chargées
    return new Observable(observer => {
      const checkData = () => {
        if (this.applications.length > 0) {
          const filteredApps = this.applications.filter(app => 
            app.profiles.includes(profile) && (app.visible !== false)
          );
          observer.next(filteredApps);
          observer.complete();
        } else {
          // Attendre un peu plus longtemps avant de réessayer
          setTimeout(checkData, 200);
        }
      };
      checkData();
    });
  }

  // Récupérer les applications groupées par catégorie
  getApplicationsByCategory(profile: UserProfile): Observable<{[key: string]: Application[]}> {
    const filteredApps = this.applications.filter(app => 
      app.profiles.includes(profile) && (app.visible !== false)
    );
    
    const groupedApps = filteredApps.reduce((acc, app) => {
      let category = app.category || 'Autre';
      // Mapper les catégories selon la structure de l'API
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

  /**
   * Récupère les données complètes de l'espace digital
   */
  getDigitalSpaceData(): Observable<any> {
    if (this.digitalSpaceData) {
      return of(this.digitalSpaceData);
    }
    
    // Charger les données si elles ne sont pas encore disponibles
    this.loadDigitalSpaceData();
    
    // Retourner un observable qui attend que les données soient chargées
    return new Observable(observer => {
      const checkData = () => {
        if (this.digitalSpaceData) {
          observer.next(this.digitalSpaceData);
          observer.complete();
        } else {
          setTimeout(checkData, 100);
        }
      };
      checkData();
    });
  }

  /**
   * Récupère les informations de statut des campagnes
   */
  getCampaignStatusInfo(): Observable<any> {
    return this.getDigitalSpaceData().pipe(
      map((data: any) => data.campaign_status)
    );
  }

  /**
   * Récupère la configuration de l'environnement actuel
   */
  getEnvironmentConfig(): Observable<any> {
    return this.getDigitalSpaceData().pipe(
      map((data: any) => data.environment_config[data.environment])
    );
  }
}