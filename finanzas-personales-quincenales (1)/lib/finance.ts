export type SalaryKind = 'primera' | 'segunda'

export type Salary = {
  id: string
  kind: SalaryKind
  date: string
  amount: number
}

export type FixedExpense = {
  id: string
  name: string
  amount: number
  savings: boolean
  dueDay?: number
  due?: string
}

export type ExtraType = 'gasto' | 'ingreso'

export type Extra = {
  id: string
  periodId: string
  type: ExtraType
  category: string
  amount: number
  date: string
  note: string
}

export type SavingsMovementType = 'deposito' | 'retiro'

export type SavingsMovement = {
  id: string
  savingsId: string
  type: SavingsMovementType
  amount: number
  date: string
  note: string
}

export type FinanceState = {
  salaries: Salary[]
  fixedExpenses: FixedExpense[]
  paid: Record<string, string[]>
  extras: Extra[]
  savingsInitial: Record<string, number>
  savingsMovements: SavingsMovement[]
}

export type Period = { id: string; salary: Salary; start: string; end: string | null }

export const BASE_SALARY: Record<SalaryKind, number> = {
  primera: 370000,
  segunda: 400000,
}

export const SALARY_LABEL: Record<SalaryKind, string> = {
  primera: 'Primera quincena',
  segunda: 'Segunda quincena',
}

export const CATEGORIES: Record<ExtraType, string[]> = {
  gasto: [
    'Comida',
    'Transporte',
    'Salud',
    'Belleza',
    'Ropa',
    'Hogar',
    'Entretenimiento',
    'Regalos',
    'Otros',
  ],
  ingreso: ['Trabajo extra', 'Venta', 'Regalo', 'Reembolso', 'Otros'],
}

export const FIXED_CATEGORY = 'Gastos fijos'
export const SAVINGS_CATEGORY = 'Ahorros'

const DEFAULT_FIXED: [string, number, boolean, number | undefined, string][] = [
  ['Comida', 25000, false, undefined, '₡25.000 por quincena'],
  ['Plan', 17500, false, undefined, ''],
  ['Celular', 30000, false, undefined, ''],
  ['Préstamo', 50000, false, undefined, ''],
  ['Ahorro navideño', 50000, true, undefined, ''],
  ['Cargo marchamo', 4000, false, undefined, ''],
  ['Cargo cumples', 2000, false, undefined, ''],
  ['Ahorro #2', 20000, true, undefined, ''],
  ['Ahorro papi', 15000, true, undefined, ''],
  ['Ahorro mami', 15000, true, undefined, ''],
  ['Uñas', 4000, false, undefined, ''],
  ['Pestañas', 6000, false, undefined, ''],
  ['Gym', 9500, false, 15, 'Cada 15 del mes'],
  ['Gasolina', 40000, false, undefined, 'Cada semana (₡20.000)'],
  ['Parqueo', 7500, false, undefined, ''],
  ['Pantalla', 0, false, undefined, ''],
  ['Chirripó', 20000, true, undefined, ''],
  ['Emergencia', 10000, true, undefined, ''],
]

const looksLikeSavings = (name: string) => /ahorro|emergencia|chirrip/i.test(name)

function repairText(value: string): string {
  return value
    .replace(/Pr.?stamo/g, 'Préstamo')
    .replace(/navide.?o/g, 'navideño')
    .replace(/U.?as/g, 'Uñas')
    .replace(/Pesta.?as/g, 'Pestañas')
    .replace(/Chirrip.?/g, 'Chirripó')
    .replace(/d.?a de pago/gi, 'día de pago')
    .replace(/D.?a de pago/g, 'Día de pago')
    .replace(/categor.?a/gi, 'categoría')
    .replace(/dep.?sitos/g, 'depósitos')
    .replace(/dep.?sito/g, 'depósito')
    .replace(/acci.?n/g, 'acción')
    .replace(/Caf.?/g, 'Café')
    .replace(/\?25\.000/g, '₡25.000')
    .replace(/\(\?20\.000\)/g, '(₡20.000)')
    .replace(/┬í/g, 'í')
    .replace(/┬▒/g, 'ñ')
    .replace(/┬┐/g, 'ó')
    .replace(/┬║/g, 'ú')
    .replace(/┬┤/g, 'á')
}

export function createDefaultState(): FinanceState {
  return {
    salaries: [],
    fixedExpenses: DEFAULT_FIXED.map(([name, amount, savings, dueDay, due], i) => ({
      id: `fx-${i}`,
      name,
      amount,
      savings,
      dueDay,
      due,
    })),
    paid: {},
    extras: [],
    savingsInitial: {},
    savingsMovements: [],
  }
}

type LegacyExtra = Partial<Extra> & { description?: string }

export function normalizeState(raw: Partial<FinanceState> | null): FinanceState {
  const base = createDefaultState()
  if (!raw) return base
  return {
    salaries: Array.isArray(raw.salaries)
      ? raw.salaries.map((s) => ({
          id: typeof s?.id === 'string' ? s.id : crypto.randomUUID(),
          kind: s?.kind === 'segunda' ? 'segunda' : 'primera',
          date: typeof s?.date === 'string' ? s.date : '',
          amount: Number(s?.amount) || 0,
        }))
      : [],
    fixedExpenses: Array.isArray(raw.fixedExpenses)
      ? raw.fixedExpenses.map((e) => {
          const name = typeof e?.name === 'string' ? repairText(e.name) : ''
          return {
            id: typeof e?.id === 'string' ? e.id : crypto.randomUUID(),
            name,
            amount: Number(e?.amount) || 0,
            savings: typeof e?.savings === 'boolean' ? e.savings : looksLikeSavings(name),
            dueDay:
              typeof e?.dueDay === 'number' && e.dueDay >= 1 && e.dueDay <= 31
                ? Math.round(e.dueDay)
                : undefined,
            due: typeof e?.due === 'string' ? repairText(e.due) : '',
          }
        })
      : base.fixedExpenses,
    paid: raw.paid && typeof raw.paid === 'object' ? raw.paid : {},
    extras: Array.isArray(raw.extras)
      ? (raw.extras as LegacyExtra[]).map((x) => ({
          id: x.id ?? crypto.randomUUID(),
          periodId: x.periodId ?? '',
          type: x.type === 'ingreso' ? 'ingreso' : 'gasto',
          category: repairText(x.category ?? 'Otros'),
          amount: Number(x.amount) || 0,
          date: x.date ?? '',
          note: repairText(x.note ?? x.description ?? ''),
        }))
      : [],
    savingsInitial:
      raw.savingsInitial && typeof raw.savingsInitial === 'object'
        ? Object.fromEntries(
            Object.entries(raw.savingsInitial)
              .map(([id, v]) => [id, Math.round(Number(v) || 0)] as const)
              .filter(([, v]) => v !== 0),
          )
        : {},
    savingsMovements: Array.isArray((raw as Partial<FinanceState>).savingsMovements)
      ? ((raw as Partial<FinanceState>).savingsMovements as Partial<SavingsMovement>[])
          .map((m): SavingsMovement => ({
            id: typeof m?.id === 'string' ? m.id : crypto.randomUUID(),
            savingsId: typeof m?.savingsId === 'string' ? m.savingsId : '',
            type: m?.type === 'retiro' ? 'retiro' : 'deposito',
            amount: Math.max(0, Math.round(Number(m?.amount) || 0)),
            date: typeof m?.date === 'string' ? m.date : '',
            note: typeof m?.note === 'string' ? m.note : '',
          }))
          .filter((m) => m.savingsId && m.amount > 0 && m.date)
      : [],
  }
}

const pad2 = (n: number) => String(n).padStart(2, '0')
const daysInMonth = (y: number, m: number) => new Date(y, m, 0).getDate()

export function periodRangeFor(kind: SalaryKind, date: string): { start: string; end: string } {
  // date is expected as YYYY-MM-DD; fall back safely if malformed
  const m = /^(\d{4})-(\d{2})/.exec(date)
  const now = new Date()
  const y = m ? Number(m[1]) : now.getFullYear()
  const mo = m ? Number(m[2]) : now.getMonth() + 1
  const last = daysInMonth(y, mo)
  const startDay = kind === 'primera' ? 13 : 28
  const endDay = Math.min(kind === 'primera' ? 15 : 30, last)
  const start = `${y}-${pad2(mo)}-${pad2(startDay)}`
  // end is exclusive (day after the last included day), matching the rest of the app
  const endExclusive = endDay + 1
  const end =
    endExclusive <= last
      ? `${y}-${pad2(mo)}-${pad2(endExclusive)}`
      : mo === 12
        ? `${y + 1}-01-01`
        : `${y}-${pad2(mo + 1)}-01`
  return { start, end }
}

export function defaultSalaryDate(kind: SalaryKind, baseDate = new Date()): string {
  const y = baseDate.getFullYear()
  const mo = baseDate.getMonth() + 1
  const day = kind === 'primera' ? 13 : 28
  return `${y}-${pad2(mo)}-${pad2(day)}`
}

export function buildPeriods(salaries: Salary[]): Period[] {
  const sorted = [...salaries].sort((a, b) => {
    const ra = periodRangeFor(a.kind, a.date).start
    const rb = periodRangeFor(b.kind, b.date).start
    return ra.localeCompare(rb) || a.date.localeCompare(b.date)
  })
  return sorted.map((salary) => {
    const range = periodRangeFor(salary.kind, salary.date)
    return {
      id: salary.id,
      salary,
      start: range.start,
      end: range.end,
    }
  })
}

export const toMonthKey = (date: string) => date.slice(0, 7)

export type Summary = {
  salaryIncome: number
  extraIncome: number
  income: number
  fixedTotal: number
  paidTotal: number
  pendingTotal: number
  extrasTotal: number
  spent: number
  available: number
  free: number
  spentPct: number
}

function paidExpenses(state: FinanceState, periodId: string) {
  const paidIds = new Set(state.paid[periodId] ?? [])
  return state.fixedExpenses.filter((e) => paidIds.has(e.id))
}

export function summarize(state: FinanceState, periods: Period[]): Summary {
  const fixedPerPeriod = state.fixedExpenses.reduce((s, e) => s + e.amount, 0)
  const periodIds = new Set(periods.map((p) => p.id))
  const salaryIncome = periods.reduce((s, p) => s + p.salary.amount, 0)
  // When no salary/period is selected yet, show the per-quincena baseline so totals
  // are not misleadingly zero while fixed expenses are configured.
  const periodCount = periods.length || 1
  const fixedTotal = fixedPerPeriod * periodCount
  const paidTotal = periods.reduce(
    (sum, p) => sum + paidExpenses(state, p.id).reduce((s, e) => s + e.amount, 0),
    0,
  )
  const periodExtras = state.extras.filter((x) => periodIds.has(x.periodId))
  const extrasTotal = periodExtras
    .filter((x) => x.type === 'gasto')
    .reduce((s, x) => s + x.amount, 0)
  const extraIncome = periodExtras
    .filter((x) => x.type === 'ingreso')
    .reduce((s, x) => s + x.amount, 0)
  const income = salaryIncome + extraIncome
  const spent = paidTotal + extrasTotal
  return {
    salaryIncome,
    extraIncome,
    income,
    fixedTotal,
    paidTotal,
    pendingTotal: fixedTotal - paidTotal,
    extrasTotal,
    spent,
    available: income - spent,
    free: income - fixedTotal - extrasTotal,
    spentPct: income > 0 ? Math.min(100, Math.round((spent / income) * 100)) : 0,
  }
}

export type CategoryTotal = { category: string; amount: number }

export function categoryBreakdown(state: FinanceState, periods: Period[]): CategoryTotal[] {
  const periodIds = new Set(periods.map((p) => p.id))
  const totals = new Map<string, number>()
  const add = (category: string, amount: number) =>
    totals.set(category, (totals.get(category) ?? 0) + amount)

  for (const p of periods) {
    for (const e of paidExpenses(state, p.id)) {
      add(e.savings ? SAVINGS_CATEGORY : FIXED_CATEGORY, e.amount)
    }
  }
  for (const x of state.extras) {
    if (x.type === 'gasto' && periodIds.has(x.periodId)) add(x.category, x.amount)
  }
  return [...totals.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount)
}

export type SavingsTotal = {
  id: string
  name: string
  total: number
  initial: number
  deposited: number
  deposits: number
  manualIn: number
  manualOut: number
  inPeriod: boolean
}

export function savingsTotals(
  state: FinanceState,
  periods: Period[],
  activePeriods: Period[],
): SavingsTotal[] {
  const activeIds = new Set(activePeriods.map((p) => p.id))
  return state.fixedExpenses
    .filter((e) => e.savings)
    .map((e) => {
      const paidIn = periods.filter((p) => (state.paid[p.id] ?? []).includes(e.id))
      const initial = state.savingsInitial[e.id] ?? 0
      const deposited = paidIn.length * e.amount
      const moves = state.savingsMovements.filter((m) => m.savingsId === e.id)
      const manualIn = moves.filter((m) => m.type === 'deposito').reduce((s, m) => s + m.amount, 0)
      const manualOut = moves.filter((m) => m.type === 'retiro').reduce((s, m) => s + m.amount, 0)
      return {
        id: e.id,
        name: e.name,
        total: initial + deposited + manualIn - manualOut,
        initial,
        deposited,
        deposits: paidIn.length,
        manualIn,
        manualOut,
        inPeriod: paidIn.some((p) => activeIds.has(p.id)),
      }
    })
}
