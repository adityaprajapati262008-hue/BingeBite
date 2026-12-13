'use client'

import { Check, Crown, Sparkles, Truck, Gift, Zap } from 'lucide-react'
import { useCart } from '@/lib/cart-context'

const BENEFITS = [
  { icon: Truck, text: 'Free delivery on every order' },
  { icon: Gift, text: 'Guaranteed monthly OTT voucher + Free snack perk' },
  { icon: Zap, text: 'Skip the ad — instant 1-tap reward claim' },
  { icon: Sparkles, text: 'Priority delivery & member-only combo deals' },
]

export function BingeBitePlus() {
  const { isPlusMember, setIsPlusMember } = useCart()

  return (
    <section aria-label="BingeBite Plus subscription" className="mt-10">
      <div className="relative overflow-hidden rounded-3xl border border-accent/30 bg-gradient-to-br from-card via-card to-accent/10 p-6 sm:p-8">
        <div aria-hidden="true" className="absolute -right-20 -top-20 size-64 rounded-full bg-accent/15 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-lg">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-bold text-accent">
              <Crown className="size-3.5" aria-hidden="true" />
              BingeBite Plus
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              Free delivery. Guaranteed perk. Every month.
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              One flat membership instead of chasing coupons — get free delivery on every order plus
              a guaranteed monthly OTT &amp; snack reward.
            </p>

            <ul className="mt-5 flex flex-col gap-2.5">
              {BENEFITS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2.5 text-sm">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent/15 text-accent">
                    <Icon className="size-3.5" aria-hidden="true" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <div className="w-full shrink-0 rounded-2xl border border-border bg-background/60 p-5 text-center sm:w-72">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Monthly plan</p>
            <p className="mt-1 text-4xl font-bold tracking-tight">
              ₹99<span className="text-base font-medium text-muted-foreground">/mo</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Cancel anytime</p>

            <button
              type="button"
              onClick={() => setIsPlusMember(true)}
              disabled={isPlusMember}
              className="mt-4 w-full rounded-xl bg-accent py-2.5 text-sm font-bold text-accent-foreground transition hover:brightness-110 disabled:cursor-default disabled:opacity-90"
            >
              {isPlusMember ? (
                <span className="flex items-center justify-center gap-1.5">
                  <Check className="size-4" /> You&apos;re subscribed
                </span>
              ) : (
                'Join BingeBite Plus'
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
