import type { Summary } from '@/lib/finance'
import { formatCRC } from '@/lib/format'
import { cn } from '@/lib/utils'

export function SummaryStats({ summary }: { summary: Summary }) {
  const items = [
    { label: 'Total fijo', value: summary.fixedTotal, hint: 'Gastos fijos del periodo' },
    { label: 'Pendiente', value: summary.pendingTotal, hint: 'Fijos sin pagar' },
    {
      label: 'Dinero libre',
      value: summary.free,
      hint: 'Tras fijos y extras',
      highlight: true,
    },
  ]
  return (
    <dl className="grid grid-cols-3 gap-2 sm:gap-3">
      {items.map((item) => (
        <div
          key={item.label}
          className={cn(
            'flex flex-col gap-1 rounded-2xl border bg-card p-3 sm:p-4',
            item.highlight && 'border-primary/40 bg-primary/10',
          )}
        >
          <dt className="text-xs font-medium text-muted-foreground">{item.label}</dt>
          <dd
            className={cn(
              'text-sm font-bold tabular-nums sm:text-lg',
              item.highlight && 'text-primary dark:text-accent',
              item.value < 0 && 'text-destructive dark:text-destructive',
            )}
          >
            {formatCRC(item.value)}
          </dd>
          <span className="hidden text-xs text-muted-foreground sm:block">{item.hint}</span>
        </div>
      ))}
    </dl>
  )
}
