// Importar a API
import { produtosAPI, authAPI } from './api.js';

// Utilidades globais
export const formatPrice = (price) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(price);
};

export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

// Gerenciamento de carrinho
export const carrinhoManager = {
  getCarrinho() {
    return JSON.parse(localStorage.getItem("carrinhoPetalas") || "[]");
  },

  adicionarAoCarrinho(produto) {
    const carrinho = this.getCarrinho();
    const itemExistente = carrinho.find(item => item.id === produto.id);
    
    if (itemExistente) {
      itemExistente.quantidade += 1;
    } else {
      carrinho.push({ ...produto, quantidade: 1 });
    }
    
    localStorage.setItem("carrinhoPetalas", JSON.stringify(carrinho));
  },

  removerDoCarrinho(produtoId) {
    const carrinho = this.getCarrinho().filter(item => item.id !== produtoId);
    localStorage.setItem("carrinhoPetalas", JSON.stringify(carrinho));
  },

  limparCarrinho() {
    localStorage.removeItem("carrinhoPetalas");
  }
};

console.log(" iidruquia Pétalas - Sistema inicializado");

// Exportar APIs para uso global
window.produtosAPI = produtosAPI;
window.authAPI = authAPI;
window.carrinhoManager = carrinhoManager;