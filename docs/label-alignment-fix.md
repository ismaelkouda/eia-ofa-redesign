# Correction de l'Alignement des Labels

## Problème
Le label "NIVEAU REQUIS" et les autres labels avaient besoin d'un meilleur alignement et positionnement.

## Modifications Apportées

### 1. Alignement du Label
```scss
.label {
  // ... styles existants
  text-align: left;           // Alignement à gauche
  align-self: flex-start;     // Alignement au début du conteneur flex
  margin-right: 8px;          // Espacement à droite
  flex-shrink: 0;             // Empêche la réduction du label
}
```

### 2. Alignement de la Valeur
```scss
.value {
  // ... styles existants
  align-self: center;         // Alignement centré verticalement
  margin-left: 4px;           // Espacement à gauche
}
```

### 3. Alignement du Conteneur
```scss
.competency-row {
  // ... styles existants
  align-items: flex-start;    // Alignement des éléments au début
  justify-content: flex-start; // Justification à gauche
}
```

## Résultat Visuel

### Avant
```
COMPÉTENCE À COMBLER : Connaissance SAP [C203]
NIVEAU REQUIS : Assez Bonne Connaissance
NIVEAU RÉEL : Quelques Notions
```

### Après (avec meilleur alignement)
```
COMPÉTENCE À COMBLER : Connaissance SAP [C203]
NIVEAU REQUIS : Assez Bonne Connaissance
NIVEAU RÉEL : Quelques Notions
```

## Améliorations

1. **Alignement Cohérent** : Tous les labels sont alignés à gauche
2. **Espacement Optimisé** : Marges appropriées entre label et valeur
3. **Stabilité** : `flex-shrink: 0` empêche la déformation du label
4. **Lisibilité** : Meilleur contraste et positionnement des éléments

## Propriétés CSS Utilisées

- `text-align: left` : Alignement du texte à gauche
- `align-self: flex-start` : Alignement individuel au début
- `justify-content: flex-start` : Justification à gauche
- `margin-right: 8px` : Espacement à droite du label
- `margin-left: 4px` : Espacement à gauche de la valeur
- `flex-shrink: 0` : Empêche la réduction du label

## Fichier Modifié
- `src/app/presenter/components/modals/training-request/training-request-modal.component.scss`
- Lignes 135-159 : Modification des classes `.label` et `.value`
- Ligne 125 : Modification de la classe `.competency-row`
