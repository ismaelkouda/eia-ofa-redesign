# Mapping des Modules d'Administration - Dashboard

## Vue d'ensemble

Ce document décrit les améliorations apportées au service `ApplicationService` et au composant `DashboardComponent` pour gérer correctement la catégorie "Administration" destinée aux utilisateurs avec le profil VCH, en respectant la structure de l'API Digital Space.

## Changements Apportés

### 1. Service ApplicationService

#### Filtrage par Visibilité des Catégories
- **Nouveau** : Filtrage des catégories selon la propriété `visible` au niveau de l'objet module dans l'API
- **Logique** : Seules les catégories avec `visible: true` sont affichées pour chaque profil
- **Mapping des clés** : `exercice_en_cours` → `Exercice en cours`, `historiques` → `Historiques`, `administration` → `Administration`

#### Extraction des Modules API
- **Amélioration** : Extraction complète des propriétés des modules depuis l'API
- **Routes** : Stockage des routes de l'API dans `settings.routes` pour utilisation future
- **Gestion des valeurs par défaut** : Valeurs par défaut pour `visible`, `active`, `campaign_status`

#### Applications par Défaut
- Ajout de 4 modules d'administration par défaut en cas d'erreur API :
  - **Gestion des Agents** (`agents`) : `/initialization/agents`
  - **Structures Organisationnelles** (`structures`) : `/initialization/structures`
  - **Reporting** (`reporting`) : `/reporting`
  - **Paramétrage Campagnes** (`campaign-parametrage`) : `/campaign/parametrage`

### 2. Composant DashboardComponent

#### Navigation Intelligente
- **Priorité API** : Utilisation des routes de l'API en priorité
- **Route active** : Sélection de la première route avec `active: true`
- **Fallback** : Utilisation du mapping par défaut si aucune route API n'est trouvée

#### Mapping des Routes API
- **Modules d'administration réels** :
  - `referentiel-agents-capital-humain` → `/agents`
  - `reporting` → `/reporting/campaign-execution`
  - `referentiel-campagne` → `/campaign/parametrage`
  - `postes-competences` → `/positions/create`
  - `entites-organisationnelles` → `/entities/list`
  - `parametres-securite` → `/parametres-securite/users`

#### Catégories Supportées
- **Exercice en cours** : Modules pour les agents (EIA, API) - visible selon l'API
- **Historiques** : Modules de consultation pour les agents - visible selon l'API
- **Administration** : Modules de gestion pour les VCH - visible selon l'API

### 3. Icônes SVG

#### Nouvelles Icônes Créées
- `users.svg` : Gestion des agents
- `sitemap.svg` : Structures organisationnelles
- `bar-chart-2.svg` : Reporting
- `settings.svg` : Paramétrage

## Structure des Modules d'Administration

### Modules d'Administration (API)
```
/agents                    # Référentiel Agents / Capital Humain
/reporting/campaign-execution       # Reporting - Suivi exécution
/reporting/objectives-declination   # Reporting - Déclinaison objectifs
/reporting/contributive            # Reporting - Contributif (EIA/API)
/reporting/execution               # Reporting - Exécution
/reporting/reminders               # Reporting - Suivi de relances
/extractions                       # Reporting - Extractions
/campaign/parametrage             # Référentiel Campagne
/positions/create                  # Postes & Compétences - Création
/positions/skills-assignment       # Postes & Compétences - Affectation
/skills/create                     # Postes & Compétences - Compétences
/positions/entity-assignment       # Postes & Compétences - Entités
/entities/list                     # Entités Organisationnelles - Liste
/entities/hierarchy                # Entités Organisationnelles - Hiérarchie
/entities/position-links           # Entités Organisationnelles - Liens postes
/entities/org-chart                # Entités Organisationnelles - Organigramme
/parametres-securite/users                    # Paramètres & Sécurité - Utilisateurs
/parametres-securite/profiles                 # Paramètres & Sécurité - Profils
/parametres-securite/access-log               # Paramètres & Sécurité - Journal
```

### Modules de Fallback (Applications par Défaut)
```
/initialization/
├── agents                    # Gestion des agents
├── agents-entities          # Lien Agents-Entités
├── structures               # Structures organisationnelles
├── job-skills               # Compétences métier
├── agent-objectives         # Objectifs des agents
├── exercises                # Exercices
├── evaluation-tracking      # Suivi des évaluations
├── hierarchy-assignment     # Affectation hiérarchique
├── transferred-agents       # Agents transférés
└── interview-planner        # Planificateur d'entretiens
```

## Logique de Filtrage

### Visibilité des Catégories (Nouveau)
- **Contrôle API** : La visibilité des catégories est contrôlée par l'API via `modules[category].visible`
- **Profil Admin (VCH)** : Seules les catégories avec `visible: true` sont affichées
- **Profil Agent** : Seules les catégories avec `visible: true` sont affichées

### Visibilité des Modules
- **Contrôle API** : La visibilité des modules est contrôlée par `module.visible`
- **Filtrage profil** : Seuls les modules avec le bon profil sont affichés
- **Statuts de campagne** : Support des statuts `active`, `inactive`, `disabled`, `pending`

### Exemples de Filtrage

#### Profil Admin (VCH) - Environnement GRH
```json
{
  "modules": {
    "exercice_en_cours": { "visible": false, "items": [] },
    "historiques": { "visible": false, "items": [] },
    "administration": { "visible": true, "items": [...] }
  }
}
```
→ **Résultat** : Seule la catégorie "Administration" est visible

#### Profil Agent - Environnement EIA
```json
{
  "modules": {
    "exercice_en_cours": { "visible": true, "items": [...] },
    "historiques": { "visible": true, "items": [...] },
    "administration": { "visible": false, "items": [...] }
  }
}
```
→ **Résultat** : Seules les catégories "Exercice en cours" et "Historiques" sont visibles

## Utilisation

### Dans le Template HTML
```html
<!-- Administration Category - Visibilité contrôlée par l'API -->
<div class="category-section" *ngIf="applicationsByCategory['Administration']">
  <h3 class="category-title">Administration</h3>
  <div class="app-grid">
    <div class="app-item" *ngFor="let app of applicationsByCategory['Administration']">
      <!-- Affichage du module -->
    </div>
  </div>
</div>
```

### Dans le Composant
```typescript
// Chargement des applications par catégorie (avec filtrage API)
this.applicationService.getApplicationsByCategory(this.userProfile).subscribe(
  (appsByCategory) => {
    this.applicationsByCategory = appsByCategory;
  }
);

// Navigation intelligente (API en priorité, fallback en second)
openApplication(app: Application) {
  const defaultPath = this.getDefaultPathForModule(app.id);
  this.router.navigate([defaultPath]);
}
```

## Gestion des Erreurs

### Fallback en Cas d'Erreur API
- **Applications par défaut** : Utilisées si l'API échoue
- **Timeout de sécurité** : 5 secondes pour éviter les blocages
- **Logs détaillés** : Pour le débogage

### Navigation Intelligente
- **Priorité API** : Routes de l'API utilisées en premier
- **Route active** : Sélection de la route avec `active: true`
- **Fallback mapping** : Mapping par défaut si aucune route API

## Tests et Validation

### Scénarios de Test
1. **Profil Admin (VCH)** : Vérifier que seule la catégorie "Administration" est visible
2. **Profil Agent** : Vérifier que seules "Exercice en cours" et "Historiques" sont visibles
3. **Navigation API** : Vérifier que les routes de l'API sont utilisées
4. **Fallback** : Vérifier le mapping par défaut en cas d'erreur API

### Points de Validation
- [x] Filtrage correct des catégories selon `visible` de l'API
- [x] Navigation fonctionnelle vers les routes de l'API
- [x] Gestion des erreurs et fallback
- [x] Performance du chargement des applications
- [x] Responsive design des modules d'administration

## Maintenance

### Ajout de Nouveaux Modules
1. Ajouter le module dans l'API avec ses routes
2. Ajouter le mapping de fallback dans `getDefaultPathForModule()`
3. Créer l'icône SVG correspondante
4. Mettre à jour la documentation

### Modification des Routes
1. Modifier les routes dans l'API
2. Mettre à jour le mapping de fallback si nécessaire
3. Tester la navigation
4. Mettre à jour la documentation

## Conclusion

L'implémentation du mapping des modules d'administration respecte maintenant complètement la structure de l'API Digital Space. La visibilité des catégories est contrôlée par l'API, et la navigation utilise en priorité les routes définies dans l'API avec un fallback robuste. Cette approche garantit une expérience utilisateur cohérente et maintenable.
