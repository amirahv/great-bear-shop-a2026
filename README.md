# The Great Bear Shop

The Great Bear Shop est un site de commerce électronique qui met en valeur des produits canadiens : livres, vêtements, produits de l'érable et jeux vidéo.

Le client peut parcourir le catalogue, gérer son panier, payer en ligne avec Stripe et suivre ses commandes à partir de son profil. L'administrateur dispose d'un tableau de bord pour gérer les utilisateurs, les commandes et l'inventaire.

Le projet est une application web complète : un frontend React (Vite + TypeScript + Bootstrap) communique avec une API REST Express qui s'appuie sur une base de données MongoDB.

# Fonctionnalités

## Pour l'utilisateur

- **Catalogue par catégorie** : livres, vêtements, produits de l'érable et jeux vidéo, avec une page de détails pour chaque produit.
- **Création de compte** : inscription avec nom, prénom, courriel, mot de passe (8 caractères minimum) et adresse (Maison, Travail ou Autre).
- **Connexion et déconnexion** : authentification par jeton JWT conservé dans un cookie `httpOnly`.
- **Panier** : ajout d'articles, modification des quantités et retrait d'articles. Le panier est enregistré dans la base de données et associé au compte.
- **Paiement en ligne** : saisie de l'adresse de livraison, puis paiement avec Stripe Checkout en mode test et page de retour affichant le résultat du paiement.
- **Réservation du stock** : les quantités sont réservées au moment de la commande. Des mécanismes de libération sont prévus en cas d’échec, d’expiration ou d’abandon du paiement ; les limites connues sont précisées dans la section Paiement avec Stripe.
- **Profil** :
  - affichage du nom, du courriel et de l'année d'inscription (« Membre depuis ») ;
  - modification du prénom, du nom, du courriel, du mot de passe et de l'adresse principale ;
  - historique des commandes avec la date, l'adresse de livraison, le total et le statut (Reçue, En cours, Expédiée, Livrée, Annulée) ;
  - bouton de déconnexion.

## Pour l'administrateur

- **Accès protégé** : le tableau de bord n'est accessible qu'aux comptes ayant le rôle `ADMIN`.
- **Utilisateurs** : consultation de la liste des comptes clients.
- **Commandes** : consultation de toutes les commandes et mise à jour de leur statut.
- **Inventaire** :
  - ajout de nouveaux produits ;
  - modification des produits existants (prix, stock, description, etc.) ;
  - désactivation et réactivation d'un produit sans le supprimer de la base de données.

# Paiement avec Stripe

L’intégration utilise Stripe Checkout en **mode test**. Elle relie le panier, les informations de livraison, la commande et le paiement.

## Travaux réalisés

- **Parcours depuis le panier** : saisie des informations de livraison et déclenchement du paiement.
- **Session Stripe Checkout** : création côté serveur d’une session associée à la commande et redirection vers Stripe.
- **Confirmation du paiement** : traitement du webhook Stripe et mise à jour de la commande.
- **Page de retour** : affichage du résultat du paiement et possibilité de reprendre le paiement de la même commande après un retour depuis Stripe.
- **Panier** : actualisation après confirmation du paiement.
- **Stock** : réservation des quantités lors de la commande et mécanismes de récupération pour les opérations interrompues.

## Essais confirmés

- Paiement réussi en mode test et actualisation du panier après confirmation.
- Parcours vérifié dans Microsoft Edge : **Panier → Stripe → Précédent → Reprendre le paiement → Paiement réussi**.
- Au sprint 6, essais d’expiration d’une commande sans session Stripe et de reprise sans deuxième retrait de stock. Ces essais ne couvrent pas tous les cas de récupération sur la version finale.

## Correctifs restant à développer

- **Éviter les commandes en double** : une deuxième commande peut encore être créée si l’utilisateur revient au panier et recommence le parcours d’achat. La réutilisation de la commande en attente doit être fiabilisée dans ce cas.
- **Libérer les réservations bloquées** : une réservation de stock peut rester conservée lorsqu’aucune session Stripe associée n’est retrouvée. Ce cas doit être pris en charge par le mécanisme de récupération.

## Validations restantes

- Compléter les essais de paiement refusé, d’annulation et d’expiration dans le parcours complet depuis le navigateur.
- Revérifier, après les dernières fusions, la cohérence entre le statut de la commande, le contenu du panier et les quantités en stock.
- Préparer et valider le passage aux paiements réels avant une mise en production. Les essais réalisés dans le cadre du projet concernent le mode test.

# Architecture

Le dépôt contient deux applications indépendantes : le frontend (`GreatBearShop/`) et le backend (`server/`).

```
great-bear-shop-a2026/
├── GreatBearShop/              # Frontend React + Vite
│   ├── public/images/          # Images des produits
│   └── src/
│       ├── api/                # Appels à l'API et interfaces TypeScript (inscription, profil)
│       ├── components/         # Composants réutilisables (Navbar, cartes produits, formulaires…)
│       ├── data/               # Données locales du catalogue
│       ├── pages/              # Pages associées aux routes (Profil, Panier, Administrateur…)
│       ├── services/           # Services d'appel à l'API (produits, administration)
│       ├── utils/              # Fonctions utilitaires (formatage des montants, dates, adresses)
│       └── main.tsx            # Point d'entrée et définition des routes (React Router)
│
└── server/                     # Backend Express + MongoDB
    ├── database/               # Script de peuplement MongoDB
    └── src/
        ├── controllers/        # Logique des routes (utilisateurs, produits, panier, commandes, paiements)
        ├── db/                 # Connexion à MongoDB
        ├── middleware/         # Vérification du jeton JWT et du rôle (CLIENT / ADMIN)
        ├── models/             # Modèles des documents (Utilisateur, Produit, Panier, Commande)
        ├── routes/             # Définition des routes de l'API
        ├── scripts/            # Script de peuplement des produits (npm run seed)
        ├── services/           # Authentification, Stripe, réservation et libération du stock
        ├── types/              # Types et énumérations partagés
        ├── utils/              # Gestion du cookie contenant le jeton
        └── server.ts           # Démarrage du serveur Express
```

## Fonctionnement général

1. Le frontend appelle l'API à l'adresse définie par `VITE_API_URL` (par défaut `http://localhost:4000`), en envoyant le cookie d'authentification avec `credentials: "include"`.
2. Les routes protégées passent par le middleware `authenticateToken`, qui valide le jeton JWT et récupère l'utilisateur, puis par `requireRole`, qui vérifie son rôle.
3. Les contrôleurs lisent et écrivent dans MongoDB, qui contient quatre collections : `utilisateurs`, `produits`, `paniers` et `commandes`.
4. Au paiement, le serveur crée une session Stripe Checkout. Stripe confirme ensuite le paiement par un webhook (`/api/paiements/webhook`) et la commande est mise à jour.
5. Un service de récupération tourne en arrière-plan pour terminer les opérations interrompues : commandes abandonnées, sessions Stripe expirées et stock à libérer.

## Routes de l'API

| Préfixe             | Rôle                                                                            |
| ------------------- | ------------------------------------------------------------------------------- |
| `/api/utilisateurs` | Inscription, connexion, déconnexion, profil, mise à jour et gestion des comptes |
| `/api/produits`     | Consultation du catalogue et gestion des produits (admin)                       |
| `/api/panier`       | Consultation et modification du panier de l'utilisateur connecté                |
| `/api/commandes`    | Création des commandes, historique du client et gestion des statuts (admin)     |
| `/api/paiements`    | Création de la session Stripe, synchronisation et webhook                       |

# Technologies utilisées

## Frontend

- **React** : interface utilisateur
- **TypeScript** : langage de programmation
- **Vite** : serveur de développement et outil de compilation
- **React Router** : navigation entre les pages
- **Bootstrap** : mise en page et composants visuels
- **React Hot Toast** : notifications (succès / erreurs)
- **Oxlint** : analyse statique du code

## Backend

- **Node.js** et **Express.js** : API REST
- **TypeScript** (exécuté avec **tsx**)
- **MongoDB** : base de données
- **JSON Web Token** et **cookie-parser** : authentification par cookie
- **bcrypt** : hachage des mots de passe
- **Stripe** : paiement en ligne
- **cors** et **dotenv** : configuration du serveur

## Outils

- **Git** et **GitHub** : gestion de versions et travail en équipe (branches et pull requests)
