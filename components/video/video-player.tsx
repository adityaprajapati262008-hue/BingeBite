'use client'

import { useEffect, useState } from 'react'
import { AlertCircle, Loader2, X } from 'lucide-react'
import type { Video } from '@/lib/data'
import { useCart } from '@/lib/cart-context'

function buildYoutubeEmbedUrl(key: string): string {
  if (typeof window !== 'undefined') {
    const isDirectTopLevelHttp =
      (window.location.protocol === 'https:' || window.location.protocol === 'http:') &&
      window.origin &&
      window.origin !== 'null' &&
      window.self === window.top &&
      !window.location.hostname.includes('usercontent.goog')
    if (isDirectTopLevelHttp) {
      return `https://www.youtube-nocookie.com/embed/${key}?autoplay=1&rel=0&origin=${encodeURIComponent(
        window.origin
      )}&widget_referrer=${encodeURIComponent(window.location.href)}`
    }
  }
  const embedSrc = `https://www.youtube.com/embed/${key}?feature=oembed&autoplay=1&rel=0`
  const watchUrl = `https://www.youtube.com/watch?v=${key}`
  const thumbUrl = `https://i.ytimg.com/vi/${key}/hqdefault.jpg`
  return `https://cdn.embedly.com/widgets/media.html?src=${encodeURIComponent(
    embedSrc
  )}&display_name=YouTube&url=${encodeURIComponent(
    watchUrl
  )}&image=${encodeURIComponent(
    thumbUrl
  )}&key=d482efe8eda511e09b264040d3dc5c07&type=text%2Fhtml&schema=youtube`
}

export function VideoPlayer({
  video,
  onClose,
}: {
  video: Video | null
  onClose: () => void
}) {
  const { addItem } = useCart()
  const [trailer, setTrailer] = useState<{ key: string | null; name?: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!video) return
    const controller = new AbortController()
    setLoading(true)
    setError('')
    setTrailer(null)

    fetch(`/api/tmdb/videos?id=${video.id}&type=${video.mediaType || 'movie'}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        const body = await res.json()
        if (!res.ok) throw new Error(body.error || 'Could not load trailer.')
        setTrailer(body)
      })
      .catch((err: Error) => {
        if (err.name !== 'AbortError') {
          if (video.youtubeKey) {
            setTrailer({ key: video.youtubeKey, name: `${video.title} Official Trailer` })
          } else {
            setError(err.message)
          }
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [video])

  if (!video) return null

  const year = video.releaseDate ? video.releaseDate.slice(0, 4) : ''

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Playing ${video.title}`}
      onClick={onClose}
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/90 p-4 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
      >
        <button
          onClick={onClose}
          aria-label="Close player"
          className="absolute right-3 top-3 z-20 grid size-9 place-items-center rounded-full bg-black/70 text-foreground backdrop-blur hover:bg-black"
        >
          <X className="size-4" />
        </button>

        <div className="grid aspect-video place-items-center bg-black">
          {loading ? (
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <Loader2 className="size-8 animate-spin text-primary" />
              <p className="text-xs">Loading trailer from TMDB…</p>
            </div>
          ) : trailer?.key ? (
            <iframe
              src={buildYoutubeEmbedUrl(trailer.key)}
              title={trailer.name || `${video.title} trailer`}
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
              allowFullScreen
              className="size-full border-0"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 p-6 text-center">
              <AlertCircle className="size-8 text-accent" />
              <p className="text-sm font-semibold">
                {error || 'Official trailer unavailable for this title.'}
              </p>
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                  `${video.title} ${year} official trailer`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground"
              >
                Search on YouTube
              </a>
            </div>
          )}
        </div>

        <div className="space-y-2 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-accent/15 px-2 py-0.5 text-[11px] font-semibold text-accent">
              {video.category}
            </span>
            {video.rating > 0 && (
              <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-[11px] font-semibold">
                ★ TMDB {video.rating.toFixed(1)}/10
              </span>
            )}
            {year && <span className="text-xs text-muted-foreground">{year}</span>}
          </div>
          <h2 className="text-lg font-bold md:text-xl">{video.title}</h2>
          <p className="text-xs leading-relaxed text-muted-foreground md:text-sm">
            {video.overview}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <p className="text-[11px] text-muted-foreground">
              Trailers play from YouTube via TMDB API. TMDB does not provide full movies.
            </p>
            <button
              type="button"
              onClick={() => {
                addItem('m0')
                onClose()
              }}
              className="rounded-lg bg-primary px-3.5 py-1.5 text-xs font-bold text-primary-foreground hover:brightness-110"
            >
              🍔 Pair with Watch-Party Box
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
