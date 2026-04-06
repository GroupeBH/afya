# Afya

Base mobile Expo / React Native pour Afya, un assistant sante mobile pense pour les contextes a faible connectivite.

## Demarrage

```bash
npm install
npm run start
```

## Documentation Projet

- [Fondations produit](./docs/fondations-produit.md)
- [Architecture MVP](./docs/architecture-mvp.md)
- [Design system](./docs/design-system.md)
- [Integration mobile-backend](./docs/mobile-backend-integration.md)

## Direction actuelle du repo

- Theme visuel aligne sur la charte Afya.
- Ecran d'accueil remplace par une base produit exploitable.
- Second onglet dedie au MVP, a l'architecture et a la roadmap.
- Rappel explicite que l'IA assiste sans poser de diagnostic.
- Store global base sur Redux Toolkit.
- Couche reseau basee sur redux-query et alignee sur le backend Go voisin `../afya-api`.

## Connexion au backend

Le backend du projet est dans le dossier voisin `C:\Users\hp\projects\afya-api`.

Configurer l'URL de l'API mobile :

```bash
Copy-Item .env.example .env
```

Variables disponibles :

- `EXPO_PUBLIC_AFYA_API_URL`
- `EXPO_PUBLIC_AFYA_API_TIMEOUT_MS`

## Stack cible

- Mobile: React Native + Expo Router + TypeScript
- Backend: Go + Gin
- Service IA: Python
- Donnees: MongoDB + Redis
- Infra: AWS + Nginx + Docker
