# Implémentation des Modules Grafana pour EIA

## Vue d'ensemble

Cette implémentation ajoute deux nouveaux modules pour afficher les tableaux de bord Grafana dans les campagnes EIA (finale et mi-parcours) :

- **Suivi Evaluation** : Affiche le tableau de bord de suivi d'exécution
- **Contribution EIA** : Affiche le tableau de bord de suivi d'exécution par appréciation

## Structure des composants

### Composant partagé : `GrafanaIframeComponent`

**Localisation** : `src/app/shared/component/grafana-iframe/`

**Fonctionnalités** :
- Affichage d'iframe Grafana avec gestion d'erreurs
- Mode plein écran avec bouton d'agrandissement/réduction
- Chargement des liens depuis les données utilisateur
- Interface responsive et moderne
- Gestion des états de chargement et d'erreur

**Propriétés d'entrée** :
- `grafanaLinkKey` : Clé du lien Grafana dans les données utilisateur
- `title` : Titre affiché dans l'en-tête
- `icon` : Icône PrimeNG à afficher
- `headerColor` : Couleur de l'en-tête (format hex)

### Composants spécifiques

#### Campagne Finale
- `SuiviEvaluationComponent` : `/eia/suivi-evaluation`
- `ContributionEiaComponent` : `/eia/contribution-eia`

#### Campagne Mi-parcours
- `SuiviEvaluationHalfwayComponent` : `/eia/suivi-evaluation`
- `ContributionEiaHalfwayComponent` : `/eia/contribution-eia`

## Configuration des liens Grafana

Les liens Grafana sont stockés dans les données utilisateur sous la structure :

```json
{
  "user": {
    "grafanaLinks": {
      "SuiviExecution": "http://10.10.50.52:23000/d/dduet2cni2zuof/tb-suivi-execution-des-eia",
      "SuiviExecutionParAppreciation": "http://10.10.50.52:23000/d/ddw7edgtavvnke/d29fe364-db"
    }
  }
}
```

## Routes ajoutées

### Campagne Finale
```typescript
{
  path: 'eia/suivi-evaluation',
  loadComponent: () => import('./eia/suivi-evaluation/ui/suivi-evaluation.component').then(m => m.SuiviEvaluationComponent)
},
{
  path: 'eia/contribution-eia',
  loadComponent: () => import('./eia/contribution-eia/ui/contribution-eia.component').then(m => m.ContributionEiaComponent)
}
```

### Campagne Mi-parcours
```typescript
{
  path: 'eia/suivi-evaluation',
  loadComponent: () => import('./eia/suivi-evaluation/ui/suivi-evaluation.component').then(m => m.SuiviEvaluationHalfwayComponent)
},
{
  path: 'eia/contribution-eia',
  loadComponent: () => import('./eia/contribution-eia/ui/contribution-eia.component').then(m => m.ContributionEiaHalfwayComponent)
}
```

## Utilisation

### Accès aux modules
Les modules sont accessibles via les routes définies ci-dessus. Ils s'affichent automatiquement avec :
- L'iframe Grafana correspondante
- Un bouton d'agrandissement/réduction
- Gestion des erreurs si le lien n'est pas disponible
- Interface responsive

### Personnalisation
Pour créer un nouveau module Grafana, utilisez le composant partagé :

```typescript
@Component({
  selector: 'app-mon-module-grafana',
  standalone: true,
  imports: [GrafanaIframeComponent],
  template: `
    <app-grafana-iframe
      grafanaLinkKey="MonLienGrafana"
      title="Mon Module"
      icon="pi-chart-bar"
      headerColor="#6f42c1">
    </app-grafana-iframe>
  `
})
export class MonModuleGrafanaComponent {}
```

## Styles et thème

Les composants utilisent exactement le même style que les cartes d'auto-évaluation existantes :

### Structure de la carte
- **Header blanc** avec bordure subtile en bas
- **Titre avec barre colorée** à gauche (vert #009432)
- **Bouton d'action** dans le coin droit
- **Body blanc** avec padding de 25px
- **Ombre portée** identique aux autres cartes

### Caractéristiques visuelles
- **Box-shadow** : `0 6px 25px rgba(0, 0, 0, 0.1)`
- **Border-radius** : `10px`
- **Couleur de titre** : `#333`
- **Font-weight** : `700`
- **Barre colorée** : `5px` de large, `25px` de haut, couleur `#009432`

### Responsive design
- **Desktop** : Padding complet et hauteur optimale
- **Tablet** : Réduction du padding et adaptation de la hauteur
- **Mobile** : Padding minimal et hauteur réduite pour les petits écrans

## Gestion des erreurs

- **Lien manquant** : Affichage d'un message d'erreur informatif
- **Erreur de chargement** : Gestion des erreurs d'iframe
- **Données utilisateur manquantes** : Fallback avec message d'erreur

## Responsive Design

- **Desktop** : Iframe en pleine largeur avec hauteur de 70vh
- **Tablet** : Adaptation de la hauteur et de l'espacement
- **Mobile** : Optimisation pour les petits écrans avec hauteur réduite

## Sécurité

- Utilisation d'iframe avec `allowfullscreen`
- Pas de chargement de contenu externe non sécurisé
- Validation des URLs Grafana depuis les données utilisateur
