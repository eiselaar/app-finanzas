'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { FixedExpense } from '@/lib/finance'
import { formatCRC } from '@/lib/format'
import { cn } from '@/lib/utils'

type Props = { expenses: FixedExpense[] }

const WEEKDAYS = ['L', 'K', 'M', 'J', 'V', 'S', 'D']
const MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']

export function PaymentCalendar({ expenses }: Props) {
  const now = new Date()
  const [cursor, setCursor] = useState({ y: now.getFullYear(), m: now.getMonth() }) // m: 0-based
  const year = cursor.y
  const month = cursor.m
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDow = (new Date(year, month, 1).getDay() + 6) % 7 // Monday=0
  const todayY = now.getFullYear()
  const todayM = now.getMonth()
  const todayD = now.getDate()

  const byDay = new Map<number, FixedExpense[]>()
  for (const e of expenses) {
    if (!e.dueDay || e.dueDay < 1 || e.dueDay > 31) continue
    const day = Math.min(e.dueDay, daysInMonth)
    const list = byDay.get(day) ?? []
    list.push(e)
    byDay.set(day, list)
  }
  const scheduled = [...byDay.entries()].sort((a, b) => a[0] - b[0])

  function move(dir: -1 | 1) {
    setCursor((c) => {
      const d = new Date(c.y, c.m + dir, 1)
      return { y: d.getFullYear(), m: d.getMonth() }
    })
  }

  const cells: Array<number | null> = []
  for (let i = 0; i < firstDow; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)
  while (cells.length % 7 !== 0) cells.push(null)

  return (
    <section aria-labelledby="calendario-title" className="flex flex-col gap-4 rounded-3xl border bg-card p-4 sm:p-5">
      <header className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <h2 id="calendario-title" className="text-lg font-bold">Calendario de pagos</h2>
          <p className="text-sm text-muted-foreground">Gastos fijos con día de pago</p>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="rounded-full" aria-label="Mes anterior" onClick={() => move(-1)}>
            <ChevronLeft />
          </Button>
          <span className="min-w-28 text-center text-sm font-semibold">{MONTHS[month]} {year}</span>
          <Button variant="ghost" size="icon" className="rounded-full" aria-label="Mes siguiente" onClick={() => move(1)}>
            <ChevronRight />
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((w) => (
          <div key={w} className="py-1 text-xs font-medium text-muted-foreground">{w}</div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`e-${i}`} className="h-10" />
          const items = byDay.get(day) ?? []
          const isToday = year === todayY && month === todayM && day === todayD
          return (
            <div
              key={day}
              className={cn(
                'flex h-10 flex-col items-center justify-center rounded-xl text-sm',
                isToday && 'ring-2 ring-primary',
                items.length > 0 ? 'bg-primary/10 font-semibold text-primary' : 'text-foreground',
              )}
              title={items.length ? items.map((x) => x.name).join(', ') : undefined}
            >
              <span>{day}</span>
              {items.length > 0 && (
                <span className="mt-0.5 flex gap-0.5" aria-hidden="true">
                  {items.slice(0, 3).map((x) => (
                    <span key={x.id} className="size-1 rounded-full bg-primary" />
                  ))}
                </span>
              )}
            </div>
          )
        })}
      </div>

      {scheduled.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No hay gastos con día de pago. Edita un gasto fijo y ponle un "Día de pago" (ej. 15) para verlo aquí.
        </p>
      ) : (
        <ul className="flex flex-col gap-1.5 border-t pt-3">
          {scheduled.map(([day, items]) => (
            <li key={day} className="flex items-start gap-3 text-sm">
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {day}
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                {items.map((e) => (
                  <div key={e.id} className="flex items-baseline justify-between gap-2">
                    <span className="truncate font-medium">{e.name}</span>
                    <span className="shrink-0 tabular-nums text-muted-foreground">{formatCRC(e.amount)}</span>
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
