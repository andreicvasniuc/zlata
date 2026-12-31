# zlata

Website of Zlata Wedding Fashion (zlata-weddingfashion.com): a Rails JSON API plus a Vue 3 frontend (public site and admin), whose build output is committed to `public/build/`. Data is stored in MongoDB.

| | |
|---|---|
| Ruby / Rails | 4.0.10 / 8.1 (API mode; `HomeController` serves the HTML shells of the two Vue apps) |
| Database | MongoDB 8.0 (Mongoid 9). Production: MongoDB Atlas |
| Auth | JWT (`AuthToken`), `POST /user_token` |
| Hosting | Heroku, classic Ruby buildpack (`Procfile`). Docker is for local use only |
| Frontend | `client/` (Vue 3, TypeScript, Vite, Tailwind, PrimeVue for the admin). Its build output is **committed** to `public/build/`; Heroku does not build it (see [Frontend](#frontend)) |

Planning and deployment documents: [UPGRADE_PLAN.md](UPGRADE_PLAN.md), [FRONTEND_UPGRADE_PLAN.md](FRONTEND_UPGRADE_PLAN.md), [DEPLOYMENT_RUNBOOK.md](DEPLOYMENT_RUNBOOK.md).

## Local development (Docker)

Requires Docker Desktop. Nothing else (Ruby, MongoDB) has to be installed.

```powershell
docker compose run --rm web bundle install   # first time only; gems live in the `bundle` volume
docker compose up -d
```

| Service | URL | |
|---|---|---|
| `web` | http://localhost:3000 | Rails in development; serves the committed build from `public/build/`; admin at `/admin` |
| `mongoku` | http://localhost:3100 | data viewer, already connected to `mongo` |
| `mongo` | `mongodb://localhost:27017` | database files in `./mongo-data` (gitignored), kept across `stop`/`start`/`down` |

Create an admin user (the admin login uses `User` records):

```powershell
docker compose run --rm web bin/rails runner 'User.create!(email: "you@example.com", password: "choose-one", is_admin: true)'
```

Copy `.env.example` to `.env` to set `to_email`, `gmail_username` and `gmail_password` for the contact form (`.env` is gitignored).

### Data

Take a dump of production (read-only) and keep it **outside the repo**: it contains the admin email and password hash.

```powershell
heroku login
$env:DB_URI = heroku config:get DB_URI -a zlata
docker run --rm -e DB_URI -v C:\Zlata\_dumps:/dump mongo:8.0.34 sh -c 'mongodump --uri="$DB_URI" --archive=/dump/zlata-prod.archive.gz --gzip'
$env:DB_URI = $null
```

Restore it into the local database (this replaces the local `ishop` collections):

```powershell
docker run --rm --network zlata_default -v C:\Zlata\_dumps:/dump mongo:8.0.34 mongorestore --host mongo --archive=/dump/zlata-prod.archive.gz --gzip --nsFrom '$db$.$col$' --nsTo 'ishop.$col$' --drop
```

The production Atlas user can only access its own database, so a dump can't be restored into another database on that cluster (for example a test copy). Restore locally, as above, or create a separate Atlas user for that database.

To start over with an empty database: `docker compose down`, delete `./mongo-data`, `docker compose up -d`.

### Tests

Request specs (RSpec) cover the public API, every admin endpoint, auth, data export/import and the contact form. They use the `ishop_test` database, which is purged on every run.

```powershell
docker compose run --rm -e RAILS_ENV=test web bundle exec rspec
```

The specs also cover the HTML shells (meta tags, hreflang, 404 for unknown collections and products, `sitemap.xml`) and check that every file named in the committed build manifest exists. Frontend tests are described under [Frontend](#frontend).

## Frontend

`client/` is one Vite project with two entries: the public site (`src/app`) and the admin (`src/admin`), sharing `src/shared` (typed API client, `$oid` → `id` normalizer, session, i18n, locale files, theme). Requires Node 24 and pnpm (version pinned by `packageManager`; `corepack enable` installs it).

How it reaches the browser: `pnpm build` writes `public/build/` (hashed files plus `.vite/manifest.json`). `HomeController` renders the HTML shell and the `vite_tags` helper reads the manifest to add the script, CSS and preload tags. Rails also puts the per-page title, description, Open Graph tags, canonical URL and hreflang links into the public shell, and answers 404 for unknown or unpublished collections and products.

The shell also carries the page itself inside `#app > #server-content` (`app/views/home/content/`): header, breadcrumbs, H1, photos, price, descriptions and links for the home, collection list, collection, product and contacts pages, so search engines see the content without running JavaScript. The app mounts next to it, hidden, and replaces it once its pages have loaded their data (`client/src/app/handover.ts`). If the main content of a page fails to load (not a 404), the app is removed and the page from the server stays. On the public site the URL alone sets the language: a `/en`, `/ru`, `/ro` or `/ua` prefix, and Ukrainian without one. Collections and products keep their slug, and so their URL, when they are renamed. The data export holds every language of the SEO titles and descriptions, but only the current language of the other collection and product texts. The wording comes from `config/locales/shell.*.yml`, which must match `client/src/shared/locales/app/*.json` (a spec checks it); the markup and class names follow the Vue components, so keep them in step when you change a component's layout. The pages' styles are linked in the shell (`vite_tags ... views:`), so the content is styled before the app loads.

### Develop

```powershell
cd client
pnpm install
pnpm dev          # http://localhost:5173, proxies the API to Rails on http://localhost:3000
```

With Rails running (`docker compose up -d`), the public site is at http://localhost:5173/ and the admin at http://localhost:5173/admin. Set `VITE_PROXY_TARGET` to proxy somewhere else. The same dev server runs in Docker with `docker compose --profile frontend up`.

### Checks

```powershell
pnpm check        # type check (vue-tsc), eslint, Vitest unit and component tests
pnpm test:e2e     # Playwright, against the dev server and Rails with local data (handover tests: the built app on :3000)
```

The Playwright specs create and delete data in the local database (names start with `e2e-`) and need an admin token: `$env:E2E_ADMIN_TOKEN = docker compose exec -T web bin/rails runner 'puts AuthToken.issue(User.first)'` (valid one day; never commit it). The login test that expects a 201 runs only when `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD` are set. Install the browser once with `pnpm exec playwright install chromium`.

### Build and commit

Heroku uses the Ruby buildpack only, so the build output must be committed. Build in the same commit as the source change:

```powershell
cd client
pnpm build        # type check, then writes ../public/build (the folder is emptied first)
git add -A ../public/build
```

Without a matching build, production serves the previous version. If `public/build/.vite/manifest.json` is missing or names a file that isn't there, pages fail with a 500 (`ViteHelper::MissingEntry`); the Rails specs catch the second case.

## Production-like run (Docker)

Runs the app the way Heroku does (`RAILS_ENV=production`, no development gems, code copied into the image) with its own database. Separate from the development stack.

```powershell
.\up.ps1      # builds, starts mongo + mongoku + web, opens the links in the browser
.\down.ps1    # stops and removes the containers, keeps the data
```

| Service | URL |
|---|---|
| `web` | http://localhost:8080 (admin: http://localhost:8080/admin) |
| `mongoku` | http://localhost:3101 |
| `mongo` | `mongodb://localhost:27018`, files in `./mongo-data-prod` (gitignored) |

- If the database is empty, `up.ps1` restores the newest `*.archive.gz` from `..\_dumps` (`-DumpDir` to change it). `-NoBrowser` skips opening the links.
- `down.ps1 -RemoveData` also deletes `./mongo-data-prod`.
- Files: `docker-compose.prod.yml`, `Dockerfile.prod`. Locally the app runs with `FORCE_SSL=false`, because there is no TLS-terminating router (like Heroku's) in front of it.

## Configuration

| Variable | Used for |
|---|---|
| `DB_URI` | MongoDB connection string (production) |
| `SECRET_KEY_BASE` | Rails secret; also signs the admin JWTs |
| `RAILS_ENV`, `RACK_ENV`, `LANG` | `production`, `production`, `en_US.UTF-8` on Heroku. `RAILS_SERVE_STATIC_FILES` is no longer needed |
| `gmail_username`, `gmail_password`, `to_email` | Contact form email (Gmail SMTP) |
| `GA_MEASUREMENT_ID` | GA4 measurement ID (`G-…`). Set only on production: without it the public site has no analytics code, consent banner or events. See `docs/SEO_IMPROVEMENT_PLAN.md`, Phase 0 |
| `SITE_URL` | Public origin of the site (`https://zlata-weddingfashion.com`, no path). Set on production: canonical URLs, hreflang and the sitemap use it instead of the request host, and `www.<host>` is redirected (301) to it. Unset locally: the request host is used and nothing is redirected |
| `FORCE_SSL` | Set to `false` to disable the HTTPS redirect (local production runs only) |
| `MONGO_URI`, `MONGO_TEST_URI` | MongoDB for development and tests (set by `docker-compose.yml`) |

## Daily workflow

Changes go to `develop` through squash-merged pull requests.

```powershell
.\new-branch.ps1 feat/my-change                # 1. update develop, create the branch
# ...work and commit...
.\pr.ps1 -Title "feat: my change"              # 2. check, push, open a PR to develop
.\pr.ps1 -Merge -SkipChecks                    #    squash-merge it and clean up
.\release.ps1                                  # 3. update develop and deploy it
```

One-time setup: `winget install --id GitHub.cli`, open a new terminal, then `gh auth login` with an account that can write to the repository.

- `pr.ps1` never commits. Before pushing it runs the checks that match the changed files: rubocop first (it is quick, in Docker), then `.\build.ps1 -Check`, then `pnpm check` for the frontend side by side with rspec (in Docker) for the backend; rspec also runs when `public/build/` changed. Docs and scripts need no checks. A check that passed is remembered for the same committed files (`.git/pr-checks.json`), so a retry runs only the failed ones; `-Recheck` runs everything again. There is no CI on GitHub, so these local checks are the only ones. Playwright is not included.
- If the branch is behind `develop`, merge `origin/develop` into it, run `.\build.ps1` and commit: `public/build/` has to be rebuilt, not merged by hand.
- In Claude Code, `/pr` reviews and commits the change, writes the PR text and runs `pr.ps1 -Merge`, so the PR is squash-merged without asking again once the checks pass. It stops first if the review finds a problem.
- `Get-Help .\pr.ps1 -Detailed` (and the same for the other scripts) lists the parameters.

## Deployment

Heroku (stack heroku-26), classic Ruby buildpack, manual deploy. Commit a fresh `public/build/` before deploying (see [Build and commit](#build-and-commit)). Production runs as the Heroku app `zlata` in region `eu` (AWS eu-west-1, Ireland), with the MongoDB Atlas M0 cluster in the same AWS region. The Rails 8 cutover procedure is in [DEPLOYMENT_RUNBOOK.md](DEPLOYMENT_RUNBOOK.md); the move to the EU is in [EU_REGION_MIGRATION_PLAN.md](EU_REGION_MIGRATION_PLAN.md).

Deploy `develop` with `release.ps1`. It first brings the local `develop` to the same commit as GitHub, then calls `deploy.ps1`, which asks for confirmation. Use `deploy.ps1` directly to deploy another branch or app.

```powershell
.\release.ps1                      # updates develop, deploys it to zlata, asks for confirmation
.\deploy.ps1                       # pushes the local develop as it is
.\deploy.ps1 -Yes                  # no confirmation
.\deploy.ps1 -Branch <branch> -App <app>
```

After a deploy, open the site and the admin. If indexes changed, run `heroku run rails db:mongoid:create_indexes -a zlata`. To roll back, run `heroku rollback -a zlata` (or use the Activity tab in the Heroku dashboard): it restores the previous code, not database changes. Then revert the pull request on `develop`, or the next deploy brings the problem back.

`deploy.ps1` authenticates with a Heroku API key, from `$env:HEROKU_API_KEY` or else the gitignored `.mcp.json` (`mcpServers.heroku.env.HEROKU_API_KEY`). The key is sent as an HTTP header for that one push, so there is no `heroku login`, no `heroku-new` remote and no stored git credential. It pushes the committed state of the branch (uncommitted changes are not deployed) and then prints the latest release. After the first deploy, run `heroku run rails db:mongoid:create_indexes -a zlata` (safe to repeat).

Heroku's URL for the app carries a suffix (`https://zlata-<suffix>.herokuapp.com`). `heroku apps:info -a zlata` shows it.

## Checking the API against the old version

`script/api_snapshot.rb` records every API response (all locales, and the admin read endpoints when `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set) so two versions can be compared on the same data. It was used to prove that the Rails 8 upgrade did not change the API output.

The old app (Ruby 2.7 / Rails 6.0) runs from a copy of the `master` branch, in a `baseline` container:

```powershell
# one time: a copy of the old code next to the repo, patched so that it bundles again
git -c core.autocrlf=false archive master | tar -x -C ..\zlata-baseline   # create the folder first
docker compose --profile baseline build baseline
docker run --rm -v "${PWD}\..\zlata-baseline:/app" -v "${PWD}\docker\prepare-baseline.sh:/prepare.sh:ro" -v zlata-baseline-bundle:/usr/local/bundle zlata-baseline sh /prepare.sh

# record both versions on the same local data, then compare
docker compose --profile baseline --profile production-check up -d baseline web_prod
docker compose --profile baseline --profile production-check run --rm -e ADMIN_EMAIL=... -e ADMIN_PASSWORD=... web ruby script/api_snapshot.rb snapshot http://baseline:3000 tmp/snapshots/baseline
docker compose --profile baseline --profile production-check run --rm -e ADMIN_EMAIL=... -e ADMIN_PASSWORD=... web ruby script/api_snapshot.rb snapshot http://web_prod:3000 tmp/snapshots/new
docker compose run --rm web ruby script/api_snapshot.rb compare tmp/snapshots/baseline tmp/snapshots/new
```

It also works against deployed apps, public endpoints only if no admin credentials are set: `ruby script/api_snapshot.rb snapshot https://<app>.herokuapp.com tmp/snapshots/<name>`. Comparing the old and new Heroku apps on production data gave 177 identical responses.

The same specs also run against the old app: `docker compose --profile baseline run --rm -e RAILS_ENV=test baseline bundle exec rspec --tag '~baseline_bug'`. The tag excludes the one spec that describes a defect of the old app (wrong password answered with 500, the new app answers 404).

## Layout

```
app/controllers/    public API (collections, products, ...), admin/ (secured), user_token, home (SPA shells), sitemaps
app/helpers/        vite_helper.rb (`vite_tags`: reads the Vite manifest), page_content_helper.rb (server-rendered page content)
app/models/         Mongoid models; admin/ models add locale handling for the admin API
app/services/       AuthToken (JWT), PageMeta (meta tags, status and the records for the page content per public URL), PriceLabel
lib/                DataProcessor (admin data export/import), LocaleLooper
client/             Vue 3 source: src/app (public site), src/admin, src/shared; e2e/ (Playwright)
public/build/       committed Vite build output (do not edit by hand)
public/data/        import files used by the admin data import
spec/               request specs
script/             api_snapshot.rb, git_helpers.ps1 (used by new-branch.ps1, pr.ps1, release.ps1)
docker/             baseline image and prepare script
```
