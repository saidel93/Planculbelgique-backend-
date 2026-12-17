# PlanCul Belgique — Backend Sanity (Studio)

Ce dépôt contient le **Studio Sanity** de planculbelgiquelbelgique.com : c’est là que vous gérez les **villes, catégories, profils, articles du blog**, les **emails (leads)** et les **réglages du site**.

## Ce que contient le Studio

| Menu | Usage |
|------|-------|
| 👤 Profils | Tous les profils · ⭐ en vedette · ⚠️ à corriger · par ville · par catégorie |
| 🏙️ Villes | Les 24 villes de Belgique francophone. Texte SEO et titre SEO par ville |
| 💝 Catégories | Les catégories de rencontre, avec texte SEO |
| 📝 Blog | Articles avec chapeau, image, contenu (titres H2/H3 = sommaire) et date |
| 📧 Leads (emails) | Emails collectés par la fenêtre du site (lecture seule) |
| ⚙️ Réglages du site | Lien d’affiliation, titres et descriptions SEO des pages |
| 🏷️ Textes de l’accueil | Sous-titre de la page d’accueil |
| 🌐 Traductions | Libellés du menu et du pied de page |
| 📥 Import JSON | Coller du JSON pour ajouter ou modifier des profils, villes, catégories ou articles |

## Structure du dépôt

- `schemas/` : les types de contenu
- `plugins/JsonImportTool.tsx` : l’outil « Import JSON »
- `scripts/import.js` : importe les données de départ
- `scripts/fix-data.ts` : vérifie et répare les données (URL manquantes, villes en double…)
- `data/` : données de départ (réglages, 24 villes, profils de test optionnels)

## Étapes (une seule fois)

### 1. Créer le projet Sanity
1. Allez sur https://www.sanity.io/manage et connectez-vous.
2. **Create new project** → nom : `PlanCul Belgique` → dataset : `production`.
3. Copiez le **Project ID** (ex. `abc123xy`).

### 2. Installer et configurer
```bash
cp .env.example .env
# Dans .env, mettez votre Project ID : SANITY_STUDIO_PROJECT_ID=abc123xy
npm install
npx sanity login          # choisissez votre compte (Google, par exemple)
```

### 3. Importer les données de départ
```bash
npm run import-all             # réglages, textes, traductions et 24 villes
npm run import-all:test        # optionnel : ajoute 24 profils de test à noms aléatoires
```
⚠️ À faire sur un projet neuf. Les documents portant le même identifiant sont remplacés.

### 4. Mettre le Studio en ligne
```bash
npm run deploy                 # choisissez un nom d’hôte, ex. planculbelgique → https://planculbelgique.sanity.studio
```
Si le nom est déjà pris, changez `SANITY_STUDIO_HOSTNAME` dans `.env`.

Ensuite, ouvrez **⚙️ Réglages du site**, saisissez votre **lien d’affiliation**, et cliquez **Publish**.

### 5. Créer le token pour le site (enregistrement des emails)
1. Sur sanity.io/manage → votre projet → **API → Tokens → Add API token**.
2. Nom : `netlify-planculbelgique` · Rôle : **Editor**.
3. Copiez le token tout de suite (il n’est plus affiché).
4. Mettez-le dans Netlify comme variable `SANITY_API_TOKEN` (à marquer **Secret**). **Ne le mettez jamais dans GitHub.**

### 6. Autoriser le site (CORS)
Le menu du site interroge Sanity depuis le navigateur. Sur sanity.io/manage → votre projet → **API → CORS origins → Add CORS origin** :
- l’adresse Netlify du site (ex. `https://dazzling-cat-e5b2a0.netlify.app`), avec « Allow credentials » décoché
- `https://planculbelgiquelbelgique.com` et `https://www.planculbelgiquelbelgique.com`, si le domaine est en ligne

### 7. Relier le site
Dans Netlify → **Site configuration → Environment variables** :

| Variable | Valeur |
|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | le Project ID de l’étape 1 |
| `NEXT_PUBLIC_SANITY_DATASET` | `production` |
| `NEXT_PUBLIC_SITE_SLUG` | `planculbelgique` |
| `SANITY_API_TOKEN` | le token de l’étape 5 (Secret) |

Puis **Deploys → Trigger deploy → Clear cache and deploy site**.

## Vérifier les données

```bash
npm run check-data     # liste les problèmes, ne modifie rien
npm run fix-data       # crée les URL manquantes
```

## Ajouter du contenu
- **Profils** : reliez chaque profil à une ville et à une catégorie. Les profils sans ville ou sans catégorie n’apparaissent sur aucune page.
- **Villes** : une fiche par ville, avec une URL unique (ex. `bruxelles`).
- **Blog** : cochez **Publié** pour afficher un article. Utilisez des titres H2 et H3 pour le sommaire, et ajoutez des liens vers vos villes et catégories.
- **Import JSON** : pour ajouter beaucoup de profils ou d’articles d’un coup. Cliquez **Charger template vide** pour voir le format attendu.

## Commandes utiles

| Commande | Action |
|---|---|
| `npm run dev` | Studio en local (http://localhost:3333) |
| `npm run deploy` | Met le Studio en ligne |
| `npm run import-all` | Importe les données de départ |
| `npm run check-data` / `fix-data` | Vérifie / répare les données |
