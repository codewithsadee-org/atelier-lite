# Deployment Guide — Atelier Lite

## 1. Environments

Use separate configuration for local development, Vercel Preview, and Vercel Production. Use separate Clerk and Appwrite resources where practical so test orders and development settings do not mix with the deployed demo.

## 2. Pre-deployment checks

- [ ] Local application starts successfully.
- [ ] Production build passes.
- [ ] Type checking and tests pass.
- [ ] Browser customer journey passes.
- [ ] Clerk development and production application settings are understood.
- [ ] Appwrite production database and tables match `docs/DATA_MODEL.md`.
- [ ] Appwrite API key is restricted to the required capabilities.
- [ ] All environment variables are configured in the correct Vercel environments.
- [ ] No secrets are committed.
- [ ] The checkout disclosure clearly states that no payment is collected.

## 3. Vercel setup

1. Connect the repository to Vercel.
2. Confirm the framework is detected as Next.js.
3. Confirm the correct project root if the application is in a subdirectory.
4. Set the build/install behavior according to the existing pnpm lockfile and repository scripts.
5. Add the Clerk and Appwrite environment variables for Preview and Production.
6. Deploy a Preview environment first.
7. Run the full customer journey against Preview.
8. Promote/deploy to Production after verification.

## 4. Environment configuration

Use the variable inventory in `docs/INTEGRATIONS_SETUP.md`. Public Clerk publishable configuration may use the required public prefix. Clerk secret and all Appwrite credentials remain server-only.

Do not paste secrets into source files, commit them, or include them in video recordings. Use Vercel's environment-variable interface for deployed environments.

## 5. Post-deployment smoke test

- Open the homepage and shop pages.
- Open a product and add a valid variant to the cart.
- Refresh and confirm cart persistence.
- Sign in through the production Clerk configuration.
- Submit a demo order.
- Verify the order appears in Appwrite.
- Verify the order appears in the signed-in customer's history.
- Verify an unauthenticated visitor cannot access order data.
- Check browser console and Vercel runtime logs for errors.

## 6. Rollback and incident handling

If the deployment breaks the customer journey, use Vercel's deployment rollback controls to return to the last known-good deployment. Do not attempt risky live schema changes during the video recording window. Keep the development project available for testing and use it to diagnose issues.

## 7. Demo readiness

Before recording:

- Use a stable deployed URL.
- Prepare a dedicated demo account.
- Seed the static product catalogue with complete images and descriptions.
- Ensure Appwrite has no confusing test data from previous runs, or clearly distinguish test orders.
- Verify the sign-in flow and a fresh order from start to finish.
- Keep the checkout disclosure visible and accurate.
