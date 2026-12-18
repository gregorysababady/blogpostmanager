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
- `backend/scripts/config.ts`: writes a ready-to-run `docker-compose.yml` and `.env` for the published images
  (see [Quick start](#quick-start-images-only-no-clone)).

## Image publishing

On every push to `master` (or `main`), GitHub automatically builds and publishes two images:

- `ghcr.io/gregorysababady/blogpostmanager-api`
- `ghcr.io/gregorysababady/blogpostmanager-web`

Both images are public: anyone can pull them without `docker login`.

## Run from the published images

Both images are configured at startup with environment variables; nothing is baked in.

| Image                  | What it is                                                     |
| ---------------------- | -------------------------------------------------------------- |
| `blogpostmanager-api`  | The API (NestJS + Prisma), listens on port 8080                |
| `blogpostmanager-web`  | Nginx serving the website and forwarding `/api/` to the API    |

### Quick start (images only, no clone)

All you need is Docker. In an empty folder:

```bash
# 1. Pull the API image (it holds the config script)
docker pull ghcr.io/gregorysababady/blogpostmanager-api

# 2. Write docker-compose.yml and .env (random secrets, test account) into this folder
docker run --rm -v "${PWD}:/out" ghcr.io/gregorysababady/blogpostmanager-api node dist-scripts/scripts/config.js

# 3. Download the other images and start everything
docker compose up -d --wait
```

Step 2 prints the address and the test account's email and password. Open **http://localhost:3000** and log in.
On every start, the database is migrated and the test account is created (or its password reset to the one in `.env`).

`config.js` options:

| Option    | Default                 | Purpose                                         |
| --------- | ----------------------- | ----------------------------------------------- |
| `--port`  | `3000`                  | Website port on this machine                    |
| `--email` | `user.test@example.com` | Test account email                              |
| `--tag`   | `latest`                | Image tag to run, e.g. `sha-ee95944` or `1.0.0` |
| `--force` |                         | New secrets and password, even if `.env` exists |

Running it again keeps the existing `.env` (same secrets and password) and only applies the options you pass.
You can also edit `.env` directly, then run `docker compose up -d --wait` again.

- Stop: `docker compose down` (add `-v` to also delete the data)
- Update: `docker compose pull`, then `docker compose up -d --wait`
- In Command Prompt (cmd), use `-v "%cd%:/out"` instead of `-v "${PWD}:/out"`.
- On Linux, add `--user "$(id -u):$(id -g)"` to the `docker run` command so the files belong to you.

### With this repository

```bash
./scripts/setup.sh --pull
```

The script creates `.env` and `.env.production` from the `*.example` files, then pulls and starts the images.
To change a setting, edit those files and start again:

```bash
docker compose --env-file .env --env-file .env.production up -d
```

**`.env`** (secrets, kept private)

| Variable                                          | Purpose                                                        |
| ------------------------------------------------- | -------------------------------------------------------------- |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Database login, also used to build the API's `DATABASE_URL`  |
| `JWT_SECRET`                                      | Signs login tokens. **Required**: the API won't start without it |
| `JWT_EXPIRES_IN`                                  | How long a login lasts (default `1h`)                          |

**`.env.production`** (ports and images)

| Variable                    | Purpose                                                                 |
| --------------------------- | ----------------------------------------------------------------------- |
| `APP_PORT`                  | Website port on this machine (default `3000`)                           |
| `API_PORT`                  | API port on this machine (default `8080`)                               |
| `CORS_ORIGIN`               | Website address(es) the API accepts, comma-separated. Must match the public URL, e.g. `https://blog.example.com` |
| `IMAGE_PREFIX`, `IMAGE_TAG` | Which images to pull. Set `IMAGE_TAG` to pin a version instead of `latest` |

### Without this repository (your own compose file or `docker run`)

The API container needs:

| Variable         | Example                                              |
| ---------------- | ---------------------------------------------------- |
| `DATABASE_URL`   | `postgresql://user:password@db:5432/blog?schema=public` |
| `JWT_SECRET`     | a long random string (`openssl rand -hex 48`)        |
| `JWT_EXPIRES_IN` | `1h`                                                 |
| `CORS_ORIGIN`    | `https://blog.example.com`                           |
| `API_PORT`       | `8080`                                               |

Two things to know:

1. **Migrations don't run by themselves.** The image's default command only starts the API. Start it with
   `sh -c "npx prisma migrate deploy && node dist/main.js"`, as `docker-compose.yml` does.
2. **The web image expects the API at `http://api:8080`.** Name the API service `api`, keep it on port 8080 and on the
   same Docker network. To use another address, mount your own Nginx config over `/etc/nginx/conf.d/default.conf`
   (start from `frontend/nginx.conf`).

Then create the test account with the `seed.js` script (see below).

## Maintenance scripts

The API image ships with three compiled scripts. Run them inside the running `api` container, from the folder that
holds `docker-compose.yml`. They use the container's database settings, so nothing else is needed.

```bash
docker compose exec api node dist-scripts/scripts/<script>.js [arguments]
```

With plain `docker run`, use `docker exec -it <container-name>` instead of `docker compose exec api`.

### `seed.js`: test account and posts

```bash
docker compose exec api node dist-scripts/scripts/seed.js
```

Creates `user.test@example.com` with 12 posts and prints a new password (a new one on every run).
Options are passed as environment variables:

```bash
docker compose exec -e SEED_EMAIL=demo@example.com -e SEED_POSTS=30 api node dist-scripts/scripts/seed.js
```

| Variable        | Default                                                       |
| --------------- | ------------------------------------------------------------- |
| `SEED_EMAIL`    | `user.test@example.com`                                       |
| `SEED_PASSWORD` | randomly generated                                            |
| `SEED_POSTS`    | `12` (only when the account is first seeded)                  |
| `APP_URL`       | `http://localhost:3000` (only used in the printed login link) |

### `posts.js`: add test posts to an account

```bash
docker compose exec api node dist-scripts/scripts/posts.js --count 50
docker compose exec api node dist-scripts/scripts/posts.js --email someone@example.com --count 50
```

| Option    | Default                                |
| --------- | -------------------------------------- |
| `--email` | `user.test@example.com`                |
| `--count` | `20` (a whole number from 1 to 1000)   |

### `user.js`: manage accounts

```bash
docker compose exec api node dist-scripts/scripts/user.js list                       # list all users
docker compose exec api node dist-scripts/scripts/user.js find someone@example.com   # show one user
docker compose exec api node dist-scripts/scripts/user.js create                     # create a user
```

`create` asks for each detail, with the password hidden. Don't add `-T` to `docker compose exec` here, or it can't
read what you type.

### Without Docker (local development)

From `backend/`, the same scripts run with npm: `npm run seed`, `npm run posts -- --count 50`,
`npm run user -- list`.

## Local development (without Docker for the code)

```bash
npm run db:dev                          # starts only the database
cd backend && npm install && npm run start:dev
cd frontend && npm install && npm run dev
cd backend && npm run seed              # test account + posts
```
