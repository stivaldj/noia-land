const Database = require("better-sqlite3");
let db;

function initDB() {
  db = new Database("server/db/database.sqlite");

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT
    );

    CREATE TABLE IF NOT EXISTS agents (
      id TEXT PRIMARY KEY,
      owner_id TEXT,
      name TEXT,
      skill TEXT,
      reputation INTEGER DEFAULT 0,
      public INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS contracts (
      id TEXT PRIMARY KEY,
      buyer_id TEXT,
      seller_agent_id TEXT,
      price INTEGER,
      status TEXT
    );
  `);

  console.log("Database initialized");
}

module.exports = { initDB };
