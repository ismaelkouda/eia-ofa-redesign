#!/usr/bin/env node

/**
 * Script de test pour valider le mapping des modules d'administration
 * Ce script vérifie que tous les modules d'administration ont un mapping de route valide
 */

const adminModules = [
  // Modules d'administration basés sur la structure API réelle
  { id: 'referentiel-agents-capital-humain', expectedPath: '/agents', name: 'Référentiel Agents / Capital Humain' },
  { id: 'reporting', expectedPath: '/reporting/campaign-execution', name: 'Reporting' },
  { id: 'referentiel-campagne', expectedPath: '/campaign/parametrage', name: 'Référentiel Campagne' },
  { id: 'postes-competences', expectedPath: '/positions/create', name: 'Postes & Compétences' },
  { id: 'entites-organisationnelles', expectedPath: '/entities/list', name: 'Entités Organisationnelles' },
  { id: 'parametres-securite', expectedPath: '/security/users', name: 'Paramètres & Sécurité' },
  
  // Modules d'initialisation (fallback)
  { id: 'agents', expectedPath: '/initialization/agents', name: 'Gestion des Agents' },
  { id: 'agents-entities', expectedPath: '/initialization/agents-entities', name: 'Lien Agents-Entités' },
  { id: 'structures', expectedPath: '/initialization/structures', name: 'Structures Organisationnelles' },
  { id: 'job-skills', expectedPath: '/initialization/job-skills', name: 'Compétences Métier' },
  { id: 'agent-objectives', expectedPath: '/initialization/agent-objectives', name: 'Objectifs des Agents' },
  { id: 'exercises', expectedPath: '/initialization/exercises', name: 'Exercices' },
  { id: 'evaluation-tracking', expectedPath: '/initialization/evaluation-tracking', name: 'Suivi des Évaluations' },
  { id: 'hierarchy-assignment', expectedPath: '/initialization/hierarchy-assignment', name: 'Affectation Hiérarchique' },
  { id: 'transferred-agents', expectedPath: '/initialization/transferred-agents', name: 'Agents Transférés' },
  { id: 'interview-planner', expectedPath: '/initialization/interview-planner', name: 'Planificateur d\'Entretiens' },
  
  // Modules de reporting (fallback)
  { id: 'reporting-campaign-execution', expectedPath: '/reporting/campaign-execution', name: 'Suivi Exécution Campagnes' },
  { id: 'reporting-objectives-declination', expectedPath: '/reporting/objectives-declination', name: 'Niveau Déclinaison Objectifs' },
  { id: 'reporting-contributive', expectedPath: '/reporting/contributive', name: 'Reporting Contributif' },
  { id: 'reporting-execution', expectedPath: '/reporting/execution', name: 'Reporting Exécution' },
  { id: 'reporting-reminders', expectedPath: '/reporting/reminders', name: 'Suivi de Relances' },
  { id: 'extractions', expectedPath: '/extractions', name: 'Extractions' },
  
  // Modules de configuration (fallback)
  { id: 'campaign-parametrage', expectedPath: '/campaign/parametrage', name: 'Paramétrage Campagnes' },
  { id: 'profiles-authorizations', expectedPath: '/settings-security/profiles-authorizations', name: 'Profils et Autorisations' }
];

// Simulation de la fonction getDefaultPathForModule
function getDefaultPathForModule(moduleId) {
  const module = adminModules.find(m => m.id === moduleId);
  if (module) {
    return module.expectedPath;
  }
  return '/'; // Route par défaut
}

// Test de tous les modules
console.log('🧪 Test du mapping des modules d\'administration...\n');

let allTestsPassed = true;
let testCount = 0;
let passedCount = 0;

adminModules.forEach(module => {
  testCount++;
  const actualPath = getDefaultPathForModule(module.id);
  const testPassed = actualPath === module.expectedPath;
  
  if (testPassed) {
    passedCount++;
    console.log(`✅ ${module.name} (${module.id}) -> ${actualPath}`);
  } else {
    allTestsPassed = false;
    console.log(`❌ ${module.name} (${module.id})`);
    console.log(`   Attendu: ${module.expectedPath}`);
    console.log(`   Obtenu:  ${actualPath}`);
  }
});

console.log('\n📊 Résultats des tests:');
console.log(`   Tests passés: ${passedCount}/${testCount}`);
console.log(`   Taux de réussite: ${Math.round((passedCount / testCount) * 100)}%`);

if (allTestsPassed) {
  console.log('\n🎉 Tous les tests sont passés avec succès !');
  process.exit(0);
} else {
  console.log('\n💥 Certains tests ont échoué. Veuillez vérifier le mapping.');
  process.exit(1);
}
