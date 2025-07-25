# Configuration de l'environnement de déploiement

## Vue d'ensemble

Cette application supporte deux environnements de déploiement :

1. **Environnement SIR** : Déploiement sur le serveur SIR avec seulement les modules EIA
2. **Environnement complet** : Déploiement avec tous les modules disponibles

## Configuration

### Fichier de configuration

Le fichier principal de configuration se trouve dans :
```
src/app/core/constants/environment-config.ts
```

### Modules visibles par environnement

#### Environnement SIR (déploiement SIR)
- **EIA Mi-Parcours** (Exercice en cours)
- **EIA Annuelle** (Exercice en cours)
- **Mes EIA** (Historiques)
- **Mon DataBook** (Historiques)
- **Mes formations** (Historiques)
- **Mes feedback** (Historiques)

#### Environnement complet
- Tous les modules sont visibles

## Comment changer l'environnement

### Pour le déploiement SIR
Dans le fichier `src/app/core/constants/environment-config.ts`, modifier :

```typescript
// Configuration active (à modifier selon l'environnement de déploiement)
export const ACTIVE_CONFIG: EnvironmentConfig = SIR_CONFIG;
```

### Pour l'environnement complet
Dans le fichier `src/app/core/constants/environment-config.ts`, modifier :

```typescript
// Configuration active (à modifier selon l'environnement de déploiement)
export const ACTIVE_CONFIG: EnvironmentConfig = FULL_CONFIG;
```

## Fonctionnement

1. **Initialisation** : Au démarrage de l'application, le service `ApplicationService` initialise automatiquement la visibilité des modules selon la configuration active.

2. **Filtrage** : Les méthodes `getApplicationsForProfile()` et `getApplicationsByCategory()` filtrent automatiquement les modules selon leur propriété `visible`.

3. **Interface utilisateur** : Seuls les modules visibles sont affichés dans le dashboard et les menus.

## Avantages de cette approche

- **Flexibilité** : Changement d'environnement par simple modification d'une constante
- **Sécurité** : Les modules masqués ne sont pas accessibles via l'interface
- **Maintenance** : Tous les modules restent dans le code, facilitant la maintenance
- **Déploiement** : Pas besoin de branches séparées pour différents environnements

## Notes importantes

- Les modules masqués ne sont pas supprimés du code, seulement filtrés à l'affichage
- La configuration est appliquée au démarrage de l'application
- Pour changer l'environnement, il faut redémarrer l'application
- Tous les mappings de routes et de menus restent intacts pour éviter les erreurs

## Déploiement

### Pour le serveur SIR
1. Modifier `ACTIVE_CONFIG` pour utiliser `SIR_CONFIG`
2. Déployer l'application
3. Seuls les modules EIA seront visibles

### Pour l'environnement complet
1. Modifier `ACTIVE_CONFIG` pour utiliser `FULL_CONFIG`
2. Déployer l'application
3. Tous les modules seront visibles 