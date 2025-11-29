const mysql = require('mysql2/promise');

// Config via env
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'toor',
  database: process.env.DB_NAME || 'petalas',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Wrapper para manter API semelhante ao sqlite used in server.js
module.exports = {
  pool,
  serialize(fn) {
    // no-op for mysql connection pool
    if (typeof fn === 'function') fn();
  },
  all: async (sql, params, cb) => {
    try {
      const [rows] = await pool.query(sql, params || []);
      if (cb) cb(null, rows);
    } catch (err) {
      if (cb) cb(err);
    }
  },
  get: async (sql, params, cb) => {
    try {
      const [rows] = await pool.query(sql, params || []);
      if (cb) cb(null, rows[0] || null);
    } catch (err) {
      if (cb) cb(err);
    }
  },
  run: async (sql, params, cb) => {
    try {
      const [result] = await pool.query(sql, params || []);
      // Simular this.lastID utilizado no código sqlite
      if (cb) cb.call({ lastID: result.insertId, changes: result.affectedRows }, null);
    } catch (err) {
      if (cb) cb(err);
    }
  }
};
