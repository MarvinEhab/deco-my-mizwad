# First-time setup

This guide is for the current release 1 app. It was checked against the repository commands and the Neon and Vercel documentation linked below on 25 December 2026.

## A. Run locally

### 1. Install the pinned tools

Install Node.js **24.16.0**, the version in `.nvmrc`. `package.json` pins npm **11.13.0**.

PowerShell with [nvm-windows](https://github.com/coreybutler/nvm-windows):

```powershell
nvm install 24.16.0
nvm use 24.16.0
node --version
npm install --global npm@11.13.0
npm --version
```

macOS/Linux with `nvm`:

```sh
nvm install 24.16.0
nvm use 24.16.0
node --version
npm install --global npm@11.13.0
npm --version
```

The version commands should print `v24.16.0` and `11.13.0`. From the repository root, install the lockfile exactly:

```sh
npm ci
npx playwright install chromium
```

On Linux CI machines that do not already have browser libraries, use `npx playwright install --with-deps chromium` instead (it may require administrator privileges).

### 2. Create a Neon development branch

1. Sign in to the [Neon Console](https://console.neon.tech/) and click **New Project**.
2. Name the project, choose a region near you, keep the Postgres service enabled, and create the project. Use the free plan if it is available for your account.
3. Open **Branches** in the project. Click **New Branch**, name it `development`, select the project’s default branch as the parent, and create it. Neon branches are isolated copies; changes in this development branch do not write into its parent. [Neon branching guide](https://neon.com/docs/introduction/branching)
4. Click **Connect** in the Console navigation. Select the `development` branch, database, and role. Turn **Connection pooling** off and copy the direct connection string for migrations. If you also want a pooled runtime URL, turn pooling on and copy that separately. Direct URLs are recommended for migrations; pooled URLs are useful for short-lived app connections. [Neon connection pooling guide](https://neon.com/docs/connect/connection-pooling)

### 3. Create `.env.local`

Copy `.env.example` to `.env.local` in the repository root, then edit each value.

PowerShell:

```powershell
Copy-Item .env.example .env.local
notepad .env.local
```

macOS/Linux:

```sh
cp .env.example .env.local
nano .env.local
```

Fill these values:

| Variable | Local value |
| --- | --- |
| `DATABASE_URL` | The Neon development branch connection string. A direct string works for the single-user local app; a pooled string is also fine for runtime. |
| `DATABASE_URL_UNPOOLED` | The direct, non-pooled Neon development branch string. Drizzle Kit uses this for migrations. |
| `IP_HASH_SALT` | A private random value with at least 32 characters. Generate it with the command below. |
| `REVEAL_AT` | Keep `2027-01-06T22:00:00Z`. |
| `REVEAL_AT_OVERRIDE` | Leave blank in normal development. Set it only for a local reveal test. |
| `NEXT_PUBLIC_SITE_URL` | Keep `http://localhost:3000` for local work. |

Generate `IP_HASH_SALT` in PowerShell or macOS/Linux:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Paste the printed value after `IP_HASH_SALT=` in `.env.local`. Keep both database strings and the salt private; `.env.local` is ignored by Git.

### 4. Run the first migration and start the app

Drizzle Kit reads `.env.local` and prefers `DATABASE_URL_UNPOOLED` for migrations.

```sh
npm run db:migrate
npm run dev
```

Open [http://localhost:3000/ar](http://localhost:3000/ar) or [http://localhost:3000/en](http://localhost:3000/en). Create a manger, save the private owner link somewhere safe, and open the public link in another browser or device to leave a message. The app builds without a database URL, but creating mangers and sending messages needs Neon configured.

### 5. Run checks and browser smoke tests

Run the non-browser checks from the repo root:

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

For Playwright locally, start the development server in one terminal and leave it running. In a second terminal run `npm run test:e2e`. This makes Playwright reuse the server and avoids a Windows child-process shutdown hang after the test passes.

```sh
npm run dev
```

```sh
npm run test:e2e
```

The browser smoke test checks the project routes in Arabic and English, including RTL/LTR direction and switching locale.

### 6. Open the app from a phone on the same Wi-Fi

Stop the local server, then restart it listening on the network interface:

```sh
npm run dev -- --hostname 0.0.0.0
```

Find the computer’s Wi-Fi IPv4 address:

PowerShell:

```powershell
ipconfig
```

Use the **IPv4 Address** under the Wi-Fi adapter. On macOS, try `ipconfig getifaddr en0`; on Linux, use `hostname -I`. If macOS prints no address for `en0`, check the active Wi-Fi interface with `ifconfig`.

On the phone, open `http://<computer-ipv4>:3000/ar` or `/en`, for example `http://192.168.1.25:3000/ar`. Allow Node.js through the computer firewall for private networks if prompted. Both devices must be on the same Wi-Fi, and the app still needs the development Neon URL in `.env.local` for database actions.

### 7. Test the reveal locally

Stop the dev server first. Set an override in the shell that will start it. Use a timestamp already in the past, then create a **new** manger; existing mangers keep the reveal time stored when they were created.

PowerShell:

```powershell
$env:REVEAL_AT_OVERRIDE = '2026-12-01T00:00:00Z'
npm run dev -- --hostname 0.0.0.0
```

macOS/Linux:

```sh
REVEAL_AT_OVERRIDE='2026-12-01T00:00:00Z' npm run dev -- --hostname 0.0.0.0
```

Create a new manger and test the owner reader, delete, and report controls. Stop the server with `Ctrl+C`. In PowerShell clear the value with `Remove-Item Env:REVEAL_AT_OVERRIDE`; in macOS/Linux open a fresh terminal or run `unset REVEAL_AT_OVERRIDE`. The server ignores this override whenever `VERCEL_ENV=production`.

## B. Deploy to Vercel

### 1. Import the GitHub repository

1. Push the committed repository to GitHub.
2. Sign in to Vercel and select **Add New → Project** (or **New Project**).
3. Choose **Import Git Repository**, connect GitHub if asked, and select this repository.
4. Keep the detected Next.js framework and repository root. The default build command is `npm run build`. Finish creating the Vercel project.

The app can compile without `DATABASE_URL`; database-backed features stay unavailable until Neon is connected.

### 2. Add Neon from the Vercel Marketplace

The Neon-managed integration connects an existing Neon project to Vercel and creates an isolated Neon branch for each preview deployment. [Neon-managed Vercel integration](https://neon.com/docs/guides/neon-managed-vercel-integration)

1. In Neon Console, open **Integrations** and click **Add** under Vercel. Choose **Install from Vercel Marketplace**.
2. In Vercel, click **Install**, choose **Link Existing Neon Account**, then **Continue**. Select the Vercel account and project that may use the integration.
3. In the integration dialog, select the Vercel project, Neon account, Neon project, production branch, database, and role. Select a stable production branch, not a temporary preview branch.
4. Leave automatic deletion of obsolete preview branches enabled. Connect and finish.
5. In Vercel, open **Project → Settings → Environment Variables**. Confirm that the Neon integration supplied `DATABASE_URL` and, when available, `DATABASE_URL_UNPOOLED`. Production uses the branch selected in the integration; preview deployments receive isolated branch credentials. [Vercel Marketplace installation](https://vercel.com/docs/integrations/install-an-integration) · [Neon preview branching and variables](https://neon.com/docs/guides/neon-managed-vercel-integration)

If your Neon Console’s default branch is `main`, the integration uses it as the preview branch parent; keep the selected production branch separate if you want a separate production data branch. If the Console created a default `production` branch, previews are still separate branches, but are parented from that default. Run the initial migration on the branch used as the preview parent and on the selected production branch.

### 3. Set environment variables for each Vercel environment

In **Project → Settings → Environment Variables**, add values and select **Production**, **Preview**, and **Development** as appropriate. Vercel applies changed values to new deployments, so redeploy after changing one. [Vercel environment variables](https://vercel.com/docs/environment-variables/managing-environment-variables)

| Variable | Production | Preview | Development |
| --- | --- | --- | --- |
| `DATABASE_URL` | Neon integration’s production branch URL | Integration’s preview branch URL | Development branch URL |
| `DATABASE_URL_UNPOOLED` | Direct production branch URL for Drizzle migrations | Direct preview branch URL, if supplied | Direct development branch URL |
| `IP_HASH_SALT` | Generate and save a production secret | Generate a separate preview secret | Use a development secret |
| `REVEAL_AT` | `2027-01-06T22:00:00Z` | `2027-01-06T22:00:00Z` | `2027-01-06T22:00:00Z` |
| `REVEAL_AT_OVERRIDE` | **Do not set** | Optional, for preview reveal tests | Optional, for development reveal tests |
| `NEXT_PUBLIC_SITE_URL` | Your production `https://` URL | Leave unset so the deployment URL is used | `http://localhost:3000` for local work |

For Neon’s integration, `DATABASE_URL` is normally pooled for serverless runtime, while `DATABASE_URL_UNPOOLED` is direct for migration commands. Keep the `-pooler` hostname out of the unpooled variable. [Neon connection pooling](https://neon.com/docs/connect/connection-pooling)

### 4. Apply production migrations safely

1. In Neon’s **Branches** page, verify the branch name before copying its connection string. Use the **Connect** button and turn pooling off for the direct production URL.
2. Create a Neon branch from production as a pre-migration recovery point. Confirm the app’s current migration files before applying them.
3. Run the migration against the preview parent/default branch first, then against the selected production branch. `drizzle-kit migrate` tracks applied migrations, so running it again on the same branch does not reapply an already recorded migration.

PowerShell, setting the direct URL for the command:

```powershell
$env:DATABASE_URL_UNPOOLED = '<paste the direct production connection string>'
npm run db:migrate
Remove-Item Env:DATABASE_URL_UNPOOLED
```

macOS/Linux:

```sh
DATABASE_URL_UNPOOLED='<paste the direct production connection string>' npm run db:migrate
```

The shell value takes precedence over `.env.local`. Repeat with the preview parent/default branch’s direct URL before running a migration-dependent preview. Do not point this command at the pooled runtime URL. Neon documents direct connections for schema migrations because the pooler runs in transaction mode. [Neon connection pooling guidance](https://neon.com/docs/connect/connection-pooling)

### 5. Deploy and verify

Push or merge the intended commit to the Vercel production branch (usually `main`, depending on your project settings). Vercel builds and deploys it. Open the deployment’s **Visit** link and check both `/ar` and `/en`, create a manger, submit a message from a second browser, claim the owner link, and test the reveal from a new manger created with an allowed preview override. Keep `REVEAL_AT_OVERRIDE` absent from production.

### 6. Roll back

In Vercel, open the project overview, select **Instant Rollback** on the Production Deployment tile, choose an eligible prior deployment, review the domains and environment-variable note, then confirm. On Hobby, Instant Rollback is limited to the immediately previous production deployment. A code rollback does **not** reverse a database migration; restore data/schema through Neon or ship a forward fix separately. [Vercel Instant Rollback](https://vercel.com/docs/instant-rollback)

## C. Common errors

| Error | Fix |
| --- | --- |
| `Set DATABASE_URL or DATABASE_URL_UNPOOLED before using Drizzle Kit.` | Fill `.env.local`, or set a direct URL in the shell before `npm run db:migrate`. |
| Migration hangs or reports unsupported session behavior | Turn pooling off in Neon **Connect** and use the direct string as `DATABASE_URL_UNPOOLED`. |
| App says database unavailable or manger creation fails | Check the spelling and scope of `DATABASE_URL` in `.env.local` or Vercel, confirm the Neon branch/database/role, and confirm compute has started. |
| Message API says server not configured | `IP_HASH_SALT` is missing or shorter than 32 characters. Generate a fresh value and restart/redeploy. |
| A test reveal does not happen | The override is applied only to newly created mangers. Restart the dev server after setting it, create a new manger, and check that `VERCEL_ENV` is not `production`. |
| Production ignores `REVEAL_AT_OVERRIDE` | This is intentional. The override is ignored when `VERCEL_ENV=production`; use a preview deployment to test it. |
| Phone cannot open the local app | Confirm both devices are on the same Wi-Fi, use the computer’s IPv4 address, bind with `--hostname 0.0.0.0`, and allow Node through the private-network firewall. |
| Playwright passes but the command does not exit on Windows | Start `npm run dev` in one terminal first, then run `npm run test:e2e` in another; local Playwright reuses the existing server. |
| Vercel still shows the old environment value | Start a new deployment after saving the variable; existing deployments do not receive changed values. |
| WhatsApp preview looks generic | Open the public manger URL (not the owner URL) and allow the generated `opengraph-image` route to load. No message text is placed in that image. |

## What was not verified here

The repository build, tests, and local dashboard instructions were checked, but no Neon or Vercel account was available in this workspace. Creating real branches, confirming account-specific free-plan availability, connecting Marketplace permissions, running a real Neon migration, and deploying/rolling back a live Vercel project still need to be done by the project owner. Vercel and Neon can change dashboard labels after this guide’s check date.
