# Afya - Fondations Produit

## Vision

Afya est un assistant sante mobile pense pour les contextes a faible connectivite et a ressources limitees. Le produit aide un patient a decrire ses symptomes, comprend le niveau de gravite, propose des actions simples et oriente vers un professionnel de sante quand cela devient necessaire.

## Probleme que le produit adresse

- Acces limite aux medecins et structures de soins.
- Connexion Internet instable et couteuse.
- Forte presence d'appareils Android d'entree de gamme.
- Difficultes a decrire rapidement des symptomes ou a conserver un historique de sante fiable.

## Promesse Produit

- Donner une premiere orientation claire sans remplacer un medecin.
- Structurer les informations patient pour faciliter la prise en charge.
- Rendre l'acces au suivi medical plus simple, plus rapide et plus continu.

## Regles Produit Non Negociables

- L'IA ne pose jamais de diagnostic medical.
- Le systeme fournit un triage, des questions de suivi et des recommandations d'orientation.
- Toute situation moyenne ou elevee doit encourager une consultation medicale.
- Les donnees de sante sont traitees comme des donnees sensibles.
- Les parcours critiques doivent fonctionner avec une faible bande passante et un mode hors ligne degrade.

## Personas Principaux

### Patient

- Besoin d'expliquer ses symptomes simplement.
- Besoin d'un historique medical personnel.
- Besoin de rappels medicaux et de contacts d'urgence.
- Besoin d'echanger avec un medecin depuis un telephone modeste.

### Medecin

- Besoin de retrouver rapidement le contexte d'un patient.
- Besoin d'acceder aux symptomes, conversations IA et historique recent.
- Besoin d'ajouter des notes et des prescriptions.

### Administrateur

- Besoin de piloter les comptes, les roles et la supervision de la plateforme.
- Le role est prevu mais peut etre limite dans le MVP.

## MVP Prioritaire

### Lot 1 - Fondations

- Authentification par numero de telephone + OTP.
- Gestion de session JWT.
- Gestion de roles patient / medecin / admin.
- Profil patient.

### Lot 2 - Coeur patient

- Saisie de symptomes en texte.
- Triage IA avec niveau faible / moyen / eleve.
- Questions de suivi contextuelles.
- Recommandations d'action simples.
- Historique recent des symptomes.

### Lot 3 - Liaison patient-medecin

- Liste des patients cote medecin.
- Consultation du dossier medical.
- Chat securise patient-medecin.
- Notes de consultation.

### Lot 4 - Usage quotidien

- Suivi des medicaments.
- Rappels de prise.
- Contacts d'urgence.
- Stockage local et synchronisation des que le reseau revient.

## Fonctions Hors MVP Initial

- OCR d'ordonnances et resultats de laboratoire.
- Support vocal complet.
- Assistant medecin avance.
- Integrations tierces.
- Multilingue complet au-dela du francais si l'equipe n'a pas encore les ressources de localisation.

## Parcours MVP Cles

### Parcours patient

1. Se connecter avec OTP.
2. Completer son profil.
3. Decrire ses symptomes.
4. Recevoir un niveau de gravite et des conseils d'orientation.
5. Retrouver son historique et contacter un medecin si besoin.

### Parcours medecin

1. Se connecter avec son role medecin.
2. Ouvrir la liste de ses patients.
3. Consulter le resume patient.
4. Lire le contexte IA et l'historique.
5. Ajouter une note ou une prescription.

## KPI de Reference

- Taux d'inscription et d'activation.
- Nombre de triages completes par semaine.
- Temps moyen entre declaration de symptomes et recommandation.
- Taux d'ouverture des rappels medicaux.
- Taux de reponse medecin sur le chat.
- Satisfaction patient et medecin.

## Decision Produit pour le Repo

Pour cette base de projet, nous alignons l'application mobile sur le MVP prioritaire :

- accueil orientee patient,
- positionnement clair de l'IA,
- mise en avant du mode hors ligne,
- lisibilite forte pour Android d'entree de gamme,
- structure documentaire exploitable par produit, design et dev.
