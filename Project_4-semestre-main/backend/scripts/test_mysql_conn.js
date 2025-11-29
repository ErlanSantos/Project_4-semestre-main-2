require('dotenv').config();
const mysql = require('mysql2/promise');

async function test() {
  const cfg = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'toor',
    database: process.env.DB_NAME || 'floricultura',
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306,
    connectTimeout: 5000
  };

  console.log('Tentando conectar ao MySQL com:', {
    host: cfg.host,
    user: cfg.user,
    database: cfg.database,
    port: cfg.port
  });

  try {
    const conn = await mysql.createConnection(cfg);
    const [rows] = await conn.query('SELECT NOW() as now');
    console.log('Conexão bem-sucedida — servidor respondeu:', rows[0]);
    await conn.end();
    process.exit(0);
  } catch (err) {
    console.error('Falha ao conectar ao MySQL. Erro:');
    console.error('message:', err.message);
    if (err.code) console.error('code:', err.code);
    if (err.errno) console.error('errno:', err.errno);
    if (err.sqlMessage) console.error('sqlMessage:', err.sqlMessage);
    process.exit(1);
  }
}

test();
