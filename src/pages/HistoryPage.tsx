import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { HistoryItem } from '@src/components/features/SimulationHistory/HistoryItem'
import { PageHero } from '@src/components/shared/PageHero'
import type { SimulationRecord } from '@src/data/simulation'
import { useSimulationStorage } from '@src/hooks/simulationStorage'

export function HistoryPage() {
  const navigate = useNavigate()
  const { getAllFormData, deleteSimulation } = useSimulationStorage()
  const [simulations, setSimulations] = useState<SimulationRecord[]>(() =>
    getAllFormData().reverse(),
  )

  const handleDelete = (id: string) => {
    deleteSimulation(id)
    setSimulations((currentSimulations) =>
      currentSimulations.filter((simulation) => simulation.id !== id),
    )
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <PageHero
        title="Histórico de simulações"
        subtitle="Acompanhe o histórico de seus planos financeiros"
      />

      {simulations.length > 0 ? (
        <div className="flex flex-col gap-4">
          {simulations.map((simulation) => (
            <HistoryItem
              key={simulation.id}
              simulation={simulation}
              onDelete={handleDelete}
              onViewDetails={(id) => void navigate(`/resultado/${id}`)}
            />
          ))}
        </div>
      ) : (
        <div className="bg-card rounded-2xl p-8 text-center shadow-[4px_4px_18px_0px_rgba(0,0,0,0.2)]">
          <p className="text-foreground text-sm font-semibold">
            Nenhuma simulação encontrada.
          </p>
          <p className="text-muted-foreground mt-1 text-sm">
            Crie uma nova simulação para acompanhar seus planos financeiros.
          </p>
        </div>
      )}
    </main>
  )
}
