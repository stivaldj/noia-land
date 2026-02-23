import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbDir = path.join(__dirname, '..', 'noia-land-runtime-db');
const dbPath = path.join(dbDir, 'world.db');
const schemaPath = path.join(__dirname, 'schema.sql');

if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

export const db = new Database(dbPath);

export function initDb() {
    const schema = fs.readFileSync(schemaPath, 'utf-8');
    db.exec(schema);
}
