# 🛠️ Développement – Guide pour les Contributeurs

Bienvenue dans le projet ! Ce fichier documente les conventions et automatisations mises en place pour maintenir un code propre et versionné correctement.

---

## 🚀 Versioning automatique

Nous utilisons [`standard-version`](https://github.com/conventional-changelog/standard-version) pour :

- Gérer la version dans `package.json`
- Générer le `CHANGELOG.md`
- Créer des tags Git (`v1.0.0`, `v1.0.1`, etc.)

### ➕ Conventions de commit

Nous suivons la convention `Conventional Commits`. Exemples :

- `feat(auth): add password reset flow`
- `fix(login): handle invalid credentials error`
- `chore: update dependencies`
- `refactor: clean up use case structure`

---

## 🧪 Pré-push hook (automatique)

Avant chaque `git push`, les actions suivantes sont exécutées via Husky :

1. ✅ Vérification API avec `verify-api`
2. ✅ Build du projet avec `build:dev`
3. ✅ Création automatique d’un tag de **patch release**
4. ❌ Aucun `git push` automatique à l’intérieur du hook (évite les boucles infinies)

➡️ Après un push, si une release est générée, vous devez manuellement pousser les tags :

```bash
git push origin <your-branch> --follow-tags
```

---

## 💡 Scripts disponibles

```bash
pnpm run release          # Détecte automatiquement le type de release
pnpm run release:patch    # Force une release patch (x.x.x+1)
pnpm run release:minor    # Force une release mineure (x+1.0.0)
pnpm run release:major    # Force une release majeure (x.0.0.0)
```

---

## 🧹 Nettoyage des tags Git

### Supprimer un tag local :
```bash
git tag -d v1.0.1
```

### Supprimer un tag distant :
```bash
git push origin :refs/tags/v1.0.1
```

---

## 📦 Dépendances clés

- [`standard-version`](https://github.com/conventional-changelog/standard-version) – gestion des releases
- [`husky`](https://github.com/typicode/husky) – hooks Git (`pre-push`)
- [`pnpm`](https://pnpm.io) – gestionnaire de paquets

---

## 🧠 Bonnes pratiques

- Ne jamais modifier `version` manuellement dans `package.json`
- Ne jamais taguer à la main (`git tag`), utilise les scripts
- Ne pas inclure `git push` dans un hook `pre-push` → crée une boucle infinie

---

💬 Pour toute contribution : suivez ces conventions et n’hésitez pas à demander une revue de code.