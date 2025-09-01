# Module Exercices - Référentiel Campagne

## Vue d'ensemble

Le module **Exercices** fait partie du **Référentiel Campagne** et permet aux utilisateurs VCH de gérer les exercices d'évaluation et leurs campagnes associées.

## Fonctionnalités

### 🎯 **Gestion des Exercices**
- **Création** : Créer un nouvel exercice avec dates de début/fin
- **Consultation** : Lister tous les exercices avec leurs statistiques
- **Modification** : Modifier les paramètres d'un exercice existant
- **Suppression** : Supprimer un exercice (avec confirmation)

### 📊 **Gestion des Campagnes**
- **Vue détaillée** : Consulter les campagnes d'un exercice spécifique
- **Statuts** : Gérer les statuts des campagnes (Actif, En attente, Fermé)
- **Actions** : Modifier et activer/désactiver les campagnes

### 🔧 **Fonctionnalités techniques**
- **Recherche** : Recherche globale dans les exercices et campagnes
- **Filtrage** : Filtres par année et statut
- **Pagination** : Navigation dans les listes avec pagination
- **Import/Export** : Import et export des données (en développement)

## Structure des données

### **Exercice**
```typescript
interface Exercise {
  id: number;
  uuid: string;
  label: string;
  startDate: string;
  endDate: string;
  year: number;
  nbCampaigns: number;
  nbActive: number;
  nbClosed: number;
  nbPending: number;
  createdAt?: string;
  updatedAt?: string;
}
```

### **Campagne**
```typescript
interface Campaign {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  year: number;
  status: Status.PENDING | Status.ACTIVE | Status.CLOSED;
  exerciseId: number;
}
```

## Campagnes par défaut

Chaque exercice est automatiquement créé avec 4 campagnes :
1. **EIA à Mi-Parcours** - Évaluation individuelle annuelle à mi-parcours
2. **API à Mi-Parcours** - Appréciation professionnelle individuelle à mi-parcours
3. **EIA Finale** - Évaluation individuelle annuelle finale
4. **API Finale** - Appréciation professionnelle individuelle finale

## Organisation des fichiers

```
src/app/presenter/pages/admin-pvch/campaign/exercises/
├── exercises.component.ts          # Composant principal (gestion des exercices)
├── exercises.component.html        # Template principal
├── exercises.component.scss        # Styles du composant
├── campaigns-list.component.ts     # Composant de liste des campagnes
├── campaigns-list.component.html   # Template de liste des campagnes
├── campaigns-list.component.scss   # Styles de liste des campagnes
├── README.md                      # Documentation
└── modals/                        # Dossier des composants modaux
    ├── index.ts                   # Exports des composants modaux
    ├── create-exercise-modal.component.ts
    ├── create-campaign-modal.component.ts
    ├── edit-exercise-modal.component.ts
    └── edit-campaign-modal.component.ts
```

## Interface utilisateur

### **Vue principale (Exercices)**
- Tableau des exercices avec colonnes : Libellé, Année, Dates, Statistiques, Actions
- Boutons d'action : Nouvel exercice, Importer, Exporter
- Barre de recherche et filtres
- Pagination

### **Vue détaillée (Campagnes)**
- Tableau des campagnes avec colonnes : Nom, Année, Dates, Statut, Actions
- Boutons d'action : Nouvelle campagne, Retour aux exercices
- Navigation contextuelle

### **Modals**
- **Création d'exercice** : Formulaire avec validation des dates
- **Création de campagne** : Formulaire avec validation des dates
- **Modification d'exercice** : Modification de la date de fin uniquement
- **Modification de campagne** : Modification de la date de fin uniquement
- **Confirmation de suppression** : Dialogue SweetAlert2 pour la suppression

## Composants

### **ExercisesComponent** (Principal)
- Gestion de la vue principale et de la vue des campagnes
- Logique métier pour les exercices et campagnes
- Gestion des actions et événements

### **Composants Modaux** (`/modals/`)
- **CreateExerciseModalComponent** : Modal de création d'exercice
- **CreateCampaignModalComponent** : Modal de création de campagne
- **EditExerciseModalComponent** : Modal de modification d'exercice
- **EditCampaignModalComponent** : Modal de modification de campagne

### **Composants de Gestion**
- **ExercisesComponent** : Gestion des exercices (vue principale)
- **CampaignsListComponent** : Gestion des campagnes d'un exercice (route séparée)

### **SweetAlert2**
- Dialogue de confirmation pour les actions destructives
- Interface utilisateur moderne et responsive
- Intégration native avec le composant principal

## Routing

```typescript
{
  path: 'exercises',
  children: [
    {
      path: '',
      component: ExercisesComponent,
      data: {
        title: 'Exercices - HrValue centralise la gestion des exercices et campagnes',
        breadcrumb: 'Exercices',
      },
    },
    {
      path: ':exerciseId/campaigns',
      component: CampaignsListComponent,
      data: {
        title: 'Campagnes - HrValue centralise la gestion des campagnes',
        breadcrumb: 'Campagnes',
      },
    },
  ],
}
```

## Services utilisés

- **NotificationService** : Affichage des messages de succès/erreur
- **ExportService** : Gestion des exports (en développement)
- **NgbModal** : Gestion des modals

## État de développement

### ✅ **Implémenté**
- Structure complète du composant principal
- Interface utilisateur responsive
- Gestion des exercices et campagnes
- Modals de création et confirmation
- Styles et animations

### 🔄 **En cours**
- Intégration avec l'API backend
- Fonctionnalités d'import/export
- Gestion complète des campagnes

### 📋 **À développer**
- Modification des exercices existants
- Création/modification des campagnes
- Gestion des permissions utilisateur
- Tests unitaires et d'intégration

## Utilisation

1. **Accéder au module** : Via la sidebar "Référentiel Campagne" > "Exercices"
2. **Créer un exercice** : Cliquer sur "Nouvel exercice" et remplir le formulaire
3. **Consulter les campagnes** : Cliquer sur "Voir campagnes" d'un exercice
4. **Gérer les statuts** : Utiliser les boutons d'action sur chaque campagne

## Dépendances

- **PrimeNG** : Table, Calendar, Button, InputText
- **Bootstrap** : Modal, Alert, Badge
- **Angular** : ReactiveForms, Common, Router
- **NgBootstrap** : Modal service
- **SweetAlert2** : Dialogues de confirmation

## Notes techniques

- Composant standalone Angular 17+
- Utilisation de PrimeNG pour les composants avancés
- Styles SCSS avec variables et mixins
- Architecture modulaire et extensible
- Support multilingue avec ngx-translate
