import {
  CalendarClock,
  CreditCardIcon,
  Goal,
  Landmark,
  PiggyBank,
  Wallet,
} from 'lucide-react'

import { AIInsightCard } from '@src/components/features/SimulationResults/AiInsightCard'
import { PageHero } from '@src/components/shared/PageHero'
import { useSimulationStorage } from '@src/hooks/simulationStorage'
import { calcMonthlySavings } from '@src/utils/simulation'
import { useParams } from 'react-router-dom'
import { SummaryCard } from '../components/features/SimulationResults/SummaryCard'

export function SimulationResultsPage() {
  const { id } = useParams<{ id: string }>()
  const { getFormData } = useSimulationStorage()

  const data = id ? getFormData(id) : null

  if (!data) {
    return <p>Simulação não encontrada.</p>
  }

  const monthlySavings = calcMonthlySavings(data)
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <PageHero
        title="Resultado da sua simulação"
        subtitle="Com base no seu perfil financeiro e objetivos."
      />
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SummaryCard
          icon={Goal}
          label="Custo da Meta"
          value={data.goalAmount}
          subtitle={data.goalName}
        />
        <SummaryCard
          icon={CalendarClock}
          label="Prazo"
          value={`${data.goalDeadline} meses`}
          subtitle={'Prazo para atingir a meta'}
        />
        <SummaryCard
          variant="primary"
          icon={PiggyBank}
          label="Economia mensal"
          value={`R$ ${monthlySavings.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtitle={'Economia mensal necessária'}
        />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <AIInsightCard simulationId={data.id} />
        <div className="order-1 flex flex-col gap-6 lg:order-2">
          <SummaryCard
            icon={Wallet}
            label="Renda mensal"
            value={data.income}
            subtitle={'Renda total bruta por mês'}
          />
          <SummaryCard
            icon={CreditCardIcon}
            label="Custos Fixos de Vida"
            value={data.expenses}
            subtitle={'Gastos essenciais por mês'}
          />
          <SummaryCard
            icon={Landmark}
            label="Dívidas / Parcelas"
            value={data.debts}
            subtitle={'Valor comprometido em parcelas/depósito'}
          />
        </div>
      </div>
    </main>
  )
}
