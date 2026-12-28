import type { NextConfig } from 'next';

function deriveClerkOrigins(): string[] {
  const origins = new Set<string>([
    'https://*.clerk.accounts.dev',
    'https://*.clerk.com',
  ]);

  const addHost = (rawHost: string | undefined) => {
    const cleaned = rawHost
      ?.trim()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '')
      .replace(/\$$/, '');
    if (cleaned && /^[a-zA-Z0-9.-]+$/.test(cleaned)) {
      origins.add(`https://${cleaned}`);
    }
  };

  addHost(process.env.NEXT_PUBLIC_CLERK_FRONTEND_API);
  if (process.env.NEXT_PUBLIC_CLERK_DOMAIN) {
    const domain = process.env.NEXT_PUBLIC_CLERK_DOMAIN.trim()
      .replace(/^https?:\/\//, '')
      .replace(/\/.*$/, '');
    if (domain) {
      addHost(`clerk.${domain}`);
      addHost(domain);
    }
  }

  const pk = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim();
  if (pk) {
    const match = pk.match(/^pk_(?:live|test)_(.+)$/);
    if (match?.[1]) {
      try {
        const decoded = Buffer.from(match[1], 'base64').toString('utf8');
        addHost(decoded);
      } catch {
        // Ignore malformed publishable key suffixes.
      }
    }
  }

  return Array.from(origins);
}

const clerkOrigins = deriveClerkOrigins().join(' ');

const cspHeader = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com https://*.stripe.com ${clerkOrigins} https://challenges.cloudflare.com`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://*.stripe.com https://img.clerk.com ${clerkOrigins}`,
  "font-src 'self' data:",
  `connect-src 'self' https://api.stripe.com https://*.stripe.com ${clerkOrigins}`,
  `frame-src 'self' https://js.stripe.com https://hooks.stripe.com https://*.stripe.com ${clerkOrigins} https://challenges.cloudflare.com`,
  "worker-src 'self' blob:",
].join('; ');

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: cspHeader,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
