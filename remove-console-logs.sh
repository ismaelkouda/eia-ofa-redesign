#!/bin/bash

# Script pour supprimer tous les console.log du projet Angular
# Usage: ./remove-console-logs.sh

echo "🧹 Suppression des console.log du projet Angular..."
echo ""

# Couleurs pour la sortie
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Compteurs
total_files=0
modified_files=0

# Fonction pour traiter un fichier
process_file() {
    local file="$1"
    local temp_file=$(mktemp)
    
    # Supprimer les console.log en gardant la structure du code
    sed -E '
        # Supprimer les lignes qui contiennent seulement console.log
        /^[[:space:]]*console\.log\([^)]*\);[[:space:]]*$/d
        # Supprimer les console.log en fin de ligne
        s/[[:space:]]*console\.log\([^)]*\);[[:space:]]*$//
        # Nettoyer les lignes vides multiples
        /^[[:space:]]*$/N;/\n[[:space:]]*$/d
    ' "$file" > "$temp_file"
    
    # Vérifier si le fichier a été modifié
    if ! cmp -s "$file" "$temp_file"; then
        mv "$temp_file" "$file"
        echo -e "${GREEN}✓ Modifié: $file${NC}"
        ((modified_files++))
    else
        rm "$temp_file"
    fi
    
    ((total_files++))
}

# Fonction pour parcourir récursivement les répertoires
process_directory() {
    local dir="$1"
    
    # Parcourir tous les fichiers .ts et .js
    find "$dir" -type f \( -name "*.ts" -o -name "*.js" \) \
        -not -path "*/node_modules/*" \
        -not -path "*/.git/*" \
        -not -path "*/dist/*" \
        -not -path "*/build/*" \
        -not -path "*/.angular/*" \
        -not -name "remove-console-logs.*" | while read -r file; do
        process_file "$file"
    done
}

# Démarrer le traitement
start_time=$(date +%s)

echo -e "${CYAN}📁 Traitement du répertoire: $(pwd)${NC}"
echo -e "${BLUE}📝 Extensions traitées: .ts, .js${NC}"
echo -e "${YELLOW}🚫 Répertoires exclus: node_modules, .git, dist, build, .angular${NC}"
echo ""

# Traiter le répertoire courant
process_directory "."

end_time=$(date +%s)
duration=$((end_time - start_time))

echo ""
echo -e "${CYAN}📊 Résumé:${NC}"
echo -e "${BLUE}   📄 Fichiers traités: $total_files${NC}"
echo -e "${GREEN}   ✏️  Fichiers modifiés: $modified_files${NC}"
echo -e "${BLUE}   ⏱️  Temps d'exécution: ${duration}s${NC}"

if [ $modified_files -gt 0 ]; then
    echo ""
    echo -e "${GREEN}✅ Suppression terminée avec succès!${NC}"
    echo -e "${YELLOW}💡 N'oubliez pas de tester votre application après cette modification.${NC}"
else
    echo -e "${BLUE}ℹ️  Aucun console.log trouvé à supprimer.${NC}"
fi
