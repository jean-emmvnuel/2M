# 2M — Gestion Financière Personnelle (Money Management)

**2M (Money Management)** est une application web progressive (PWA) moderne et mobile-first dédiée à la gestion des finances personnelles. Conçue avec React, Tailwind CSS, Recharts, Framer Motion, React Hook Form et Zod, elle suit les standards **Apple Human Interface & Fluid Interfaces** (typographie système SF Pro / Plus Jakarta Sans, matériaux translucides, ressorts critiques sans rebond parasite, feedback instantané au `pointer-down`) sans aucun marqueur visuel générique : un **mode Clair** nuancé (`#F6F7F9` / `#FFFFFF` / `#0F172A`) et un **mode Sombre** ardoise profond (`#0B0D12` / `#13161D`), rehaussés d’un vert émeraude teal FinTech (`#0D9488` / `#14B8A6`).

Elle intègre également une **mascotte géométrique (« Kauri 2M »)** pour humaniser les états vides, un **ErrorBoundary** avec sauvegarde d’urgence JSON, une **bannière de détection hors ligne** en temps réel et une cohérence stricte des icônes (style uniforme avec remplissage subtil sur l’onglet actif).

---

## Fonctionnalités principales

### 1. Accès direct & Tableau de bord
- Ouverture directe sur le tableau de bord sans page de garde ni données fictives : vous démarrez sur un espace vierge prêt pour vos propres comptes et opérations.
- Solde total disponible, revenus et dépenses du mois, aperçu de l’épargne et **bouton de masquage des montants** pour protéger votre confidentialité.
- Graphique **Revenus vs Dépenses** sur 6 mois, opérations récentes, prochains abonnements et alertes budgétaires en temps réel.

### 2. Saisie tactile optimisée, Autocomplétion & Statistiques par description
- **Modal d’ajout tactile mobile** : grand champ montant, pilules horizontales de sélection de compte, **grille tactile à 4 colonnes** (Besoins essentiels, Envies, Sources de revenus) et sélecteur de date rapide (**Aujourd’hui**, **Hier**, ou calendrier).
- **Autocomplétion intelligente** : les descriptions déjà saisies sont suggérées automatiquement avec leur compteur d’utilisation et leur catégorie associée.
- **Statistiques par description** : cumul, fréquence, moyenne et part en pourcentage par libellé dans la page Analytique.
- Recherche instantanée et filtres par type (`revenu`, `dépense`, `transfert`, `allocation`), catégorie et période.

### 3. Comptes (Wallets), Coffres d’épargne & Répartition des revenus
- Multi-comptes : **Espèces**, **Comptes bancaires**, **Orange Money**, **Wave**, **MTN Mobile Money** et comptes personnalisés, avec transferts internes sans impact sur les totaux revenus/dépenses.
- **Coffres d’épargne** : objectifs financiers, barre de progression, estimation de complétion, dépôts/retraits, historique et archivage.
- **Répartition des revenus** : règles en pourcentage (plafonné à 100 %) ou en montant fixe, prévisualisation visuelle et exécution vers vos coffres.

### 4. Outils, Dettes, Abonnements & Budgets
- **Page Outils** (grille Bento à 2 colonnes) regroupant Répartir, Analytique, Budgets, Comptes, Épargne, Abonnements, Dettes, Rappels et Profil.
- **Dettes & Prêts** : suivi des emprunts et créances, taux d’intérêt, échéancier et historique des remboursements.
- **Abonnements** : coût mensuel et annuel estimé, mise en pause/reprise et simulation de paiement.
- **Budgets mensuels** : plafonds par catégorie avec alertes automatiques (`>= 80 %` et `>= 100 %`).

### 5. PWA, Splash Screen & Ergonomie iPhone / Mobile
- **Barre de navigation flottante** (`Accueil`, `Opérations`, bouton central `+`, `Épargne`, `Outils`) avec effet verre dépoli Apple et prise en charge des zones sûres iPhone (`env(safe-area-inset-top)` pour la barre de statut / Dynamic Island et `env(safe-area-inset-bottom)` pour la barre Home).
- **Splash Screen animé** « 2M — Money Management » au lancement et icônes Apple squircle (`180x180`, `192x192`, `512x512`).
- **Manifeste PWA (`public/manifest.json`)** avec capture de liens (`handle_links: "preferred"`, `launch_handler: ["focus-existing", "auto"]`), mise en cache hors ligne Workbox (`offline.html`) et guide d’installation Safari iOS.

### 6. Multi-devises, Thème & Sauvegarde
- Bascule **Clair (`#ffffff`) / Sombre (`#000000`)** depuis l’en-tête ou les paramètres.
- **Multi-devises** (`FCFA / XOF` par défaut, `EUR`, `USD`, `GBP`), **export JSON** et suppression des données locales.

---

## Stack technique

- **Framework :** React 18 + Vite
- **Routage :** React Router DOM v6
- **Style :** Tailwind CSS + variables CSS Clair/Sombre
- **Icônes :** Lucide React
- **Graphiques :** Recharts
- **Animations :** Framer Motion (ressorts Apple & support `prefers-reduced-motion`)
- **Formulaires & Validation :** React Hook Form + Zod
- **PWA :** `vite-plugin-pwa` (Workbox) + `public/manifest.json`
- **Persistance :** `localStorage` avec couche d’abstraction prête pour une API REST NestJS (`src/services/api.js`)

---

## Architecture financière

Tous les calculs financiers sont centralisés dans `src/utils/finance.js` en arithmétique entière :
- Les montants sont stockés sous forme d’entiers (en FCFA) sans calcul à virgule flottante.
- Les revenus augmentent le solde du compte sélectionné ; les dépenses le diminuent après vérification du solde disponible.
- Les transferts internes et allocations d’épargne n’affectent pas les totaux mensuels de revenus/dépenses.

---

## Démarrage rapide

```bash
# 1. Installer les dépendances
npm install

# 2. Lancer le serveur de développement
npm run dev

# 3. Construire pour la production
npm run build

# 4. Prévisualiser le build de production
npm run preview
```

---

## Licence

Projet personnel — **2M Money Management**.
