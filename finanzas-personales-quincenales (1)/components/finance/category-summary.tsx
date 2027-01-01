import type { CategoryTotal } from '@/lib/finance'
import { formatCRC } from '@/lib/format'

export function CategorySummary({ totals }: { totals: CategoryTotal[] }) {
  const sum = totals.reduce((s, c) => s + c.amount, 0)
  const max = totals[0]?.amount ?? 0

  return (
    <section aria-labelledby="categorías-title" className="flex flex-col gap-4 rounded-3xl border bg-card p-4 sm:p-5">
      <header className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <h2 id="categorías-title" className="text-lg font-bold">Gastos por categoría</h2>
          <p className="text-sm text-muted-foreground">Pagado en el periodo</p>
        </div>
        <p className="font-bold tabular-nums">{formatCRC(sum)}</p>
      </header>

      {totals.length === 0 ? (
        <p className="py-4 text-center text-sm text-muted-foreground">
          Marca gastos como pagados o agrega gastos extra para ver el resumen.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {totals.map((c) => {
            const pct = sum > 0 ? Math.round((c.amount / sum) * 100) : 0
            return (
              <li key={c.category} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-semibold">{c.category}</span>
                  <span className="tabular-nums">
                    <span className="font-bold">{formatCRC(c.amount)}</span>
                    <span className="ml-2 text-muted-foreground">{pct}%</span>
                  </span>
                </div>
                <div aria-hidden="true" className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${max > 0 ? (c.amount / max) * 100 : 0}%` }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
