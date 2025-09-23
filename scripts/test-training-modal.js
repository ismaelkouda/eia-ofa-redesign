/**
 * Script de test pour vérifier le fonctionnement du modal de formation
 * Ce script peut être exécuté dans la console du navigateur pour tester l'ouverture du modal
 */

// Fonction de test pour simuler l'ouverture du modal
function testTrainingModal() {
  console.log('=== Test du Modal de Formation ===');
  
  // Données de test simulées
  const testData = {
    id: 'test-123',
    trainingDemandId: 'test-123',
    eiaNumber: 'EIA001',
    typeSheet: 'normal',
    trainingTitle: 'Formation Test',
    motivation: 'Test de motivation',
    trainingType: 'formation-generale',
    trainingDomain: 'domaine-test',
    urgency: 'priority1',
    desiredPeriod: 'q1',
    desiredLocation: 'sir',
    duration: 5,
    evaluationPeriod: 'immediate',
    budget: 'imputation',
    effectivenessMeasure: 'Test d\'efficacité',
    demander: {
      employeeId: 'EMP001',
      lastName: 'Dupont',
      firstName: 'Jean',
      positionString: 'Développeur',
      email: 'jean.dupont@example.com'
    },
    beneficiary: {
      employeeId: 'EMP001',
      lastName: 'Dupont',
      firstName: 'Jean',
      positionString: 'Développeur',
      email: 'jean.dupont@example.com'
    }
  };
  
  console.log('Données de test:', testData);
  
  // Vérifier que le service est disponible
  if (typeof window.ng !== 'undefined') {
    console.log('Angular est disponible');
    
    // Essayer d'accéder au service
    try {
      const injector = window.ng.getInjector();
      const modalService = injector.get('TrainingRequestModalService');
      console.log('Service TrainingRequestModalService trouvé:', modalService);
      
      // Tester l'ouverture du modal
      modalService.openViewModal(testData).subscribe({
        next: (result) => {
          console.log('Modal fermé avec résultat:', result);
        },
        error: (error) => {
          console.error('Erreur lors de l\'ouverture du modal:', error);
        }
      });
      
    } catch (error) {
      console.error('Erreur lors de l\'accès au service:', error);
    }
  } else {
    console.log('Angular n\'est pas disponible dans la console');
  }
}

// Fonction pour vérifier les logs dans la console
function checkConsoleLogs() {
  console.log('=== Vérification des Logs ===');
  console.log('Vérifiez les logs suivants dans la console :');
  console.log('1. "Payload pour getTrainingDemandDetails"');
  console.log('2. "Réponse de getTrainingDemandDetails"');
  console.log('3. "Données passées au modal"');
  console.log('4. "Données reçues dans openViewModal"');
  console.log('5. "Configuration du modal"');
  console.log('6. "Ouverture du modal avec les données"');
  console.log('7. "Modal ouvert avec succès"');
  console.log('8. "Données assignées au modal"');
}

// Instructions d'utilisation
console.log('=== Instructions d\'utilisation ===');
console.log('1. Ouvrez la console du navigateur (F12)');
console.log('2. Exécutez: testTrainingModal()');
console.log('3. Vérifiez les logs avec: checkConsoleLogs()');
console.log('4. Cliquez sur le bouton "Visualiser" d\'une formation');
console.log('5. Observez les logs dans la console pour identifier le problème');

// Exporter les fonctions pour utilisation
window.testTrainingModal = testTrainingModal;
window.checkConsoleLogs = checkConsoleLogs;
