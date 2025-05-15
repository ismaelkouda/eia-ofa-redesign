#!/bin/sh

# Détection de l'environnement utilisé (par défaut : development)
ENV=${1:-development}

# Mapping vers le bon fichier
if [ "$ENV" = "production" ]; then
  ENV_FILE="src/environments/environment.prod.ts"
else
  ENV_FILE="src/environments/environment.ts"
fi

# Vérifie que le fichier existe
if [ ! -f "$ENV_FILE" ]; then
  echo "❌ Environment file not found: $ENV_FILE"
  exit 1
fi

# Extraction de la base URL
API_URL=$(grep "apiBaseUrl" "$ENV_FILE" | sed -E "s/.*apiBaseUrl:\s*'([^']+)'/\1/")

# Vérification
if [ -z "$API_URL" ]; then
  echo "❌ 'apiBaseUrl' not found in $ENV_FILE"
  exit 1
fi

echo "🔧 Environment: $ENV"
echo "🌍 API base URL: $API_URL"

# Ping simple de l’API
echo "🔎 Checking if the API is reachable..."
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL")

if [ "$STATUS" -eq 200 ]; then
  echo "✅ API is reachable (HTTP 200)"
else
  echo "⚠️  API responded with status: $STATUS"
fi
