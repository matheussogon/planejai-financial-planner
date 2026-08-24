import type { SimulationRecord } from '@src/data/simulation'
import { calcMonthlySavings } from '@src/utils/simulation'
import { ExternalLink, PiggyBank, Trash2 } from 'lucide-react'
import { Button } from '../../shared/Button'

interface HistoryItemProps {
  simulation: SimulationRecord
  onDelete: (id: string) => void
  onViewDetails: (id: string) => void
}

function formatCurrency(value: string) {
  const numericValue = Number(value.replace(/\./g, '').replace(',', '.'))

  return numericValue.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

function formatDate(createdAt?: string) {
  if (!createdAt) {
    return 'Data não disponível'
  }

  const date = new Date(createdAt)

  return Number.isNaN(date.getTime())
    ? 'Data não disponível'
    : date.toLocaleDateString('pt-BR')
}

export function HistoryItem({
  simulation,
  onDelete,
  onViewDetails,
}: HistoryItemProps) {
  const monthlySavings = calcMonthlySavings(simulation)

  return (
    <article className="bg-card flex flex-col gap-5 rounded-2xl p-5 shadow-[4px_4px_18px_0px_rgba(0,0,0,0.2)] sm:grid sm:grid-cols-[minmax(13rem,1.4fr)_repeat(3,minmax(7rem,1fr))_auto] sm:items-center sm:gap-4 sm:p-6">
      <div className="flex items-center gap-3">
        <div className="bg-muted-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
          <PiggyBank size={20} className="text-primary" />
        </div>
        <div className="min-w-0">
          <h2 className="text-foreground truncate text-sm font-semibold">
            {simulation.goalName}
          </h2>
          <p className="text-muted-foreground text-xs">
            {formatDate(simulation.createdAt)}
          </p>
        </div>
      </div>

      <div>
        <p className="text-muted-foreground text-[10px] font-semibold tracking-widest uppercase">
          Custo da meta
        </p>
        <p className="text-foreground text-sm font-semibold">
          {formatCurrency(simulation.goalAmount)}
        </p>
      </div>

      <div>
        <p className="text-muted-foreground text-[10px] font-semibold tracking-widest uppercase">
          Prazo
        </p>
        <p className="text-foreground text-sm font-semibold">
          {simulation.goalDeadline} meses
        </p>
      </div>

      <div>
        <p className="text-muted-foreground text-[10px] font-semibold tracking-widest uppercase">
          Economia mensal
        </p>
        <p className="text-foreground text-sm font-semibold">
          {formatCurrency(String(monthlySavings.toFixed(2)).replace('.', ','))}
        </p>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-(--border) pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
        <Button
          type="button"
          variant="ghost"
          icon={Trash2}
          aria-label={`Excluir simulação ${simulation.goalName}`}
          className="text-red-500"
          onClick={() => onDelete(simulation.id)}
        />
        <Button
          type="button"
          variant="secondary"
          icon={ExternalLink}
          onClick={() => onViewDetails(simulation.id)}
        >
          <span className="hidden sm:inline">Ver detalhes</span>
        </Button>
      </div>
    </article>
  )
}
