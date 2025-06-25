# Tests Unitaires - Angular 18 Application

Ce document décrit les tests unitaires implémentés pour l'application Angular 18.

## Structure des Tests

Les tests unitaires ont été organisés selon l'architecture de l'application :

### 1. Tests des Composants

#### AppComponent (`src/app/app.component.spec.ts`)
- Test de création du composant
- Test de configuration de la langue par défaut (français)
- Test de détection des appareils mobiles
- Test de navigation vers la page mobile-not-supported
- Test de gestion du redimensionnement de fenêtre

#### ConfirmDialogComponent (`src/app/presenter/components/confirm-dialog/confirm-dialog.component.spec.ts`)
- Test de création du composant
- Test des valeurs par défaut
- Test d'émission d'événement lors de la confirmation
- Test de gestion de l'annulation
- Test avec des valeurs personnalisées
- Test de gestion des erreurs SweetAlert2

#### TableComponent (`src/app/presenter/components/table/table.component.spec.ts`)
- Test de création et initialisation
- Test de pagination
- Test de filtrage des données
- Test de gestion des événements (clic, sélection)
- Test de formatage des valeurs
- Test de gestion des objets imbriqués
- Test de détection des routes spéciales
- Test de gestion des agents planifiés

### 2. Tests des Services

#### StorageService (`src/app/core/services/storage.service.spec.ts`)
- Test de création du service
- Test de stockage de données
- Test de récupération de données
- Test de mise à jour de données
- Test de suppression de données
- Test de nettoyage complet
- Test de gestion des erreurs

#### NotificationService (`src/app/core/services/notification.service.spec.ts`)
- Test de création du service
- Test de configuration Notyf
- Test d'affichage des notifications de succès
- Test d'affichage des notifications d'erreur
- Test de gestion des messages vides/nuls
- Test de notifications multiples

#### AuthInterceptor (`src/app/core/services/auth.interceptor.spec.ts`)
- Test d'ajout du header d'autorisation
- Test de gestion des erreurs HTTP (401, 422, 400, 404, 500, 502, 503)
- Test de navigation automatique selon le type d'erreur
- Test d'affichage des notifications d'erreur
- Test de gestion des erreurs non gérées

### 3. Tests des Cas d'Usage (Use Cases)

#### SignInUseCase (`src/app/application/use-cases/auth/sign-in.usecase.spec.ts`)
- Test de connexion réussie
- Test de gestion des erreurs de connexion
- Test avec des payloads vides
- Test avec des caractères spéciaux
- Test de gestion des erreurs réseau

#### SignOutUseCase (`src/app/application/use-cases/auth/sign-out.usecase.spec.ts`)
- Test de déconnexion réussie
- Test de gestion des erreurs de déconnexion
- Test de gestion des erreurs réseau

#### ForgotPasswordUseCase (`src/app/application/use-cases/auth/forgot-password.usecase.spec.ts`)
- Test de demande de réinitialisation réussie
- Test de gestion des utilisateurs inexistants
- Test avec des usernames vides
- Test avec des formats d'email invalides
- Test de gestion des erreurs réseau et serveur

## Configuration des Tests

### Karma Configuration (`karma.conf.js`)
- Configuration pour Jasmine
- Support de la couverture de code (80% minimum)
- Lanceur Chrome headless pour CI/CD
- Rapports HTML, texte et LCOV

### Couverture de Code
Les tests visent une couverture minimale de 80% pour :
- Statements (instructions)
- Branches (conditions)
- Functions (fonctions)
- Lines (lignes)

## Exécution des Tests

### Installation des dépendances
```bash
npm install
```

### Exécution des tests en mode watch
```bash
npm test
```

### Exécution des tests une seule fois
```bash
npm run test:single
```

### Exécution des tests avec couverture
```bash
npm run test:coverage
```

### Exécution des tests en mode headless (CI/CD)
```bash
npm run test:ci
```

## Bonnes Pratiques Implémentées

### 1. Isolation des Tests
- Utilisation de mocks pour les dépendances externes
- Configuration TestBed pour chaque test
- Nettoyage après chaque test

### 2. Nommage Descriptif
- Noms de tests explicites décrivant le comportement attendu
- Organisation logique des suites de tests
- Séparation claire des cas de test

### 3. Gestion des Erreurs
- Tests des cas d'erreur et d'exception
- Vérification des messages d'erreur appropriés
- Test de la robustesse des composants

### 4. Mocking Approprié
- Mock des services externes (IndexedDB, SweetAlert2, Notyf)
- Mock des dépendances Angular (Router, ChangeDetectorRef)
- Simulation des réponses HTTP

### 5. Tests Asynchrones
- Utilisation correcte des callbacks `done()`
- Gestion des Observables avec `subscribe()`
- Test des promesses avec `async/await`

## Extensions Futures

### Tests à Ajouter
1. **Tests d'Intégration** : Tests des interactions entre composants
2. **Tests E2E** : Tests de bout en bout avec Cypress ou Playwright
3. **Tests de Performance** : Tests de performance des composants
4. **Tests d'Accessibilité** : Tests d'accessibilité WCAG

### Améliorations Possibles
1. **Tests de Mutation** : Utilisation de Stryker pour les tests de mutation
2. **Tests Visuels** : Tests de régression visuelle
3. **Tests de Sécurité** : Tests de vulnérabilités de sécurité
4. **Tests de Compatibilité** : Tests sur différents navigateurs

## Maintenance

### Ajout de Nouveaux Tests
1. Créer le fichier `.spec.ts` à côté du fichier source
2. Suivre la convention de nommage existante
3. Implémenter les tests selon les patterns établis
4. Vérifier la couverture de code

### Mise à Jour des Tests
1. Mettre à jour les mocks lors de changements d'API
2. Adapter les tests lors de refactoring
3. Maintenir la cohérence avec les nouvelles fonctionnalités

### Debugging des Tests
1. Utiliser `fdescribe()` et `fit()` pour isoler les tests
2. Utiliser `console.log()` dans les tests pour le debugging
3. Vérifier les mocks et les dépendances injectées 