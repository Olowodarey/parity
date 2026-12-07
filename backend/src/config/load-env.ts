import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Loads backend/.env into process.env. A plain Nest app doesn't read .env
 * automatically; this runs before ConfigService validates the environment.
 * Existing process.env values win (so real env / CI overrides the file).
 */
export function loadEnvFile(path = join(process.cwd(), '.env')): void {
  let text: string;
  try {
    text = readFileSync(path, 'utf8');
  } catch {
    return; // no .env file — rely on the ambient environment
  }

  for (const line of text.split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match) continue; // skip comments / blanks
    const [, key, rawValue] = match;
    if (process.env[key] !== undefined) continue;
    process.env[key] = rawValue.trim().replace(/^["']|["']$/g, '');
  }
}
