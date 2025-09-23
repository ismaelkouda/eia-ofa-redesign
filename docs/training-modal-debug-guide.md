# Guide de Débogage - Modal de Formation

## Problème
Le modal de visualisation des formations ne s'ouvre pas quand on clique sur le bouton "Visualiser".

## Solutions Implémentées

### 1. Amélioration des Logs de Débogage
- Ajout de logs détaillés dans les composants `eia-formations-autres` et `eia-formations-competences`
- Ajout de logs dans le service `TrainingRequestModalService`
- Vérification des données à chaque étape du processus

### 2. Gestion d'Erreurs Améliorée
- Vérification de la présence des données dans la réponse API
- Messages d'erreur plus explicites
- Gestion des cas où les données sont manquantes

### 3. Validation des Données
- Vérification de l'existence de l'ID de formation
- Validation de la structure des données passées au modal
- Mapping correct des données entre l'API et le modal

## Étapes de Débogage

### 1. Ouvrir la Console du Navigateur
- Appuyer sur F12
- Aller dans l'onglet "Console"

### 2. Tester l'Ouverture du Modal
- Cliquer sur le bouton "Visualiser" d'une formation
- Observer les logs dans la console

### 3. Logs Attendus
```
Payload pour getTrainingDemandDetails: {eiaNumber: "...", trainingDemandId: "...", demandType: "..."}
Réponse de getTrainingDemandDetails: {data: {...}}
Données passées au modal: {...}
Données reçues dans openViewModal: {...}
Configuration du modal: {...}
Ouverture du modal avec les données: {...}
Modal ouvert avec succès: NgbModalRef {...}
Données assignées au modal: {...}
```

### 4. Problèmes Possibles et Solutions

#### Problème: "Aucun ID trouvé pour la visualisation"
**Cause:** L'ID de formation n'est pas présent dans les données
**Solution:** Vérifier que les données de formation contiennent un ID valide

#### Problème: "Réponse vide ou invalide"
**Cause:** L'API ne retourne pas de données
**Solution:** Vérifier la connexion à l'API et les paramètres de la requête

#### Problème: "Erreur lors de l'ouverture du modal"
**Cause:** Problème dans le service de modal
**Solution:** Vérifier que le composant modal est correctement importé

#### Problème: Modal ne s'affiche pas
**Cause:** Problème de CSS ou de configuration
**Solution:** Vérifier que le modal est correctement configuré avec `fullscreen: true`

## Script de Test

Un script de test est disponible dans `scripts/test-training-modal.js` pour tester l'ouverture du modal.

### Utilisation du Script
1. Ouvrir la console du navigateur
2. Exécuter: `testTrainingModal()`
3. Vérifier les logs avec: `checkConsoleLogs()`

## Fichiers Modifiés

1. `src/app/shared/component/my-eia/formations/autres/eia-formations-autres.component.ts`
   - Amélioration de la méthode `viewFormation()`
   - Ajout de logs de débogage
   - Validation des données

2. `src/app/shared/component/my-eia/formations/competences/eia-formations-competences.component.ts`
   - Amélioration de la méthode `viewFormation()`
   - Ajout de logs de débogage
   - Validation des données

3. `src/app/presenter/components/modals/training-request/training-request-modal.service.ts`
   - Amélioration de la méthode `openViewModal()`
   - Amélioration de la méthode `openTrainingRequestModal()`
   - Ajout de logs de débogage
   - Gestion d'erreurs améliorée

## Prochaines Étapes

1. Tester l'ouverture du modal avec les logs ajoutés
2. Identifier le point exact où le problème se produit
3. Appliquer la correction spécifique selon le problème identifié
4. Retirer les logs de débogage une fois le problème résolu
