# Afya - Integration Mobile <-> Backend

## Reperes

- Mobile Expo: [afya](c:/Users/hp/projects/afya)
- Backend Go: `C:\Users\hp\projects\afya-api`
- Base URL backend locale attendue: `http://localhost:8080/api/v1`
- Stack mobile reseau / etat: `Redux Toolkit + redux-query`

Le backend reel est plus avance que le starter mobile, mais il ne couvre pas encore tout le cahier des charges. Ce document sert de reference pour brancher l'application mobile sur les endpoints existants sans perdre de vue les ecarts produit.

## Format de reponse

Toutes les routes backend renvoient une enveloppe commune :

```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

En erreur :

```json
{
  "success": false,
  "error": "message"
}
```

## Authentification actuelle

Le backend actuel ne suit pas encore le flux `telephone + OTP` du cahier des charges. Il expose aujourd'hui :

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`

Le modele reel est :

- inscription par `phone + password + role`
- connexion par `phone + password`
- session JWT avec `access_token` et `refresh_token`
- roles disponibles: `PATIENT`, `DOCTOR`

## Endpoints reels disponibles

### Auth

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`

### Utilisateur

- `GET /users/me`

### Patients

- `POST /patients/profile`
- `GET /patients/me`
- `GET /patients/:patientId`
- `POST /patients/:patientId/link-doctor`

### Medecins

- `POST /doctors/profile`
- `GET /doctors/me`
- `GET /doctors/patients?page=1&limit=20`

### Dossier medical

- `POST /medical/consultations`
- `GET /medical/patients/:patientId/records?page=1&limit=20`

### Prescriptions

- `POST /prescriptions`
- `POST /prescriptions/:prescriptionId/reminders`
- `GET /prescriptions/patients/:patientId?page=1&limit=20`

### Chat

- `POST /chat/messages`
- `GET /chat/conversations/:otherUserId?page=1&limit=20`

### Notifications push

- `POST /notifications/devices`
- `POST /notifications/devices/unregister`

## Ce qui colle deja au cahier des charges

- auth par numero de telephone
- separation `patient / medecin`
- profils patient et medecin
- lien patient-medecin
- dossier medical et notes de consultation
- prescriptions et rappels
- chat patient-medecin
- notifications push
- MongoDB, Redis, JWT, RBAC

## Ecarts importants avec le cahier des charges

### Non implementes cote backend a ce stade

- OTP SMS pour l'authentification
- role administrateur
- module IA de triage
- questions de suivi IA
- recommandations IA et niveau de gravite
- OCR d'ordonnances / labos
- saisie vocale
- mode hors ligne et strategie de synchronisation explicite
- support multilingue
- historique de conversation IA patient
- endpoints de notification type inbox ou alertes systeme

### Ecarts metier a garder en tete

- le backend autorise `diagnosis` dans les consultations medecin, ce qui est normal pour le medecin, mais rien n'expose encore un flux IA distinct non diagnostique
- le suivi des medicaments passe aujourd'hui par les prescriptions medecin, pas encore par une saisie libre patient
- le chat repose sur des relations patient-medecin deja liees

## Priorites d'integration mobile

### Priorite 1

- ecran login / register base sur `phone + password`
- recuperation de `users/me`
- creation de profil patient / medecin

### Priorite 2

- vue patient `mon profil`
- vue medecin `mes patients`
- conversation patient-medecin

### Priorite 3

- dossier medical
- prescriptions
- enregistrement du device push

## Recommendation produit-technique

Pour avancer vite sans bloquer le mobile :

- brancher d'abord le mobile sur le backend reel actuel
- garder l'UX prete a migrer plus tard vers `OTP` au lieu de `password`
- reserver le wording IA pour le futur service de triage, non encore expose
- separer clairement les ecrans "backend clinique actuel" et "module IA futur"

## Note technique sur la stack

`redux-query` est plus ancien que l'ecosysteme React 19 actuel. Dans ce repo, il est installe volontairement car c'est ton choix d'architecture, avec un store `Redux Toolkit` pour l'etat applicatif et `redux-query` pour l'execution des requetes et le suivi reseau.
