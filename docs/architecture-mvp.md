# Afya - Architecture MVP

## Principes

- Offline-first pour les parcours patient essentiels.
- Faible consommation de donnees mobiles.
- Separation nette entre logique metier et logique IA.
- Securite forte des donnees de sante.
- Evolution progressive vers davantage de services si la charge le justifie.

## Architecture Cible

### Mobile

- Application React Native avec Expo Router.
- Stockage local pour profil, historique recent, traitements et messages en attente.
- Synchronisation differ ee quand la connectivite revient.

### Backend applicatif

- Backend principal en Go avec Gin.
- Exposition des API REST pour auth, patients, medecins, chat, medicaments, notifications.
- RBAC centralise par role.

### Service IA

- Service Python separe du backend principal.
- Recoit les symptomes, renvoie triage, questions de suivi et recommandations.
- Ne renvoie jamais de diagnostic final.

### Donnees

- MongoDB pour les collections applicatives.
- Redis pour cache, sessions techniques, files courtes et contexte de synchronisation.

### Infra

- Nginx en frontal.
- AWS pour l'hebergement.
- Docker recommande pour l'isolation des services.

## Recommandation d'Implementation MVP

Le cahier des charges vise des microservices. Pour accelerer le MVP sans perdre la trajectoire long terme, nous pouvons partir sur :

- un backend Go unique mais modulaire,
- un service IA deja separe des le debut,
- des frontieres de domaines claires pour extraire plus tard auth, chat ou notifications si necessaire.

## Domaines API de Depart

- `POST /auth/request-otp`
- `POST /auth/verify-otp`
- `GET /me`
- `PATCH /me`
- `POST /symptoms/analyze`
- `GET /symptoms/history`
- `GET /patients`
- `GET /patients/:id`
- `POST /patients/:id/notes`
- `GET /conversations`
- `GET /conversations/:id/messages`
- `POST /conversations/:id/messages`
- `GET /medications`
- `POST /medications`
- `GET /notifications`

## Collections MongoDB Proposees

- `users`
- `patients`
- `doctors`
- `symptom_sessions`
- `consultation_notes`
- `prescriptions`
- `medications`
- `conversations`
- `messages`
- `notification_events`
- `sync_jobs`

## Donnees Sensibles

- Profil patient.
- Historique medical.
- Notes de consultation.
- Prescriptions.
- Conversations de chat.
- Resultats d'analyse IA.

## Securite Minimale Attendue

- JWT signe et rotation correcte des secrets.
- Chiffrement en transit via TLS.
- Chiffrement au repos pour les donnees sensibles.
- RBAC strict sur chaque route.
- Journalisation sans fuite de donnees medicales dans les logs.
- Audit des acces aux dossiers patients.

## Strategie Hors Ligne

- Conserver localement le profil patient, l'historique recent, les traitements et les brouillons.
- Marquer les mutations non synchronisees.
- Rejouer les operations dans l'ordre des que le reseau revient.
- Afficher clairement l'etat "en attente de sync".

## Tests a Prioriser

- Tests unitaires sur auth, RBAC et triage.
- Tests API sur les routes critiques.
- Tests de synchronisation hors ligne / retour reseau.
- Jeux d'evaluation du moteur IA.
- Tests de performance sur reseaux lents.
