'use client'

import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function ThemeToggle() {
  function toggle() {
    const isDark = document.documentElement.classList.toggle('dark')
    try {
      localStorage.setItem('tema', isDark ? 'oscuro' : 'claro')
    } catch {}
  }
  return (
    <Button
      variant="outline"
      size="icon-lg"
      className="rounded-full"
      onClick={toggle}
      aria-label="Cambiar entre modo claro y oscuro"
    >
      <Sun className="hidden dark:block" />
      <Moon className="dark:hidden" />
    </Button>
  )
}
