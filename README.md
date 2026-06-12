# Mon Portefeuille 💰

Application de gestion d'argent personnelle et de business en ligne (vente de mèches).

## Fonctionnalités

- **Tableau de bord** : solde, dépenses du mois, bénéfice, valeur du stock, argent chez les livreurs, graphique des 6 derniers mois
- **Entrées / Sorties** : enregistrez tout votre argent qui entre et qui sort, par catégorie
- **Ventes** : enregistrez chaque vente, le stock diminue automatiquement et le bénéfice est calculé
- **Stock (mèches)** : vos produits avec prix d'achat, prix de vente, quantité et valeur totale du stock
- **Clients & dépôts** : vos clients et l'historique de leurs dépôts d'argent
- **Livreurs** : l'argent encaissé par chaque livreur et ce qu'il doit encore vous remettre
- **Dettes** : ce que vous devez et ce qu'on vous doit, avec suivi des remboursements

## Technologies

- **Backend** : Python (FastAPI)
- **Base de données** : PostgreSQL (dans Docker)
- **Frontend** : React (PWA installable)

## Démarrer l'application

Il faut avoir Docker installé. Ensuite, dans le dossier du projet :

```bash
docker compose up -d --build
```

Puis ouvrez votre navigateur sur **http://localhost:3000**

Pour arrêter l'application :

```bash
docker compose down
```

Vos données sont conservées même après l'arrêt (volume Docker `db_data`).

## 💻 Installer comme un logiciel sur le bureau (PC)

1. Ouvrez **http://localhost:3000** dans Chrome ou Edge
2. Cliquez sur l'icône **« Installer »** dans la barre d'adresse (à droite), ou Menu ⋮ → « Installer Mon Portefeuille »
3. L'application s'ouvre dans sa propre fenêtre et une icône est ajoutée sur votre bureau / menu démarrer

## 📱 Mettre l'icône sur l'iPhone

L'iPhone doit être connecté au **même Wi-Fi** que votre ordinateur.

1. Trouvez l'adresse IP de votre ordinateur : `hostname -I` (Linux) — par exemple `192.168.1.20`
2. Sur l'iPhone, ouvrez **Safari** et allez sur `http://192.168.1.20:3000`
3. Appuyez sur le bouton **Partager** (carré avec flèche) → **« Sur l'écran d'accueil »**
4. L'icône de l'application apparaît sur l'écran d'accueil comme une vraie app

> Note : l'application doit tourner sur votre ordinateur (`docker compose up -d`) pour que l'iPhone puisse y accéder.

## Documentation de l'API

Quand l'application tourne, la documentation interactive de l'API est disponible sur :
http://localhost:3000/api/docs (ou directement http://localhost:8000/docs depuis l'ordinateur)
