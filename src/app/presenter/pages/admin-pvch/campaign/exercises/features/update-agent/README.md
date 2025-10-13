# Composant UpdateAgent

## Description
Le composant `UpdateAgent` est un composant réutilisable pour l'ajout, la modification et la visualisation d'agents dans l'application. Il remplace l'ancien composant `AgentForm` et offre une interface unifiée pour les trois modes d'opération.

## Fonctionnalités

### Modes d'Opération
- **Mode Ajout** (`add`) : Création d'un nouvel agent
- **Mode Édition** (`edit`) : Modification d'un agent existant
- **Mode Visualisation** (`view`) : Consultation en lecture seule

### Navigation
- **Routes dédiées** : 
  - `/admin-pvch/agent-repository/agents/add`
  - `/admin-pvch/agent-repository/agents/edit/:id`
  - `/admin-pvch/agent-repository/agents/view/:id`
- **Bouton Fermer** : Retourne à la liste des agents
- **Bouton Annuler** : Retourne à la liste des agents
- **Redirection automatique** : Après sauvegarde réussie, redirige vers la liste

### Formulaire
- **3 sections distinctes** : Informations Personnelles, Professionnelles, et EIA
- **Validations** : Champs obligatoires, format email, dates non futures
- **Dépendances** : Structure dépend de Direction, Poste dépend d'Emploi
- **Notifications** : Utilise le service de notifications standard du projet
- **Mode adaptatif** : Champs d'identité affichés selon le mode

## Structure

### Header
- **Titre dynamique** : "Ajouter un agent" / "Modifier l'agent" / "Visualiser l'agent"
- **Informations agent** : Nom, Prénoms et Matricule (modes edit/view uniquement)
- **Bouton "Fermer"** : Aligné à droite pour retourner à la liste

### Sections du Formulaire

#### 1. Informations Personnelles
**Mode Ajout :**
- **Ligne 1** : Nom*, Prénoms*, Matricule* (3 colonnes)
- **Ligne 2** : Date de naissance*, Email*, Situation familiale*, Sexe* (4 colonnes)

**Modes Édition/Visualisation :**
- **Ligne 1** : Date de naissance*, Email*, Situation familiale*, Sexe* (4 colonnes)
- **Header** : Nom, Prénoms et Matricule affichés en lecture seule

#### 2. Informations Professionnelles
- **Ligne 1** : Date embauche*, Date poste*, Classification* (3 colonnes)
- **Ligne 2** : Type contrat*, Catégorie*, Début catégorie* (3 colonnes)
- **Ligne 3** : Direction*, Structure*, Emploi* (3 colonnes)
- **Ligne 4** : Poste* (1 colonne)

#### 3. Informations évaluation EIA
- **Ligne 1** : Type agent*, Agent à évaluer*, N+1*, N+2* (4 colonnes)
- **Ligne 2** : Indicateur RH* (1 colonne, textarea)

### Actions
- **Mode Ajout/Édition** : Boutons "Annuler" et "Enregistrer"/"Modifier"
- **Mode Visualisation** : Aucun bouton d'action (lecture seule)

## Utilisation

### Routes
```typescript
// Dans agent-repository-routing.ts
{
  path: 'add',
  component: UpdateAgentComponent,
  data: { title: 'Ajouter un Agent - HrValue' }
},
{
  path: 'edit/:id',
  component: UpdateAgentComponent,
  data: { title: 'Modifier un Agent - HrValue' }
},
{
  path: 'view/:id',
  component: UpdateAgentComponent,
  data: { title: 'Visualiser un Agent - HrValue' }
}
```

### Navigation
```typescript
// Depuis le composant agents
addAgent() {
  this.router.navigate(['add'], { relativeTo: this.route });
}

editAgent(agent: Agent) {
  this.router.navigate(['edit', agent.id], { relativeTo: this.route });
}

viewAgent(agent: Agent) {
  this.router.navigate(['view', agent.id], { relativeTo: this.route });
}
```

### Retour à la liste
```typescript
onCancel(): void {
  this.router.navigate(['/agent-repository/agents']);
}
```

## Avantages par rapport à l'ancien AgentForm

1. **Composant unifié** : Un seul composant pour add/edit/view
2. **Meilleure UX** : Page dédiée avec navigation complète
3. **Responsive optimisé** : Adaptation parfaite aux différentes tailles d'écran
4. **Accessibilité** : URL dédiée, navigation claire
5. **Performance** : Pas de surcharge du composant parent
6. **Maintenance** : Code centralisé et réutilisable
7. **Cohérence** : Interface uniforme pour tous les modes

## Intégration

### Services Utilisés
- `NotificationService` : Pour les messages de succès/erreur
- `Router` : Pour la navigation
- `ActivatedRoute` : Pour récupérer les paramètres d'URL
- `Title` : Pour le titre dynamique de la page

### Composants PrimeNG
- `p-dropdown` : Listes déroulantes
- `p-inputtext` : Champs de texte
- `p-inputtextarea` : Zones de texte
- `p-button` : Boutons d'action

### Données Mock
- **Agent 123** : BOUADI JOSEPH (1493)
- **Agent 456** : MARTIN MARIE (2789)
- **Agent 789** : DUBOIS PIERRE (3456)

## Styles

### Classes CSS Principales
- `.card-title` : Titre avec icône et espacement
- `.agent-name-text` : Style pour le nom/prénoms dans le header
- `.matricule-badge` : Badge pour le matricule
- `.form-fieldset` : Sections du formulaire avec bordures
- `.fieldset-legend` : Légendes des sections
- `.form-actions` : Barre d'actions avec boutons

### Responsive
- **Desktop** : Layout en colonnes avec espacement optimal
- **Tablette** : Adaptation automatique des colonnes
- **Mobile** : Disposition verticale avec boutons pleine largeur

## Détection Automatique du Mode

Le composant détecte automatiquement son mode d'opération en analysant l'URL :
```typescript
private detectModeFromUrl(): void {
  const url = this.router.url;
  if (url.includes('/edit/')) {
    this.mode = 'edit';
  } else if (url.includes('/view/')) {
    this.mode = 'view';
  } else {
    this.mode = 'add';
  }
}
```

## 🎨 **Styles et Thème**

### **Mode Visualisation (Lecture Seule)**
- **Champs désactivés** : 
  - Fond gris clair (`#f8f9fa`) pour indiquer l'état inactif
  - Texte gris foncé (`#495057`) pour une bonne lisibilité
  - Bordures grises (`#dee2e6`) pour un style discret
  - Curseur "not-allowed" pour indiquer l'impossibilité de modification
  - Aucun effet de focus pour éviter la confusion
- **Labels** : Couleur grise avec poids de police réduit
- **Fieldsets** : Fond gris clair avec bordures atténuées
- **Indicateur visuel** : Badge "Mode lecture seule" en haut à droite
- **Style naturel** : Apparence simple et professionnelle sans effets artificiels

### **Boutons d'Actions**

## Évolutions Futures

1. **Intégration API** : Remplacement des données mock par des appels API
2. **Validation avancée** : Validation côté serveur et en temps réel
3. **Sauvegarde progressive** : Sauvegarde automatique des brouillons
4. **Historique des modifications** : Suivi des changements
5. **Import de données** : Remplissage automatique depuis d'autres sources
6. **Prévisualisation** : Aperçu de l'agent avant sauvegarde
7. **Gestion des pièces jointes** : Upload de documents associés

## Migration depuis AgentForm

L'ancien composant `AgentForm` a été supprimé et remplacé par `UpdateAgent`. Les principales différences :

- **Architecture** : Page dédiée vs Modal
- **Modes** : Support unifié add/edit/view
- **Navigation** : Routes dédiées vs navigation relative
- **UX** : Interface plus spacieuse et intuitive
- **Maintenance** : Code centralisé et plus maintenable
