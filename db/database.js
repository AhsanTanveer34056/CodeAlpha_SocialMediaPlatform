const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'social.db');
let _sqlDb = null;

function save() {
  const data = _sqlDb.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

// Compatibility wrapper — same API as better-sqlite3
const db = {
  async init() {
    const initSqlJs = require('sql.js');
    const SQL = await initSqlJs();
    if (fs.existsSync(DB_PATH)) {
      _sqlDb = new SQL.Database(fs.readFileSync(DB_PATH));
    } else {
      _sqlDb = new SQL.Database();
    }
    this._setup();
    return this;
  },

  _setup() {
    _sqlDb.run(`PRAGMA foreign_keys = ON`);
    _sqlDb.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        bio TEXT DEFAULT '',
        avatar TEXT DEFAULT '',
        created_at DATETIME DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        content TEXT NOT NULL,
        image TEXT DEFAULT '',
        created_at DATETIME DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
      CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        post_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        content TEXT NOT NULL,
        created_at DATETIME DEFAULT (datetime('now')),
        FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
      CREATE TABLE IF NOT EXISTS likes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        post_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT (datetime('now')),
        UNIQUE(post_id, user_id),
        FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
      CREATE TABLE IF NOT EXISTS follows (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        follower_id INTEGER NOT NULL,
        following_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT (datetime('now')),
        UNIQUE(follower_id, following_id),
        FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);
    save();
  },

  prepare(sql) {
    const isMutation = /^\s*(INSERT|UPDATE|DELETE|REPLACE)/i.test(sql);
    return {
      get(...args) {
        const params = args.flat();
        const stmt = _sqlDb.prepare(sql);
        stmt.bind(params);
        const row = stmt.step() ? stmt.getAsObject() : undefined;
        stmt.free();
        return row;
      },
      all(...args) {
        const params = args.flat();
        const stmt = _sqlDb.prepare(sql);
        stmt.bind(params);
        const rows = [];
        while (stmt.step()) rows.push(stmt.getAsObject());
        stmt.free();
        return rows;
      },
      run(...args) {
        const params = args.flat();
        const stmt = _sqlDb.prepare(sql);
        stmt.bind(params);
        try {
          stmt.step();
        } catch (e) {
          stmt.free();
          throw Object.assign(new Error(e.message), { message: e.message });
        }
        stmt.free();
        const lastInsertRowid = _sqlDb.exec('SELECT last_insert_rowid()')[0]?.values[0][0] || 0;
        save();
        return { lastInsertRowid };
      },
    };
  },

  exec(sql) {
    _sqlDb.run(sql);
    save();
  },
};

module.exports = db;
