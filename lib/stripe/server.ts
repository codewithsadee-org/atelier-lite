import 'server-only';

import Stripe from 'stripe';

export const STRIPE_API_VERSION = '2026-08-26.dahlia' as const;

let cachedClient: Stripe | null = null;
let cachedKey: string | null = null;

function requireServerEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required server environment variable: ${name}`);
  }
  return value;
}

export function getStripeClient(): Stripe {
  const secretKey = requireServerEnv('STRIPE_SECRET_KEY');
  if (cachedClient && cachedKey === secretKey) {
    return cachedClient;
  }

  cachedClient = new Stripe(secretKey, {
    apiVersion: STRIPE_API_VERSION as Stripe.LatestApiVersion,
  });
  cachedKey = secretKey;
  return cachedClient;
}

export function getStripeWebhookSecret(): string {
  return requireServerEnv('STRIPE_WEBHOOK_SECRET');
}
