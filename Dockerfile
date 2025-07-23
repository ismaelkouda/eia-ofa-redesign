FROM node:18 AS base
WORKDIR /app
COPY package.json .
#COPY package.json pnpm-lock.yaml ./
#RUN pnpm install --frozen-lockfile

FROM base AS dependencies
RUN npm install -g pnpm
RUN pnpm install
RUN pnpm install --frozen-lockfile

# ---- Build ----
FROM dependencies AS build

#ARG BUILD_ENV=dev  # ← Valeur par défaut
#ARG ENV=dev  # Valeur par défaut

COPY . .
#RUN sh -c "pnpm run build:${BUILD_ENV}"
RUN pnpm run build:${ENV}
RUN ls /app/dist/HrValue/browser


FROM php:8.2-apache

# Installez les extensions PHP nécessaires pour PostgreSQL et LDAP
RUN apt-get update && \
    a2enmod rewrite && \
    a2enmod ssl

#COPY --from=build dist /var/www/html
#RUN npm run test--from=build 
COPY --from=build /app/dist/HrValue/browser /var/www/html
RUN chmod -R 755 /var/www/html

# Exposez le port Apache
EXPOSE 80 
CMD ["apache2-foreground"]
