'use client'

import { useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, Plus, Trash2 } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import type { Extra, Period } from '@/lib/finance'
import { financeActions } from '@/lib/finance-store'
import { formatCRC, formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { ExtraExpenseDialog } from './expense-dialogs'

type Props = { extras: Extra[]; period: Period | null }

export function ExtraExpenses({ extras, period }: Props) {
  const [dialogKey, setDialogKey] = useState<number | null>(null)
  const [toDelete, setToDelete] = useState<Extra | null>(null)
  const sorted = [...extras].sort((a, b) => b.date.localeCompare(a.date))
  const spent = extras.filter((x) => x.type === 'gasto').reduce((s, x) => s + x.amount, 0)
  const earned = extras.filter((x) => x.type === 'ingreso').reduce((s, x) => s + x.amount, 0)

  return (
    <section aria-labelledby="extras-title" className="flex flex-col gap-3 rounded-3xl border bg-card p-4 sm:p-5">
      <header className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <h2 id="extras-title" className="text-lg font-bold">Movimientos extra</h2>
          <p className="text-sm text-muted-foreground">
            Gastos {formatCRC(spent)} ? Ingresos {formatCRC(earned)}
          </p>
        </div>
        {period && (
          <Button
            size="lg"
            variant="secondary"
            className="rounded-full"
            onClick={() => setDialogKey(Date.now())}
          >
            <Plus aria-hidden="true" />
            Agregar
          </Button>
        )}
      </header>

      {sorted.length === 0 ? (
        <p className="py-4 text-center text-sm text-muted-foreground">
          {period
            ? 'Sin gastos ni ingresos extra en esta quincena.'
            : 'Sin movimientos extra en este mes.'}
        </p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {sorted.map((x) => {
            const income = x.type === 'ingreso'
            return (
              <li key={x.id} className="flex min-h-14 items-center gap-3 rounded-2xl bg-secondary/60 py-2 pl-3 pr-1">
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-full',
                    income ? 'bg-accent/25 text-primary dark:text-accent' : 'bg-muted text-muted-foreground',
                  )}
                >
                  {income ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-semibold">{x.category}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {formatDate(x.date)}
                    {x.note ? ` · ${x.note}` : ''}
                  </span>
                </span>
                <span
                  className={cn(
                    'font-bold tabular-nums',
                    income && 'text-primary dark:text-accent',
                  )}
                >
                  <span className="sr-only">{income ? 'Ingreso de ' : 'Gasto de '}</span>
                  {income ? '+' : '-'}
                  {formatCRC(x.amount)}
                </span>
                <Button
                  variant="ghost"
                  size="icon-lg"
                  className="rounded-full text-muted-foreground hover:text-destructive"
                  aria-label={`Eliminar ${x.category} del ${formatDate(x.date)}`}
                  onClick={() => setToDelete(x)}
                >
                  <Trash2 />
                </Button>
              </li>
            )
          })}
        </ul>
      )}

      {period && dialogKey !== null && (
        <ExtraExpenseDialog
          key={dialogKey}
          open
          onOpenChange={(open) => !open && setDialogKey(null)}
          period={period}
        />
      )}

      <AlertDialog open={toDelete !== null} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {toDelete?.type === 'ingreso' ? '¿Borrar este ingreso?' : '¿Borrar este gasto?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {toDelete &&
                `${toDelete.category} · ${formatCRC(toDelete.amount)} · ${formatDate(toDelete.date)}. Esta acción no se puede deshacer.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (toDelete) financeActions.deleteExtra(toDelete.id)
                setToDelete(null)
              }}
            >
              Borrar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
