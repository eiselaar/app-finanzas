'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, Pencil, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  BASE_SALARY,
  buildPeriods,
  categoryBreakdown,
  SALARY_LABEL,
  savingsTotals,
  summarize,
  toMonthKey,
  type Period,
  type Salary,
  type SalaryKind,
} from '@/lib/finance'
import { useFinance } from '@/lib/finance-store'
import { dayBefore, formatCRC, formatDate, formatMonth } from '@/lib/format'
import { cn } from '@/lib/utils'
import { BalanceCard } from './balance-card'
import { CategorySummary } from './category-summary'
import { SavingsSummary } from './savings-summary'
import { ExtraExpenses } from './extra-expenses'
import { FixedExpensesList } from './fixed-expenses-list'
import { PaymentCalendar } from './payment-calendar'
import { SalaryDialog } from './salary-dialog'
import { SummaryStats } from './summary-stats'
import { ThemeToggle } from './theme-toggle'

type View = 'quincena' | 'mes'
type SalaryDialogState = { key: number; kind: SalaryKind; salary?: Salary }

function periodRange(p: Period) {
  return p.end
    ? `${formatDate(p.start)} – ${formatDate(dayBefore(p.end))}`
    : `Desde ${formatDate(p.start)} · en curso`
}

export function FinanceApp() {
  const state = useFinance()
  const [view, setView] = useState<View>('quincena')
  const [selectedPeriodId, setSelectedPeriodId] = useState<string | null>(null)
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null)
  const [salaryDialog, setSalaryDialog] = useState<SalaryDialogState | null>(null)

  if (!state) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 py-6" aria-busy="true">
        <div className="h-10 w-40 animate-pulse rounded-full bg-muted" />
        <div className="h-64 animate-pulse rounded-3xl bg-muted" />
        <div className="h-24 animate-pulse rounded-3xl bg-muted" />
      </main>
    )
  }

  const periods = buildPeriods(state.salaries)
  const months = [...new Set(periods.map((p) => toMonthKey(p.start)))]

  const periodIndex = Math.max(
    0,
    selectedPeriodId ? periods.findIndex((p) => p.id === selectedPeriodId) : periods.length - 1,
  )
  const currentPeriod = periods[periodIndex] ?? null
  const monthIndex = Math.max(
    0,
    selectedMonth ? months.indexOf(selectedMonth) : months.length - 1,
  )
  const currentMonth = months[monthIndex] ?? null

  const activePeriods =
    view === 'quincena'
      ? currentPeriod
        ? [currentPeriod]
        : []
      : periods.filter((p) => toMonthKey(p.start) === currentMonth)
  const activeIds = new Set(activePeriods.map((p) => p.id))
  const summary = summarize(state, activePeriods)
  const extras = state.extras.filter((x) => activeIds.has(x.periodId))
  const overall = summarize(state, periods)

  const hasPeriods = periods.length > 0
  const canPrev = view === 'quincena' ? periodIndex > 0 : monthIndex > 0
  const canNext =
    view === 'quincena' ? periodIndex < periods.length - 1 : monthIndex < months.length - 1

  function step(dir: -1 | 1) {
    if (view === 'quincena') setSelectedPeriodId(periods[periodIndex + dir]?.id ?? null)
    else setSelectedMonth(months[monthIndex + dir] ?? null)
  }

  const caption =
    view === 'quincena'
      ? currentPeriod
        ? periodRange(currentPeriod)
          : 'Registra tu primer salario'
      : currentMonth
        ? `${formatMonth(currentMonth)} · ${activePeriods.length} ${activePeriods.length === 1 ? 'quincena' : 'quincenas'}`
          : 'Registra tu primer salario'

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-5 px-4 pb-10 pt-6 lg:max-w-5xl lg:px-8">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Wallet aria-hidden="true" className="size-5" />
          </span>
          <div className="flex flex-col">
            <h1 className="text-xl font-extrabold leading-tight">Mis Quincenas</h1>
            <p className="text-sm text-muted-foreground">Finanzas personales</p>
          </div>
        </div>
        <ThemeToggle />
      </header>

      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:items-start lg:gap-8">
        <div className="flex flex-col gap-4 lg:sticky lg:top-6">
          <Tabs value={view} onValueChange={(v) => setView(v as View)}>
            <TabsList className="h-11 w-full rounded-full p-1">
              <TabsTrigger value="quincena" className="rounded-full">Por quincena</TabsTrigger>
              <TabsTrigger value="mes" className="rounded-full">Por mes</TabsTrigger>
            </TabsList>
          </Tabs>

          {hasPeriods && (
            <nav aria-label="Cambiar periodo" className="flex items-center justify-between gap-2">
              <Button
                variant="outline"
                size="icon-lg"
                className="rounded-full"
                disabled={!canPrev}
                onClick={() => step(-1)}
                aria-label="Periodo anterior"
              >
                <ChevronLeft />
              </Button>
              <div className="flex flex-1 items-center justify-center gap-1 text-center">
                <p className="font-bold">
                  {view === 'quincena' && currentPeriod
                    ? SALARY_LABEL[currentPeriod.salary.kind]
                    : currentMonth && formatMonth(currentMonth)}
                </p>
                {view === 'quincena' && currentPeriod && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full text-muted-foreground"
                    aria-label="Editar salario de esta quincena"
                    onClick={() =>
                      setSalaryDialog({
                        key: Date.now(),
                        kind: currentPeriod.salary.kind,
                        salary: currentPeriod.salary,
                      })
                    }
                  >
                    <Pencil />
                  </Button>
                )}
              </div>
              <Button
                variant="outline"
                size="icon-lg"
                className="rounded-full"
                disabled={!canNext}
                onClick={() => step(1)}
                aria-label="Periodo siguiente"
              >
                <ChevronRight />
              </Button>
            </nav>
          )}

          <BalanceCard summary={summary} caption={caption} />

          <section aria-labelledby="registrar-title" className="flex flex-col gap-2">
            <h2 id="registrar-title" className="text-sm font-semibold text-muted-foreground">
              Registrar salario
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {(['primera', 'segunda'] as const).map((kind) => (
                <Button
                  key={kind}
                  variant={kind === 'primera' ? 'default' : 'secondary'}
                  className="h-auto flex-col items-start gap-0.5 rounded-2xl px-4 py-3 text-left"
                  onClick={() => setSalaryDialog({ key: Date.now(), kind })}
                >
                  <span className="text-xs font-medium opacity-80">{SALARY_LABEL[kind]}</span>
                  <span className="text-base font-bold tabular-nums">
                    {formatCRC(BASE_SALARY[kind])}
                  </span>
                </Button>
              ))}
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-4">
          <SummaryStats summary={summary} />

          {periods.length > 0 && (
            <section aria-labelledby="total-registrado-title" className="flex flex-col gap-3 rounded-3xl border bg-card p-4 sm:p-5">
              <header className="flex flex-col gap-0.5">
                <h2 id="total-registrado-title" className="text-lg font-bold">Total registrado (todo)</h2>
                <p className="text-sm text-muted-foreground">
                  Sumatoria de todas las quincenas registradas ({periods.length})
                </p>
              </header>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div className="flex flex-col gap-0.5 rounded-2xl bg-secondary/60 px-3 py-2">
                  <span className="text-xs text-muted-foreground">Ingresos</span>
                  <span className="font-bold tabular-nums">{formatCRC(overall.income)}</span>
                </div>
                <div className="flex flex-col gap-0.5 rounded-2xl bg-secondary/60 px-3 py-2">
                  <span className="text-xs text-muted-foreground">Gastos fijos</span>
                  <span className="font-bold tabular-nums">{formatCRC(overall.fixedTotal)}</span>
                </div>
                <div className="flex flex-col gap-0.5 rounded-2xl bg-secondary/60 px-3 py-2">
                  <span className="text-xs text-muted-foreground">Gastado</span>
                  <span className="font-bold tabular-nums">{formatCRC(overall.spent)}</span>
                </div>
                <div className="flex flex-col gap-0.5 rounded-2xl bg-secondary/60 px-3 py-2">
                  <span className="text-xs text-muted-foreground">Disponible</span>
                  <span className={cn('font-bold tabular-nums', overall.available < 0 && 'text-destructive')}>
                    {formatCRC(overall.available)}
                  </span>
                </div>
              </div>
            </section>
          )}

          {view === 'mes' && activePeriods.length > 0 && (
            <section aria-labelledby="mes-title" className="flex flex-col gap-3 rounded-3xl border bg-card p-4 sm:p-5">
              <h2 id="mes-title" className="text-lg font-bold">Quincenas del mes</h2>
              <ul className="flex flex-col gap-2">
                {activePeriods.map((p) => {
                  const s = summarize(state, [p])
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        className="flex w-full items-center gap-3 rounded-2xl bg-secondary/60 px-4 py-3 text-left outline-none transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50"
                        onClick={() => {
                          setSelectedPeriodId(p.id)
                          setView('quincena')
                        }}
                      >
                        <span className="flex flex-1 flex-col">
                          <span className="font-semibold">{SALARY_LABEL[p.salary.kind]}</span>
                          <span className="text-xs text-muted-foreground">{periodRange(p)}</span>
                        </span>
                        <span className="flex flex-col items-end">
                          <span className="font-bold tabular-nums">{formatCRC(s.available)}</span>
                          <span className="text-xs text-muted-foreground">
                            Pendiente {formatCRC(s.pendingTotal)}
                          </span>
                        </span>
                        <ChevronRight aria-hidden="true" className="size-4 text-muted-foreground" />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}

          <FixedExpensesList
            expenses={state.fixedExpenses}
            periodId={view === 'quincena' ? (currentPeriod?.id ?? null) : null}
            paidIds={currentPeriod ? (state.paid[currentPeriod.id] ?? []) : []}
          />

          <PaymentCalendar expenses={state.fixedExpenses} />

          <ExtraExpenses extras={extras} period={view === 'quincena' ? currentPeriod : null} />

          <CategorySummary totals={categoryBreakdown(state, activePeriods)} />

          <SavingsSummary savings={savingsTotals(state, periods, activePeriods)} />
        </div>
      </div>

      {salaryDialog && (
        <SalaryDialog
          key={salaryDialog.key}
          open
          onOpenChange={(open) => !open && setSalaryDialog(null)}
          kind={salaryDialog.kind}
          salary={salaryDialog.salary}
          onSaved={(id) => {
            setSelectedPeriodId(id)
            setView('quincena')
          }}
          onDeleted={() => setSelectedPeriodId(null)}
        />
      )}
    </main>
  )
}
