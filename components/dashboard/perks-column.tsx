'use client'

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Check, Clapperboard, Copy, Flame, Gift, Lock, LoaderCircle, Play, Search, Sparkles, X } from 'lucide-react'
import { AD_VIDEO, REWARD_TIERS, type RewardTier, type Video } from '@/lib/data'
import type { CatalogResponse } from '@/lib/tmdb-types'
import { useCart } from '@/lib/cart-context'

function generateCode(tierId: string) {
  const random = Math.random().toString(36).slice(2, 7).toUpperCase()
  return `BINGE-${tierId.toUpperCase()}-${random}`
}

const categories = [
  { value: 'all', label: 'Trending' },
  { value: 'movies', label: 'Movies' },
  { value: 'series', label: 'Series' },
  { value: 'kids', label: 'Kids' },
] as const

export function PerksColumn({ dimmed, onPlay }: { dimmed?: boolean; onPlay: (video: Video) => void }) {
  const { subtotal, formatPrice, claimedCoupons, claimCoupon, streakCount } = useCart()

  const highestUnlockedIndex = useMemo(() => {
    let idx = -1
    REWARD_TIERS.forEach((tier, i) => {
      if (subtotal >= tier.threshold) idx = i
    })
    return idx
  }, [subtotal])

  const nextTier = REWARD_TIERS[highestUnlockedIndex + 1]
  const progressPct = nextTier ? Math.min(100, (subtotal / nextTier.threshold) * 100) : 100

  const [watchingTier, setWatchingTier] = useState<RewardTier | null>(null)
  const [adWatched, setAdWatched] = useState(false)
  const [adCountdown, setAdCountdown] = useState(AD_VIDEO.minWatchSeconds)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)

  function startClaim(tier: RewardTier) {
    setWatchingTier(tier)
    setAdWatched(false)
    setAdCountdown(AD_VIDEO.minWatchSeconds)
  }

  useEffect(() => {
    if (!watchingTier) return
    const timer = setInterval(() => {
      setAdCountdown((prev) => {
        if (prev <= 1) {
          setAdWatched(true)
          clearInterval(timer)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [watchingTier])

  function onTimeUpdate() {
    const el = videoRef.current
    if (el && el.currentTime >= AD_VIDEO.minWatchSeconds) setAdWatched(true)
  }

  function confirmClaim() {
    if (!watchingTier) return
    const code = generateCode(watchingTier.id)
    claimCoupon(watchingTier.id, code, watchingTier.label)
    setWatchingTier(null)
  }

  function copyCode(id: string, code: string) {
    navigator.clipboard?.writeText(code).catch(() => {})
    setCopiedId(id)
    setTimeout(() => setCopiedId((current) => (current === id ? null : current)), 1500)
  }

  // ---------- "Pair tonight's order with…" ----------
  const [items, setItems] = useState<Video[]>([])
  const [category, setCategory] = useState('all')
  const [searchInput, setSearchInput] = useState('')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadBatch = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true)
      setError('')
      try {
        const responses = await Promise.all(
          [1, 2].map(async (page) => {
            const params = new URLSearchParams({ category, page: String(page) })
            if (query) params.set('query', query)
            const response = await fetch(`/api/tmdb/catalog?${params}`, { signal })
            const body = (await response.json()) as CatalogResponse & { error?: string }
            if (!response.ok) throw new Error(body.error || 'The catalogue could not be loaded.')
            return body
          }),
        )
        const incoming = responses.flatMap((response) => response.items)
        setItems(Array.from(new Map(incoming.map((item) => [`${item.mediaType}-${item.id}`, item])).values()))
      } catch (caught) {
        if ((caught as Error).name !== 'AbortError') {
          setError(caught instanceof Error ? caught.message : 'The catalogue could not be loaded.')
        }
      } finally {
        if (!signal?.aborted) setLoading(false)
      }
    },
    [category, query],
  )

  useEffect(() => {
    const controller = new AbortController()
    void loadBatch(controller.signal)
    return () => controller.abort()
  }, [loadBatch])

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setQuery(searchInput.trim())
  }

  function selectCategory(value: string) {
    setCategory(value)
    setQuery('')
    setSearchInput('')
  }

  return (
    <section aria-label="Rewards and streaming perks" className={`min-w-0 transition-opacity duration-300 ${dimmed ? 'opacity-45' : 'opacity-100'}`}>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="grid size-8 place-items-center rounded-lg bg-accent/15 text-accent">
          <Gift className="size-4" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-xl font-bold tracking-tight">Your Perks</h2>
          <p className="text-xs text-muted-foreground">
            Order more to unlock free snacks &amp; OTT passes with a quick 5-second ad.
          </p>
        </div>
      </div>

      {/* Weekly Binge Streak Banner */}
      <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-primary/10 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
            <Flame className="size-4 fill-current" />
          </span>
          <div>
            <p className="text-xs font-bold">
              Binge Streak: {streakCount}/3 Orders This Week
            </p>
            <p className="text-[11px] text-muted-foreground">
              {streakCount >= 3
                ? 'Streak complete! Free Mystery Dessert unlocked on your account!'
                : 'Complete 1 more order this week for a Free Mystery Snack + Bonus Perk!'}
            </p>
          </div>
        </div>
        <div className="flex gap-1">
          {[1, 2, 3].map((step) => (
            <span
              key={step}
              className={`h-2.5 w-5 rounded-full ${
                step <= streakCount ? 'bg-primary' : 'bg-secondary'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Reward progress */}
      <div className="mb-4 rounded-2xl border border-border bg-card p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-1 text-sm">
          <span className="font-semibold">Cart total: {formatPrice(subtotal)}</span>
          {nextTier ? (
            <span className="text-muted-foreground">
              Add <strong className="text-foreground">{formatPrice(nextTier.threshold - subtotal)}</strong> more for{' '}
              <span className="text-accent font-semibold">{nextTier.label}</span>
            </span>
          ) : (
            <span className="font-semibold text-accent">All rewards unlocked!</span>
          )}
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
          <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${progressPct}%` }} />
        </div>

        <ul className="mt-4 flex flex-col gap-2.5">
          {REWARD_TIERS.map((tier, i) => {
            const unlocked = i <= highestUnlockedIndex
            const claimedObj = claimedCoupons[tier.id]
            const code = claimedObj?.code
            return (
              <li
                key={tier.id}
                className={`flex flex-wrap items-center gap-3 rounded-xl border p-3 transition-all ${
                  unlocked ? 'border-accent/50 bg-accent/10' : 'border-border bg-secondary/30 opacity-75'
                }`}
              >
                <span className={`grid size-9 shrink-0 place-items-center rounded-full ${unlocked ? 'bg-accent text-accent-foreground' : 'bg-secondary text-muted-foreground'}`}>
                  {unlocked ? <Sparkles className="size-4" /> : <Lock className="size-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {tier.label}{' '}
                    <span className="font-normal text-muted-foreground">
                      · {formatPrice(tier.threshold)}+
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground">{tier.desc}</p>
                </div>
                {unlocked && !code ? (
                  <button
                    type="button"
                    onClick={() => startClaim(tier)}
                    className="shrink-0 rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-accent-foreground hover:brightness-110"
                  >
                    Watch ad &amp; claim
                  </button>
                ) : null}
                {code ? (
                  <button
                    type="button"
                    onClick={() => copyCode(tier.id, code)}
                    className="flex shrink-0 items-center gap-1.5 rounded-lg border border-accent/40 bg-accent/15 px-3 py-1.5 font-mono text-xs font-bold text-accent"
                  >
                    {copiedId === tier.id ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                    {code}
                  </button>
                ) : null}
              </li>
            )
          })}
        </ul>
      </div>

      {/* Ad-to-claim modal */}
      {watchingTier ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/90 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-label="Watch ad to claim reward">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
            <div className="relative aspect-video bg-black">
              <video
                ref={videoRef}
                src={AD_VIDEO.src}
                autoPlay
                muted
                playsInline
                onTimeUpdate={onTimeUpdate}
                onEnded={() => setAdWatched(true)}
                className="size-full object-cover"
              />
              <button onClick={() => setWatchingTier(null)} aria-label="Close" className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-black/70 text-white hover:bg-black">
                <X className="size-4" />
              </button>
            </div>
            <div className="p-4">
              <p className="text-xs font-semibold text-accent">{AD_VIDEO.advertiser}</p>
              <p className="mt-1 text-sm font-semibold">{AD_VIDEO.headline}</p>
              <button
                type="button"
                disabled={!adWatched}
                onClick={confirmClaim}
                className="mt-4 w-full rounded-xl bg-accent py-2.5 text-sm font-bold text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                {adWatched
                  ? `Claim ${watchingTier.label}`
                  : `Watch ${adCountdown}s to unlock reward`}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Inspiration strip */}
      <div className="mb-3 flex items-center gap-2">
        <Clapperboard className="size-4 text-accent" aria-hidden="true" />
        <h3 className="text-sm font-bold">Pair tonight&apos;s order with…</h3>
      </div>

      <form onSubmit={submitSearch} className="mb-3 flex gap-2">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search movies and television</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search movies and series"
            className="h-10 w-full rounded-xl border border-border bg-card pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-accent"
          />
        </label>
        <button className="rounded-xl bg-accent px-4 text-sm font-semibold text-accent-foreground hover:brightness-110">Search</button>
      </form>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1" aria-label="Catalogue filters">
        {categories.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => selectCategory(option.value)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${category === option.value && !query ? 'bg-accent text-accent-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'}`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {error ? (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-5 text-sm">
          <p className="font-semibold">Could not load picks</p>
          <p className="mt-1 text-muted-foreground">{error}</p>
          <button type="button" onClick={() => void loadBatch()} className="mt-4 rounded-lg bg-foreground px-3 py-2 text-xs font-bold text-background">
            Try again
          </button>
        </div>
      ) : null}

      {!error && loading && items.length === 0 ? (
        <div className="grid min-h-40 place-items-center rounded-2xl border border-border bg-card">
          <div className="text-center text-sm text-muted-foreground">
            <LoaderCircle className="mx-auto mb-2 size-6 animate-spin text-accent" />
            Loading picks
          </div>
        </div>
      ) : null}

      {!error && items.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {items.slice(0, 8).map((video) => (
            <button
              key={`${video.mediaType}-${video.id}`}
              type="button"
              onClick={() => onPlay(video)}
              className="group overflow-hidden rounded-xl border border-border bg-card text-left [content-visibility:auto]"
            >
              <div className="relative aspect-[2/3] overflow-hidden bg-muted">
                <img src={video.thumbnail} alt={`${video.title} poster`} loading="lazy" className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />
                <span className="absolute right-2 top-2 rounded-md bg-black/75 px-1.5 py-1 text-[10px] font-bold text-white">{video.rating.toFixed(1)}</span>
                <span className="absolute inset-0 grid place-items-center bg-black/35 opacity-0 transition-opacity group-hover:opacity-100">
                  <span className="grid size-10 place-items-center rounded-full bg-accent text-accent-foreground">
                    <Play className="size-4 fill-current" />
                  </span>
                </span>
              </div>
              <span className="block p-2.5">
                <span className="block truncate text-sm font-semibold">{video.title}</span>
                <span className="block text-[11px] text-muted-foreground">{video.releaseDate?.slice(0, 4) || '2025'} · {video.category}</span>
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </section>
  )
}
