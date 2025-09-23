#!/usr/bin/env node

/**
 * Script de test pour valider la logique basée uniquement sur la propriété visible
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
        },
        {
          id: "reporting",
          name: "Reporting",
          category: "Administration",
          profiles: ["vch"],
          visible: true,
          active: false
        }
      ]
    }
  }
};

// Simulation de la logique de filtrage basée uniquement sur visible
function testVisibleOnlyFiltering(data) {
  // Simuler les applications extraites
  const allApps = [];
  
  // Extraire toutes les applications de l'API
  Object.values(data.modules).forEach((category) => {
    if (category.items && Array.isArray(category.items)) {
      category.items.forEach((module) => {
        allApps.push({
          id: module.id,
          name: module.name,
          category: module.category,
          profiles: module.profiles,
          visible: module.visible !== false,
          active: module.active !== false
        });
      });
    }
  });
  allApps.forEach(app => {
    
  });
  
  // Filtrer les applications visibles
  const visibleApps = allApps.filter(app => app.visible !== false);
  // Grouper par catégorie
  const groupedApps = visibleApps.reduce((acc, app) => {
    let category = app.category || 'Autre';
    if (category === 'Exercice') category = 'Exercice en cours';
    if (category === 'Historique') category = 'Historiques';
    if (category === 'admin' || category === 'Admin') category = 'Administration';
    
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(app);
    return acc;
  }, {});
  Object.keys(groupedApps).forEach(category => {
  });
  
  // Filtrer les catégories selon leur visibilité dans l'API
  const finalGroupedApps = {};
  
  Object.keys(groupedApps).forEach(categoryKey => {
    // Mapper la clé de catégorie vers la clé de l'API
    let apiCategoryKey = categoryKey;
    if (categoryKey === 'Exercice en cours') apiCategoryKey = 'exercice_en_cours';
    if (categoryKey === 'Historiques') apiCategoryKey = 'historiques';
    if (categoryKey === 'Administration') apiCategoryKey = 'administration';
    
    const apiCategory = data.modules[apiCategoryKey];
    
    // Vérifier uniquement si la catégorie est visible dans l'API
    const isVisibleInAPI = apiCategory && apiCategory.visible === true;
    if (isVisibleInAPI) {
      finalGroupedApps[categoryKey] = groupedApps[categoryKey];
    } else {
    }
  });
  Object.keys(finalGroupedApps).forEach(category => {
    finalGroupedApps[category].forEach(app => {
    });
  });
  
  return finalGroupedApps;
}

// Test
const result = testVisibleOnlyFiltering(testData);

// Validation
const hasAdministration = Object.keys(result).includes('Administration');
const adminAppsCount = result['Administration']?.length || 0;
if (hasAdministration && adminAppsCount > 0) {
  process.exit(0);
} else {
  process.exit(1);
}
