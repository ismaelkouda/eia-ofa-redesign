# Scripts de suppression des console.log

Ce dossier contient des scripts pour supprimer automatiquement tous les `console.log` de votre projet Angular.

## 📁 Fichiers inclus

- `remove-console-logs.js` - Script Node.js (recommandé)
- `remove-console-logs.sh` - Script Bash
- `package-scripts.json` - Scripts npm à ajouter à votre package.json

## 🚀 Utilisation

### Option 1: Script Node.js (Recommandé)

```bash
# Exécuter directement
node remove-console-logs.js

# Ou via npm (après avoir ajouté les scripts au package.json)
npm run remove-console-logs
```

### Option 2: Script Bash

```bash
# Rendre le script exécutable et l'exécuter
chmod +x remove-console-logs.sh
./remove-console-logs.sh

# Ou via npm
npm run remove-console-logs-bash
```

### Option 3: Intégration dans package.json

Ajoutez ces scripts à votre `package.json` :

```json
{
  "scripts": {
    "remove-console-logs": "node remove-console-logs.js",
    "remove-console-logs-bash": "chmod +x remove-console-logs.sh && ./remove-console-logs.sh",
    "clean-logs": "npm run remove-console-logs",
    "prebuild": "npm run remove-console-logs"
  }
}
```

## ⚙️ Configuration

### Extensions traitées
- `.ts` (TypeScript)
- `.js` (JavaScript)
- `.tsx` (TypeScript React)
- `.jsx` (JavaScript React)

### Répertoires exclus
- `node_modules/`
- `.git/`
- `dist/`
- `build/`
- `.angular/`

### Fichiers exclus
- `remove-console-logs.js`
- `remove-console-logs.sh`

## 🎯 Fonctionnalités

### Script Node.js
- ✅ Suppression intelligente des `console.log`
- ✅ Gestion des `console.log` multilignes
- ✅ Gestion des template literals
- ✅ Nettoyage des lignes vides
- ✅ Rapport détaillé avec couleurs
- ✅ Gestion d'erreurs robuste

### Script Bash
- ✅ Suppression basique des `console.log`
- ✅ Compatible avec tous les systèmes Unix
- ✅ Rapide et léger
- ✅ Rapport simple

## 📊 Exemple de sortie

```
🧹 Suppression des console.log du projet...
📁 Répertoire racine: /path/to/your/project
📝 Extensions traitées: .ts, .js, .tsx, .jsx
🚫 Répertoires exclus: node_modules, .git, dist, build, .angular

✓ Modifié: src/app/components/example.component.ts
✓ Modifié: src/app/services/data.service.ts

📊 Résumé:
   📄 Fichiers traités: 45
   ✏️  Fichiers modifiés: 2
   ⏱️  Temps d'exécution: 150ms

✅ Suppression terminée avec succès!
💡 N'oubliez pas de tester votre application après cette modification.
```

## ⚠️ Recommandations

1. **Sauvegardez votre code** avant d'exécuter le script
2. **Testez votre application** après la suppression
3. **Utilisez Git** pour suivre les modifications
4. **Exécutez le script** avant chaque build de production

## 🔧 Personnalisation

Pour modifier les extensions ou répertoires exclus, éditez les variables au début des scripts :

### Node.js
```javascript
const EXTENSIONS = ['.ts', '.js', '.tsx', '.jsx'];
const EXCLUDE_DIRS = ['node_modules', '.git', 'dist', 'build', '.angular'];
```

### Bash
```bash
find "$dir" -type f \( -name "*.ts" -o -name "*.js" \) \
    -not -path "*/node_modules/*" \
    -not -path "*/.git/*"
```

## 🐛 Dépannage

### Erreur de permissions (Bash)
```bash
chmod +x remove-console-logs.sh
```

### Erreur Node.js
```bash
# Vérifier que Node.js est installé
node --version

# Installer les dépendances si nécessaire
npm install
```

### Fichiers non traités
Vérifiez que les fichiers ont les bonnes extensions et ne sont pas dans les répertoires exclus.

## 📝 Notes

- Les scripts préservent la structure et l'indentation du code
- Les `console.error`, `console.warn`, etc. ne sont PAS supprimés
- Les commentaires contenant "console.log" ne sont pas affectés
- Le script peut être exécuté plusieurs fois sans problème
