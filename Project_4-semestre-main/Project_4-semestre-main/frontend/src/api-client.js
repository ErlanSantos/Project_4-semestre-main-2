/**
 * Cliente API - Petal's Floricultura
 * Biblioteca para facilitar chamadas à API backend
 */

class PetalsAPI {
  constructor(baseURL = null, timeoutMs = 10000) {
    // Determine default baseURL: prefer explicit injected BACKEND_BASE_URL, otherwise
    // if running on frontend server (port 3000) prefer backend host 3002; otherwise use /api (proxy)
    // Determine default baseURL: prefer explicit injected BACKEND_BASE_URL, otherwise
    // if running on frontend server (port 3000) prefer backend host 3002; otherwise use /api (proxy)
    const port = (typeof window !== 'undefined' && window.location && window.location.port) ? String(window.location.port) : '';
    const commonDevPorts = ['3000', '5173'];
    const defaultBase = (typeof window !== 'undefined' && window.__BACKEND_BASE_URL__) ? window.__BACKEND_BASE_URL__
      : (typeof window !== 'undefined' && commonDevPorts.includes(port)) ? 'http://localhost:3002/api'
      : '/api';
    this.baseURL = baseURL || defaultBase;
    this.timeoutMs = timeoutMs; // tempo limite de requisição (ms)
    this.token = localStorage.getItem('token_petalas') || null;
  }

  // Salvar token
  setToken(token) {
    this.token = token;
    localStorage.setItem('token_petalas', token);
  }

  // Remover token
  clearToken() {
    this.token = null;
    localStorage.removeItem('token_petalas');
  }

  // Get headers com autenticação
  getHeaders(includeAuth = true) {
    const headers = {
      'Content-Type': 'application/json'
    };
    
    if (includeAuth && this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }
    
    return headers;
  }

  // Função auxiliar para requisições
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const method = options.method || 'GET';
    const body = options.body ? JSON.stringify(options.body) : null;
    const includeAuth = options.includeAuth !== false;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
      console.log(`PetalsAPI: ${method} ${url} (includeAuth=${includeAuth})`);
      
      const response = await fetch(url, {
        method,
        headers: this.getHeaders(includeAuth),
        body
        , signal: controller.signal
      });

      clearTimeout(timeout);

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.erro || 'Erro na requisição');
      }

      return data;
    } catch (error) {
      // Handle friendly messages for common network issues
      if (error.name === 'AbortError') {
        console.error(`Timeout na requisição ${method} ${endpoint}:`, error);
        throw new Error('Tempo de resposta do servidor esgotado. Tente novamente.');
      }
      if (error.message === 'Failed to fetch' || (error instanceof TypeError && error.message.includes('Network'))) {
        console.error(`Erro de rede ao chamar ${method} ${endpoint}:`, error);
        throw new Error('Não foi possível conectar ao servidor. Verifique se o backend está rodando e se a porta está correta.');
      }
      if (error.name === 'AbortError') {
        console.error(`Timeout na requisição ${method} ${endpoint}:`, error);
        throw new Error('Tempo de resposta do servidor esgotado. Tente novamente.');
      }
      console.error(`Erro na requisição ${method} ${endpoint}:`, error);
      throw error;
    }
  }

  // ===== AUTENTICAÇÃO =====

  async cadastro(nome, email, senha) {
    const data = await this.request('/auth/cadastro', {
      method: 'POST',
      body: { nome, email, senha },
      includeAuth: false
    });

    if (data.token) {
      this.setToken(data.token);
    }

    return data;
  }

  async login(email, senha) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: { email, senha },
      includeAuth: false
    });

    if (data.token) {
      this.setToken(data.token);
    }

    return data;
  }

  logout() {
    this.clearToken();
    localStorage.removeItem('usuarioPetalas');
    localStorage.removeItem('carrinhoPetalas');
  }

  // ===== PRODUTOS =====

  async listarProdutos() {
    return this.request('/produtos', {
      includeAuth: false
    });
  }

  async obterProduto(id) {
    return this.request(`/produtos/${id}`, {
      includeAuth: false
    });
  }

  // ===== PEDIDOS =====

  async criarPedido(dadosPedido) {
    return this.request('/pedidos', {
      method: 'POST',
      body: dadosPedido
    });
  }

  async listarPedidos() {
    return this.request('/pedidos');
  }

  async obterPedido(id) {
    return this.request(`/pedidos/${id}`);
  }

  // ===== VALIDAÇÃO =====

  async validarEmail(email) {
    return this.request('/validar/email', {
      method: 'POST',
      body: { email },
      includeAuth: false
    });
  }

  // ===== HEALTH CHECK =====

  async verificarServidor() {
    return this.request('/health', {
      includeAuth: false
    });
  }

  // ===== CHATBOT & ML =====

  // ChatBot com IA
  // chatbot: use relative /api/chatbot
  async chatbot(mensagem) {
    return this.request('/chatbot', {
      method: 'POST',
      body: { mensagem, usuarioId: this.obterUsuarioId() },
      includeAuth: false
    });
  }

  // Machine Learning: Recomendações
  async obterRecomendacoes() {
    return this.request('/recomendacoes', {
      method: 'GET',
      includeAuth: true
    });
  }

  // Auxiliar para obter ID do usuário
  obterUsuarioId() {
    const usuario = localStorage.getItem('usuarioPetalas');
    if (usuario) {
      return JSON.parse(usuario).id || 1;
    }
    return 1;
  }

  // (Duplicatas removidas) Mantemos as funções definidas anteriormente para chatbot e obterRecomendacoes
}

// Exportar para uso global
const petalsAPI = new PetalsAPI();

// Exemplo de uso (comentado):
/*
// Cadastro
const resultado = await petalsAPI.cadastro('João', 'joao@email.com', 'senha123');
console.log(resultado);

// Login
const login = await petalsAPI.login('joao@email.com', 'senha123');
console.log(login);

// Listar produtos
const produtos = await petalsAPI.listarProdutos();
console.log(produtos);

// Criar pedido
const pedido = await petalsAPI.criarPedido({
  itens: [...],
  endereco: 'Rua das Flores',
  numero: '123',
  bairro: 'Centro',
  cidade: 'São Paulo',
  estado: 'SP',
  cep: '01234-567',
  metodo_pagamento: 'pix',
  frete: 25.00,
  subtotal: 179.80
});
console.log(pedido);

// ChatBot
const resposta = await petalsAPI.chatbot('Qual é o horário de funcionamento?');
console.log(resposta);

// Recomendações (precisa estar logado)
const recomendacoes = await petalsAPI.obterRecomendacoes();
console.log(recomendacoes);
*/
