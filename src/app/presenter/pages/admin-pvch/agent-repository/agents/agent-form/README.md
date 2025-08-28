# Composant AgentForm

## Description
Le composant `AgentForm` est un formulaire complet et réactif pour l'ajout d'un nouvel agent dans l'application. Il respecte les spécifications exactes demandées avec trois sections distinctes et des validations appropriées.

## Structure du Formulaire

### SECTION 1 — Informations Personnelles
- **Ligne 1 (4 colonnes égales)**
  - Nom (inputText, obligatoire, placeholder `Nom`)
  - Prénoms (inputText, obligatoire, placeholder `Prénoms`)
  - Matricule (inputText, placeholder `Matricule`)
  - Date de naissance (p-calendar, placeholder `jj/mm/aaaa`, icône calendrier)

- **Ligne 2**
  - Email (inputText, type email, placeholder `Email`) — 6 colonnes
  - Situation familiale (p-dropdown, placeholder `Sélectionnez la situation familiale`) — 3 colonnes
  - Sexe (p-dropdown, placeholder `Sélectionnez le sexe`) — 3 colonnes

**Validations :** Nom/prénoms obligatoires, format email valide, date de naissance non future.

### SECTION 2 — Informations Professionnelles
- **Ligne 1 (6 colonnes x2)**
  - Date embauche (p-calendar, placeholder `jj/mm/aaaa`)
  - Date poste (p-calendar, placeholder `jj/mm/aaaa`)

- **Ligne 2 (6 colonnes x2)**
  - Classification (p-dropdown, placeholder `Choisir une classification`)
  - Type contrat (p-dropdown, placeholder `Choisir un type de contrat`)

- **Ligne 3 (6 colonnes x2)**
  - Catégorie (p-dropdown, placeholder `Choisir une catégorie`)
  - Début catégorie (p-calendar, placeholder `jj/mm/aaaa`)

- **Ligne 4 (6 colonnes x2)**
  - Direction (p-dropdown, placeholder `Sélectionnez une direction`)
  - Structure (p-dropdown, placeholder `Sélectionnez une structure`) — **désactivé** tant que Direction vide

- **Ligne 5 (6 colonnes x2)**
  - Emploi (p-dropdown, placeholder `Sélectionnez un emploi`)
  - Poste (p-dropdown, placeholder `Sélectionnez un poste`) — **désactivé** tant que Emploi vide

**Règles :** Dates ≤ aujourd'hui, champs principaux obligatoires.

### SECTION 3 — Informations évaluation EIA
- **Ligne 1 (4 colonnes)**
  - Type agent (p-dropdown, placeholder `Sélectionnez le type`)
  - Agent à évaluer (p-dropdown, placeholder `Sélectionnez le statut`)
  - N+1 (p-dropdown)
  - N+2 (p-dropdown)

- **Ligne 2**
  - Indicateur RH (textarea p-inputTextarea, 3-4 lignes, placeholder `Indicateur RH`)

**Validations :** Type agent & Agent à évaluer requis.

## Fonctionnalités

### Validations
- **Champs obligatoires** : Nom et prénoms
- **Format email** : Validation automatique du format
- **Dates** : Toutes les dates sont limitées à aujourd'hui ou dans le passé
- **Dépendances** : Structure désactivée tant que Direction vide, Poste désactivé tant que Emploi vide

### Interface Utilisateur
- **Design moderne** : Interface claire avec sections bien délimitées
- **Responsive** : Adaptation automatique aux différentes tailles d'écran
- **Animations** : Effets de transition et hover pour une meilleure expérience
- **Icônes** : Icônes PrimeNG pour une meilleure lisibilité

### Gestion des États
- **Bouton Enregistrer** : Se met en mode loading pendant la sauvegarde
- **Messages** : Toast de succès/erreur via MessageService
- **Validation en temps réel** : Affichage des erreurs au fur et à mesure

## Utilisation

### Import du composant
```typescript
import { AgentFormComponent } from './agent-form/agent-form.component';
```

### Ajout aux imports
```typescript
@Component({
  // ...
  imports: [
    // ... autres imports
    AgentFormComponent,
  ],
})
```

### Utilisation dans le template
```html
<app-agent-form></app-agent-form>
```

## Options des Dropdowns

### Situations Familiales
- Célibataire
- Marié(e)
- Divorcé(e)
- Veuf/Veuve

### Sexes
- Masculin (M)
- Féminin (F)

### Classifications
- Cadre
- Agent Maîtrise
- Ouvrier Employé

### Types de Contrat
- CDI
- CDD
- DI
- Stage

### Catégories
- 13A, 13B, 13C
- 14A, 14B, 14C
- 15A, 15B, 15C
- 16A, 16B, 16C

### Directions
- Direction Générale
- Ressources Humaines
- Finance
- Marketing
- Production

### Structures
- MCONT
- MTERM
- DRHA
- FORM

## Validation des Données

### Champs Obligatoires
- Nom (required)
- Prénoms (required)

### Validations de Format
- Email (format email valide)
- Dates (non futures)

### Logique Métier
- Structure dépend de Direction
- Poste dépend d'Emploi

## Styles et Personnalisation

### Classes CSS Principales
- `.form-section` : Conteneur de chaque section
- `.section-title` : Titre de section avec icône
- `.form-control` : Champs de saisie
- `.form-actions` : Barre d'actions

### Thème
- **Couleurs** : Palette bleue (#0d6efd) pour les éléments principaux
- **Bordures** : Coins arrondis et ombres subtiles
- **Transitions** : Animations fluides pour les interactions

### Responsive
- **Mobile** : Adaptation automatique des colonnes
- **Tablet** : Optimisation de l'espacement
- **Desktop** : Affichage optimal sur grands écrans

## Intégration avec PrimeNG

### Composants Utilisés
- `p-calendar` : Sélecteurs de dates
- `p-dropdown` : Listes déroulantes
- `p-inputtext` : Champs de texte
- `p-inputtextarea` : Zones de texte
- `p-button` : Boutons d'action
- `p-toast` : Messages de notification

### Configuration
- **Dates** : Format français (dd/mm/yy)
- **Icônes** : Icônes PrimeNG intégrées
- **Validation** : Intégration avec ReactiveFormsModule

## Événements et Callbacks

### onSubmit()
- Validation du formulaire
- Affichage des erreurs si nécessaire
- Simulation de sauvegarde
- Toast de confirmation
- Réinitialisation du formulaire

### Gestion des Dépendances
- **Direction → Structure** : Activation/désactivation automatique
- **Emploi → Poste** : Activation/désactivation automatique

## Maintenance et Évolutions

### Ajout de Champs
1. Ajouter le champ dans `initForm()`
2. Ajouter les options dans les tableaux correspondants
3. Mettre à jour le template HTML
4. Ajouter les validations nécessaires

### Modification des Validations
1. Modifier les validateurs dans `initForm()`
2. Ajouter les messages d'erreur dans le template
3. Tester les différents cas de validation

### Personnalisation des Styles
1. Modifier le fichier SCSS
2. Ajuster les couleurs et espacements
3. Tester la responsivité sur différents appareils
