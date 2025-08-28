# Composant AddAgent

## Description
Le composant `AddAgent` est une page dédiée à l'ajout d'un nouvel agent dans l'application. Contrairement au composant `AgentForm` qui était utilisé dans un modal, ce composant est conçu pour être affiché sur une route dédiée avec navigation complète.

## Fonctionnalités

### Navigation
- **Route dédiée** : `/admin-pvch/agent-repository/agents/add`
- **Bouton Fermer** : Retourne à la liste des agents
- **Bouton Annuler** : Retourne à la liste des agents
- **Redirection automatique** : Après sauvegarde réussie, redirige vers la liste

### Formulaire
- **3 sections distinctes** : Informations Personnelles, Professionnelles, et EIA
- **Validations** : Champs obligatoires, format email, dates non futures
- **Dépendances** : Structure dépend de Direction, Poste dépend d'Emploi
- **Notifications** : Utilise le service de notifications standard du projet

## Structure

### Header
- Titre avec icône
- Bouton "Fermer" pour retourner à la liste

### Sections du Formulaire
1. **Informations Personnelles**
   - Nom*, Prénoms*, Matricule, Date de naissance
   - Email, Situation familiale, Sexe

2. **Informations Professionnelles**
   - Dates d'embauche et de poste
   - Classification, Type de contrat
   - Catégorie, Début de catégorie
   - Direction et Structure (avec dépendance)
   - Emploi et Poste (avec dépendance)

3. **Informations évaluation EIA**
   - Type agent, Agent à évaluer
   - N+1, N+2
   - Indicateur RH

### Actions
- **Bouton Annuler** : Retour à la liste
- **Bouton Enregistrer** : Sauvegarde avec loading

## Utilisation

### Route
```typescript
// Dans le fichier de routes
{
  path: 'add',
  component: AddAgentComponent
}
```

### Navigation
```typescript
// Depuis le composant agents
addAgent() {
  this.router.navigate(['/admin-pvch/agent-repository/agents/add']);
}
```

### Retour à la liste
```typescript
// Méthodes de retour
onCancel(): void {
  this.router.navigate(['/admin-pvch/agent-repository/agents']);
}
```

## Avantages par rapport au Modal

1. **Meilleure UX** : Page dédiée avec navigation complète
2. **Responsive** : Meilleure adaptation aux différentes tailles d'écran
3. **Accessibilité** : URL dédiée, navigation claire
4. **Performance** : Pas de surcharge du composant parent
5. **Maintenance** : Séparation claire des responsabilités

## Intégration

### Services Utilisés
- `NotificationService` : Pour les messages de succès/erreur
- `Router` : Pour la navigation
- `Title` : Pour le titre de la page

### Composants PrimeNG
- `p-calendar` : Sélecteurs de dates
- `p-dropdown` : Listes déroulantes
- `p-inputtext` : Champs de texte
- `p-inputtextarea` : Zones de texte
- `p-button` : Boutons d'action

## Styles

### Classes CSS Principales
- `.card-header` : En-tête avec bouton fermer
- `.form-section` : Sections du formulaire
- `.form-actions` : Barre d'actions avec boutons
- `.btn-outline-secondary` : Bouton de fermeture/annulation

### Responsive
- Adaptation automatique aux différentes tailles d'écran
- Optimisation mobile et tablette
- Grille Bootstrap responsive

## Évolutions Futures

1. **Validation côté serveur** : Intégration avec l'API
2. **Sauvegarde progressive** : Sauvegarde automatique des brouillons
3. **Historique des modifications** : Suivi des changements
4. **Import de données** : Remplissage automatique depuis d'autres sources
5. **Prévisualisation** : Aperçu de l'agent avant sauvegarde
