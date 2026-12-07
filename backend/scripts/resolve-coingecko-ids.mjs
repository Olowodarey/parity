// Resolve CoinGecko coin ids for the supported tokenized stocks.
//
// Usage (from backend/):  node scripts/resolve-coingecko-ids.mjs
// Reads COINGECKO_API_BASE / COINGECKO_API_KEY / COINGECKO_API_KEY_HEADER from
// backend/.env, searches CoinGecko for each asset, and prints candidate ids to
// paste into src/assets/assets.registry.ts (the `coingeckoId` field).

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

function loadEnv() {
  try {
    const text = readFileSync(join(__dirname, '..', '.env'), 'utf8');
    for (const line of text.split('\n')) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  } catch {
    // no .env — rely on the ambient environment
  }
}
loadEnv();

const BASE = (process.env.COINGECKO_API_BASE || 'https://pro-api.coingecko.com/api/v3').replace(/\/$/, '');
const KEY = process.env.COINGECKO_API_KEY;
const HEADER = process.env.COINGECKO_API_KEY_HEADER || 'x-cg-pro-api-key';

if (!KEY) {
  console.error('COINGECKO_API_KEY is not set (put it in backend/.env).');
  process.exit(1);
}

const ASSETS = [
  { symbol: 'AAPLx', name: 'Apple' },
  { symbol: 'TSLAx', name: 'Tesla' },
  { symbol: 'SPYx', name: 'S&P 500' },
  { symbol: 'NVDAx', name: 'NVIDIA' },
  { symbol: 'MSFTx', name: 'Microsoft' },
  { symbol: 'GOOGLx', name: 'Alphabet' },
];

async function search(query) {
  const res = await fetch(`${BASE}/search?query=${encodeURIComponent(query)}`, {
    headers: { accept: 'application/json', [HEADER]: KEY },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
  const json = await res.json();
  return (json.coins || []).map((c) => ({ id: c.id, symbol: c.symbol, name: c.name }));
}

const seen = new Set();
for (const asset of ASSETS) {
  const candidates = [];
  for (const q of [asset.symbol, `${asset.name} xstock`, asset.name]) {
    try {
      for (const c of await search(q)) {
        const k = `${asset.symbol}:${c.id}`;
        if (!seen.has(k)) {
          seen.add(k);
          candidates.push(c);
        }
      }
    } catch (e) {
      console.error(`  search "${q}" failed: ${e.message}`);
    }
  }
  console.log(`\n${asset.symbol} (${asset.name}):`);
  if (!candidates.length) {
    console.log('  no candidates — check manually at /coins/list');
  } else {
    for (const c of candidates.slice(0, 8)) {
      console.log(`  id=${c.id}  symbol=${c.symbol}  name=${c.name}`);
    }
  }
}

console.log('\nPick the matching id for each and set `coingeckoId` in src/assets/assets.registry.ts.');
