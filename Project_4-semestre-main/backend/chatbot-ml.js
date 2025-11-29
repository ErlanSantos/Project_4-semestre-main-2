/**
 * Sistema de ChatBot com Machine Learning
 * Recomendação de produtos e análise de comportamento do usuário
 */

class ChatbotML {
  constructor() {
    this.historico = [];
    this.usuarios = new Map();
    this.produtosComprados = new Map();
  }

  // Análise de preferência do usuário
  analisarPreferencias(usuarioId, historicoCompras) {
    const preferencias = {
      categorias: {},
      precoMedio: 0,
      totalGasto: 0
    };

    if (!historicoCompras || historicoCompras.length === 0) {
      return preferencias;
    }

    // Calcular preferências baseado no histórico
    historicoCompras.forEach(compra => {
      preferencias.categorias[compra.categoria] = (preferencias.categorias[compra.categoria] || 0) + 1;
      preferencias.totalGasto += compra.preco;
    });

    preferencias.precoMedio = preferencias.totalGasto / historicoCompras.length;
    return preferencias;
  }

  // Machine Learning: Recomendar produtos baseado em preferências
  recomendarProdutos(usuarioId, todosProdutos, historicoCompras) {
    const preferencias = this.analisarPreferencias(usuarioId, historicoCompras);
    
    // Se não há histórico, recomendar os mais populares
    if (Object.keys(preferencias.categorias).length === 0) {
      return todosProdutos.slice(0, 3).map(p => ({
        id: p.id,
        nome: p.nome,
        preco: p.preco,
        motivo: 'Mais popular'
      }));
    }

    // Score de relevância para cada produto
    const produtosScore = todosProdutos.map(produto => {
      let score = 0;

      // Bonus se está na categoria preferida
      const categoriasPreferidas = Object.entries(preferencias.categorias)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2)
        .map(([cat]) => cat);
      
      if (categoriasPreferidas.includes(produto.categoria)) {
        score += 50;
      }

      // Bonus se o preço está próximo ao preço médio
      const diferenca = Math.abs(produto.preco - preferencias.precoMedio);
      if (diferenca < preferencias.precoMedio * 0.3) {
        score += 30;
      }

      // Penalidade se já foi comprado
      if (historicoCompras && historicoCompras.some(c => c.id === produto.id)) {
        score -= 40;
      }

      return { ...produto, score };
    });

    // Retornar top 3 recomendações
    return produtosScore
      .filter(p => p.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(p => ({
        id: p.id,
        nome: p.nome,
        preco: p.preco,
        motivo: 'Recomendado especialmente para você'
      }));
  }

  // Processamento de linguagem natural simples
  processar(mensagem, usuarioId = null) {
    const msg = mensagem.toLowerCase().trim();
    
    // Responder saudações
    if (this.contemPalavra(msg, ['oi', 'olá', 'ola', 'bom dia', 'boa tarde', 'boa noite'])) {
      return {
        tipo: 'saudacao',
        resposta: 'Olá! 🌸 Bem-vindo à Petal\'s. Como posso ajudar você hoje?'
      };
    }

    // Responder sobre horário
    if (this.contemPalavra(msg, ['horário', 'horario', 'funciona', 'aberto', 'fechado', 'qual hora'])) {
      return {
        tipo: 'horario',
        resposta: 'Funcionamos de Segunda a Sábado, das 8h às 18h! 🕐'
      };
    }

    // Responder sobre entrega
    if (this.contemPalavra(msg, ['entrega', 'frete', 'delivery', 'envio', 'custa', 'demora'])) {
      return {
        tipo: 'entrega',
        resposta: 'Entregamos em toda a cidade! Frete: R$ 5,00 por km. A entrega leva de 2-5 dias úteis. 🚗'
      };
    }

    // Responder sobre pagamento
    if (this.contemPalavra(msg, ['pagamento', 'pix', 'cartão', 'cartao', 'dinheiro', 'como pagar', 'aceita'])) {
      return {
        tipo: 'pagamento',
        resposta: 'Aceitamos: PIX (com 5% de desconto), Cartão de Crédito/Débito e Dinheiro! 💳'
      };
    }

    // Responder sobre produtos
    if (this.contemPalavra(msg, ['qual flor', 'qual produto', 'que flores', 'tem o que', 'variedade', 'flores', 'produtos', 'rosa', 'girassol', 'orquídea', 'tulipa', 'lirio', 'buquê'])) {
      return {
        tipo: 'produtos',
        resposta: 'Temos rosas, girassóis, orquídeas, tulipas, lírios e muito mais! 🌹🌻🌷 Quer uma recomendação?'
      };
    }

    // Responder sobre recomendação
    if (this.contemPalavra(msg, ['recomenda', 'sugest', 'qual comprar', 'qual melhor', 'qual escolher', 'indicação'])) {
      return {
        tipo: 'recomendacao',
        resposta: 'Vou gerar recomendações personalizadas baseadas no seu perfil! Deixa eu analisar suas preferências...',
        acao: 'gerar_recomendacoes'
      };
    }

    // Responder sobre contato
    if (this.contemPalavra(msg, ['contato', 'telefone', 'whatsapp', 'email', 'falar', 'conversar', 'fone'])) {
      return {
        tipo: 'contato',
        resposta: 'WhatsApp: (11) 99999-9999 📱 | Email: contato@petals.com ✉️'
      };
    }

    // Responder "obrigado"
    if (this.contemPalavra(msg, ['obrigad', 'thanks', 'valeu', 'brigado', 'obrigada'])) {
      return {
        tipo: 'agradecimento',
        resposta: 'De nada! Fico feliz em ajudar! Volte sempre 😊'
      };
    }

    // Resposta padrão
    return {
      tipo: 'default',
      resposta: 'Desculpe, não entendi muito bem. Posso ajudar com: horário, entrega, pagamento, produtos ou recomendações! 🤔'
    };
  }

  contemPalavra(texto, palavras) {
    return palavras.some(palavra => texto.includes(palavra));
  }
}

module.exports = ChatbotML;
