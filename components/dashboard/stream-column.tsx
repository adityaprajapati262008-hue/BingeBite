'use client'

import { FormEvent, useCallback, useEffect, useState } from 'react'
import { Clapperboard, LoaderCircle, Play, Search, Star } from 'lucide-react'
import type { Video } from '@/lib/data'
import type { CatalogResponse } from '@/lib/tmdb-types'

const categories = [
  { value: 'all', label: 'Trending' },
  { value: 'movies', label: 'Movies' },
  { value: 'series', label: 'Series' },
  { value: 'kids', label: 'Kids' },
] as const

const PAGES_PER_BATCH = 5

export function StreamColumn({ dimmed, onPlay }: { dimmed?: boolean; onPlay: (video: Video) => void }) {
  const [items, setItems] = useState<Video[]>([])
  const [category, setCategory] = useState('all')
  const [searchInput, setSearchInput] = useState('')
  const [query, setQuery] = useState('')
  const [nextPage, setNextPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalResults, setTotalResults] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadBatch = useCallback(async (startPage: number, replace: boolean, signal?: AbortSignal) => {
    setLoading(true)
    setError('')
    try {
      const pages = Array.from({ length: PAGES_PER_BATCH }, (_, index) => startPage + index)
        .filter((page) => page <= totalPages || startPage === 1)
      const responses = await Promise.all(pages.map(async (page) => {
        const params = new URLSearchParams({ category, page: String(page) })
        if (query) params.set('query', query)
        const response = await fetch(`/api/tmdb/catalog?${params}`, { signal })
        const body = await response.json() as CatalogResponse & { error?: string }
        if (!response.ok) throw new Error(body.error || 'The catalogue could not be loaded.')
        return body
      }))
      const incoming = responses.flatMap((response) => response.items)
      setItems((current) => {
        const merged = replace ? incoming : [...current, ...incoming]
        return Array.from(new Map(merged.map((item) => [`${item.mediaType}-${item.id}`, item])).values())
      })
      setNextPage(startPage + PAGES_PER_BATCH)
      setTotalPages(responses[0]?.totalPages || 1)
      setTotalResults(responses[0]?.totalResults || 0)
    } catch (caught) {
      if ((caught as Error).name !== 'AbortError') {
        setError(caught instanceof Error ? caught.message : 'The catalogue could not be loaded.')
      }
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [category, query, totalPages])

  useEffect(() => {
    const controller = new AbortController()
    setItems([])
    setNextPage(1)
    setTotalPages(1)
    void loadBatch(1, true, controller.signal)
    return () => controller.abort()
  }, [category, query]) // eslint-disable-line react-hooks/exhaustive-deps

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setQuery(searchInput.trim())
  }

  function selectCategory(value: string) {
    setCategory(value)
    setQuery('')
    setSearchInput('')
  }

  const [featured, ...rest] = items
  const hasMore = nextPage <= totalPages

  return (
    <section aria-label="TMDB movie and television catalogue" className={`min-w-0 transition-opacity duration-300 ${dimmed ? 'opacity-45' : 'opacity-100'}`}>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="grid size-8 place-items-center rounded-lg bg-accent/15 text-accent"><Clapperboard className="size-4" aria-hidden="true" /></span>
        <div>
          <h2 className="text-xl font-bold tracking-tight">Now streaming</h2>
          <p className="text-xs text-muted-foreground">{totalResults ? `${totalResults.toLocaleString()} titles available` : 'Live catalogue from TMDB'}</p>
        </div>
      </div>

      <form onSubmit={submitSearch} className="mb-3 flex gap-2">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search movies and television</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Search movies and series" className="h-10 w-full rounded-xl border border-border bg-card pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-accent" />
        </label>
        <button className="rounded-xl bg-accent px-4 text-sm font-semibold text-accent-foreground hover:brightness-110">Search</button>
      </form>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1" aria-label="Catalogue filters">
        {categories.map((option) => (
          <button key={option.value} type="button" onClick={() => selectCategory(option.value)} className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${category === option.value && !query ? 'bg-accent text-accent-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'}`}>
            {option.label}
          </button>
        ))}
      </div>

      {error ? (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-5 text-sm">
          <p className="font-semibold">Could not load TMDB</p><p className="mt-1 text-muted-foreground">{error}</p>
          <button type="button" onClick={() => void loadBatch(1, true)} className="mt-4 rounded-lg bg-foreground px-3 py-2 text-xs font-bold text-background">Try again</button>
        </div>
      ) : null}

      {!error && !featured && loading ? (
        <div className="grid min-h-72 place-items-center rounded-2xl border border-border bg-card"><div className="text-center text-sm text-muted-foreground"><LoaderCircle className="mx-auto mb-2 size-6 animate-spin text-accent" />Loading the catalogue</div></div>
      ) : null}

      {!error && featured ? (
        <div className="space-y-3">
          <button type="button" onClick={() => onPlay(featured)} className="group relative block aspect-video w-full overflow-hidden rounded-2xl border border-border text-left">
            <img src={featured.backdrop} alt="" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <span className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
            <span className="absolute inset-x-0 bottom-0 flex items-end gap-3 p-4 text-white">
              <span className="min-w-0 flex-1"><span className="block text-xs text-cyan-300">{featured.category}</span><span className="block truncate text-lg font-bold">{featured.title}</span><span className="mt-1 flex items-center gap-1 text-xs text-white/75"><Star className="size-3 fill-yellow-300 text-yellow-300" /> {featured.rating.toFixed(1)}{featured.releaseDate ? ` · ${featured.releaseDate.slice(0, 4)}` : ''}</span></span>
              <span className="grid size-11 place-items-center rounded-full bg-accent text-accent-foreground"><Play className="size-4 fill-current" /></span>
            </span>
          </button>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {rest.map((video) => (
              <button key={`${video.mediaType}-${video.id}`} type="button" onClick={() => onPlay(video)} className="group overflow-hidden rounded-xl border border-border bg-card text-left [content-visibility:auto]">
                <div className="relative aspect-[2/3] overflow-hidden bg-muted">
                  <img src={video.thumbnail} alt={`${video.title} poster`} loading="lazy" className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  <span className="absolute right-2 top-2 rounded-md bg-black/75 px-1.5 py-1 text-[10px] font-bold text-white">{video.rating.toFixed(1)}</span>
                  <span className="absolute inset-0 grid place-items-center bg-black/35 opacity-0 transition-opacity group-hover:opacity-100"><span className="grid size-10 place-items-center rounded-full bg-accent text-accent-foreground"><Play className="size-4 fill-current" /></span></span>
                </div>
                <span className="block p-2.5"><span className="block truncate text-sm font-semibold">{video.title}</span><span className="block text-[11px] text-muted-foreground">{video.releaseDate?.slice(0, 4) || 'Date unavailable'} · {video.category}</span></span>
              </button>
            ))}
          </div>

          {hasMore ? (
            <button type="button" disabled={loading} onClick={() => void loadBatch(nextPage, false)} className="flex w-full items-center justify-center gap-2 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm font-bold text-accent hover:bg-accent/15 disabled:cursor-wait disabled:opacity-60">
              {loading ? <LoaderCircle className="size-4 animate-spin" /> : null}{loading ? 'Loading titles' : `Load up to 100 more · ${items.length.toLocaleString()} shown`}
            </button>
          ) : <p className="py-3 text-center text-sm text-muted-foreground">All available results are shown.</p>}
        </div>
      ) : null}
    </section>
  )
}
