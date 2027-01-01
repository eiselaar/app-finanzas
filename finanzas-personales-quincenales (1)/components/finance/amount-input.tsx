'use client'

import { Input } from '@/components/ui/input'
import { formatDigits } from '@/lib/format'

type Props = {
  id: string
  value: string
  onChange: (digits: string) => void
  autoFocus?: boolean
}

export function AmountInput({ id, value, onChange, autoFocus }: Props) {
  return (
    <div className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted-foreground"
      >
        ₡
      </span>
      <Input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        autoFocus={autoFocus}
        className="h-11 pl-7 text-base tabular-nums"
        value={value ? formatDigits(Number(value)) : ''}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 10))}
        placeholder="0"
      />
    </div>
  )
}
