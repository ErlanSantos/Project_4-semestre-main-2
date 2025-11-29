const API_BASE = "/api";

export const api = {
  async get(endpoint) {
    const response = await fetch(`${API_BASE}${endpoint}`);
    if (!response.ok) throw new Error("Erro na requisição");
    return response.json();
  },

  async post(endpoint, data) {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error("Erro na requisição");
    return response.json();
  }
};

export const produtosAPI = {
  listar: () => api.get("/produtos"),
  buscarPorId: (id) => api.get(`/produtos/${id}`),
};

export const authAPI = {
  login: (email, senha) => api.post("/auth/login", { email, senha }),
  cadastro: (usuario) => api.post("/auth/cadastro", usuario),
};