'use client'

import { motion } from 'framer-motion'
import { UtensilsCrossed, Gift } from 'lucide-react'
import { cn } from '@/lib/utils'

export type Mode = 'food' | 'stream'

export function ModeToggle({
  mode,
  onChange,
}: {
  mode: Mode
  onChange: (mode: Mode) => void
}) {
  const options: { value: Mode; label: string; icon: typeof Gift }[] = [
    { value: 'food', label: 'Food Mode', icon: UtensilsCrossed },
    { value: 'stream', label: 'Perks Mode', icon: Gift },
  ]

  return (
    <div
      role="tablist"
      aria-label="Switch between Food and Perks mode"
      className="relative inline-flex items-center gap-1 rounded-full border border-border bg-secondary/50 p-1"
    >
      {options.map((opt) => {
        const active = mode === opt.value
        const Icon = opt.icon
        return (
          <button
            key={opt.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'relative z-10 flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors',
              active
                ? opt.value === 'food'
                  ? 'text-primary-foreground'
                  : 'text-stream-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {active && (
              <motion.span
                layoutId="mode-pill"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                className={cn(
                  'absolute inset-0 -z-10 rounded-full',
                  opt.value === 'food'
                    ? 'bg-primary shadow-[0_0_22px_-4px_var(--primary)]'
                    : 'bg-accent shadow-[0_0_22px_-4px_var(--accent)]',
                )}
              />
            )}
            <Icon className="size-4" aria-hidden="true" />
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}
