/**
 * Configuration de l'environnement de déploiement
 * 
 * Cette configuration permet de contrôler quels modules sont visibles
 * selon l'environnement de déploiement (SIR vs complet)
 */

export interface EnvironmentConfig {
  // Type d'environnement
  environment: 'sir' | 'full';
  
  // Modules visibles pour l'environnement SIR
  sirModules: string[];
  
  // Description de l'environnement
  description: string;
}

// Configuration pour l'environnement SIR (déploiement sur serveur SIR)
export const SIR_CONFIG: EnvironmentConfig = {
  environment: 'sir',
  sirModules: [
    'eia-mi-parcours',      // EIA Mi-Parcours
    'eia-annuelle',         // EIA Annuelle
    'mon-databook',         // Mon DataBook
    'mes-eia',              // Mes EIA
    'mes-formations',       // Mes formations
    'mes-feedback'          // Mes feedback
  ],
  description: 'Environnement SIR - Modules EIA uniquement'
};

// Configuration pour l'environnement complet
export const FULL_CONFIG: EnvironmentConfig = {
  environment: 'full',
  sirModules: [], // Tous les modules sont visibles
  description: 'Environnement complet - Tous les modules'
};

// Configuration active (à modifier selon l'environnement de déploiement)
export const ACTIVE_CONFIG: EnvironmentConfig = SIR_CONFIG;

// Fonction utilitaire pour vérifier si un module est visible
export function isModuleVisible(moduleId: string): boolean {
  if (ACTIVE_CONFIG.environment === 'full') {
    return true; // Tous les modules sont visibles
  }
  
  return ACTIVE_CONFIG.sirModules.includes(moduleId);
}

// Fonction utilitaire pour obtenir la liste des modules visibles
export function getVisibleModules(): string[] {
  if (ACTIVE_CONFIG.environment === 'full') {
    return []; // Retourne un tableau vide pour indiquer que tous les modules sont visibles
  }
  
  return ACTIVE_CONFIG.sirModules;
} 