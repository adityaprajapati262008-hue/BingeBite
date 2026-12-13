import { NextRequest, NextResponse } from 'next/server'
import { FALLBACK_VIDEOS, type Video } from '@/lib/data'

const TMDB_BASE_URL = 'https://api.themoviedb.org/3'
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p'

type TmdbItem = {
  id: number
  media_type?: 'movie' | 'tv' | 'person'
  title?: string
  name?: string
  poster_path: string | null
  backdrop_path: string | null
  release_date?: string
  first_air_date?: string
  vote_average: number
  overview: string
  genre_ids?: number[]
}

type TmdbListResponse = {
  page: number
  results: TmdbItem[]
  total_pages: number
  total_results: number
  status_message?: string
}

function mapItem(item: TmdbItem, requestedCategory: string): Video | null {
  const mediaType = item.media_type === 'tv' ? 'tv' : 'movie'
  if (item.media_type === 'person') return null

  const category = requestedCategory === 'kids'
    ? 'Kids/Cartoons'
    : mediaType === 'tv' ? 'Web Series' : 'Movies'

  return {
    id: item.id,
    title: item.title || item.name || 'Untitled',
    category,
    thumbnail: item.poster_path
      ? `${IMAGE_BASE_URL}/w500${item.poster_path}`
      : '/placeholder.svg',
    backdrop: item.backdrop_path
      ? `${IMAGE_BASE_URL}/w1280${item.backdrop_path}`
      : item.poster_path ? `${IMAGE_BASE_URL}/w780${item.poster_path}` : '/placeholder.svg',
    releaseDate: item.release_date || item.first_air_date || '',
    rating: Number(item.vote_average || 0),
    overview: item.overview || 'No synopsis is available yet.',
    mediaType,
  }
}

function getFallbackResponse(category: string, query: string) {
  let list = FALLBACK_VIDEOS
  if (category === 'movies') list = list.filter((v) => v.category === 'Movies')
  else if (category === 'series') list = list.filter((v) => v.category === 'Web Series')
  else if (category === 'kids') list = list.filter((v) => v.category === 'Kids/Cartoons')

  if (query) {
    const q = query.toLowerCase()
    list = list.filter(
      (v) => v.title.toLowerCase().includes(q) || v.overview.toLowerCase().includes(q),
    )
  }
  return NextResponse.json({
    items: list.length > 0 ? list : FALLBACK_VIDEOS,
    page: 1,
    totalPages: 1,
    totalResults: list.length || FALLBACK_VIDEOS.length,
  })
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const category = params.get('category') || 'all'
  const query = params.get('query')?.trim() || ''
  const requestedPage = Number.parseInt(params.get('page') || '1', 10)
  const page = Number.isFinite(requestedPage) ? Math.min(Math.max(requestedPage, 1), 500) : 1

  const apiKey = process.env.TMDB_API_KEY || 'b607ef265082e4f31b1a0ea9f5c0cf62'
  const readToken = process.env.TMDB_READ_TOKEN || 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJiNjA3ZWYyNjUwODJlNGYzMWIxYTBlYTlmNWMwY2Y2MiIsIm5iZiI6MTc0OTA0MTUzMy40NjMsInN1YiI6IjY4YTI5YjdkY2M1MDViYmE4YzcxNjVlMiIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.z2M4vw8Rrs4YuyBUYahFBtvjmPo9fl9iyD8v54ppx48'
  if (!apiKey) {
    return getFallbackResponse(category, query)
  }

  let endpoint = '/trending/all/week'
  const upstream = new URL(`${TMDB_BASE_URL}${endpoint}`)

  if (query) {
    endpoint = '/search/multi'
    upstream.pathname = `/3${endpoint}`
    upstream.searchParams.set('query', query)
  } else if (category === 'movies') {
    endpoint = '/discover/movie'
    upstream.pathname = `/3${endpoint}`
    upstream.searchParams.set('sort_by', 'popularity.desc')
  } else if (category === 'series') {
    endpoint = '/discover/tv'
    upstream.pathname = `/3${endpoint}`
    upstream.searchParams.set('sort_by', 'popularity.desc')
  } else if (category === 'kids') {
    endpoint = '/discover/movie'
    upstream.pathname = `/3${endpoint}`
    upstream.searchParams.set('with_genres', '16,10751')
    upstream.searchParams.set('sort_by', 'popularity.desc')
  }

  upstream.searchParams.set('api_key', apiKey)
  upstream.searchParams.set('language', 'en-US')
  upstream.searchParams.set('include_adult', 'false')
  upstream.searchParams.set('page', String(page))

  try {
    const response = await fetch(upstream, { headers: { Accept: 'application/json', Authorization: `Bearer ${readToken}` }, next: { revalidate: 1800 } })
    const data = await response.json() as TmdbListResponse

    if (!response.ok) {
      return getFallbackResponse(category, query)
    }

    const items = data.results
      .map((item) => mapItem(item, category))
      .filter((item): item is Video => item !== null)

    return NextResponse.json({
      items,
      page: data.page,
      totalPages: Math.min(data.total_pages, 500),
      totalResults: data.total_results,
    })
  } catch {
    return getFallbackResponse(category, query)
  }
}
