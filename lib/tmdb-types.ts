import type { Video } from './data'

export type CatalogResponse = {
  items: Video[]
  page: number
  totalPages: number
  totalResults: number
}

export type TrailerResponse = {
  key: string | null
  name?: string
}
