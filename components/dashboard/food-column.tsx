'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Star, Plus, UtensilsCrossed, Clapperboard, Clock } from 'lucide-react'
import { foodCategories, trendingMeals } from '@/lib/data'
import { useCart } from '@/lib/cart-context'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
}
const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 26 } },
}

export function FoodColumn({ dimmed }: { dimmed?: boolean }) {
  const {
    addItem,
    formatPrice,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
  } = useCart()

  const filteredMeals = useMemo(() => {
    return trendingMeals.filter((meal) => {
      const matchesCat =
        selectedCategory === 'all' ||
        (selectedCategory === 'combos' && meal.category === 'Watch-Party Combos') ||
        (selectedCategory === 'pizza' && meal.category === 'Pizza') ||
        (selectedCategory === 'burgers' && meal.category === 'Burgers & Cravings') ||
        (selectedCategory === 'healthy' && meal.category === 'Healthy Bowls')

      const q = searchQuery.trim().toLowerCase()
      const matchesSearch =
        !q ||
        meal.name.toLowerCase().includes(q) ||
        meal.restaurant.toLowerCase().includes(q) ||
        meal.category.toLowerCase().includes(q) ||
        meal.bingePair.toLowerCase().includes(q)

      return matchesCat && matchesSearch
    })
  }, [selectedCategory, searchQuery])

  return (
    <section
      aria-label="Food delivery"
      className={`transition-all duration-500 ${dimmed ? 'opacity-40 saturate-50' : 'opacity-100'}`}
    >
      <div className="mb-4 flex items-center gap-2">
        <span className="grid size-8 place-items-center rounded-lg bg-primary/15 text-primary">
          <UtensilsCrossed className="size-4" aria-hidden="true" />
        </span>
        <h2 className="text-xl font-bold tracking-tight">Order Food</h2>
        <button
          type="button"
          onClick={() => {
            setSelectedCategory('all')
            setSearchQuery('')
          }}
          className="ml-auto text-xs font-semibold text-primary hover:underline cursor-pointer"
        >
          {selectedCategory === 'all' && !searchQuery ? 'See all' : 'Show all'}
        </button>
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
      >
        {foodCategories.map((cat) => {
          const isSelected = selectedCategory === cat.id
          return (
            <motion.button
              key={cat.id}
              type="button"
              variants={item}
              whileHover={{ y: -3 }}
              onClick={() => setSelectedCategory(isSelected ? 'all' : cat.id)}
              className={`group relative overflow-hidden rounded-2xl border text-left transition-all ${
                isSelected
                  ? 'border-primary ring-2 ring-primary/40 bg-primary/10'
                  : 'border-border bg-card hover:border-primary/40'
              }`}
            >
              <div className="aspect-[4/3] overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.image || '/placeholder.svg'}
                  alt={cat.name}
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-2.5">
                <p className="truncate text-xs font-bold sm:text-sm">{cat.name}</p>
                <p className="truncate text-[10px] text-muted-foreground">{cat.tagline}</p>
              </div>
            </motion.button>
          )
        })}
      </motion.div>

      <div className="mb-3 mt-6 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {selectedCategory === 'all'
            ? 'Trending Meals & Combos'
            : foodCategories.find((c) => c.id === selectedCategory)?.name || 'Meals'}
        </h3>
        <span className="text-[11px] font-medium text-accent">Free delivery on orders ₹299+</span>
      </div>

      {filteredMeals.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
          No dishes match &ldquo;{searchQuery}&rdquo;.{' '}
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all')
              setSearchQuery('')
            }}
            className="font-semibold text-primary underline"
          >
            View all dishes
          </button>
        </div>
      ) : (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex flex-col gap-3"
        >
          {filteredMeals.map((meal) => (
            <motion.article
              key={meal.id}
              variants={item}
              className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 transition-colors hover:border-primary/50"
            >
              <div className="relative size-18 shrink-0 overflow-hidden rounded-xl sm:size-20">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={meal.image || '/placeholder.svg'}
                  alt={meal.name}
                  className="size-full object-cover"
                />
                {meal.badge && (
                  <span className="absolute inset-x-0 bottom-0 bg-primary/90 px-1 py-0.5 text-center text-[9px] font-bold text-primary-foreground">
                    {meal.badge}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-sm sm:text-base">{meal.name}</p>
                <p className="truncate text-xs text-muted-foreground">{meal.restaurant}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1 text-primary font-semibold">
                    <Star className="size-3 fill-current" aria-hidden="true" />
                    <span className="text-foreground">{meal.rating}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <Clock className="size-3" />
                    {meal.eta}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-accent/10 px-1.5 py-0.5 text-accent font-medium">
                    <Clapperboard className="size-3" />
                    {meal.bingePair}
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2 shrink-0">
                <span className="text-base font-bold text-foreground">
                  {formatPrice(meal.price)}
                </span>
                <button
                  type="button"
                  onClick={() => addItem(meal)}
                  aria-label={`Add ${meal.name} to cart`}
                  className="flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-[0_0_16px_-4px_var(--primary)] transition-transform hover:scale-105 active:scale-95"
                >
                  <Plus className="size-3.5" />
                  Add
                </button>
              </div>
            </motion.article>
          ))}
        </motion.div>
      )}
    </section>
  )
}
