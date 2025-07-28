/**
 * Configuration de l'environnement de déploiement
 * 
 * Cette configuration permet de contrôler quels modules sont visibles
 * selon l'environnement de déploiement (EIA, API, GRH, FULL)
 */

export interface EnvironmentConfig {
  // Type d'environnement
  environment: 'eia' | 'api' | 'grh' | 'full';
  
  // Modules visibles pour cet environnement
  visibleModules: string[];
  
  // Description de l'environnement
  description: string;
  
  // Catégories visibles
  visibleCategories?: string[];
  
  // Afficher les indicateurs pour les modules désactivés
  showDisabledIndicators?: boolean;
}

export interface CampaignStatus {
  label: string;
  color: string;
  icon: string;
  description: string;
}

export interface ModuleStatus {
  active: boolean;
  campaign_status: 'active' | 'inactive' | 'disabled' | 'pending';
}

// Configuration pour l'environnement EIA
export const EIA_CONFIG: EnvironmentConfig = {
  environment: 'eia',
  visibleModules: [
    'eia-mi-parcours',      // EIA Mi-Parcours
    'eia-annuelle',         // EIA Annuelle
    'mon-databook',         // Mon DataBook
    'mes-eia',              // Mes EIA
    'mes-formations',       // Mes formations
    'mes-feedback'          // Mes feedback
  ],
  description: 'Environnement EIA - Modules EIA uniquement',
  visibleCategories: ['Exercice', 'Historique']
};

// Configuration pour l'environnement API
export const API_CONFIG: EnvironmentConfig = {
  environment: 'api',
  visibleModules: [
    'api-declinaison',      // API Déclinaison
    'api-eval-mi-parcours', // API Mi-Parcours
    'api-eval-annuelle',    // API Annuelle
    'mon-databook',         // Mon DataBook
    'mes-api',              // Mes API
    'mes-formations',       // Mes formations
    'mes-feedback'          // Mes feedback
  ],
  description: 'Environnement API - Modules API uniquement',
  visibleCategories: ['Exercice', 'Historique']
};

// Configuration pour l'environnement GRH
export const GRH_CONFIG: EnvironmentConfig = {
  environment: 'grh',
  visibleModules: [
    'structure-organisationnelle', // Structure organisationnelle
    'campagnes',                   // Campagnes
    'reporting',                   // Reporting
    'parametrage',                 // Paramétrage
    'referentiel-agents'           // Référentiel agents
  ],
  description: 'Environnement GRH - Modules d\'administration',
  visibleCategories: ['Administration']
};

// Configuration pour l'environnement complet
export const FULL_CONFIG: EnvironmentConfig = {
  environment: 'full',
  visibleModules: [], // Tous les modules sont visibles
  description: 'Environnement complet - Tous les modules',
  visibleCategories: ['Exercice', 'Historique', 'Administration'],
  showDisabledIndicators: true
};

// Configuration active (à modifier selon l'environnement de déploiement)
export const ACTIVE_CONFIG: EnvironmentConfig = EIA_CONFIG;

// Statuts de campagne
export const CAMPAIGN_STATUS: { [key: string]: CampaignStatus } = {
  active: {
    label: 'Actif',
    color: 'green',
    icon: 'check-circle',
    description: 'Module actif pour cette campagne'
  },
  inactive: {
    label: 'Inactif',
    color: 'gray',
    icon: 'times-circle',
    description: 'Module inactif pour cette campagne'
  },
  disabled: {
    label: 'Désactivé',
    color: 'red',
    icon: 'ban',
    description: 'Module désactivé pour cette campagne'
  },
  pending: {
    label: 'En attente',
    color: 'orange',
    icon: 'clock',
    description: 'Module en attente d\'activation'
  }
};

// Fonction utilitaire pour vérifier si un module est visible
export function isModuleVisible(moduleId: string): boolean {
  if (ACTIVE_CONFIG.environment === 'full') {
    return true; // Tous les modules sont visibles
  }
  
  return ACTIVE_CONFIG.visibleModules.includes(moduleId);
}

// Fonction utilitaire pour obtenir la liste des modules visibles
export function getVisibleModules(): string[] {
  if (ACTIVE_CONFIG.environment === 'full') {
    return []; // Retourne un tableau vide pour indiquer que tous les modules sont visibles
  }
  
  return ACTIVE_CONFIG.visibleModules;
}

// Fonction utilitaire pour vérifier si un module est actif
export function isModuleActive(moduleId: string): boolean {
  // Pour l'environnement FULL, on peut avoir des modules inactifs
  if (ACTIVE_CONFIG.environment === 'full') {
    // Ici on pourrait faire un appel API pour vérifier le statut
    return true; // Par défaut actif
  }
  
  // Pour les autres environnements, si le module est visible, il est actif
  return isModuleVisible(moduleId);
}

// Fonction utilitaire pour obtenir le statut de campagne d'un module
export function getModuleCampaignStatus(moduleId: string): 'active' | 'inactive' | 'disabled' | 'pending' {
  if (ACTIVE_CONFIG.environment === 'full') {
    // Ici on pourrait faire un appel API pour obtenir le statut réel
    return 'active'; // Par défaut actif
  }
  
  // Pour les autres environnements, si le module est visible, il est actif
  return isModuleVisible(moduleId) ? 'active' : 'inactive';
} 