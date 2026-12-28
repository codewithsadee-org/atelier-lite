import 'server-only';

import { Client, TablesDB } from 'node-appwrite';

export type AppwriteConfig = {
  endpoint: string;
  projectId: string;
  apiKey: string;
  databaseId: string;
  ordersTableId: string;
  orderItemsTableId: string;
  stripeEventsTableId: string;
};

function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required server environment variable: ${name}`);
  }
  return value;
}

export function getAppwriteConfig(): AppwriteConfig {
  return {
    endpoint: requireEnv('APPWRITE_ENDPOINT'),
    projectId: requireEnv('APPWRITE_PROJECT_ID'),
    apiKey: requireEnv('APPWRITE_API_KEY'),
    databaseId: requireEnv('APPWRITE_DATABASE_ID'),
    ordersTableId: requireEnv('APPWRITE_ORDERS_TABLE_ID'),
    orderItemsTableId: requireEnv('APPWRITE_ORDER_ITEMS_TABLE_ID'),
    stripeEventsTableId:
      process.env.APPWRITE_STRIPE_EVENTS_TABLE_ID?.trim() || 'stripe_events',
  };
}

export function createTablesDBClient(): {
  tablesDB: TablesDB;
  config: AppwriteConfig;
} {
  const config = getAppwriteConfig();
  const client = new Client()
    .setEndpoint(config.endpoint)
    .setProject(config.projectId)
    .setKey(config.apiKey);

  return {
    tablesDB: new TablesDB(client),
    config,
  };
}
