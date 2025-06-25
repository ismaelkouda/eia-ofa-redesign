# Guide des Tests Unitaires

## Tests Implémentés

### Composants
- **AppComponent** : Tests de navigation mobile, langue, redimensionnement
- **ConfirmDialogComponent** : Tests de dialogue de confirmation avec SweetAlert2
- **TableComponent** : Tests de pagination, filtrage, actions

### Services
- **StorageService** : Tests de stockage IndexedDB
- **NotificationService** : Tests de notifications Notyf
- **AuthInterceptor** : Tests de gestion des erreurs HTTP

### Use Cases
- **SignInUseCase** : Tests de connexion
- **SignOutUseCase** : Tests de déconnexion
- **ForgotPasswordUseCase** : Tests de réinitialisation de mot de passe

## Exécution

```bash
# Tests en mode watch
npm test

# Tests avec couverture
npm run test:coverage

# Tests en mode CI
npm run test:ci
```

## Couverture Cible
- Statements: 80%
- Branches: 80%
- Functions: 80%
- Lines: 80%

## Bonnes Pratiques
- Mocks pour dépendances externes
- Tests asynchrones avec `done()`
- Gestion des erreurs
- Noms de tests descriptifs 