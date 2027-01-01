import type { Summary } from '@/lib/finance'
import { formatCRC } from '@/lib/format'

type Props = { summary: Summary; caption: string }

export function BalanceCard({ summary, caption }: Props) {
  const negative = summary.available < 0
  return (
    <section
      aria-labelledby="saldo-title"
      className="relative overflow-hidden rounded-3xl bg-linear-to-br from-hero-from via-hero-via to-hero-to p-6 text-hero-foreground shadow-xl shadow-hero-via/25"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full border-[28px] border-hero-foreground/10"
      />
      <div className="relative flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h2 id="saldo-title" className="text-sm font-medium text-hero-foreground/80">
            Saldo disponible
          </h2>
          <p className="text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl">
            {formatCRC(summary.available)}
          </p>
          <p className="text-sm text-hero-foreground/75">
            {negative ? 'Te pasaste del ingreso · ' : ''}
            {caption}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-hero-foreground/80">Gastado del ingreso</span>
            <span className="font-bold tabular-nums">{summary.spentPct}%</span>
          </div>
          <div
            role="progressbar"
            aria-label="Porcentaje del ingreso gastado"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={summary.spentPct}
            className="h-3 w-full overflow-hidden rounded-full bg-hero-foreground/20"
          >
            <div
              className="h-full rounded-full bg-hero-foreground transition-[width] duration-700 ease-out"
              style={{ width: `${summary.spentPct}%` }}
            />
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-0.5 rounded-2xl bg-hero-foreground/12 px-4 py-3 backdrop-blur-sm">
            <dt className="text-xs text-hero-foreground/75">Ingreso</dt>
            <dd className="font-bold tabular-nums">{formatCRC(summary.income)}</dd>
            {summary.extraIncome > 0 && (
              <dd className="text-xs text-hero-foreground/75 tabular-nums">
                +{formatCRC(summary.extraIncome)} extra
              </dd>
            )}
          </div>
          <div className="flex flex-col gap-0.5 rounded-2xl bg-hero-foreground/12 px-4 py-3 backdrop-blur-sm">
            <dt className="text-xs text-hero-foreground/75">Gastado</dt>
            <dd className="font-bold tabular-nums">{formatCRC(summary.spent)}</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
