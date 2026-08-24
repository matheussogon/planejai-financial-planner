import 'react-loading-skeleton/dist/skeleton.css'

import { Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import Skeleton from 'react-loading-skeleton'

import { useInsight } from '@src/hooks/useInsight'

import { InsightContent } from '../Insights/InsightContent'
import { InsightError } from '../Insights/InsightError'

interface AIInsightCardProps {
  simulationId: string
}

export function AIInsightCard({ simulationId }: AIInsightCardProps) {
  const {
    insight,
    isLoading,
    error,
    fetchInsight,
    conversation,
    isQuestionLoading,
    questionError,
    askQuestion,
  } = useInsight(simulationId)
  const [question, setQuestion] = useState('')
  const conversationRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const conversationElement = conversationRef.current

    if (conversationElement) {
      conversationElement.scrollTo({
        top: conversationElement.scrollHeight,
        behavior: 'smooth',
      })
    }
  }, [conversation, isQuestionLoading])

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!question.trim() || isQuestionLoading) {
      return
    }

    void askQuestion(question)
    setQuestion('')
  }

  return (
    <div className="bg-card order-2 flex max-h-[760px] flex-col overflow-hidden rounded-2xl p-6 shadow-[4px_4px_18px_0px_rgba(0,0,0,0.2)] lg:order-1 lg:col-span-2">
      <div className="mb-3 flex items-center gap-1.5">
        <span>✨</span>
        <span className="text-primary text-xs font-semibold tracking-widest uppercase">
          Insight Financeiro Personalizado
        </span>
      </div>

      <div
        ref={conversationRef}
        className="min-h-0 flex-1 overflow-y-auto pr-1"
      >
        {isLoading && (
          <div className="flex">
            <Skeleton
              count={10.5}
              baseColor="var(--color-skeleton-base)"
              highlightColor="var(--color-skeleton-highlight)"
              className="mb-3 flex rounded-lg"
              containerClassName="flex-1"
              inline
            />
          </div>
        )}
        {!isLoading && error && (
          <InsightError
            simulationId={simulationId}
            message={error}
            onRetry={() => {
              fetchInsight(simulationId)
            }}
          />
        )}
        {!isLoading && insight && !error && (
          <>
            <InsightContent insight={insight} />
            {conversation.length > 0 && (
              <div className="mt-6 flex flex-col gap-5 border-t border-(--border) pt-5">
                {conversation.map((message) => (
                  <div key={message.id} className="flex flex-col gap-1.5">
                    <span className="text-primary text-xs font-semibold">
                      {message.role === 'user' ? 'Você' : 'Resposta da IA'}
                    </span>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {message.content}
                    </p>
                  </div>
                ))}
                {isQuestionLoading && (
                  <div className="flex items-center gap-2">
                    <Skeleton
                      width={120}
                      height={12}
                      baseColor="var(--color-skeleton-base)"
                      highlightColor="var(--color-skeleton-highlight)"
                    />
                    <span className="text-muted-foreground text-xs">
                      Educador está respondendo...
                    </span>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {insight && !error && (
        <>
          {questionError && (
            <p className="mt-3 text-sm text-red-500">{questionError}</p>
          )}
          <form onSubmit={handleSubmit} className="mt-5 flex gap-2">
            <input
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              disabled={isQuestionLoading}
              placeholder="Como posso aumentar minha renda?"
              aria-label="Faça uma pergunta ao educador financeiro"
              className="bg-input text-foreground placeholder:text-muted-foreground min-w-0 flex-1 rounded-xl px-4 py-3 text-sm outline-none"
            />
            <button
              type="submit"
              disabled={!question.trim() || isQuestionLoading}
              aria-label="Enviar pergunta"
              className="bg-primary text-primary-foreground flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-xl transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-80"
            >
              <Send size={20} />
            </button>
          </form>
        </>
      )}
    </div>
  )
}
