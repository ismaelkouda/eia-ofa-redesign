const fs = require('fs');
const path = require('path');

const filePath = 'src/app/shared/component/my-eia/my-eia.component.ts';

// Lire le fichier
let content = fs.readFileSync(filePath, 'utf8');

// Supprimer tous les console.log
content = content.replace(/console\.log\([^;]*\);/g, '');

// Supprimer les lignes vides multiples
content = content.replace(/\n\s*\n\s*\n/g, '\n\n');

// Écrire le fichier modifié
fs.writeFileSync(filePath, content, 'utf8');

console.log('Tous les console.log ont été supprimés du fichier my-eia.component.ts'); 