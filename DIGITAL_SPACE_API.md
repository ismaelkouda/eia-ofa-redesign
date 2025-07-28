# API Digital Space - Implémentation

## Vue d'ensemble

L'API `/auth/v1.0/digital-space` a été implémentée pour rendre dynamique l'affichage des modules dans le dashboard. Cette implémentation respecte l'architecture Clean Architecture avec les couches entité, repository, et use case.

## Structure des fichiers

### 1. Entités (Domain Layer)
- `src/app/domain/entities/digital-space.entity.ts`
  - `DigitalSpaceModule` : Interface pour un module de l'espace digital
  - `DigitalSpaceResponse` : Interface pour la réponse de l'API

### 2. Repository (Data Layer)
- `src/app/domain/services/digital-space.repository.ts` : Interface du repository
- `src/app/data/repositories/digital-space.repository.impl.ts` : Implémentation du repository
- `src/app/core/tokens/digital-space-repository.token.ts` : Token d'injection

### 3. Use Case (Application Layer)
- `src/app/application/use-cases/dashboard/get-digital-space.usecase.ts` : Use case pour récupérer l'espace digital

### 4. Endpoints (Core Layer)
- `src/app/core/constants/modules/dashboard/dashboard.endpoints.ts` : Constantes des endpoints

### 5. Service (Presenter Layer)
- `src/app/presenter/pages/admin/dashboard/data-access/services/dashboard.service.ts` : Service mis à jour pour utiliser l'API dynamique

## Format de l'API

### Endpoint
```
GET /auth/v1.0/digital-space
```

### Réponse attendue
```json
{
  "error": false,
  "statusCode": 200,
  "message": "Successfully",
  "data": {
    "environment": "eia",
    "modules": {
      "exercice_en_cours": {
        "title": "Exercice en cours",
        "visible": true,
        "items": [
          {
            "id": "eia-mi-parcours",
            "name": "EIA Mi-Parcours",
            "icon": "assets/icons/eia-mi-parcours.svg",
            "description": "Entretiens individuels annuels mi-parcours",
            "category": "Exercice",
            "profiles": ["agent"],
            "visible": true,
            "active": true,
            "campaign_status": "active",
            "routes": [
              {
                "path": "/halfway-campaign/eia/me",
                "title": "Moi",
                "type": "link",
                "component": "MeHalfwayEiaComponent",
                "active": true
              }
            ]
          }
        ]
      },
      "historiques": {
        "title": "Historiques",
        "visible": true,
        "items": [...]
      },
      "administration": {
        "title": "Administration",
        "visible": false,
        "items": [...]
      }
    },
    "environment_config": {
      "eia": {
        "name": "Environnement EIA",
        "description": "Modules EIA uniquement",
        "visible_modules": ["eia-mi-parcours", "eia-annuelle"],
        "visible_categories": ["Exercice", "Historique"]
      }
    },
    "campaign_status": {
      "active": {
        "label": "Actif",
        "color": "green",
        "icon": "check-circle",
        "description": "Module actif pour cette campagne"
      }
    },
    "profiles": {
      "agent": {
        "name": "Agent",
        "permissions": ["read", "write"],
        "environments": ["eia", "api", "full"]
      }
    }
  }
}
```

## Fonctionnalités

### 1. Chargement dynamique
- Les modules sont chargés depuis l'API au démarrage de l'application
- En cas d'erreur, des modules par défaut sont affichés

### 2. Filtrage par profil
- Les modules sont filtrés selon le profil utilisateur (agent/vch)
- Seuls les modules visibles et actifs sont affichés

### 3. Gestion des statuts
- Support des statuts de campagne : active, inactive, disabled, pending
- Affichage conditionnel des indicateurs de statut

### 4. Catégorisation
- Les modules sont groupés par catégorie
- Support des catégories : Exercice en cours, Historiques, Administration

## Configuration

### Providers
Le repository est configuré dans :
- `src/app/data/data.module.ts` : Configuration globale
- `src/app/presenter/pages/admin/dashboard/ui/dashboard.component.ts` : Configuration locale du composant

### Injection de dépendances
```typescript
// Dans le composant
providers: [
  { provide: DIGITAL_SPACE_REPOSITORY, useClass: DigitalSpaceRepositoryImpl }
]

// Dans le service
constructor(
  private getDigitalSpaceUseCase: GetDigitalSpaceUseCase
) {}
```

## Utilisation

### Dans le service dashboard
```typescript
// Chargement automatique au démarrage
private loadDigitalSpaceData(): void {
  this.getDigitalSpaceUseCase.execute().subscribe({
    next: (data) => {
      this.applications = data.modules.map(module => ({
        // Transformation des données
      }));
    },
    error: (error) => {
      // Gestion d'erreur avec fallback
    }
  });
}
```

### Dans le composant
```typescript
// Utilisation normale via le service
this.applicationService.getApplicationsByCategory(this.userProfile).subscribe(
  (appsByCategory) => {
    this.applicationsByCategory = appsByCategory;
  }
);
```

## Migration

### Avant (statique)
- Modules codés en dur dans le service
- Configuration via environment-config.ts
- Pas de flexibilité pour les changements

### Après (dynamique)
- Modules chargés depuis l'API
- Configuration centralisée côté serveur
- Flexibilité maximale pour les changements

## Avantages

1. **Flexibilité** : Les modules peuvent être modifiés sans redéploiement
2. **Personnalisation** : Chaque utilisateur peut voir des modules différents
3. **Maintenabilité** : Configuration centralisée côté serveur
4. **Évolutivité** : Facile d'ajouter de nouveaux modules
5. **Robustesse** : Fallback en cas d'erreur API 