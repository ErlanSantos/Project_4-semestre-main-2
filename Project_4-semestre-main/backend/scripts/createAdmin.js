const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function main() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'toor',
    database: process.env.DB_NAME || 'floricultura',
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 3306
  });

  const email = process.argv[2] || 'admin@local';
  const nome = process.argv[3] || 'Admin Local';
  const senha = process.argv[4] || 'SenhaForte123';

  const hashed = await bcrypt.hash(senha, 10);

  const [result] = await connection.execute(
    'INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE senha = VALUES(senha), nome = VALUES(nome)',
    [nome, email, hashed]
  );

  console.log('Usuário criado/atualizado:', { id: result.insertId, email, nome });
  await connection.end();
}

main().catch(err => {
  console.error('Erro:', err.message);
  process.exit(1);
});
