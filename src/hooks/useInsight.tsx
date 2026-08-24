import { useCallback, useEffect, useRef, useState } from 'react'

import { buildAIPrompt } from '@src/data/aiPrompt'
import type {
  ConversationMessage,
  SimulationRecord,
} from '@src/data/simulation'
import {
  getFinancialAnswer,
  getInsight,
  type InsightData,
} from '@src/services/aiService'
import { useSimulationStorage } from './simulationStorage'

export const useInsight = (id: string) => {
  const isRequestPending = useRef(false)
  const isQuestionPending = useRef(false)
  const { getFormData, updateSimulation } = useSimulationStorage()

  const [insight, setInsight] = useState<InsightData | null>(() => {
    const simulation = getFormData(id)

    if (simulation?.insight) {
      return simulation.insight
    }

    return null
  })

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [conversation, setConversation] = useState<ConversationMessage[]>(
    () => getFormData(id)?.conversation ?? [],
  )
  const [isQuestionLoading, setIsQuestionLoading] = useState(false)
  const [questionError, setQuestionError] = useState<string | null>(null)

  // useCallback keeps fetchInsight stable for the useEffect dependency array.
  const fetchInsight = useCallback(
    async (simulationId: string) => {
      const simulation = getFormData(simulationId)

      if (!simulation) {
        setError('Simulação não encontrada.')
        return
      }

      isRequestPending.current = true
      setIsLoading(true)
      setError(null)

      try {
        const prompt = buildAIPrompt(simulation)
        const data = await getInsight(prompt)
        setInsight(data)

        updateSimulation(simulationId, {
          ...simulation,
          insight: data,
        } as SimulationRecord)
      } catch {
        setError('Erro ao gerar o diagnóstico. Tente novamente.')
      } finally {
        isRequestPending.current = false
        setIsLoading(false)
      }
    },
    [getFormData, updateSimulation],
  )

  const askQuestion = useCallback(
    async (question: string) => {
      const trimmedQuestion = question.trim()

      if (!trimmedQuestion || isQuestionPending.current) {
        return
      }

      const simulation = getFormData(id)

      if (!simulation || !insight) {
        setQuestionError('O diagnóstico ainda não está disponível.')
        return
      }

      isQuestionPending.current = true
      setIsQuestionLoading(true)
      setQuestionError(null)

      const userMessage: ConversationMessage = {
        id: crypto.randomUUID(),
        role: 'user',
        content: trimmedQuestion,
        createdAt: new Date().toISOString(),
      }
      const pendingConversation = [...conversation, userMessage]

      setConversation(pendingConversation)

      try {
        const answer = await getFinancialAnswer(
          trimmedQuestion,
          simulation,
          insight,
          pendingConversation,
        )
        const assistantMessage: ConversationMessage = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: answer,
          createdAt: new Date().toISOString(),
        }
        const updatedConversation = [...pendingConversation, assistantMessage]

        setConversation(updatedConversation)
        updateSimulation(id, {
          ...simulation,
          conversation: updatedConversation,
        } as SimulationRecord)
      } catch {
        setConversation(conversation)
        setQuestionError('Erro ao obter a resposta. Tente novamente.')
      } finally {
        isQuestionPending.current = false
        setIsQuestionLoading(false)
      }
    },
    [conversation, getFormData, id, insight, updateSimulation],
  )

  useEffect(() => {
    // Prevents an infinite request loop to the Gemini API.
    if (insight || isLoading || error || isRequestPending.current) {
      return
    }

    fetchInsight(id)
  }, [id, insight, isLoading, error, fetchInsight])

  return {
    insight,
    isLoading,
    error,
    fetchInsight,
    conversation,
    isQuestionLoading,
    questionError,
    askQuestion,
  }
}
