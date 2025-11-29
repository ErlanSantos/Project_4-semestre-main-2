export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
  }).format(price);
};

export const validateEmail = (email: string): boolean => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

export const carrinhoManager = {
  getCarrinho() {
    return JSON.parse(localStorage.getItem("carrinho") || "[]");
  },
  adicionarAoCarrinho(produtosAPI: any, produto: any) {
    const carrinho = this.getCarrinho();
    const itemExistente = carrinho.find((item: any) => item.id === produto.id);
    if (itemExistente) {
      itemExistente.quantidade += 1;
    } else {
      carrinho.push({ ...produto, quantidade: 1 });
    }
    localStorage.setItem("carrinho", JSON.stringify(carrinho));
  },
  removerDoCarrinho(produtoId: number) {
    const carrinho = this.getCarrinho().filter((item: any) => item.id !== produtoId);
    localStorage.setItem("carrinho", JSON.stringify(carrinho));
  },
  limparCarrinho() {
    localStorage.removeItem("carrinho");
  }
};

console.log("🌸 iidruquia Pétalas - Sistema inicializado");
