'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { CATEGORIES, type ExtraType, type FixedExpense, type Period } from '@/lib/finance'
import { financeActions } from '@/lib/finance-store'
import { dayBefore, todayISO } from '@/lib/format'
import { AmountInput } from './amount-input'

type FixedProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  expense?: FixedExpense
}

export function FixedExpenseDialog({ open, onOpenChange, expense }: FixedProps) {
  const [name, setName] = useState(expense?.name ?? '')
  const [amount, setAmount] = useState(expense ? String(expense.amount) : '')
  const [savings, setSavings] = useState(expense?.savings ?? false)
  const [dueDay, setDueDay] = useState(expense?.dueDay ? String(expense.dueDay) : '')
  const [due, setDue] = useState(expense?.due ?? '')
  const valid = name.trim().length > 0 && Number(amount) > 0

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!valid) return
    const dayNum = Number(dueDay)
    const data = {
      name: name.trim().slice(0, 40),
      amount: Number(amount),
      savings,
      dueDay: dueDay && dayNum >= 1 && dayNum <= 31 ? Math.round(dayNum) : undefined,
      due: due.trim().slice(0, 60),
    }
    if (expense) financeActions.updateFixed(expense.id, data)
    else financeActions.addFixed(data)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl sm:max-w-md">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>{expense ? 'Editar gasto fijo' : 'Nuevo gasto fijo'}</DialogTitle>
            <DialogDescription>Se aplica a cada quincena.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <Label htmlFor="fixed-name">Nombre</Label>
            <Input
              id="fixed-name"
              className="h-11 text-base"
              value={name}
              maxLength={40}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Internet"
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="fixed-amount">Monto por quincena</Label>
            <AmountInput id="fixed-amount" value={amount} onChange={setAmount} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="fixed-due-day">
                Día de pago <span className="font-normal text-muted-foreground">(opcional)</span>
              </Label>
              <Input
                id="fixed-due-day"
                type="number"
                min={1}
                max={31}
                inputMode="numeric"
                className="h-11 text-base"
                value={dueDay}
                onChange={(e) => setDueDay(e.target.value.replace(/\D/g, '').slice(0, 2))}
                placeholder="Ej. 15"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="fixed-due">Nota</Label>
              <Input
                id="fixed-due"
                className="h-11 text-base"
                value={due}
                maxLength={60}
                onChange={(e) => setDue(e.target.value)}
                placeholder="Ej. Cada semana"
              />
            </div>
          </div>
          <Label
            htmlFor="fixed-savings"
            className="flex cursor-pointer items-start gap-3 rounded-2xl bg-secondary/60 p-3 font-normal"
          >
            <Checkbox
              id="fixed-savings"
              checked={savings}
              onCheckedChange={(checked) => setSavings(Boolean(checked))}
              className="mt-0.5"
            />
            <span className="flex flex-col gap-0.5">
              <span className="font-semibold">Es un ahorro</span>
              <span className="text-xs text-muted-foreground">
                Cada pago se suma a su total ahorrado acumulado.
              </span>
            </span>
          </Label>
          <DialogFooter className="gap-2">
            {expense && (
              <Button
                type="button"
                variant="destructive"
                className="h-11 sm:mr-auto"
                onClick={() => {
                  financeActions.deleteFixed(expense.id)
                  onOpenChange(false)
                }}
              >
                Eliminar
              </Button>
            )}
            <Button type="submit" className="h-11" disabled={!valid}>
              {expense ? 'Guardar cambios' : 'Agregar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

type ExtraProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  period: Period
}

export function ExtraExpenseDialog({ open, onOpenChange, period }: ExtraProps) {
  const today = todayISO()
  const max = period.end ? dayBefore(period.end) : undefined
  const inRange = today >= period.start && (!max || today <= max)
  const [type, setType] = useState<ExtraType>('gasto')
  const [category, setCategory] = useState(CATEGORIES.gasto[0])
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(inRange ? today : period.start)
  const [note, setNote] = useState('')
  const dateInRange = Boolean(date) && date >= period.start && (!max || date <= max)
  const valid = CATEGORIES[type].includes(category) && Number(amount) > 0 && dateInRange

  function changeType(next: ExtraType) {
    setType(next)
    setCategory(CATEGORIES[next][0])
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!valid) return
    financeActions.addExtra({
      periodId: period.id,
      type,
      category,
      amount: Number(amount),
      date,
      note: note.trim().slice(0, 120),
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl sm:max-w-md">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>Nuevo movimiento extra</DialogTitle>
            <DialogDescription>
              Gastos o ingresos fuera de lo fijo en esta quincena.
            </DialogDescription>
          </DialogHeader>
          <Tabs value={type} onValueChange={(v) => changeType(v as ExtraType)}>
            <TabsList className="h-11 w-full rounded-full p-1" aria-label="Tipo de movimiento">
              <TabsTrigger value="gasto" className="rounded-full">Gasto</TabsTrigger>
              <TabsTrigger value="ingreso" className="rounded-full">Ingreso</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="flex flex-col gap-2">
            <Label htmlFor="extra-amount">Monto</Label>
            <AmountInput id="extra-amount" value={amount} onChange={setAmount} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="extra-category">Categoría</Label>
              <Select value={category} onValueChange={(v) => v && setCategory(String(v))}>
                <SelectTrigger id="extra-category" className="h-11 w-full text-base">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES[type].map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="extra-date">Fecha</Label>
              <Input
                id="extra-date"
                type="date"
                className="h-11 text-base"
                min={period.start}
                max={max}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="extra-note">
              Nota <span className="font-normal text-muted-foreground">(opcional)</span>
            </Label>
            <Textarea
              id="extra-note"
              className="min-h-20 text-base"
              value={note}
              maxLength={120}
              onChange={(e) => setNote(e.target.value)}
              placeholder={type === 'gasto' ? 'Ej. Café con amigas' : 'Ej. Venta de ropa usada'}
            />
          </div>
          <DialogFooter>
            <Button type="submit" className="h-11" disabled={!valid}>
              {type === 'gasto' ? 'Agregar gasto' : 'Agregar ingreso'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
