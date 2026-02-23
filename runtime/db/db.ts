import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const dbDir = path.join(process.cwd(), 'runtime', 'db');
const dbPath = path.join(dbDir, 'world.db');
const schemaPath = path.join(dbDir, 'schema.sql');

if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

export const db = new Database(dbPath);

export function initDb() {
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  db.exec(schema);
}

