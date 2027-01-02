import 'dotenv/config';

import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';

import contractJson from './contract.json' with {
  type: 'json',
};

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is missing from backend .env');
}

const contract = contractFromJson(contractJson);

export const db = postgres({
  contract,
  url: process.env.DATABASE_URL,
  poolOptions: {
    max: 5,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 30000,
  },
});