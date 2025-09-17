// Script de débogage pour tester la génération PDF
// À exécuter dans la console du navigateur

// 1. Test avec données forcées (devrait fonctionner)
console.log('🧪 Test 1: Données forcées');
const forcedData = {
  objectives: [
    {
      code: "COM-DIR-2025-023",
      description: "Test Objective 1",
      cible: "Test Target 1",
      indicateur: "Test Indicator 1",
      echeance: "2025-12-31",
      statut: "initialized",
      objectiveCode: "COM-DIR-2025-023",
      target: "Test Target 1",
      indicator: "Test Indicator 1",
      deadline: "2025-12-31",
      status: "initialized",
      axisId: "COMMERCIAL"
    },
    {
      code: "COM-SIR-2025-019",
      description: "Optimiser le Stock mensuel de brut",
      cible: "≤ 140 kt",
      indicateur: "Stock moyen mensuel (kt)",
      echeance: "2025-12-31",
      statut: "initialized",
      objectiveCode: "COM-SIR-2025-019",
      target: "≤ 140 kt",
      indicator: "Stock moyen mensuel (kt)",
      deadline: "2025-12-31",
      status: "initialized",
      axisId: "SIR"
    }
  ],
  nom: "TIOTIOHO",
  prenoms: "SORO",
  matricule: "1561",
  structure: "DIRECTION GENERALE",
  poste: "Directeur Général",
  categorie: "N/A",
  year: "2025",
  "document-date": new Date().toLocaleDateString('fr-FR')
};

// 2. Test avec structure API exacte
console.log('🧪 Test 2: Structure API exacte');
const apiData = {
  "error": false,
  "statusCode": 200,
  "message": "Successfully",
  "data": {
    "total": 35,
    "count": 35,
    "perPage": 50,
    "currentPage": 1,
    "lastPage": 1,
    "data": [
      {
        "objectiveCode": "COM-DIR-2025-023",
        "description": "Objective for 0",
        "target": "Target for 0",
        "indicator": "Indicator for 0",
        "deadline": "2025-12-31",
        "status": "initialized",
        "isSimulated": null,
        "updatedAt": "2025-09-16 18:22:56"
      },
      {
        "objectiveCode": "COM-SIR-2025-019",
        "description": "Optimiser le Stock mensuel de brut",
        "target": "≤ 140 kt",
        "indicator": "Stock moyen mensuel (kt)",
        "deadline": "2025-12-31",
        "status": "initialized",
        "isSimulated": null,
        "updatedAt": "2025-09-16 18:22:56"
      }
    ]
  },
  nom: "TIOTIOHO",
  prenoms: "SORO",
  matricule: "1561",
  structure: "DIRECTION GENERALE",
  poste: "Directeur Général",
  categorie: "N/A",
  year: "2025",
  "document-date": new Date().toLocaleDateString('fr-FR')
};

// Instructions d'utilisation
console.log(`
🔧 INSTRUCTIONS DE TEST:

1. Ouvrez la console du navigateur (F12)
2. Copiez et collez ce script
3. Exécutez les tests suivants:

// Test 1: Données forcées (devrait fonctionner)
window.testForcedData = forcedData;
// Puis dans votre composant: await this.pdfService.generatePdfWithAutoTable(window.testForcedData);

// Test 2: Structure API exacte
window.testApiData = apiData;
// Puis dans votre composant: await this.pdfService.generateObjectivesPdf(window.testApiData);

4. Vérifiez les logs dans la console pour voir où le problème se situe
`);

// Exposer les données globalement pour les tests
window.testForcedData = forcedData;
window.testApiData = apiData;

console.log('✅ Données de test exposées globalement: window.testForcedData et window.testApiData');
