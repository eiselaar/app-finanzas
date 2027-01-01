'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { BASE_SALARY, defaultSalaryDate, SALARY_LABEL, type Salary, type SalaryKind } from '@/lib/finance'
import { financeActions } from '@/lib/finance-store'
import { AmountInput } from './amount-input'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  kind: SalaryKind
  salary?: Salary
  onSaved?: (id: string) => void
  onDeleted?: () => void
}

export function SalaryDialog({ open, onOpenChange, kind, salary, onSaved, onDeleted }: Props) {
  const [date, setDate] = useState(salary?.date ?? defaultSalaryDate(kind))
  const [amount, setAmount] = useState(String(salary?.amount ?? BASE_SALARY[kind]))
  const valid = Boolean(date) && Number(amount) > 0

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!valid) return
    // Normalize to the canonical payday for the chosen month (13 or 28).
    const m = /^(\d{4})-(\d{2})/.exec(date)
    const base = m ? new Date(Number(m[1]), Number(m[2]) - 1, 1) : new Date()
    const normalizedDate = defaultSalaryDate(kind, base)
    if (salary) {
      financeActions.updateSalary(salary.id, { date: normalizedDate, amount: Number(amount) })
      onSaved?.(salary.id)
    } else {
      onSaved?.(financeActions.addSalary({ kind, date: normalizedDate, amount: Number(amount) }))
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl sm:max-w-md">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>
              {salary ? 'Editar salario' : 'Registrar salario'} ? {SALARY_LABEL[kind]}
            </DialogTitle>
            <DialogDescription>
              {kind === 'primera'
                ? 'La primera quincena aplica siempre del 13 al 15 de cada mes.'
                : 'La segunda quincena aplica siempre del 28 al 30 de cada mes.'}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Label htmlFor="salary-date">Fecha de pago</Label>
            <Input
              id="salary-date"
              type="date"
              className="h-11 text-base"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="salary-amount">Monto recibido</Label>
            <AmountInput id="salary-amount" value={amount} onChange={setAmount} />
          </div>
          <DialogFooter className="gap-2">
            {salary && (
              <Button
                type="button"
                variant="destructive"
                className="h-11 sm:mr-auto"
                onClick={() => {
                  financeActions.deleteSalary(salary.id)
                  onOpenChange(false)
                  onDeleted?.()
                }}
              >
                Eliminar
              </Button>
            )}
            <Button type="submit" className="h-11" disabled={!valid}>
              {salary ? 'Guardar cambios' : 'Registrar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
