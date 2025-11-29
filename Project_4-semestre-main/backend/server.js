const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

require('dotenv').config();

// Chatbot & Swagger
const ChatbotML = require('./chatbot-ml');
const chatbotOpenAI = require('./chatbot-openai');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

// Chave secreta para JWT (defina no arquivo .env com JWT_SECRET)
const SECRET_KEY = process.env.JWT_SECRET || 'sua_chave_secreta_aqui_2024';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
// Habilitar CORS e parse JSON
app.use(cors());
app.options('*', cors());
app.use(express.json());

// Middleware de autenticação (JWT)
const autenticar = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token não fornecido' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'sua_chave_secreta_aqui_2024');
    req.usuario = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido' });
  }
};

// Logging de requisições para debugar chamadas vindas do frontend
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl} - Origin: ${req.headers.origin || 'n/a'}`);
  next();
});

// Database setup

// Suporte condicional: use MySQL se DB_TYPE=mysql, caso contrário SQLite (compatibilidade)
const useMySQL = process.env.DB_TYPE === 'mysql';

let db;
if (useMySQL) {
  // mysql wrapper disponível em ./db/mysql.js
  db = require(path.join(__dirname, 'db', 'mysql'));
} else {
  const dbPath = path.join(__dirname, 'db', 'petalas.db');
  db = new sqlite3.Database(dbPath);
}

// Inicializar database (suporta tanto sqlite quanto mysql wrapper)
db.serialize(() => {
  if (useMySQL) {
    db.run(`CREATE TABLE IF NOT EXISTS usuarios (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nome VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      senha VARCHAR(255) NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS produtos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nome VARCHAR(255) NOT NULL,
      descricao TEXT,
      preco DECIMAL(10,2) NOT NULL,
      imagem VARCHAR(255),
      categoria VARCHAR(100),
      estoque INT DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    const produtos = [
      { nome: 'Rosa Vermelha', descricao: 'Linda rosa vermelha fresca', preco: 25.90, categoria: 'rosas', imagem: '/images/rosa-vermelha.jpg' },
      { nome: 'Orquídea Branca', descricao: 'Elegante orquídea branca', preco: 45.50, categoria: 'orquideas', imagem: '/images/orquidea-branca.jpg' },
      { nome: 'Girassol', descricao: 'Girassol vibrante e alegre', preco: 18.75, categoria: 'flores_campo', imagem: '/images/girassol.jpg' },
      { nome: 'Lírio Oriental', descricao: 'Lírio perfumado e elegante', preco: 32.00, categoria: 'lirios', imagem: '/images/lirio-oriental.jpg' },
      { nome: 'Tulipa Vermelha', descricao: 'Tulipa vermelha encantadora', preco: 28.50, categoria: 'tulipas', imagem: '/images/tulipa-vermelha.jpg' },
      { nome: 'Buquê Premium', descricao: 'Buquê com flores selecionadas', preco: 89.90, categoria: 'buques', imagem: '/images/buque-premium.jpg' }
    ];

    db.get('SELECT COUNT(*) as count FROM produtos', [], (err, row) => {
      if (err) {
        console.error('Erro ao verificar tabela produtos (MySQL):', err.message || err);
      }
      const count = row && row.count ? row.count : 0;
      if (!err && count === 0) {
        produtos.forEach(produto => {
          db.run('INSERT INTO produtos (nome, descricao, preco, categoria, imagem) VALUES (?, ?, ?, ?, ?)', [produto.nome, produto.descricao, produto.preco, produto.categoria, produto.imagem], () => {});
        });
        console.log('📦 Produtos de exemplo inseridos no banco de dados (MySQL)');
      }
    });
  } else {
    // SQLite (comportamento existente)
    db.run(`CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      senha TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS produtos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      descricao TEXT,
      preco DECIMAL(10,2) NOT NULL,
      imagem TEXT,
      categoria TEXT,
      estoque INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    const produtos = [
      { nome: 'Rosa Vermelha', descricao: 'Linda rosa vermelha fresca', preco: 25.90, categoria: 'rosas', imagem: '/images/rosa-vermelha.jpg' },
      { nome: 'Orquídea Branca', descricao: 'Elegante orquídea branca', preco: 45.50, categoria: 'orquideas', imagem: '/images/orquidea-branca.jpg' },
      { nome: 'Girassol', descricao: 'Girassol vibrante e alegre', preco: 18.75, categoria: 'flores_campo', imagem: '/images/girassol.jpg' },
      { nome: 'Lírio Oriental', descricao: 'Lírio perfumado e elegante', preco: 32.00, categoria: 'lirios', imagem: '/images/lirio-oriental.jpg' },
      { nome: 'Tulipa Vermelha', descricao: 'Tulipa vermelha encantadora', preco: 28.50, categoria: 'tulipas', imagem: '/images/tulipa-vermelha.jpg' },
      { nome: 'Buquê Premium', descricao: 'Buquê com flores selecionadas', preco: 89.90, categoria: 'buques', imagem: '/images/buque-premium.jpg' }
    ];

    db.get('SELECT COUNT(*) as count FROM produtos', (err, row) => {
      if (err) {
        console.error('Erro ao verificar tabela produtos (SQLite):', err.message || err);
      }
      if (row && row.count === 0) {
        const stmt = db.prepare('INSERT INTO produtos (nome, descricao, preco, categoria, imagem) VALUES (?, ?, ?, ?, ?)');
        produtos.forEach(produto => {
          stmt.run([produto.nome, produto.descricao, produto.preco, produto.categoria, produto.imagem]);
        });
        stmt.finalize();
        console.log('📦 Produtos de exemplo inseridos no banco de dados');
      }
    });
  }
});

// Rotas da API
app.get('/api/produtos', (req, res) => {
  db.all('SELECT * FROM produtos', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Root da API: lista simples de endpoints / documentação
app.get('/api', (req, res) => {
  res.json({
    sucesso: true,
    mensagem: "API Petal's Floricultura",
    endpoints: [
      { method: 'GET', path: '/api/health', description: 'Health check' },
      { method: 'GET', path: '/api/produtos', description: 'Listar produtos' },
      { method: 'GET', path: '/api/produtos/:id', description: 'Detalhes de um produto' },
      { method: 'POST', path: '/api/auth/cadastro', description: 'Cadastrar usuário' },
      { method: 'POST', path: '/api/auth/login', description: 'Autenticar usuário' },
      { method: 'POST', path: '/api/pedidos', description: 'Criar pedido (autenticado)' },
      { method: 'POST', path: '/api/chatbot', description: 'Enviar mensagem ao chatbot' },
      { method: 'GET', path: '/api/recomendacoes', description: 'Recomendações (autenticado)' }
    ],
    docs: '/api-docs'
  });
});

app.get('/api/produtos/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM produtos WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    res.json(row);
  });
});

// ===== ROTAS DE PEDIDOS =====
app.post('/api/pedidos', autenticar, (req, res) => {
  const { itens, endereco, notaEntrega, metodoPagamento, subtotal, frete, desconto, total } = req.body;
  if (!itens || itens.length === 0) return res.status(400).json({ erro: 'Carrinho vazio' });
  if (!endereco || typeof endereco !== 'object') return res.status(400).json({ erro: 'Endereço inválido', campo: 'endereco' });
  const { cep, rua, numero, bairro, cidade, estado } = endereco;
  if (!rua || rua.trim().length < 3) return res.status(400).json({ erro: 'Rua inválida', campo: 'rua' });
  if (!numero || numero.toString().trim().length === 0) return res.status(400).json({ erro: 'Número é obrigatório', campo: 'numero' });
  if (!bairro || bairro.trim().length < 2) return res.status(400).json({ erro: 'Bairro inválido', campo: 'bairro' });
  if (!cidade || cidade.trim().length < 2) return res.status(400).json({ erro: 'Cidade inválida', campo: 'cidade' });
  if (!estado || estado.trim().length === 0) return res.status(400).json({ erro: 'Estado é obrigatório', campo: 'estado' });
  if (!cep || cep.replace(/\D/g, '').length !== 8) return res.status(400).json({ erro: 'CEP inválido', campo: 'cep' });
  try {
    const numeroPedido = 'PED' + Date.now();
    const totalFinal = total || (subtotal + frete - (desconto || 0));
    res.json({
      sucesso: true,
      mensagem: '🎉 Pedido realizado com sucesso!',
      pedidoId: numeroPedido,
      pedido: {
        numero: numeroPedido,
        status: 'confirmado',
        usuario_id: req.usuario.id,
        total: totalFinal,
        metodoPagamento,
        criado_em: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Erro ao criar pedido:', error);
    res.status(500).json({ erro: 'Erro ao criar pedido' });
  }
});

// ===== CHATBOT & MACHINE LEARNING =====
const chatbot = new ChatbotML();

app.post('/api/chatbot', async (req, res) => {
  const { mensagem, usuarioId } = req.body;
  if (!mensagem || mensagem.trim().length === 0) return res.status(400).json({ erro: 'Mensagem vazia' });
  const respostaML = chatbot.processar(mensagem, usuarioId);
  if (respostaML.tipo !== 'default') {
    return res.json({ sucesso: true, chatbot: { mensagem: respostaML.resposta, tipo: 'ml', acao: respostaML.acao || null, timestamp: new Date().toISOString() } });
  }
  if (process.env.OPENAI_API_KEY) {
    try {
      const aiResult = await chatbotOpenAI.getChatbotReply(mensagem, usuarioId);
      if (aiResult.success) {
        return res.json({ sucesso: true, chatbot: { mensagem: aiResult.text, tipo: 'openai', acao: null, timestamp: new Date().toISOString() } });
      }
    } catch (err) {
      console.warn('Erro ao chamar OpenAI:', err?.message || err);
    }
  }
  res.json({ sucesso: true, chatbot: { mensagem: respostaML.resposta, tipo: 'default', acao: respostaML.acao || null, timestamp: new Date().toISOString() } });
});

app.get('/api/recomendacoes', autenticar, (req, res) => {
  const usuarioId = req.usuario.id;
  db.all('SELECT * FROM produtos LIMIT 20', [], (err, produtos) => {
    if (err) return res.status(500).json({ erro: 'Erro ao buscar produtos' });
    const historicoCompras = [];
    const recomendacoes = chatbot.recomendarProdutos(usuarioId, produtos, historicoCompras);
    res.json({ sucesso: true, recomendacoes: recomendacoes.map(p => ({ id: p.id, nome: p.nome, preco: p.preco, motivo: p.motivo, descricao: p.descricao })), mensagem: 'Produtos recomendados especialmente para você! 🎯' });
  });
});

// ===== HEALTH CHECK =====
app.get('/api/health', (req, res) => {
  res.json({ status: 'online', mensagem: "Servidor Petal's Floricultura rodando", timestamp: new Date().toISOString() });
});

// DB health check - ajuda a diagnosticar rapidamente se o backend consegue falar com o DB
app.get('/api/db-check', async (req, res) => {
  try {
    // Usar API comum `get` para compatibilidade entre sqlite/mysql wrapper
    db.get('SELECT 1 as ok', [], (err, row) => {
      if (err) {
        console.error('DB check falhou:', err.message || err);
        return res.status(500).json({ sucesso: false, mensagem: 'Erro ao conectar ao banco de dados', detalhes: err.message || err });
      }
      return res.json({ sucesso: true, mensagem: 'Banco de dados conectado', resultado: row });
    });
  } catch (error) {
    console.error('Erro inesperado no DB check:', error);
    return res.status(500).json({ sucesso: false, mensagem: 'Erro interno no DB check', detalhes: error.message || error });
  }
});

app.post('/api/auth/cadastro', async (req, res) => {
  const { nome, email, senha } = req.body;
    console.log(`POST /api/auth/cadastro - tentativa de cadastro para: ${email}`);
  
  try {
    const hashedPassword = await bcrypt.hash(senha, 10);
    
    db.run('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)',
      [nome, email, hashedPassword],
      function(err) {
        if (err) {
          console.error('DB INSERT ERROR (cadastro):', err);
          return res.status(400).json({ 
            erro: 'Email já cadastrado',
            campo: 'email'
          });
        }
        console.log(`Usuário criado com id=${this.lastID} email=${email}`);
        const token = jwt.sign({ id: this.lastID, email }, SECRET_KEY, { expiresIn: '24h' });
        res.json({ 
          sucesso: true,
          mensagem: 'Usuário criado com sucesso',
          usuario: { id: this.lastID, nome, email },
          token
        });
      });
  } catch (error) {
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { email, senha } = req.body;
  console.log(`POST /api/auth/login - tentativa de login para: ${email}`);
  
  db.get('SELECT * FROM usuarios WHERE email = ?', [email], async (err, user) => {
    if (err || !user) {
      console.warn('Login falhou: usuário não encontrado ou DB erro', err);
      return res.status(401).json({ erro: 'Email ou senha incorretos' });
    }
    
    const validPassword = await bcrypt.compare(senha, user.senha);
    if (!validPassword) {
      console.warn('Login falhou: senha inválida para email', email);
      return res.status(401).json({ erro: 'Email ou senha incorretos' });
    }
    
    // Assinar token com a chave correta
    const token = jwt.sign({ id: user.id, email: user.email }, SECRET_KEY, { expiresIn: '24h' });
    console.log(`Login bem-sucedido para id=${user.id} email=${email}`);
    res.json({ 
      sucesso: true,
      mensagem: 'Login realizado com sucesso',
      usuario: { id: user.id, nome: user.nome, email: user.email },
      token
    });
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor backend rodando na porta ${PORT}`);
  if (useMySQL) {
    console.log(`📊 Database: MySQL (host=${process.env.DB_HOST || 'localhost'} database=${process.env.DB_NAME || 'petalas'})`);
  } else {
    const dbPath = path.join(__dirname, 'db', 'petalas.db');
    console.log(`📊 Database: ${dbPath}`);
  }
  console.log(`🌐 API disponível em: http://localhost:${PORT}/api`);
});