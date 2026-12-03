# ---------- Étape 1 : build de l'application Angular ----------
FROM node:24-alpine AS build

WORKDIR /app

# Installation des dépendances (couche mise en cache tant que package*.json ne change pas)
COPY package.json package-lock.json ./
RUN npm ci

# Copie du code source et build de production
COPY . .
RUN npm run build

# ---------- Étape 2 : service des fichiers statiques avec Nginx ----------
FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/flows-anomalies/browser /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
