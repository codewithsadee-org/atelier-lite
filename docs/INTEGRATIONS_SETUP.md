# Integrations and Local Setup — Atelier Lite

## 1. Required services

### Clerk

Create a Clerk application for the Atelier development environment. Configure the application for the Next.js App Router and add the local development origin. Use Clerk's current recommended provider and server APIs for the installed SDK version.

Core behavior:

- Sign-up.
- Sign-in.
- Sign-out.
- Session-aware navigation.
- Server-side identity checks for private resources.

### Appwrite

Create an Appwrite project and one TablesDB database. Create the `orders` and `order_items` tables using `docs/DATA_MODEL.md`.

Use the Appwrite Node Server SDK from server-only code. Create an API key with the smallest practical set of permissions for creating, querying, and reading the required rows. Record the endpoint, project ID, database ID, and table IDs in local environment configuration.

### Vercel

Connect the application repository to Vercel after the local build and core user journey pass. Add environment variables separately for Preview and Production environments.

## 2. Environment variables

Create `.env.example` with variable names and safe placeholders only. Keep actual values in `.env.local` and the provider dashboards.

| Variable | Visibility | Purpose |
|---|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Public | Clerk frontend configuration |
| `CLERK_SECRET_KEY` | Server-only | Clerk server integration |
| `APPWRITE_ENDPOINT` | Server-only configuration | Appwrite API endpoint |
| `APPWRITE_PROJECT_ID` | Server-only configuration | Appwrite project identifier |
| `APPWRITE_API_KEY` | Server-only secret | Restricted Appwrite Server SDK key |
| `APPWRITE_DATABASE_ID` | Server-only configuration | TablesDB database identifier |
| `APPWRITE_ORDERS_TABLE_ID` | Server-only configuration | Orders table identifier |
| `APPWRITE_ORDER_ITEMS_TABLE_ID` | Server-only configuration | Order items table identifier |
| `APP_URL` | Server-only configuration | Canonical application origin when needed |

Only variables that the chosen SDK and implementation actually require should be added. Do not add unused credentials or secrets.

## 3. Local environment procedure

1. Confirm Node.js and pnpm versions against the existing repository configuration.
2. Install dependencies using pnpm.
3. Create a local Clerk development application.
4. Create a development Appwrite project, database, tables, columns, and indexes.
5. Create a restricted Appwrite API key.
6. Copy `.env.example` to `.env.local` and fill the values locally.
7. Confirm `.env.local` is ignored by Git.
8. Start the application using the script that actually exists in `package.json`.
9. Test public browsing, sign-in, and one demo order against the development Appwrite project.

## 4. Provider implementation guidance

- Check the current official provider documentation before writing integration code.
- Verify method names against the installed package version and TypeScript definitions.
- Do not copy obsolete examples from old tutorials.
- Keep all Appwrite server initialization in one server-only module.
- Keep Clerk authentication checks near each protected resource.
- Use Appwrite transactions for the parent order and item rows, verifying the SDK's current API.

## 5. Optional email idea

An order-confirmation email can be considered after the core release using Resend. It is a deferred enhancement, not a requirement for the current implementation. Do not add email dependencies, environment variables, or email UI unless the owner explicitly approves the extension and its cost.
