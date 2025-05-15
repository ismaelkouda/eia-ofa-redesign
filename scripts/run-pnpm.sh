#!/bin/sh

# Ajoute le chemin par défaut de pnpm s'il n'est pas déjà dans le PATH
export PATH="$HOME/.local/share/pnpm:$PATH"

# Vérifie si pnpm est installé
if ! command -v pnpm >/dev/null 2>&1; then
  echo "❌ 'pnpm' is not installed or not available in PATH."
  echo "➡️  Please install it: https://pnpm.io/installation"
  exit 1
fi

# Exécute la commande avec les arguments donnés
exec pnpm "$@"
