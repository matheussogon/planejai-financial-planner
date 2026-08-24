import { RefreshCw } from 'lucide-react'

import { Button } from '../../shared/Button'

interface InsightErrorProps {
  simulationId: string
  message: string
  onRetry: () => void
}

export function InsightError({
  simulationId,
  message,
  onRetry,
}: InsightErrorProps) {
  if (!simulationId || !message) {
    return null
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-6">
      <p className="text-sm text-red-500">⚠️ {message}</p>
      <Button
        variant="primary"
        className="px-6"
        icon={RefreshCw}
        onClick={onRetry}
      >
        Tentar novamente
      </Button>
    </div>
  )
}
