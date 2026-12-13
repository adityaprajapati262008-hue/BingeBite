import { NextRequest, NextResponse } from 'next/server'
import { FALLBACK_VIDEOS } from '@/lib/data'

const TMDB_BASE_URL = 'https://api.themoviedb.org/3'

type TmdbVideo = {
  key: string
  name: string
  site: string
  type: string
  official: boolean
}

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get('id')
  const type = request.nextUrl.searchParams.get('type') === 'tv' ? 'tv' : 'movie'
  if (!id || !/^\d+$/.test(id)) {
    return NextResponse.json({ error: 'A valid TMDB title ID is required.' }, { status: 400 })
  }

  const fallbackMatch = FALLBACK_VIDEOS.find((v) => String(v.id) === id)
  const apiKey = process.env.TMDB_API_KEY || 'b607ef265082e4f31b1a0ea9f5c0cf62'
  const readToken = process.env.TMDB_READ_TOKEN || 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJiNjA3ZWYyNjUwODJlNGYzMWIxYTBlYTlmNWMwY2Y2MiIsIm5iZiI6MTc0OTA0MTUzMy40NjMsInN1YiI6IjY4YTI5YjdkY2M1MDViYmE4YzcxNjVlMiIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.z2M4vw8Rrs4YuyBUYahFBtvjmPo9fl9iyD8v54ppx48'
  if (!apiKey) {
    return NextResponse.json({
      key: fallbackMatch?.youtubeKey || 'Way9Dexny3w',
      name: `${fallbackMatch?.title || 'Official'} Trailer`,
    })
  }

  const url = new URL(`${TMDB_BASE_URL}/${type}/${id}/videos`)
  url.searchParams.set('api_key', apiKey)
  url.searchParams.set('language', 'en-US')

  try {
    const response = await fetch(url, { headers: { Accept: 'application/json', Authorization: `Bearer ${readToken}` }, next: { revalidate: 86400 } })
    const data = await response.json() as { results?: TmdbVideo[]; status_message?: string }
    if (!response.ok) {
      return NextResponse.json({
        key: fallbackMatch?.youtubeKey || 'Way9Dexny3w',
        name: `${fallbackMatch?.title || 'Official'} Trailer`,
      })
    }

    const youtubeVideos = (data.results || []).filter((video) => video.site === 'YouTube')
    const trailer = youtubeVideos.find((video) => video.type === 'Trailer' && video.official)
      || youtubeVideos.find((video) => video.type === 'Trailer')
      || youtubeVideos.find((video) => video.type === 'Teaser')
      || youtubeVideos[0]

    return NextResponse.json({
      key: trailer?.key || fallbackMatch?.youtubeKey || null,
      name: trailer?.name || `${fallbackMatch?.title || 'Official'} Trailer`,
    })
  } catch {
    return NextResponse.json({
      key: fallbackMatch?.youtubeKey || 'Way9Dexny3w',
      name: `${fallbackMatch?.title || 'Official'} Trailer`,
    })
  }
}
