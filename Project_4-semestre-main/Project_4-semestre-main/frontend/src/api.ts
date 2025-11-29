const API_BASE = "/api";

export const api = {
  async get(endpoint: string) {
    const response = await fetch(`${API_BASE}${endpoint}`);
    if (!response.ok) throw new Error("Erro na requisição");
    return response.json();
  },
  async post(endpoint: string, data: any) {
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
  buscarPorId: (id: number) => api.get(`/produtos/${id}`),
};

export const authAPI = {
  login: (email: string, senha: string) => api.post("/auth/login", { email, senha }),
  cadastro: (usuario: any) => api.post("/auth/cadastro", usuario),
};
