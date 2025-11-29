const { Configuration, OpenAIApi } = require('openai');

function makeClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  const configuration = new Configuration({ apiKey });
  return new OpenAIApi(configuration);
}

async function getChatbotReply(mensagem, usuarioId = null) {
  const client = makeClient();
  if (!client) {
    return { success: false, error: 'OPENAI_API_KEY não configurada' };
  }

  const systemPrompt = `Você é um assistente virtual para uma floricultura chamada Petal's. Seja cordial, responda de forma curta e sugira produtos quando apropriado. Não forneça informações sensíveis e mantenha um tom profissional.`;

  try {
    const response = await client.createChatCompletion({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: mensagem }
      ],
      temperature: 0.7,
      max_tokens: 250
    });

    const text = response.data?.choices?.[0]?.message?.content?.trim() || '';
    return { success: true, text };
  } catch (err) {
    console.error('Erro OpenAI:', err?.response?.data || err.message || err);
    return { success: false, error: err?.message || 'Erro na API OpenAI' };
  }
}

module.exports = { getChatbotReply };
