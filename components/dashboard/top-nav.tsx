'use client'

import { Search, ShoppingBag, Bell, Clapperboard } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCart } from '@/lib/cart-context'

export function TopNav() {
  const { count, openCart, searchQuery, setSearchQuery } = useCart()

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <a href="#top" className="flex items-center gap-2 shrink-0">
          <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-[0_0_20px_-2px_var(--primary)]">
            <Clapperboard className="size-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight">
            Binge<span className="text-primary">Bite</span>
          </span>
        </a>

        <div className="relative ml-2 hidden flex-1 items-center md:flex">
          <Search
            className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search pizza, burgers, watch-party combos, restaurants…"
            aria-label="Search food and restaurants"
            className="h-10 w-full rounded-full border border-border bg-secondary/50 pl-10 pr-4 text-sm outline-none placeholder:text-muted-foreground focus:border-primary/60 focus:ring-2 focus:ring-primary/30"
          />
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full text-muted-foreground hover:text-foreground"
            aria-label="Notifications"
          >
            <Bell className="size-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={openCart}
            className="relative rounded-full text-muted-foreground hover:text-foreground"
            aria-label={`Cart, ${count} item${count === 1 ? '' : 's'}`}
          >
            <ShoppingBag className="size-5" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                {count}
              </span>
            )}
          </Button>
          <span
            className="ml-1.5 grid size-9 place-items-center rounded-full bg-gradient-to-br from-primary to-accent text-sm font-bold text-background"
            aria-label="Your profile"
          >
            BB
          </span>
        </div>
      </div>
    </header>
  )
}
