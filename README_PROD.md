# 🚀 Déploiement – Guide de mise en production

Ce fichier documente les bonnes pratiques à suivre pour déployer proprement une version de l’application.

---

## 📌 Étapes de préparation avant déploiement

1. ✅ Vérifier que tous les tests sont passés
2. ✅ Committer tous les changements importants
3. ✅ Utiliser `standard-version` pour créer une version taguée

---

## 🏷️ Création de la version de production

Lancer la commande suivante selon la nature des changements :

```bash
pnpm run release:patch    # Fix ou amélioration mineure
pnpm run release:minor    # Nouvelle fonctionnalité sans rupture
pnpm run release:major    # Changement majeur ou breaking change
```

---

## 🔁 Pousser la version avec le tag

```bash
git push origin main --follow-tags
```

👉 Ce tag (`vX.Y.Z`) pourra être utilisé pour :

- 🧪 Tests QA/UAT
- 🚀 Déploiement via CI/CD
- 🧭 Références dans le changelog

---

## 📤 Exemple de publication (manuelle)

```bash
pnpm run release:minor
git push origin main --follow-tags
```

---

## 📁 CI/CD et tags

- Les pipelines de CI/CD (GitHub Actions, GitLab CI, etc.) peuvent être déclenchés automatiquement sur les tags.
- Ne jamais créer un tag manuellement avec `git tag`, toujours utiliser `standard-version`.

---

## 💡 Bonnes pratiques

- 📦 Toujours garder `package.json` synchronisé avec les tags
- 📜 Maintenir un `CHANGELOG.md` à jour (automatique avec `standard-version`)
- 🧠 Utiliser des commits conventionnels (`feat:`, `fix:`, `chore:`...) pour des releases fiables

---

✅ En suivant ces étapes, vous garantissez des versions stables, traçables, et professionnelles.