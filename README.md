# The Green Writer — Blog Post Manager

A web application for writing and managing blog posts.

## Run the app (one command)

All you need is **Docker Desktop**, installed and running ([download](https://docs.docker.com/get-docker/)).

```bash
./scripts/setup.sh
```

When it finishes, the terminal shows:

```
  Test account ready — log in at http://localhost:3000

  Email     user.test@example.com
  Password  ••••••••••••••
```

Open **http://localhost:3000** and log in with that email and password.

### What the script does

1. Creates the configuration files (`.env`, `.env.production`) if they don't exist.
2. Generates a secret key (`JWT_SECRET`) that secures logins.
3. Starts the app: database, API and website.
4. Creates a test account with 12 posts, then shows its password.

It's safe to run again: your configuration is kept and a **new password** is shown.

> To use the images already published on GitHub instead of building them:
> `./scripts/setup.sh --pull`

## Useful commands

| I want to…                       | Command                                                          |
| -------------------------------- | ---------------------------------------------------------------- |
| Stop the app                     | `docker compose down`                                            |
| Add 50 test posts                | `docker compose exec api node dist-scripts/scripts/posts.js --count 50` |
| Get a new password               | `./scripts/setup.sh`                                             |
| Erase everything (data included) | `docker compose down -v`                                         |

## How it's organized

```
frontend/   the website (React)          → http://localhost:3000
backend/    the API and scripts          → http://localhost:8080/api
scripts/    setup.sh, the setup script
```

- `backend/scripts/seed.ts`: creates the test account and its posts.
- `backend/scripts/posts.ts`: adds test posts to an account.
- `backend/scripts/user.ts`: lists or creates accounts (`npm run user`).

## Image publishing

On every push to `master` (or `main`), GitHub automatically builds and publishes two images:

- `ghcr.io/gregorysababady/blogpostmanager-api`
- `ghcr.io/gregorysababady/blogpostmanager-web`

They are private by default. For someone else to download them with `--pull`, make them public
(GitHub → *Packages* → the image → *Package settings*) or ask them to log in with `docker login ghcr.io`.

## Local development (without Docker for the code)

```bash
npm run db:dev                          # starts only the database
cd backend && npm install && npm run start:dev
cd frontend && npm install && npm run dev
cd backend && npm run seed              # test account + posts
```
