const db = require('../db/mysql');

(async () => {
  console.log('Listando usuarios...');
  await db.all('SELECT id, nome, email, created_at FROM usuarios', [], (err, rows) => {
    if (err) {
      console.error('Erro ao buscar usuarios:', err);
      process.exit(1);
    }
    console.table(rows);
    process.exit(0);
  });
})();
