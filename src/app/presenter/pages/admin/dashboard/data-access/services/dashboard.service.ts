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
  activeCampaign?: any; // Campagne active associée au module
  defaultPath?: string; // Chemin par défaut pour rediriger vers le module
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
        
        // Stocker les données dans le localStorage pour la sidebar
        try {
          localStorage.setItem('digital-space-data', JSON.stringify(response.data));
          console.log('ApplicationService: Données digital space stockées dans localStorage');
        } catch (error) {
          console.warn('ApplicationService: Erreur lors du stockage dans localStorage:', error);
        }
        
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
    if (data.modules) {
      Object.values(data.modules).forEach((category: any) => {
        if (category.items && Array.isArray(category.items)) {
          category.items.forEach((module: any) => {
            // Créer l'application avec toutes les propriétés de l'API
            const application: Application = {
              id: module.id,
              name: module.name,
              icon: module.icon,
              description: module.description,
              category: module.category,
              profiles: module.profiles || [],
              visible: module.visible !== false,
              active: module.active !== false,
              campaign_status: module.campaign_status || 'active',
              activeCampaign: module.activeCampaign || null, // Ajouter la campagne active
              // Stocker les routes pour une utilisation future
              settings: {
                routes: module.routes || []
              }
            };
            
            allModules.push(application);
          });
        }
      });
    }
    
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
        active: true,
        activeCampaign: null // Pas de campagne pour les historiques
      },
      {
        id: 'eia-mi-parcours',
        name: 'EIA Mi-Parcours',
        icon: 'assets/icons/eia-mi-parcours.svg',
        description: 'Évaluation Intermédiaire Annuelle à mi-parcours',
        category: 'Exercice en cours',
        profiles: ['agent'],
        visible: true,
        active: true,
        activeCampaign: {
          id: 'default-eia-mi-parcours-id',
          name: 'EIA Mi-Parcours 2025',
          type: 'mi-parcours',
          year: '2025',
          status: 'started'
        }
      },
      {
        id: 'eia-annuelle',
        name: 'EIA Annuelle',
        icon: 'assets/icons/eia-annuelle.svg',
        description: 'Évaluation Intermédiaire Annuelle finale',
        category: 'Exercice en cours',
        profiles: ['agent'],
        visible: true,
        active: true,
        activeCampaign: {
          id: 'default-eia-annuelle-id',
          name: 'EIA Annuelle 2025',
          type: 'annuelle',
          year: '2025',
          status: 'started'
        }
      },
      {
        id: 'mes-eia',
        name: 'Mes EIA',
        icon: 'assets/icons/mes-eia.svg',
        description: 'Historique des évaluations EIA',
        category: 'Historiques',
        profiles: ['agent'],
        visible: true,
        active: true,
        activeCampaign: null // Pas de campagne pour les historiques
      },
      {
        id: 'suivi-des-realisations',
        name: 'Suivi des réalisations',
        icon: 'assets/icons/suivi-des-realisations.svg',
        description: 'Suivi des réalisations par trimestre',
        category: 'Historiques',
        profiles: ['agent'],
        visible: true,
        active: true,
        activeCampaign: null, // Pas de campagne pour le suivi des réalisations
        defaultPath: '/monitoring-achievements/overview'
      },
      // Applications par défaut pour la catégorie Administration (VCH)
      {
        id: 'agents',
        name: 'Gestion des Agents',
        icon: 'assets/icons/users.svg',
        description: 'Gérer les agents et leurs informations',
        category: 'Administration',
        profiles: ['vch'],
        visible: true,
        active: true,
        activeCampaign: null // Pas de campagne pour l'administration
      },
      {
        id: 'structures',
        name: 'Structures Organisationnelles',
        icon: 'assets/icons/sitemap.svg',
        description: 'Gérer les structures et hiérarchies',
        category: 'Administration',
        profiles: ['vch'],
        visible: true,
        active: true,
        activeCampaign: null // Pas de campagne pour l'administration
      },
      {
        id: 'reporting',
        name: 'Reporting',
        icon: 'assets/icons/bar-chart-2.svg',
        description: 'Accéder aux rapports et statistiques',
        category: 'Administration',
        profiles: ['vch'],
        visible: true,
        active: true
      },
      {
        id: 'campaign-parametrage',
        name: 'Paramétrage Campagnes',
        icon: 'assets/icons/settings.svg',
        description: 'Configurer les campagnes d\'évaluation',
        category: 'Administration',
        profiles: ['vch'],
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
    // S'assurer que les données sont chargées avant de filtrer
    if (this.applications.length === 0) {
      this.loadDigitalSpaceData();
    }
    
    // Retourner un observable qui attend que les données soient chargées
    return new Observable(observer => {
      const checkData = () => {
        if (this.applications.length > 0 || this.digitalSpaceData) {
          // Filtrer les applications selon le profil et la visibilité
          const filteredApps = this.applications.filter(app => 
            app.profiles.includes(profile) && (app.visible !== false)
          );
          
          // Grouper par catégorie
          const groupedApps = filteredApps.reduce((acc, app) => {
            let category = app.category || 'Autre';
            // Mapper les catégories selon la structure de l'API
            if (category === 'Exercice') category = 'Exercice en cours';
            if (category === 'Historique') category = 'Historiques';
            if (category === 'admin' || category === 'Admin') category = 'Administration';
            
            if (!acc[category]) {
              acc[category] = [];
            }
            acc[category].push(app);
            return acc;
          }, {} as {[key: string]: Application[]});
          
          // Filtrer les catégories selon leur visibilité dans l'API uniquement
          let finalGroupedApps: {[key: string]: Application[]} = {};
          
          if (this.digitalSpaceData?.modules) {
            Object.keys(groupedApps).forEach(categoryKey => {
              // Mapper la clé de catégorie vers la clé de l'API
              let apiCategoryKey = categoryKey;
              if (categoryKey === 'Exercice en cours') apiCategoryKey = 'exercice_en_cours';
              if (categoryKey === 'Historiques') apiCategoryKey = 'historiques';
              if (categoryKey === 'Administration') apiCategoryKey = 'administration';
              
              const apiCategory = this.digitalSpaceData.modules[apiCategoryKey];
              
              // Vérifier uniquement si la catégorie est visible dans l'API
              const isVisibleInAPI = apiCategory && apiCategory.visible === true;
              
              console.log(`Catégorie ${categoryKey}:`, {
                visibleInAPI: isVisibleInAPI,
                apiCategoryKey: apiCategoryKey
              });
              
              if (isVisibleInAPI) {
                finalGroupedApps[categoryKey] = groupedApps[categoryKey];
              }
            });
          } else {
            // Si pas de données API, utiliser les applications par défaut
            finalGroupedApps = groupedApps;
          }
          
          console.log('Applications finales groupées:', finalGroupedApps);
          observer.next(finalGroupedApps);
          observer.complete();
        } else {
          // Attendre un peu plus longtemps avant de réessayer
          setTimeout(checkData, 200);
        }
      };
      checkData();
    });
  }

  // Récupérer toutes les applications visibles selon l'API (sans filtrage par profil)
  getAllVisibleApplications(): Observable<{[key: string]: Application[]}> {
    // S'assurer que les données sont chargées avant de filtrer
    if (this.applications.length === 0) {
      this.loadDigitalSpaceData();
    }
    
    // Retourner un observable qui attend que les données soient chargées
    return new Observable(observer => {
      const checkData = () => {
        if (this.applications.length > 0 || this.digitalSpaceData) {
          // Récupérer toutes les applications visibles
          const allVisibleApps = this.applications.filter(app => app.visible !== false);
          
          // Grouper par catégorie
          const groupedApps = allVisibleApps.reduce((acc, app) => {
            let category = app.category || 'Autre';
            // Mapper les catégories selon la structure de l'API
            if (category === 'Exercice') category = 'Exercice en cours';
            if (category === 'Historique') category = 'Historiques';
            if (category === 'admin' || category === 'Admin') category = 'Administration';
            
            if (!acc[category]) {
              acc[category] = [];
            }
            acc[category].push(app);
            return acc;
          }, {} as {[key: string]: Application[]});
          
          // Filtrer les catégories selon leur visibilité dans l'API uniquement
          let finalGroupedApps: {[key: string]: Application[]} = {};
          
          if (this.digitalSpaceData?.modules) {
            Object.keys(groupedApps).forEach(categoryKey => {
              // Mapper la clé de catégorie vers la clé de l'API
              let apiCategoryKey = categoryKey;
              if (categoryKey === 'Exercice en cours') apiCategoryKey = 'exercice_en_cours';
              if (categoryKey === 'Historiques') apiCategoryKey = 'historiques';
              if (categoryKey === 'Administration') apiCategoryKey = 'administration';
              
              const apiCategory = this.digitalSpaceData.modules[apiCategoryKey];
              
              // Vérifier uniquement si la catégorie est visible dans l'API
              const isVisibleInAPI = apiCategory && apiCategory.visible === true;
              
              console.log(`Catégorie ${categoryKey}:`, {
                visibleInAPI: isVisibleInAPI,
                apiCategoryKey: apiCategoryKey,
                itemsCount: groupedApps[categoryKey]?.length || 0
              });
              
              if (isVisibleInAPI) {
                finalGroupedApps[categoryKey] = groupedApps[categoryKey];
              }
            });
          } else {
            // Si pas de données API, utiliser les applications par défaut
            finalGroupedApps = groupedApps;
          }
          
          console.log('Applications finales groupées:', finalGroupedApps);
          observer.next(finalGroupedApps);
          observer.complete();
        } else {
          // Attendre un peu plus longtemps avant de réessayer
          setTimeout(checkData, 200);
        }
      };
      checkData();
    });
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