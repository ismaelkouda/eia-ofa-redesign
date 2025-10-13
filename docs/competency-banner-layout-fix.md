# Correction de l'Affichage des Compétences à Combler

## Problème
Les éléments de compétence (COMPÉTENCE À COMBLER, NIVEAU REQUIS, NIVEAU RÉEL) étaient affichés verticalement, empilés les uns sur les autres.

## Solution
Modification du CSS pour afficher les éléments sur la même ligne horizontalement.

## Changements Apportés

### Avant
```scss
.competency-row {
  display: flex;
  flex-direction: column;  // Éléments empilés verticalement
  align-items: flex-start;
  gap: 8px;
}
```

### Après
```scss
.competency-row {
  display: flex;
  flex-direction: row;     // Éléments alignés horizontalement
  align-items: center;
  gap: 12px;
  width: 100%;
  flex-wrap: wrap;         // Permet le retour à la ligne si nécessaire
}
```

## Améliorations Supplémentaires

1. **Label** : Ajout de `white-space: nowrap` pour éviter la coupure du texte
2. **Value** : Ajout de `flex: 1` pour que la valeur prenne l'espace restant
3. **Gap** : Augmentation de l'espacement de 8px à 12px pour une meilleure lisibilité

## Résultat Visuel

### Avant
```
COMPÉTENCE À COMBLER :
Connaissance SAP [C203]

NIVEAU REQUIS :
Assez Bonne Connaissance

NIVEAU RÉEL :
Quelques Notions
```

### Après
```
COMPÉTENCE À COMBLER : Connaissance SAP [C203]    NIVEAU REQUIS : Assez Bonne Connaissance    NIVEAU RÉEL : Quelques Notions
```

## Responsive Design
- `flex-wrap: wrap` permet aux éléments de passer à la ligne suivante sur les petits écrans
- L'affichage reste lisible sur mobile et tablette

## Fichier Modifié
- `src/app/presenter/components/modals/training-request/training-request-modal.component.scss`
- Lignes 114-139 : Modification de la classe `.competency-row`
