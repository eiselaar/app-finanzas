'use client'

import { useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, Pencil, PiggyBank, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import type { SavingsTotal } from '@/lib/finance'
import { financeActions } from '@/lib/finance-store'
import { formatCRC, formatDate, todayISO } from '@/lib/format'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useFinance } from '@/lib/finance-store'
import type { SavingsMovementType } from '@/lib/finance'
import { cn } from '@/lib/utils'
import { AmountInput } from './amount-input'

export function SavingsSummary({ savings }: { savings: SavingsTotal[] }) {
  const state = useFinance()
  const [editing, setEditing] = useState<SavingsTotal | null>(null)
  const [historyFor, setHistoryFor] = useState<SavingsTotal | null>(null)
  const total = savings.reduce((s, x) => s + x.total, 0)
  const movements = state?.savingsMovements ?? []

  return (
    <section aria-labelledby="ahorros-title" className="flex flex-col gap-4 rounded-3xl border bg-card p-4 sm:p-5">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/15 text-primary dark:text-accent">
            <PiggyBank aria-hidden="true" className="size-5" />
          </span>
          <div className="flex flex-col">
            <h2 id="ahorros-title" className="text-lg font-bold">Total ahorrado</h2>
            <p className="text-sm text-muted-foreground">Inicial + depósitos + movimientos manuales</p>
          </div>
        </div>
        <p className="text-lg font-extrabold tabular-nums text-primary dark:text-accent">
          {formatCRC(total)}
        </p>
      </header>

      {savings.length === 0 ? (
        <p className="py-4 text-center text-sm text-muted-foreground">
          Marca un gasto fijo como ahorro para llevar su acumulado.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {savings.map((s) => (
            <li key={s.id} className="flex items-start justify-between gap-2 rounded-2xl bg-secondary/60 py-3 pr-2 pl-4">
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-sm font-semibold">{s.name}</span>
                <span className="text-lg font-bold tabular-nums">{formatCRC(s.total)}</span>
                <span className="text-xs leading-relaxed text-muted-foreground">
                  {s.initial !== 0 ? `${s.initial > 0 ? 'Inicial' : 'Ajuste'} ${formatCRC(s.initial)} · ` : ''}
                  {s.deposits} {s.deposits === 1 ? 'depósito' : 'depósitos'}
                  {s.deposits > 0 ? ` (${formatCRC(s.deposited)})` : ''}
                  {(s.manualIn > 0 || s.manualOut > 0) ? ` · mov. ${s.manualIn > 0 ? `+${formatCRC(s.manualIn)}` : ''}${s.manualIn > 0 && s.manualOut > 0 ? ' / ' : ''}${s.manualOut > 0 ? `-${formatCRC(s.manualOut)}` : ''}` : ''}
                </span>
              </div>
              <div className="flex shrink-0 flex-col gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-9 rounded-full text-muted-foreground"
                  onClick={() => setEditing(s)}
                >
                  <Pencil aria-hidden="true" className="size-4" />
                  <span className="sr-only">Ajustar total de {s.name}</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-9 rounded-full text-muted-foreground"
                  onClick={() => setHistoryFor(s)}
                >
                  <Plus aria-hidden="true" className="size-4" />
                  <span className="sr-only">Ver movimientos de {s.name}</span>
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <InitialBalanceDialog
          key={editing.id}
          saving={editing}
          onOpenChange={(open) => !open && setEditing(null)}
        />
      )}

      {historyFor && (
        <SavingsHistoryDialog
          key={historyFor.id}
          saving={historyFor}
          movements={movements.filter((m) => m.savingsId === historyFor.id)}
          onOpenChange={(open) => !open && setHistoryFor(null)}
        />
      )}
    </section>
  )
}

function InitialBalanceDialog({
  saving,
  onOpenChange,
}: {
  saving: SavingsTotal
  onOpenChange: (open: boolean) => void
}) {
  const [amount, setAmount] = useState(saving.total ? String(saving.total) : '')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    financeActions.setSavingsTotal(saving.id, Number(amount) || 0)
    onOpenChange(false)
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl sm:max-w-md">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>Ajustar ahorro ? {saving.name}</DialogTitle>
            <DialogDescription>
              Pon el monto real que tienes ahorrado ahora. Si ya tocaste el ahorro, ajusta aquí el total real (se conserva el historial de depósitos).
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Label htmlFor="savings-total">Monto real ahorrado</Label>
            <AmountInput id="savings-total" value={amount} onChange={setAmount} autoFocus />
            <p className="text-xs text-muted-foreground">
              Depósitos marcados: {saving.deposits} ({formatCRC(saving.deposited)}). Ajuste calculado: {formatCRC((Number(amount) || 0) - saving.deposited)} (puede ser negativo si retiraste dinero).
            </p>
          </div>
          <DialogFooter className="gap-2">
            <Button type="submit" className="h-11">Guardar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function SavingsHistoryDialog({
  saving,
  movements,
  onOpenChange,
}: {
  saving: SavingsTotal
  movements: { id: string; savingsId: string; type: SavingsMovementType; amount: number; date: string; note: string }[]
  onOpenChange: (open: boolean) => void
}) {
  const [type, setType] = useState<SavingsMovementType>('retiro')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(todayISO())
  const [note, setNote] = useState('')
  const valid = Number(amount) > 0 && Boolean(date)
  const sorted = [...movements].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!valid) return
    financeActions.addSavingsMovement({ savingsId: saving.id, type, amount: Number(amount), date, note })
    setAmount('')
    setNote('')
    setType('retiro')
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Movimientos ? {saving.name}</DialogTitle>
          <DialogDescription>
            Registra retiros o depósitos manuales cuando tocas este ahorro. El total se actualiza al instante.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="flex flex-col gap-3 rounded-2xl bg-secondary/50 p-3">
          <Tabs value={type} onValueChange={(v) => setType(v as SavingsMovementType)}>
            <TabsList className="h-10 w-full rounded-full p-1">
              <TabsTrigger value="retiro" className="rounded-full">Retiro</TabsTrigger>
              <TabsTrigger value="depósito" className="rounded-full">Depósito</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="sav-m-amount">Monto</Label>
              <AmountInput id="sav-m-amount" value={amount} onChange={setAmount} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="sav-m-date">Fecha</Label>
              <Input id="sav-m-date" type="date" className="h-11 text-base" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="sav-m-note">Nota <span className="font-normal text-muted-foreground">(opcional)</span></Label>
            <Input id="sav-m-note" className="h-11 text-base" value={note} maxLength={80} onChange={(e) => setNote(e.target.value)} placeholder={type === 'retiro' ? 'Ej. Emergencia' : 'Ej. Ahorro extra'} />
          </div>
          <Button type="submit" className="h-11" disabled={!valid}>
            <Plus aria-hidden="true" className="size-4" /> Registrar {type}
          </Button>
        </form>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold">Historial</span>
            <span className="font-bold tabular-nums">Total real: {formatCRC(saving.total)}</span>
          </div>
          {sorted.length === 0 ? (
            <p className="py-2 text-sm text-muted-foreground">Sin movimientos manuales todav?a.</p>
          ) : (
            <ul className="flex max-h-56 flex-col gap-1.5 overflow-auto pr-1">
              {sorted.map((m) => {
                const isOut = m.type === 'retiro'
                return (
                  <li key={m.id} className="flex items-center gap-2 rounded-2xl bg-secondary/60 px-3 py-2">
                    <span className={cn('flex size-8 items-center justify-center rounded-full', isOut ? 'bg-muted text-muted-foreground' : 'bg-accent/25 text-primary dark:text-accent')}>
                      {isOut ? <ArrowUpRight className="size-4" /> : <ArrowDownLeft className="size-4" />}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-sm font-medium">{isOut ? 'Retiro' : 'Depósito'}{m.note ? ` · ${m.note}` : ''}</span>
                      <span className="text-xs text-muted-foreground">{formatDate(m.date, true)}</span>
                    </span>
                    <span className={cn('font-semibold tabular-nums', !isOut && 'text-primary dark:text-accent')}>
                      {isOut ? '-' : '+'}{formatCRC(m.amount)}
                    </span>
                    <Button variant="ghost" size="icon" className="size-8 rounded-full text-muted-foreground hover:text-destructive" aria-label="Eliminar movimiento" onClick={() => financeActions.deleteSavingsMovement(m.id)}>
                      <Trash2 className="size-4" />
                    </Button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}