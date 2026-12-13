'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { TopNav } from '@/components/dashboard/top-nav'
import { ModeToggle, type Mode } from '@/components/dashboard/mode-toggle'
import { FoodColumn } from '@/components/dashboard/food-column'
import { PerksColumn } from '@/components/dashboard/perks-column'
import { BingeBitePlus } from '@/components/dashboard/bingebite-plus'
import { CartProvider } from '@/lib/cart-context'
import { CartSheet } from '@/components/cart/cart-sheet'
import { VideoPlayer } from '@/components/video/video-player'
import type { Video } from '@/lib/data'

export default function DashboardPage() {
  const [mode, setMode] = useState<Mode>('food')
  const [playing, setPlaying] = useState<Video | null>(null)

  return (
    <CartProvider>
      <div id="top" className="min-h-screen">
        <TopNav />

        <main className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6">
          {/* Hero / USP banner */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 28 }}
            className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 sm:p-10"
          >
            <div
              aria-hidden="true"
              className="absolute -right-24 -top-24 size-72 rounded-full bg-primary/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-24 left-1/3 size-72 rounded-full bg-accent/20 blur-3xl"
            />
            <div className="relative max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/60 px-3 py-1 text-xs font-medium text-muted-foreground">
                <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
                Eat &amp; earn free snacks + OTT perks
              </span>
              <h1 className="mt-4 text-balance text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
                Order Food. <span className="text-primary">Earn perks.</span> Never{' '}
                <span className="text-accent">miss the show.</span>
              </h1>
              <p className="mt-3 text-pretty text-sm text-muted-foreground sm:text-base">
                Order your favorite meals and Watch-Party Combos, watch a quick 5-second ad to
                unlock free snacks &amp; OTT passes, and discover what to watch tonight.
              </p>
            </div>
          </motion.section>

          {/* Mode toggle */}
          <div className="mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold tracking-tight">Your order &amp; your perks</h2>
              <p className="text-sm text-muted-foreground">
                Focus on {mode === 'food' ? 'the menu' : 'your rewards'} — both stay one tap away.
              </p>
            </div>
            <ModeToggle mode={mode} onChange={setMode} />
          </div>

          {/* Split-screen: Food + Perks side by side */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <FoodColumn dimmed={mode === 'stream'} />
            <PerksColumn dimmed={mode === 'food'} onPlay={setPlaying} />
          </div>

          <BingeBitePlus />
        </main>

        <CartSheet />
        <VideoPlayer video={playing} onClose={() => setPlaying(null)} />
        <footer className="border-t border-border px-4 py-6 text-center text-xs text-muted-foreground">
          <p>
            BingeBite pairs food delivery with official trailers and partner rewards. Movie data from{' '}
            <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer" className="text-accent hover:underline">
              TMDB
            </a>
            .
          </p>
        </footer>
      </div>
    </CartProvider>
  )
}
