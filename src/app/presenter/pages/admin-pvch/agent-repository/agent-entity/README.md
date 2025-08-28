# Composant AgentEntity

## Description
Le composant `AgentEntity` gère les liens entre les agents et les structures organisationnelles (entités) dans l'application. Il permet de visualiser, gérer et maintenir les relations hiérarchiques entre le personnel et l'organisation.

## Fonctionnalités

### Gestion des Liens Agents-Entités
- **Liens Actifs** : Affichage des relations actuellement en cours
- **Liens Inactifs** : Historique des relations terminées
- **Entités Organisationnelles** : Gestion de la structure organisationnelle
- **Agents sans Entité** : Identification des agents non assignés

### Fonctionnalités Principales
- **Liaison d'agents** : Créer des liens entre agents et entités
- **Gestion des rôles** : Définir les responsabilités dans chaque entité
- **Suivi temporel** : Dates de début et fin des affectations
- **Activation/Désactivation** : Gérer le cycle de vie des liens
- **Filtrage avancé** : Recherche par type d'entité, rôle et statut

## Structure

### Onglets Principaux

#### 1. Liens Actifs
- **Colonnes** : Matricule, Agent, Entité, Type, Rôle, Date début, Statut, Actions
- **Actions** : Modifier, Visualiser, Désactiver
- **Données** : Relations actuellement en cours

#### 2. Liens Inactifs
- **Colonnes** : Matricule, Agent, Entité, Type, Rôle, Date début, Date fin, Statut, Actions
- **Actions** : Visualiser, Réactiver
- **Données** : Relations terminées ou suspendues

#### 3. Entités Organisationnelles
- **Colonnes** : Nom, Type, Niveau, Entité parente, Statut, Actions
- **Actions** : Modifier, Visualiser
- **Gestion** : Hiérarchie organisationnelle

#### 4. Agents sans Entité
- **Colonnes** : Matricule, Nom, Email, Statut, Actions
- **Actions** : Assigner à une Entité
- **Objectif** : Identifier les agents non affectés

### Filtres Disponibles
- **Type d'Entité** : Direction, Structure, Service, Unité
- **Rôle** : Membre, Responsable, Chef de service, Directeur
- **Statut** : Actif, Inactif

## Interfaces de Données

### AgentEntity
```typescript
interface AgentEntity {
  id: number;
  agentId: number;
  agentName: string;
  agentMatricule: string;
  entityId: number;
  entityName: string;
  entityType: string;
  role: string;
  startDate: string;
  endDate?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
```

### Entity
```typescript
interface Entity {
  id: number;
  name: string;
  type: string;
  parentId?: number;
  level: number;
  isActive: boolean;
}
```

## Utilisation

### Routes
```typescript
// Dans agent-repository-routing.ts
{
  path: 'agent-entity',
  component: AgentEntityComponent,
  data: {
    title: 'Lien Agents–Entités - HrValue',
    breadcrumb: 'Lien Agents–Entités'
  }
}
```

### Navigation
```typescript
// Depuis un autre composant
this.router.navigate(['/agent-repository/agent-entity']);
```

## Composants PrimeNG Utilisés

- **p-table** : Tableaux de données avec pagination et tri
- **p-tabView** : Navigation par onglets
- **p-dropdown** : Filtres de sélection
- **p-button** : Boutons d'action
- **p-inputtext** : Champs de recherche

## Styles et Thème

### Design System
- **Couleurs** : Palette cohérente avec le reste de l'application
- **Badges** : Indicateurs visuels pour les statuts et types
- **Boutons** : Gradients et effets de survol
- **Responsive** : Adaptation mobile et tablette

### Classes CSS Principales
- `.filters-section` : Section des filtres avec fond gris
- `.action-btn` : Boutons d'action circulaires
- `.courses-title` : Titre principal avec barre verte
- `.p-tabview` : Styles personnalisés pour les onglets

## Données Mock

### Liens Actifs
- **BOUADI JOSEPH (1493)** → Direction des Ressources Humaines (Responsable)
- **MARTIN MARIE (2789)** → Structure Formation (Membre)
- **DUBOIS PIERRE (3456)** → Service Recrutement (Chef de service)

### Entités
- Direction des Ressources Humaines (Niveau 1)
- Structure Formation (Niveau 2, parent: DRH)
- Service Recrutement (Niveau 2, parent: DRH)
- Unité Développement (Niveau 3, parent: Formation)

## Actions Disponibles

### Liens Actifs
- **Modifier** : Éditer les détails du lien
- **Visualiser** : Consulter en lecture seule
- **Désactiver** : Terminer la relation

### Liens Inactifs
- **Visualiser** : Consulter l'historique
- **Réactiver** : Remettre en service

### Entités
- **Modifier** : Éditer les informations
- **Visualiser** : Consulter les détails

### Agents sans Entité
- **Assigner** : Créer un nouveau lien

## Responsive Design

### Mobile (< 768px)
- **Header** : Disposition verticale
- **Filtres** : Colonnes empilées
- **Boutons** : Taille réduite pour mobile
- **Tableaux** : Défilement horizontal

### Tablette (768px - 1024px)
- **Adaptation automatique** des colonnes
- **Filtres** : Disposition en grille
- **Navigation** : Onglets optimisés

## Évolutions Futures

1. **Gestion des permissions** : Contrôle d'accès par rôle
2. **Workflow d'approbation** : Validation des affectations
3. **Historique complet** : Suivi des modifications
4. **Import/Export** : Gestion en lot des liens
5. **Organigramme** : Visualisation hiérarchique
6. **Notifications** : Alertes sur les changements
7. **API Integration** : Remplacement des données mock

## Architecture

### Pattern Suivi
Le composant suit le même pattern architectural que `AgentsComponent` :
- **Standalone** : Composant autonome
- **PrimeNG** : Tableaux et composants UI
- **Responsive** : Design adaptatif
- **Mock Data** : Données de test intégrées

### Services Futurs
- `AgentEntityService` : Gestion des liens
- `EntityService` : Gestion des entités
- `NotificationService` : Messages utilisateur
- `PermissionService` : Contrôle d'accès
