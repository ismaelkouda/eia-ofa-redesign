#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Configuration
const PROJECT_ROOT = process.cwd();
const EXTENSIONS = ['.ts', '.js', '.tsx', '.jsx'];
const EXCLUDE_DIRS = ['node_modules', '.git', 'dist', 'build', '.angular'];
const EXCLUDE_FILES = ['remove-console-logs.js'];

// Couleurs pour la console
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function shouldExcludeDir(dirName) {
  return EXCLUDE_DIRS.some(excludeDir => dirName.includes(excludeDir));
}

function shouldExcludeFile(fileName) {
  return EXCLUDE_FILES.some(excludeFile => fileName.includes(excludeFile));
}

function hasValidExtension(fileName) {
  return EXTENSIONS.some(ext => fileName.endsWith(ext));
}

function removeConsoleLogs(content) {
  let modified = false;
  let newContent = content;
  
  // Patterns pour différents types de console.log
  const patterns = [
    // console.log simple
    /^\s*console\.log\([^)]*\);\s*$/gm,
    // console.log avec plusieurs lignes (multiline)
    /console\.log\(\s*[\s\S]*?\);\s*$/gm,
    // console.log dans des blocs de code
    /^\s*console\.log\([^)]*\);\s*$/gm,
    // console.log avec template literals
    /console\.log\(`[^`]*`[^)]*\);\s*$/gm,
    // console.log avec des objets complexes
    /console\.log\([^;]*\);\s*$/gm
  ];
  
  patterns.forEach(pattern => {
    const matches = newContent.match(pattern);
    if (matches) {
      newContent = newContent.replace(pattern, '');
      modified = true;
    }
  });
  
  // Nettoyer les lignes vides multiples
  newContent = newContent.replace(/\n\s*\n\s*\n/g, '\n\n');
  
  return { content: newContent, modified };
}

function processFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const { content: newContent, modified } = removeConsoleLogs(content);
    
    if (modified) {
      fs.writeFileSync(filePath, newContent, 'utf8');
      return true;
    }
    return false;
  } catch (error) {
    log(`Erreur lors du traitement de ${filePath}: ${error.message}`, 'red');
    return false;
  }
}

function processDirectory(dirPath) {
  let totalFiles = 0;
  let modifiedFiles = 0;
  
  try {
    const items = fs.readdirSync(dirPath);
    
    for (const item of items) {
      const fullPath = path.join(dirPath, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        if (!shouldExcludeDir(item)) {
          const result = processDirectory(fullPath);
          totalFiles += result.totalFiles;
          modifiedFiles += result.modifiedFiles;
        }
      } else if (stat.isFile()) {
        if (hasValidExtension(item) && !shouldExcludeFile(item)) {
          totalFiles++;
          if (processFile(fullPath)) {
            modifiedFiles++;
            log(`✓ Modifié: ${fullPath}`, 'green');
          }
        }
      }
    }
  } catch (error) {
    log(`Erreur lors du traitement du répertoire ${dirPath}: ${error.message}`, 'red');
  }
  
  return { totalFiles, modifiedFiles };
}

function main() {
  log('🧹 Suppression des console.log du projet...', 'cyan');
  log(`📁 Répertoire racine: ${PROJECT_ROOT}`, 'blue');
  log(`📝 Extensions traitées: ${EXTENSIONS.join(', ')}`, 'blue');
  log(`🚫 Répertoires exclus: ${EXCLUDE_DIRS.join(', ')}`, 'yellow');
  log('', 'reset');
  
  const startTime = Date.now();
  const result = processDirectory(PROJECT_ROOT);
  const endTime = Date.now();
  
  log('', 'reset');
  log('📊 Résumé:', 'cyan');
  log(`   📄 Fichiers traités: ${result.totalFiles}`, 'blue');
  log(`   ✏️  Fichiers modifiés: ${result.modifiedFiles}`, 'green');
  log(`   ⏱️  Temps d'exécution: ${endTime - startTime}ms`, 'blue');
  
  if (result.modifiedFiles > 0) {
    log('', 'reset');
    log('✅ Suppression terminée avec succès!', 'green');
    log('💡 N\'oubliez pas de tester votre application après cette modification.', 'yellow');
  } else {
    log('ℹ️  Aucun console.log trouvé à supprimer.', 'blue');
  }
}

// Vérifier si le script est exécuté directement
if (require.main === module) {
  main();
}

module.exports = { removeConsoleLogs, processFile, processDirectory };
