# 2M — Gestion Financière Personnelle (Money Management)

**2M (Money Management)** est une application web progressive (PWA) moderne et mobile-first dédiée à la gestion des finances personnelles. Conçue avec React, Tailwind CSS, Recharts, Framer Motion, React Hook Form et Zod, elle offre une expérience FinTech sombre, fluide et épurée, optimisée aussi bien pour l'usage mobile en mode PWA que sur ordinateur.

---

## Fonctionnalités principales

### 1. Tableau de bord & Mode Confidentialité
- Message de bienvenue personnalisé, solde total disponible sur l'ensemble des comptes, revenus et dépenses du mois, et aperçu de l'épargne.
- **Bouton de masquage des montants** en un clic pour protéger la confidentialité des soldes sur tous les écrans.
- Graphique interactif **Revenus vs Dépenses** sur 6 mois, transactions récentes, prochains prélèvements d'abonnements et alertes budgétaires en temps réel.

### 2. Transactions & Comptes (Portefeuilles)
- Gestion complète (ajout, modification, suppression avec confirmation) des **Revenus** et **Dépenses** avec validation React Hook Form + Zod.
- Recherche instantanée et filtres par type (`revenu`, `dépense`, `transfert`, `allocation`), par catégorie et par période (`Ce mois-ci`, `7 derniers jours`, `30 derniers jours`).
- Multi-comptes : **Espèces**, **Comptes bancaires**, **Orange Money**, **Wave**, **MTN Mobile Money** et comptes personnalisés.
- **Transferts internes** entre portefeuilles sans impacter les totaux de revenus ou de dépenses.

### 3. Coffres d'épargne (Vaults) & Répartition des revenus
- Création de **coffres d'épargne** avec objectif financier, date cible, icône, barre de progression et estimation de complétion.
- Dépôts et retraits depuis n'importe quel compte avec historique complet des contributions, modification et archivage.
- **Répartition automatique des revenus** : définissez des règles en pourcentage (plafonné à 100 %) ou en montant fixe, visualisez la distribution, ajustez les montants avant confirmation et exécutez les virements internes vers vos coffres.

### 4. Dettes, Abonnements & Budgets mensuels
- **Dettes & Prêts** : suivi de l'argent emprunté et prêté, taux d'intérêt, échéancier, rappels et historique des remboursements.
- **Abonnements** : suivi des paiements récurrents (Netflix, Spotify, Canal+, Fibre Internet, Google One, Hébergement Cloud, etc.), coût mensuel et annuel estimé, mise en pause/reprise et simulation de paiement.
- **Budgets mensuels** : plafonds de dépenses par catégorie avec états d'alerte (`>= 80 %`) et de dépassement (`>= 100 %`).

### 5. Analytique, Rappels & Paramètres
- **Analytique financière** avec vues Hebdomadaire / Mensuelle / Annuelle : flux de trésorerie, répartition par catégorie, évolution de l'épargne, solde net mensuel, suivi des dettes et coût des abonnements.
- **Centre de notifications** avec gestion lu/non-lu et préférences de rappels configurables.
- **Multi-devises** (`FCFA / XOF` par défaut, ainsi que `EUR`, `USD`, `GBP`), **export JSON des données**, réinitialisation de démo et authentification locale simulée (`Bienvenue`, `Connexion`, `Inscription`, `Mot de passe oublié`).

### 6. Mobile-First & Progressive Web App (PWA)
- **Barre de navigation inférieure fixe** (`Accueil`, `Transactions`, `Épargne`, `Abonnements`, `Profil`) avec bouton d'action rapide `+` et prise en charge des zones sûres iOS (`env(safe-area-inset-top)` et `env(safe-area-inset-bottom)`) en mode PWA autonome.
- Barre latérale épurée sur ordinateur.
- Manifeste installable (`2M — Money Management`), mise en cache Workbox pour le mode hors ligne (`offline.html`) et guide d'installation manuel pour Safari sur iPhone/iPad.

---

## Stack technique

- **Framework :** React 18 + Vite
- **Routage :** React Router DOM v6
- **Style :** Tailwind CSS
- **Icônes :** Lucide React
- **Graphiques :** Recharts
- **Animations :** Framer Motion
- **Formulaires & Validation :** React Hook Form + Zod
- **PWA :** `vite-plugin-pwa` (Workbox)
- **Persistance :** `localStorage` avec couche d'abstraction prête pour une API REST NestJS (`src/services/api.js`)

---

## Architecture financière

Tous les calculs financiers sont centralisés dans `src/utils/finance.js` en arithmétique entière :
- Les montants sont stockés sous forme d'entiers (en FCFA) sans calcul à virgule flottante.
- Les revenus augmentent le solde du compte sélectionné ; les dépenses le diminuent après vérification du solde disponible.
- Les transferts internes et allocations d'épargne n'affectent pas les totaux mensuels de revenus/dépenses.
- La simulation d'un prélèvement d'abonnement génère une transaction de dépense et décale automatiquement la prochaine date de facturation.

---

## Structure du projet

```text
src/
├── components/
│   ├── dashboard/       # Graphiques de trésorerie
│   ├── layout/          # BottomNav, Sidebar, MobileHeader
│   ├── transactions/    # TransactionFormModal, TransactionRow
│   └── ui/              # Modal, ConfirmDialog, ProgressBar, InstallPWABanner, Logo
├── constants/           # Devises, catégories, types de comptes, navigation
├── context/             # AuthContext, FinanceContext, ToastContext
├── data/                # Jeu de données initial réaliste (FCFA / XOF)
├── hooks/               # useCurrency, usePWAInstall
├── layouts/             # AppLayout, AuthLayout
├── pages/               # Dashboard, Transactions, Accounts, Savings, Allocation,
│                        # Debts, Subscriptions, Budgets, Notifications, Analytics, Profile, Auth
├── routes/              # Routes publiques et protégées
├── services/            # Helpers localStorage et adaptateur API NestJS
└── utils/               # Moteur de calcul financier entier et formateurs
```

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
