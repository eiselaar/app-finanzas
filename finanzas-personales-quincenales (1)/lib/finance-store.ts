'use client'

import { useSyncExternalStore } from 'react'
import {
  createDefaultState,
  normalizeState,
  type Extra,
  type FinanceState,
  type FixedExpense,
  type Salary,
  type SavingsMovementType,
} from './finance'

const STORAGE_KEY = 'mis-quincenas-v1'
const listeners = new Set<() => void>()
let cache: FinanceState | null = null

function read(): FinanceState {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    cache = raw ? normalizeState(JSON.parse(raw)) : createDefaultState()
  } catch {
    cache = createDefaultState()
  }
  return cache as FinanceState
}

function update(fn: (s: FinanceState) => FinanceState) {
  cache = fn(read())
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cache))
  } catch {}
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cache = null
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function useFinance(): FinanceState | null {
  return useSyncExternalStore(subscribe, read, () => null)
}

const newId = () => crypto.randomUUID()

export const financeActions = {
  addSalary(data: Omit<Salary, 'id'>) {
    const salary = { ...data, id: newId() }
    update((s) => ({ ...s, salaries: [...s.salaries, salary] }))
    return salary.id
  },
  updateSalary(id: string, data: Partial<Omit<Salary, 'id'>>) {
    update((s) => ({
      ...s,
      salaries: s.salaries.map((x) => (x.id === id ? { ...x, ...data } : x)),
    }))
  },
  deleteSalary(id: string) {
    update((s) => {
      const paid = { ...s.paid }
      delete paid[id]
      return {
        ...s,
        salaries: s.salaries.filter((x) => x.id !== id),
        extras: s.extras.filter((x) => x.periodId !== id),
        paid,
      }
    })
  },
  addFixed(data: Omit<FixedExpense, 'id'>) {
    update((s) => ({
      ...s,
      fixedExpenses: [...s.fixedExpenses, { ...data, id: newId() }],
    }))
  },
  updateFixed(id: string, data: Omit<FixedExpense, 'id'>) {
    update((s) => ({
      ...s,
      fixedExpenses: s.fixedExpenses.map((x) =>
        x.id === id ? { ...x, ...data } : x,
      ),
    }))
  },
  setSavingsInitial(id: string, amount: number) {
    update((s) => {
      const savingsInitial = { ...s.savingsInitial }
      const value = Math.round(amount)
      if (value !== 0) savingsInitial[id] = value
      else delete savingsInitial[id]
      return { ...s, savingsInitial }
    })
  },
  setSavingsTotal(id: string, total: number) {
    // Adjust the "initial/adjustment" balance so that (initial + deposits already paid + manual moves) == total.
    // This lets the user set the real current saved amount (even after withdrawals) without losing history.
    update((s) => {
      const deposits = Object.values(s.paid).reduce((count, ids) => count + (ids.includes(id) ? 1 : 0), 0)
      const perDeposit = s.fixedExpenses.find((x) => x.id === id)?.amount ?? 0
      const deposited = deposits * perDeposit
      const manual = s.savingsMovements
        .filter((m) => m.savingsId === id)
        .reduce((acc, m) => acc + (m.type === 'deposito' ? m.amount : -m.amount), 0)
      const initial = Math.round(total) - deposited - manual
      const savingsInitial = { ...s.savingsInitial }
      if (initial !== 0) savingsInitial[id] = initial
      else delete savingsInitial[id]
      return { ...s, savingsInitial }
    })
  },
  addSavingsMovement(data: { savingsId: string; type: SavingsMovementType; amount: number; date: string; note: string }) {
    update((s) => ({
      ...s,
      savingsMovements: [
        ...s.savingsMovements,
        { ...data, id: newId(), amount: Math.max(0, Math.round(data.amount)), note: data.note.trim().slice(0, 80) },
      ],
    }))
  },
  deleteSavingsMovement(id: string) {
    update((s) => ({ ...s, savingsMovements: s.savingsMovements.filter((m) => m.id !== id) }))
  },
  deleteFixed(id: string) {
    update((s) => ({
      ...s,
      fixedExpenses: s.fixedExpenses.filter((x) => x.id !== id),
    }))
  },
  togglePaid(periodId: string, expenseId: string) {
    update((s) => {
      const current = s.paid[periodId] ?? []
      const next = current.includes(expenseId)
        ? current.filter((x) => x !== expenseId)
        : [...current, expenseId]
      return { ...s, paid: { ...s.paid, [periodId]: next } }
    })
  },
  addExtra(data: Omit<Extra, 'id'>) {
    update((s) => ({ ...s, extras: [...s.extras, { ...data, id: newId() }] }))
  },
  deleteExtra(id: string) {
    update((s) => ({ ...s, extras: s.extras.filter((x) => x.id !== id) }))
  },
}
