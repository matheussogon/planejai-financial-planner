import type {
  ConversationMessage,
  SimulationRecord,
} from '@src/data/simulation'

interface GeminiResponse {
  candidates: {
    content: {
      parts: { text: string }[]
    }
  }[]
}

export interface InsightData {
  feasibility: {
    status: 'viable' | 'needs_adjustment' | 'unfeasible'
    content: string
  }
  diagnosis: {
    content: string
  }
  suggestions: {
    items: string[]
  }
  extraIncome: {
    items: string[]
  }
  investment: {
    items: string[]
  }
  motivation: {
    content: string
  }
}

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const MODEL_NAME = 'gemini-flash-latest'
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${API_KEY}`

const callGeminiAPI = async (prompt: string) => {
  if (!API_KEY) {
    throw new Error('VITE_GEMINI_API_KEY não foi carregada pelo Vite.')
  }

  const response = await fetch(GEMINI_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  })

  if (!response.ok) {
    const errorBody = await response.text()
    let message = `Erro na requisição: ${response.status}`

    try {
      const parsedError = JSON.parse(errorBody) as {
        error?: { message?: string }
      }
      message = parsedError.error?.message ?? message
    } catch {
      if (errorBody) {
        message = errorBody
      }
    }

    throw new Error(message)
  }

  return (await response.json()) as GeminiResponse
}

export const getInsight = async (prompt: string) => {
  const response = await callGeminiAPI(prompt)
  const json = response.candidates[0].content.parts[0].text
  return JSON.parse(json) as InsightData
}

export async function getFinancialAnswer(
  question: string,
  simulation: SimulationRecord,
  insight: InsightData,
  conversation: ConversationMessage[],
) {
  const conversationContext = conversation
    .map(
      (message) =>
        `${message.role === 'user' ? 'Usuário' : 'Educador'}: ${message.content}`,
    )
    .join('\n')

  const prompt = `Você é um educador financeiro claro, objetivo e acolhedor.
Responda à pergunta do usuário considerando a simulação e o diagnóstico abaixo.
Não invente dados. Se a pergunta fugir de finanças pessoais ou da simulação, explique brevemente o limite e redirecione para o contexto financeiro.
Responda apenas com texto simples, sem markdown e sem JSON.

Dados da simulação:
- Renda mensal: ${simulation.income}
- Custos fixos: ${simulation.expenses}
- Dívidas e parcelas: ${simulation.debts}
- Meta: ${simulation.goalName}
- Valor da meta: ${simulation.goalAmount}
- Prazo: ${simulation.goalDeadline} meses

Diagnóstico inicial:
${JSON.stringify(insight)}

Histórico da conversa:
${conversationContext || 'Nenhuma pergunta anterior.'}

Pergunta atual:
${question}`

  const response = await callGeminiAPI(prompt)
  return response.candidates[0].content.parts[0].text.trim()
}
