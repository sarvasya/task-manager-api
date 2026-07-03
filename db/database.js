// db/database.js
// -----------------------------------------------------------------------
// This file handles everything related to the SQLite database:
//   1. Opening a connection to the database file (tasks.db)
//   2. Creating the "tasks" table if it doesn't already exist
//   3. Exporting a small wrapper with simple, promise-based helpers
//
// We use Node's BUILT-IN "node:sqlite" module (available from Node.js
// 22.5+). This means there is NOTHING to install, download, or compile
// for the database itself — no native build tools, no separate database
// server, no sign-up. Just plain SQL against a local file (tasks.db).
// -----------------------------------------------------------------------

const { DatabaseSync } = require("node:sqlite");
const path = require("path");

// Path to the database file. It will be created automatically the
// first time the server runs.
const DB_PATH = path.join(__dirname, "..", "tasks.db");

let db = null;

// A tiny wrapper that mimics the friendly async style of popular SQL
// libraries (db.all / db.get / db.run) on top of node:sqlite, which is
// synchronous under the hood. Keeping this async-shaped keeps the rest
// of the codebase easy to read and easy to swap for another SQL engine
// later if you want to.
const wrapper = {
  async all(sql, params = []) {
    return db.prepare(sql).all(...params);
  },
  async get(sql, params = []) {
    return db.prepare(sql).get(...params);
  },
  async run(sql, params = []) {
    const info = db.prepare(sql).run(...params);
    return { lastID: info.lastInsertRowid, changes: info.changes };
  },
  async exec(sql) {
    return db.exec(sql);
  },
};

async function initializeDatabase() {
  db = new DatabaseSync(DB_PATH);

  // Create the "tasks" table if it doesn't exist yet.
  // Columns:
  //   id          -> unique identifier, auto-incremented
  //   title       -> short name of the task (required)
  //   description -> longer text describing the task (optional)
  //   completed   -> 0 (false) or 1 (true)
  //   created_at  -> timestamp set automatically when a row is created
  await wrapper.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      completed INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log("✅ Connected to SQLite database at:", DB_PATH);
  return wrapper;
}

function getDatabase() {
  if (!db) {
    throw new Error(
      "Database not initialized yet. Call initializeDatabase() first."
    );
  }
  return wrapper;
}

module.exports = { initializeDatabase, getDatabase };
