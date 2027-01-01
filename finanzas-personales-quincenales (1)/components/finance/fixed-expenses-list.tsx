'use client'

import { useState } from 'react'
import { Check, Pencil, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { FixedExpense } from '@/lib/finance'
import { financeActions } from '@/lib/finance-store'
import { formatCRC } from '@/lib/format'
import { cn } from '@/lib/utils'
import { FixedExpenseDialog } from './expense-dialogs'

type Props = {
  expenses: FixedExpense[]
  periodId: string | null
  paidIds: string[]
}

export function FixedExpensesList({ expenses, periodId, paidIds }: Props) {
  const [dialog, setDialog] = useState<{ key: number; expense?: FixedExpense } | null>(null)
  const paid = new Set(paidIds)
  const paidCount = expenses.filter((e) => paid.has(e.id)).length
  const total = expenses.reduce((s, e) => s + e.amount, 0)

  return (
    <section aria-labelledby="fijos-title" className="flex flex-col gap-3 rounded-3xl border bg-card p-4 sm:p-5">
      <header className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <h2 id="fijos-title" className="text-lg font-bold">Gastos fijos</h2>
          <p className="text-sm text-muted-foreground">
            {periodId
              ? `${paidCount} de ${expenses.length} pagados · ${formatCRC(total)} por quincena`
              : `Total por quincena: ${formatCRC(total)}`}
          </p>
        </div>
        <Button
          size="lg"
          variant="secondary"
          className="rounded-full"
          onClick={() => setDialog({ key: Date.now() })}
        >
          <Plus aria-hidden="true" />
          Agregar
        </Button>
      </header>

      {expenses.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No tienes gastos fijos. Agrega el primero.
        </p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {expenses.map((expense) => {
            const isPaid = paid.has(expense.id)
            return (
              <li
                key={expense.id}
                className={cn(
                  'flex items-center gap-2 rounded-2xl bg-secondary/60 pr-1 transition-colors',
                  isPaid && 'bg-primary/10',
                )}
              >
                {periodId ? (
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={isPaid}
                    onClick={() => financeActions.togglePaid(periodId, expense.id)}
                    className="flex min-h-12 flex-1 items-center gap-3 rounded-2xl px-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-muted-foreground/40 transition-all',
                        isPaid && 'border-primary bg-primary text-primary-foreground',
                      )}
                    >
                      {isPaid && <Check className="size-3.5" strokeWidth={3} />}
                    </span>
                    <span className="flex flex-1 flex-col">
                      <span
                        className={cn(
                          'font-semibold',
                          isPaid && 'text-muted-foreground line-through',
                        )}
                      >
                        {expense.name}
                      </span>
                                            <span className="text-xs text-muted-foreground">
                        {expense.savings ? 'Ahorro · ' : ''}
                        {isPaid ? (expense.savings ? 'Depositado' : 'Pagado') : 'Pendiente'}
                        {expense.dueDay ? ` · Día ${expense.dueDay}` : ''}
                        {expense.due ? ` · ${expense.due}` : ''}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'font-bold tabular-nums',
                        isPaid && 'text-muted-foreground',
                      )}
                    >
                      {formatCRC(expense.amount)}
                    </span>
                  </button>
                ) : (
                  <div className="flex min-h-12 flex-1 items-center justify-between gap-3 px-3">
                    <span className="flex flex-col">
                      <span className="font-semibold">{expense.name}</span>
                      {(expense.dueDay || expense.due) && (
                        <span className="text-xs text-muted-foreground">
                          {expense.dueDay ? `Día ${expense.dueDay}` : ''}
                          {expense.dueDay && expense.due ? ' · ' : ''}
                          {expense.due || ''}
                        </span>
                      )}
                    </span>
                    <span className="font-bold tabular-nums">{formatCRC(expense.amount)}</span>
                  </div>
                )}
                <Button
                  variant="ghost"
                  size="icon-lg"
                  className="rounded-full text-muted-foreground"
                  aria-label={`Editar ${expense.name}`}
                  onClick={() => setDialog({ key: Date.now(), expense })}
                >
                  <Pencil />
                </Button>
              </li>
            )
          })}
        </ul>
      )}

      {dialog && (
        <FixedExpenseDialog
          key={dialog.key}
          open
          onOpenChange={(open) => !open && setDialog(null)}
          expense={dialog.expense}
        />
      )}
    </section>
  )
}
