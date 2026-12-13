'use client'

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { TrendingMeal } from '@/lib/data'

export type CartLine = {
  id: string
  name: string
  restaurant: string
  price: number
  image: string
  qty: number
}

type CartContextValue = {
  lines: CartLine[]
  count: number
  subtotal: number
  deliveryFee: number
  formatPrice: (amount: number) => string
  searchQuery: string
  setSearchQuery: (q: string) => void
  selectedCategory: string
  setSelectedCategory: (c: string) => void
  claimedCoupons: Record<string, { code: string; label: string }>
  claimCoupon: (tierId: string, code: string, label: string) => void
  streakCount: number
  incrementStreak: () => void
  isPlusMember: boolean
  setIsPlusMember: (v: boolean) => void
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  addItem: (meal: TrendingMeal) => void
  increment: (id: string) => void
  decrement: (id: string) => void
  removeItem: (id: string) => void
  clear: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [claimedCoupons, setClaimedCoupons] = useState<Record<string, { code: string; label: string }>>({})
  const [streakCount, setStreakCount] = useState(2)
  const [isPlusMember, setIsPlusMember] = useState(false)

  const addItem = useCallback((meal: TrendingMeal) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.id === meal.id)
      if (existing) {
        return prev.map((l) => (l.id === meal.id ? { ...l, qty: l.qty + 1 } : l))
      }
      return [
        ...prev,
        {
          id: meal.id,
          name: meal.name,
          restaurant: meal.restaurant,
          price: meal.price,
          image: meal.image,
          qty: 1,
        },
      ]
    })
    setIsOpen(true)
  }, [])

  const increment = useCallback((id: string) => {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l)))
  }, [])

  const decrement = useCallback((id: string) => {
    setLines((prev) =>
      prev
        .map((l) => (l.id === id ? { ...l, qty: l.qty - 1 } : l))
        .filter((l) => l.qty > 0),
    )
  }, [])

  const removeItem = useCallback((id: string) => {
    setLines((prev) => prev.filter((l) => l.id !== id))
  }, [])

  const clear = useCallback(() => setLines([]), [])

  const claimCoupon = useCallback((tierId: string, code: string, label: string) => {
    setClaimedCoupons((prev) => ({ ...prev, [tierId]: { code, label } }))
  }, [])

  const incrementStreak = useCallback(() => {
    setStreakCount((prev) => Math.min(3, prev + 1))
  }, [])

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((sum, l) => sum + l.qty, 0)
    const subtotal = lines.reduce((sum, l) => sum + l.qty * l.price, 0)
    const deliveryFee = isPlusMember || subtotal >= 299 ? 0 : 25
    const formatPrice = (amount: number) => `₹${Math.round(amount)}`

    return {
      lines,
      count,
      subtotal,
      deliveryFee,
      formatPrice,
      searchQuery,
      setSearchQuery,
      selectedCategory,
      setSelectedCategory,
      claimedCoupons,
      claimCoupon,
      streakCount,
      incrementStreak,
      isPlusMember,
      setIsPlusMember,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem,
      increment,
      decrement,
      removeItem,
      clear,
    }
  }, [
    lines,
    searchQuery,
    selectedCategory,
    claimedCoupons,
    streakCount,
    isPlusMember,
    isOpen,
    addItem,
    increment,
    decrement,
    removeItem,
    clear,
    claimCoupon,
    incrementStreak,
  ])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within a CartProvider')
  return ctx
}
