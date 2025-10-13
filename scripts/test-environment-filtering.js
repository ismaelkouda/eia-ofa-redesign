#!/usr/bin/env node

/**
 * Script de test pour valider la logique de filtrage par environnement
 */

// Données de test basées sur l'API fournie
const testData = {
  environment: "eia",
  modules: {
    exercice_en_cours: {
      title: "Exercice en cours",
      visible: false,
      items: []
    },
    historiques: {
      title: "Historiques",
      visible: false,
      items: []
    },
    administration: {
      title: "Administration",
      visible: true,
      items: [
        {
          id: "referentiel-agents-capital-humain",
          name: "Référentiel Agents / Capital Humain",
          category: "Administration",
          profiles: ["vch"],
          visible: true,
          active: false
        }
      ]
    }
  },
  environment_config: {
    eia: {
      visible_categories: ["Exercice", "Historique"]
    },
    grh: {
      visible_categories: ["Administration"]
    },
    full: {
      visible_categories: ["Exercice", "Historique", "Administration"]
    }
  },
  profiles: {
    vch: {
      environments: ["grh", "full"]
    }
  }
};

// Simulation de la logique de filtrage
function testEnvironmentFiltering(profile, data) {
  let currentEnvironment = data.environment;
  
  // Pour les utilisateurs VCH, forcer l'environnement approprié si nécessaire
  if (profile === 'vch') {
    const vchEnvironments = data.profiles?.vch?.environments || ['grh', 'full'];
    
    // Si l'environnement actuel ne permet pas l'accès à l'administration, essayer un autre environnement
    const environmentConfig = data.environment_config?.[currentEnvironment];
    const hasAdminAccess = environmentConfig?.visible_categories?.includes('Administration');
    if (!hasAdminAccess) {
      // Essayer d'abord 'full', puis 'grh'
      if (vchEnvironments.includes('full')) {
        currentEnvironment = 'full';
      } else if (vchEnvironments.includes('grh')) {
        currentEnvironment = 'grh';
      }
    }
  }
  
  const environmentConfig = data.environment_config?.[currentEnvironment];
  const visibleCategories = environmentConfig?.visible_categories || [];
  
  // Vérifier les catégories qui seraient affichées
  const categoriesToCheck = ['Exercice en cours', 'Historiques', 'Administration'];
  const visibleCategoriesFinal = [];
  
  categoriesToCheck.forEach(categoryKey => {
    // Mapper la clé de catégorie vers la clé de l'API
    let apiCategoryKey = categoryKey;
    if (categoryKey === 'Exercice en cours') apiCategoryKey = 'exercice_en_cours';
    if (categoryKey === 'Historiques') apiCategoryKey = 'historiques';
    if (categoryKey === 'Administration') apiCategoryKey = 'administration';
    
    const apiCategory = data.modules[apiCategoryKey];
    
    // Vérifier si la catégorie est visible dans l'API ET dans l'environnement
    const isVisibleInAPI = apiCategory && apiCategory.visible === true;
    const isVisibleInEnvironment = visibleCategories.includes(categoryKey) || 
                                 visibleCategories.includes(apiCategoryKey) ||
                                 visibleCategories.includes('Administration') && categoryKey === 'Administration';
    
    if (isVisibleInAPI && isVisibleInEnvironment) {
      visibleCategoriesFinal.push(categoryKey);
    }
  });

  return visibleCategoriesFinal;
}

// Tests
// Test 1: Profil VCH avec environnement EIA

const resultVCH = testEnvironmentFiltering('vch', testData);

// Test 2: Profil Agent avec environnement EIA

const resultAgent = testEnvironmentFiltering('agent', testData);

// Résumé
if (resultVCH.includes('Administration')) {
  process.exit(0);
} else {
  process.exit(1);
}
