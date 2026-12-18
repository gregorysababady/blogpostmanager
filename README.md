# The Green Writer — Blog Post Manager

Une application web pour écrire et gérer des articles de blog.

## Lancer l'application (une seule commande)

Il faut seulement **Docker Desktop**, installé et ouvert ([télécharger](https://docs.docker.com/get-docker/)).

```bash
./scripts/setup.sh
```

À la fin, le terminal affiche :

```
  Test account ready — log in at http://localhost:3000

  Email     user.test@example.com
  Password  ••••••••••••••
```

Ouvrez **http://localhost:3000** et connectez-vous avec cet email et ce mot de passe.

### Ce que fait le script

1. Crée les fichiers de configuration (`.env`, `.env.production`) s'ils n'existent pas.
2. Génère une clé secrète (`JWT_SECRET`) qui sécurise les connexions.
3. Démarre l'application : base de données, API et site web.
4. Crée un compte de test avec 12 articles, puis affiche son mot de passe.

Vous pouvez le relancer sans risque : la configuration est conservée et un **nouveau mot de passe** est affiché.

> Pour utiliser les images déjà publiées sur GitHub au lieu de les construire :
> `./scripts/setup.sh --pull`

## Commandes utiles

| Je veux…                         | Commande                                                         |
| -------------------------------- | ---------------------------------------------------------------- |
| Arrêter l'application            | `docker compose down`                                            |
| Ajouter 50 articles de test      | `docker compose exec api node dist-scripts/scripts/posts.js --count 50` |
| Obtenir un nouveau mot de passe  | `./scripts/setup.sh`                                             |
| Tout effacer (données comprises) | `docker compose down -v`                                         |

## Comment c'est organisé

```
frontend/   le site web (React)          → http://localhost:3000
backend/    l'API et les scripts         → http://localhost:8080/api
scripts/    setup.sh, le script d'installation
```

- `backend/scripts/seed.ts` : crée le compte de test et ses articles.
- `backend/scripts/posts.ts` : ajoute des articles de test à un compte.
- `backend/scripts/user.ts` : liste ou crée des comptes (`npm run user`).

## Publication des images

À chaque push sur `master` (ou `main`), GitHub construit et publie automatiquement deux images :

- `ghcr.io/gregorysababady/blogpostmanager-api`
- `ghcr.io/gregorysababady/blogpostmanager-web`

Elles sont privées par défaut. Pour qu'une autre personne puisse les télécharger avec `--pull`, rendez-les publiques
(GitHub → *Packages* → l'image → *Package settings*) ou demandez-lui de se connecter avec `docker login ghcr.io`.

## Développement local (sans Docker pour le code)

```bash
npm run db:dev                          # démarre seulement la base de données
cd backend && npm install && npm run start:dev
cd frontend && npm install && npm run dev
cd backend && npm run seed              # compte de test + articles
```
