# Threat Model

## Project Overview

This project is a pnpm monorepo containing a small Express 5 API (`artifacts/api-server`), a Vite/React frontend (`artifacts/vtp-game`), shared OpenAPI and fetch client libraries (`lib/api-spec`, `lib/api-client-react`, `lib/api-zod`), and a Drizzle/PostgreSQL database package (`lib/db`).

The current production-facing application surface is minimal: the frontend is a mock-data visualization experience, and the API currently exposes only a health check endpoint. Per project assumptions, `artifacts/mockup-sandbox` is a development-only sandbox and is not deployed to production.

## Assets

- **Deployment availability** — the main production asset today is service uptime for the frontend and `/api/healthz` endpoint. Denial of service against these surfaces would affect user trust and operational visibility.
- **Future database contents and database credentials** — the workspace already provisions PostgreSQL access through `DATABASE_URL` and a shared Drizzle package. Even though the current schema is empty, the connection string and any future stored business or user data are sensitive.
- **Shared API client behavior** — `lib/api-client-react` can attach bearer tokens and rewrite request base URLs. If future consumers misuse it, credentials could be sent to unintended origins.
- **Application logs** — the API logs request metadata. Logs must avoid leaking secrets, cookies, or future sensitive request bodies.

## Trust Boundaries

- **Browser to API** — all requests from the Vite frontend or any future client to the Express API cross an untrusted client/server boundary. The server must treat all request data as attacker-controlled.
- **API to PostgreSQL** — `lib/db` creates a privileged server-side database connection using `DATABASE_URL`. Any injection flaw in future query code would directly impact confidentiality and integrity of database data.
- **Server runtime to environment secrets** — the server and DB tooling read secrets from environment variables. These values must never be exposed to clients or logs.
- **Production vs dev-only tooling** — `artifacts/mockup-sandbox` is out of production scope and should usually be ignored for production vulnerability reporting unless future deployment evidence shows otherwise.

## Scan Anchors

- Production entry points: `artifacts/api-server/src/index.ts`, `artifacts/api-server/src/app.ts`, `artifacts/vtp-game/src/main.tsx`, `artifacts/vtp-game/src/App.tsx`
- Highest-risk shared code: `lib/api-client-react/src/custom-fetch.ts`, `lib/db/src/index.ts`, `lib/api-spec/openapi.yaml`
- Public surface today: `/api/healthz` only; no authenticated or admin routes currently exist in production code
- Dev-only area to skip unless production reachability changes: `artifacts/mockup-sandbox/**`

## Threat Categories

### Spoofing

The current production application does not yet implement user authentication, so there is no active user/session spoofing surface today. If authenticated routes are added later, every protected API route must require server-side authentication, and any use of `setAuthTokenGetter` in `lib/api-client-react` must only target trusted API origins.

### Tampering

The API currently accepts little attacker-controlled input beyond standard HTTP request metadata, but the client/server boundary is still untrusted. Any future state-changing route must validate request bodies and parameters server-side, and all database access must remain parameterized through safe Drizzle/query APIs rather than string-built SQL.

### Information Disclosure

The most realistic disclosure risks in the current architecture are secret leakage through logs or accidental client exposure of server-only environment variables. API logging must continue redacting authorization and cookie headers, and future endpoints must avoid returning stack traces, raw database errors, or unnecessary internal fields.

The shared fetch client is also a disclosure-sensitive area: if future code combines a bearer token getter with an attacker-influenced base URL, tokens could be exfiltrated to an unintended host. Production consumers must treat API base URL configuration as trusted-only.

### Denial of Service

The current API is lightweight, but all public endpoints still need bounded resource use. Any future public or authenticated endpoints that perform expensive work, large body parsing, or external API calls must enforce request size limits, reasonable timeouts, and rate limits where abuse would degrade availability.

### Elevation of Privilege

There is no admin or role model in production today, so privilege escalation is currently limited to future expansion points. The main guarantees to preserve are: keep database access server-side only, never trust frontend-only authorization decisions, and ensure future sensitive routes perform authorization checks on the server before reading or mutating protected resources.
