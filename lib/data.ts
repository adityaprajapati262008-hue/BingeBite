export type FoodCategory = {
  id: string
  name: string
  tagline: string
  image: string
  itemCount: number
}

export type TrendingMeal = {
  id: string
  name: string
  restaurant: string
  price: number
  rating: number
  image: string
  category: string
  bingePair: string
  eta: string
  badge?: string
}

export type Video = {
  id: number
  title: string
  category: 'Movies' | 'Web Series' | 'Kids/Cartoons'
  thumbnail: string
  backdrop: string
  releaseDate: string
  rating: number
  overview: string
  mediaType: 'movie' | 'tv'
  youtubeKey?: string
}

export type RewardTier = {
  id: string
  threshold: number
  label: string
  desc: string
}

// Short clip played as an unskippable pre-roll ad before claiming rewards.
export const AD_VIDEO = {
  src: '/video/ad.mp4',
  advertiser: 'BingeBite Kitchens',
  headline: 'Order a Watch-Party Combo & unlock instant free snacks + OTT passes!',
  minWatchSeconds: 5,
}

export const REWARD_TIERS: RewardTier[] = [
  {
    id: 'trial',
    threshold: 149,
    label: 'Free Chilled Coke + 3-Day OTT Pass',
    desc: 'Instant Free Coke on this order + 3 days of ad-free streaming',
  },
  {
    id: 'week',
    threshold: 299,
    label: 'Free Peri-Peri Fries + 1-Week OTT Pass',
    desc: 'Free Peri-Peri Fries + Free Delivery + 7-day streaming pass',
  },
  {
    id: 'month',
    threshold: 499,
    label: 'Free Choco Lava Cake + 1-Month OTT Pass',
    desc: 'Free Hot Choco Lava Cake + 1-Month OTT or Movie Ticket voucher',
  },
]

export const foodCategories: FoodCategory[] = [
  {
    id: 'combos',
    name: 'Watch-Party Combos',
    tagline: 'Movie night & group boxes',
    image: '/food/burger.png',
    itemCount: 18,
  },
  {
    id: 'pizza',
    name: 'Pizza',
    tagline: 'Wood-fired & cheesy',
    image: '/food/pizza.png',
    itemCount: 42,
  },
  {
    id: 'burgers',
    name: 'Burgers & Cravings',
    tagline: 'Stacked burgers & snacks',
    image: '/food/burger.png',
    itemCount: 38,
  },
  {
    id: 'healthy',
    name: 'Healthy Bowls',
    tagline: 'Fresh & high-protein',
    image: '/food/healthy.png',
    itemCount: 27,
  },
]

export const trendingMeals: TrendingMeal[] = [
  {
    id: 'm1',
    name: 'Ultimate Watch-Party Box (Serves 3–4)',
    restaurant: 'Midnight Binge Kitchen',
    price: 399,
    rating: 4.9,
    image: '/food/pizza.png',
    category: 'Watch-Party Combos',
    bingePair: 'Pairs with: Blockbusters & Live Matches',
    eta: '25–30 mins',
    badge: 'Bestseller',
  },
  {
    id: 'm2',
    name: 'Double Smash Burger + Fries + Coke Combo',
    restaurant: 'Byte Burger Co.',
    price: 149,
    rating: 4.8,
    image: '/food/burger.png',
    category: 'Watch-Party Combos',
    bingePair: 'Pairs with: Action & Thriller',
    eta: '20–25 mins',
    badge: 'Unlocks Tier 1',
  },
  {
    id: 'm3',
    name: 'Truffle & Peppy Paneer Margherita (Medium)',
    restaurant: 'Nonna Neon Pizzeria',
    price: 229,
    rating: 4.8,
    image: '/food/pizza.png',
    category: 'Pizza',
    bingePair: 'Pairs with: Sci-Fi & Web Series',
    eta: '25 mins',
  },
  {
    id: 'm4',
    name: 'Loaded Cheese Nachos & Crispy Wrap Combo',
    restaurant: 'Cravings Bistro',
    price: 129,
    rating: 4.7,
    image: '/food/burger.png',
    category: 'Burgers & Cravings',
    bingePair: 'Pairs with: Sitcoms & Standup',
    eta: '20 mins',
    badge: 'Popular',
  },
  {
    id: 'm5',
    name: 'Fiery Peri-Peri Chicken / Paneer Burger',
    restaurant: 'Smash & Co.',
    price: 169,
    rating: 4.7,
    image: '/food/burger.png',
    category: 'Burgers & Cravings',
    bingePair: 'Pairs with: Anime & K-Dramas',
    eta: '20–25 mins',
  },
  {
    id: 'm6',
    name: 'Avocado & Grilled Protein Power Bowl',
    restaurant: 'Green Reel Kitchen',
    price: 189,
    rating: 4.6,
    image: '/food/healthy.png',
    category: 'Healthy Bowls',
    bingePair: 'Pairs with: Documentaries',
    eta: '20–25 mins',
  },
]

export const FALLBACK_VIDEOS: Video[] = [
  {
    id: 93405,
    title: 'Squid Game: Season 2',
    category: 'Web Series',
    thumbnail: '/video/series.png',
    backdrop: '/video/series.png',
    releaseDate: '2024-12-26',
    rating: 8.4,
    overview: 'Hundreds of cash-strapped players accept a strange invitation to compete in children’s games. Inside, a tempting prize awaits with deadly high stakes.',
    mediaType: 'tv',
    youtubeKey: 'Ed1sGgHUo88',
  },
  {
    id: 1396,
    title: 'Breaking Bad',
    category: 'Web Series',
    thumbnail: '/video/series.png',
    backdrop: '/video/series.png',
    releaseDate: '2008-01-20',
    rating: 9.0,
    overview: 'A chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine with a former student to secure his family’s future.',
    mediaType: 'tv',
    youtubeKey: 'HhesaQXLuRY',
  },
  {
    id: 693134,
    title: 'Dune: Part Two',
    category: 'Movies',
    thumbnail: '/video/movie.png',
    backdrop: '/video/movie.png',
    releaseDate: '2024-02-27',
    rating: 8.5,
    overview: 'Follow the mythic journey of Paul Atreides as he unites with Chani and the Fremen while on a path of revenge against the conspirators who destroyed his family.',
    mediaType: 'movie',
    youtubeKey: 'Way9Dexny3w',
  },
  {
    id: 1022789,
    title: 'Inside Out 2',
    category: 'Kids/Cartoons',
    thumbnail: '/video/cartoon.png',
    backdrop: '/video/cartoon.png',
    releaseDate: '2024-06-11',
    rating: 7.9,
    overview: 'Teenager Riley’s mind headquarters is undergoing a sudden demolition to make room for something entirely unexpected: new Emotions!',
    mediaType: 'movie',
    youtubeKey: 'LEjhY15eCx0',
  },
  {
    id: 114410,
    title: 'Chainsaw Man',
    category: 'Web Series',
    thumbnail: '/video/series.png',
    backdrop: '/video/series.png',
    releaseDate: '2022-10-12',
    rating: 8.6,
    overview: 'Denji has a simple dream—to live a happy and peaceful life, spending time with a girl he likes. High-energy 24-minute episodes perfect for dinner.',
    mediaType: 'tv',
    youtubeKey: 'q15CRdE5Bv0',
  },
  {
    id: 533535,
    title: 'Deadpool & Wolverine',
    category: 'Movies',
    thumbnail: '/video/movie.png',
    backdrop: '/video/movie.png',
    releaseDate: '2024-07-24',
    rating: 7.8,
    overview: 'A listless Wade Wilson toils away in civilian life with his days as the morally flexible mercenary, Deadpool, behind him until his homeworld faces an existential threat.',
    mediaType: 'movie',
    youtubeKey: '73_1biulkYk',
  },
]
