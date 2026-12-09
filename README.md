# Finance-Tracker client

React dashboard for Finance-Tracker (LedgerBot): transactions, categories, Gmail + Telegram integrations.

**Stack:** Vite · React 19 · TypeScript (strict) · Tailwind CSS v4 · TanStack Query · React Router · lucide-react

## Deployment links

| What | Link |
|---|---|
| App (production) | https://finance-tracker-client-06w6.onrender.com/ |
| Render – client (static site) | https://dashboard.render.com/static/srv-dcc2kvc9v7es73cugun0 |
| Render – server (web service) | https://dashboard.render.com/web/srv-dcc2kqs9v7es73cugf8g |
| Neon – database (`production` branch) | https://console.neon.tech/app/projects/dark-shape-97898072/branches/br-red-lake-bidcpfy4 |
| CloudAMQP – RabbitMQ | https://api.cloudamqp.com/console/5807d452-f08f-4001-8f0b-429f49b909d0/details |

Both Render services deploy automatically from the `develop` branch.

## Running

```bash
npm install
cp .env.example .env          # optional — defaults work for local dev

npm run dev                   # http://localhost:5173, proxies /api → http://localhost:8080
npm run dev:mock              # same UI against an in-browser fake backend (no server needed)

npm run typecheck && npm run lint
npm run build                 # → dist/
```

In dev, the browser calls `/api/...` on the Vite server, which strips `/api` and forwards to Spring Boot.
Because it's same-origin, **no CORS config is needed on the backend for local dev**.

**Mock mode** (`dev:mock`) persists to `localStorage` (`ft.mockdb.v1`; delete it to reseed). Useful inputs:
any email + 8-char password signs in; registering `taken@example.com` → 409; Telegram code `123456` links,
`000000` → expired, anything else → invalid.

## Deploying

The Vite proxy exists only in `npm run dev`. A built `dist/` sends API calls to `VITE_API_BASE_URL`, which is
**baked in at build time**, so rebuild after you change it. Put production values in `.env.production`
(template: `.env.production.example`). `npm run build` reads that file and dev ignores it.

**Option A: same origin (no CORS).** Keep `VITE_API_BASE_URL=/api` and put one reverse proxy in front of both:

```nginx
location /api/ { proxy_pass http://127.0.0.1:8080/; }   # trailing slash strips /api
location /     { try_files $uri /index.html; }          # SPA fallback for deep links
```

**Option B: separate domains.** Set `VITE_API_BASE_URL=https://api.example.com`. The backend allows browser
origins from `CORS_ALLOWED_ORIGINS` (comma-separated, defaults to `FRONTEND_URL`).

**Required either way:**

- Host `dist/` with an SPA fallback to `index.html`. Otherwise refreshing `/transactions/:id` or landing on
  `/oauth/gmail/callback` returns 404.
- Backend env:
  - `FRONTEND_URL=https://app.example.com`: where the Gmail OAuth callback redirects users.
  - `OAUTH_CALLBACK_URL`: the deployed `…/gmail/callback`. Use `https://app.example.com/api/gmail/callback`
    for Option A, or `https://api.example.com/gmail/callback` for Option B. Register the same URL as an
    authorized redirect URI in Google Cloud Console.
- HTTPS on both. Google rejects non-localhost HTTP redirect URIs, and the JWT travels in a header.

## Layout

```
src/
  api/          types.ts (wire contract) · api.ts (HTTP client) · mock.ts (fake backend) · http.ts (fetch + errors)
  auth/         JWT storage, AuthContext, route guards
  hooks/        TanStack Query hooks + cache keys
  components/   Layout, Toast, Modal, UI primitives, transaction badges
  lib/          formatting (en-IN / INR), date-range presets, transaction-type rules, theme
  pages/        Auth, Dashboard, TransactionDetail, Categories, Integrations, GmailCallback, NotFound
```

Routes: `/login` `/register` `/` `/transactions/:id` `/categories` `/integrations` `/oauth/gmail/callback`.
Dashboard filters live in the URL (`?range=&type=&status=&category=&page=`), so back-navigation and links preserve them.

## Backend API contract

All paths are relative to the backend root. JSON is camelCase. Every endpoint except `/auth/*` and
`/gmail/callback` needs `Authorization: Bearer <jwt>`, and identity comes **only** from the token.
Errors return `{ "errorMessage": string }`. The client treats **401 on an authenticated call as
"session expired" and logs the user out**, so don't use 401 for business-rule failures.

Types referenced below are defined in [`src/api/types.ts`](src/api/types.ts).

All endpoints below are implemented on the server (`feature-ui-impl`) and covered by
`server/src/test/java/com/financetracker/WebApiIntegrationTest.java`.

**Auth & linking**

| Method | Path | Body → Response | Notes |
|---|---|---|---|
| POST | `/auth/register` | `{displayName, email, plainPassword}` → `{message, email, displayName}` | 409 if email taken |
| POST | `/auth/login` | `{email, password}` → `{authToken}` | 401 on bad credentials |
| POST | `/telegram/link` | `{code}` → 204 | 404 invalid code · 410 expired · 409 already linked |
| POST | `/gmail/link/init` | → `{authorizationUrl}` | Client does a full-page redirect to it |
| GET | `/gmail/callback` | (Google redirect) → **302** | To `${FRONTEND_URL}/oauth/gmail/callback?status=success\|cancelled\|error[&message=…]` |

**User**

| Method | Path | Body → Response | Notes |
|---|---|---|---|
| GET | `/me` | → `{id, email, displayName}` | |
| PUT | `/me/password` | `{currentPassword, newPassword}` → 204 | Wrong current password → **400**, not 401. `newPassword` ≥ 8 chars |

**Transactions**

| Method | Path | Body → Response | Notes |
|---|---|---|---|
| GET | `/transactions` | query → `Page<Transaction>` | See query params and page shape below |
| GET | `/transactions/summary` | `?from&to` → `TransactionSummary` | Totals are for the range; `uncategorizedCount` is **all-time** |
| GET | `/transactions/{id}` | → `Transaction` | Return 404 if it belongs to another user (don't reveal that it exists) |
| PATCH | `/transactions/{id}` | `{categoryId}` → `Transaction` | Set status to `CATEGORIZED`. The category must be a default or owned by the user. Web edits are allowed even when Telegram would block them |

`GET /transactions` query params, all optional:
`from`, `to` (inclusive `YYYY-MM-DD`, compared on `transaction_date`) ·
`type` (`INCOME|EXPENSE|TRANSFER|REFUND`) · `status` (`UNCATEGORIZED|NOTIFIED|CATEGORIZED|AUTO_CATEGORIZED`) ·
`categoryId` (uuid) · `uncategorized=true` (`category_id IS NULL`) · `page` (0-based) · `size` (client sends 25).
Sorted by `transaction_date DESC, transaction_timestamp DESC, created_at DESC`. `size` is capped at 100.

Page shape: `{ items: Transaction[], page, size, totalItems, totalPages }`. Use your own record here;
the default Spring `Page` JSON shape isn't stable across versions.

`Transaction` JSON: `{id, amount, currency, transactionDate, transactionTimestamp, counterParty, description, type, categorizationStatus, categoryId, source, createdAt}`.

`TransactionSummary`: `{currency, totalExpense, totalIncome, totalRefund, uncategorizedCount}`. The client
shows *spent* as `totalExpense − totalRefund`. Transfers are excluded from both totals.

**Categories**

| Method | Path | Body → Response | Notes |
|---|---|---|---|
| GET | `/categories` | → `Category[]` | Defaults (`owner_user_id IS NULL`) plus the user's own |
| POST | `/categories` | `{name, type}` → 201 `Category` | 409 on duplicate (`uq_category_name_per_owner`) |
| PATCH | `/categories/{id}` | `{name}` → `Category` | 403 for a default category, 404 if not owned, 409 on duplicate |
| DELETE | `/categories/{id}` | → 204 | 403 for a default category. The FK only nulls `category_id`, so the service must also reset those transactions to `UNCATEGORIZED` |

`Category` JSON: `{id, name, type, isDefault}`.

**Integrations**

| Method | Path | Body → Response | Notes |
|---|---|---|---|
| GET | `/integrations` | → `IntegrationStatus` | `{telegram:{linked, username}, gmail:{linked, email, lastSyncedAt}}`. `username` is always null (not stored yet). `email` is captured at link time (null for older links) |
| DELETE | `/telegram/link` | → 204 | Clears `users.telegram_chat_id`. 409 if not linked |
| DELETE | `/gmail/link` | → 204 | Revokes at Google (best effort), deletes `oauth_token` and `gmail_sync_state`. 409 if not linked |
| POST | `/gmail/sync` | → 204 | Runs the sync for this user now. 409 if not linked or a sync is already running |
| POST | `/gmail/fetch` | `{from, to, send_telegram_message}` → 200 | Re-scans the inbox between two ISO instants (`to` exclusive). Synchronous, so it can take minutes. Already-imported mails are skipped. The UI always sends `send_telegram_message: false` |

### Backend invariants the UI depends on

- Endpoints return DTOs, never entities (the `Category` entity would serialize `isDefault` as `"default"`;
  `Transaction` would expose `userId`).
- `amount` is a JSON number; `transactionTimestamp` is ISO-8601 with an offset.
