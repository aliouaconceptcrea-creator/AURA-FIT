# AURA FIT — PRD (Product Requirements Document)

**Version :** 1.0 — 10 décembre 2026
**Auteur :** Mourad Alioua (Alioua Conception Création)
**Statut :** Prototype reconstruit — dashboard « WOW » fonctionnel sur Expo Snack
**Plateforme :** React Native / Expo (test via Expo Go) — iOS & Android

---

## 1. Vision

AURA FIT est une application fitness qui donne envie de bouger tous les jours.
Là où les applis de suivi se contentent de chiffres, AURA FIT mise sur une
expérience visuelle immédiate : on ouvre l'app, on voit en un coup d'œil où
on en est, et on a envie de lancer sa séance.

**Promesse :** « Ton aura du jour, en un regard. »

## 2. Public cible

- Adultes actifs qui s'entraînent 3 à 5 fois par semaine.
- Utilisateurs qui veulent un suivi simple, sans saisie fastidieuse.
- Personnes motivées par la régularité (séries de jours, objectifs quotidiens).

## 3. Objectifs du produit

1. Montrer la progression quotidienne en moins de 3 secondes après ouverture.
2. Lancer une séance en 2 taps maximum depuis l'accueil.
3. Encourager la régularité par des séries (streaks) et des objectifs atteignables.
4. Rester 100 % testable sur Expo Snack / Expo Go, sans configuration native.

## 4. Fonctionnalités — V1 (prototype actuel)

### 4.1 Dashboard « WOW » (écran d'accueil)
- Carte héro en dégradé avec les **3 anneaux d'activité animés** :
  - **Bouger** — calories actives (objectif : 800 kcal/jour).
  - **S'entraîner** — minutes d'entraînement (objectif : 45 min/jour).
  - **Se lever** — heures avec au moins 1 minute debout (objectif : 12 h/jour).
- Animation d'entrée des anneaux (API Animated native, pas de reanimated).
- Badge de série : nombre de jours consécutifs avec objectif atteint.
- Date du jour en français, salutation personnalisée.

### 4.2 Statistiques rapides
- Pas du jour, fréquence cardiaque moyenne, durée de sommeil.
- Cartes en glassmorphism (`expo-blur`).

### 4.3 Semaine
- Graphique en barres animées, jour par jour (Lun → Dim).
- Le jour le plus actif est mis en valeur.

### 4.4 Séances du jour
- Liste de séances avec durée, intensité, type et barre de progression.
- Tap sur une séance → panneau d'action « Démarrer ».
- Exemples V1 : Full Body Express (32 min), Haut du corps (45 min),
  Mobilité & gainage (20 min).

### 4.5 Navigation
- Barre de navigation flottante en pilule, effet verre dépoli.
- Onglets : Accueil, Séances, Stats, Profil.

## 5. Fonctionnalités — V2 (roadmap)

| Priorité | Fonctionnalité |
|----------|----------------|
| Haute | ~~Bibliothèque de séances avec minuteur et séries~~ — **livrée en V1.1 le 10 décembre 2026** (6 séances, minuteur travail/repos, pause, suivant, écran de fin) |
| Haute | Authentification (Firebase Auth : Google / Apple) |
| Moyenne | Historique et statistiques mensuelles |
| Moyenne | Défis entre amis et fil social |
| Basse | Rappels intelligents et notifications |
| Basse | Mode hors-ligne et synchronisation |

## 6. Design system

- **Thème :** sombre premium, fond `#0B0B12`, surfaces `#14141F` / `#1C1C2B`.
- **Couleur principale :** violet `#7C5CFF` ; accent cyan `#22D3EE` ; succès `#34D399`.
- **Anneaux :** violet (bouger), cyan (s'entraîner), vert (se lever).
- **Typographie :** titres en gras 800, corps 15, légendes 12.
- **Rayons :** cartes 18 px, héro 26 px, pilule 999 px.
- **Effets :** dégradés `expo-linear-gradient`, verre dépoli `expo-blur`,
  anneaux SVG `react-native-svg`.

## 7. Stack technique

- **Framework :** React Native avec Expo (SDK compatible Snack).
- **Dépendances :** `react-native-svg`, `expo-blur`, `expo-linear-gradient`
  (toutes présentes par défaut dans le template Snack).
- **Animations :** API `Animated` native de React Native uniquement.
- **Backend (V2) :** Firebase — Auth, Firestore, Storage.
- **Code :** un seul fichier `App.js` pour le prototype Snack ; structure
  modulaire (composants / écrans / services) dès le passage en projet Expo
  complet.

## 8. Critères d'acceptation V1

- [x] Le fichier `App.js` se colle tel quel dans snack.expo.dev et s'affiche.
- [x] Le QR code Snack fonctionne avec Expo Go.
- [x] Les anneaux s'animent à l'ouverture sans erreur.
- [x] Aucune dépendance hors template Snack.
- [x] V1.1 : bibliothèque de 6 séances avec minuteur (travail/repos, séries, pause, suivant, écran de fin).
- [ ] Testé sur un vrai téléphone (Expo Go) par Mourad.
- [ ] Retours design notés pour la V1.1.

## 9. Risques et points d'attention

- **Données démo :** les chiffres actuels sont fictifs ; ne pas les confondre
  avec des mesures réelles avant le branchement santé (V2).
- **Santé :** le branchement HealthKit / Health Connect demandera les
  autorisations système ; prévoir des écrans d'explication.
- **Performance :** garder les animations sur l'API native ; éviter
  reanimated tant que le prototype reste sur Snack.

## 10. Fichiers du projet

| Fichier | Contenu |
|---------|---------|
| `App.js` | Prototype complet du dashboard « WOW » (Expo Snack) |
| `AURA_FIT_PRD.md` | Ce document |
| Dépôt GitHub | `aliouaconceptcrea-creator/AURA-FIT` |

---

*Document reconstruit le 10 décembre 2026, en même temps que le prototype —
le PRD et le code originaux de juillet 2026 n'ont pas été retrouvés.*
