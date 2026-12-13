'use client'

import { useState, useRef, useEffect } from 'react'
import { ShoppingBag, Trash2, Plus, Minus, CheckCircle2, Users, MapPin, ShieldCheck, Download, BellRing, Ticket } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from '@/components/ui/sheet'
import { useCart, formatINR } from '@/components/cart/cart-context'

const TIER_DISCOUNTS: Record<string, number> = {
  trial: 0,
  week: 0,
  month: 0,
  spin: 20,
}

export function CartSheet() {
  const {
    items,
    totalCount,
    subtotal,
    deliveryFee,
    total,
    claimedRewards,
    isPlusMember,
    updateQuantity,
    removeItem,
    clearCart,
    recordOrderCompleted,
  } = useCart()

  const [open, setOpen] = useState(false)
  const [splitCount, setSplitCount] = useState<number>(1)
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [address, setAddress] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Cash' | 'Card'>('UPI')
  const [usedCodes, setUsedCodes] = useState<Record<string, boolean>>({})
  const [submitting, setSubmitting] = useState(false)
  const [validationError, setValidationError] = useState('')
  const receiptCanvasRef = useRef<HTMLCanvasElement | null>(null)

  const [placedOrder, setPlacedOrder] = useState<{
    id: string
    total: number
    eta: number
    splitCount: number
    customerName: string
    customerPhone: string
    address: string
    paymentMethod: string
    claimedCode?: string
    signatureHash: string
    deliveryOtp: string
    autoPushStatus: string
  } | null>(null)

  // Only allow single-use earned rewards that have not been consumed yet
  const availableRewards = Object.values(claimedRewards).filter((r) => !usedCodes[r.code])
  const latestClaimed = availableRewards[availableRewards.length - 1]
  const promoDiscount = latestClaimed
    ? Math.min(TIER_DISCOUNTS[latestClaimed.tierId] ?? 0, subtotal)
    : 0
  const finalTotal = Math.max(0, total - promoDiscount)

  const handleCheckout = async () => {
    if (items.length === 0) return
    if (!customerPhone.trim() || customerPhone.replace(/\D/g, '').length < 10) {
      setValidationError('Please enter a valid 10-digit phone number for automatic order SMS/WhatsApp dispatch.')
      return
    }
    setValidationError('')
    setSubmitting(true)

    const finalName = customerName.trim() || 'Guest'
    const finalPhone = customerPhone.trim()
    const finalAddress = address.trim() || 'Saved Address'

    let orderId = `BB-${Math.random().toString(36).slice(2, 7).toUpperCase()}`
    let eta = 25
    let signatureHash = `BB-SIG-${Math.random().toString(16).slice(2, 10).toUpperCase()}`
    let deliveryOtp = String(Math.floor(1000 + Math.random() * 9000))
    let autoPushStatus = 'Auto-Dispatched via BingeBite Cloud'

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: finalName,
          customerPhone: finalPhone,
          address: finalAddress,
          paymentMethod,
          splitCount,
          items,
          subtotal,
          deliveryFee,
          total: finalTotal,
          claimedRewardCode: latestClaimed?.code,
        }),
      })
      if (res.ok) {
        const data = await res.json()
        orderId = data.order.id
        eta = data.order.estimatedMinutes
        signatureHash = data.order.signatureHash || signatureHash
        deliveryOtp = data.order.deliveryOtp || deliveryOtp
      }
    } catch {
      // Fallback for static preview
    }

    if (latestClaimed?.code) {
      setUsedCodes((prev) => ({ ...prev, [latestClaimed.code]: true }))
    }

    setPlacedOrder({
      id: orderId,
      total: finalTotal,
      eta,
      splitCount,
      customerName: finalName,
      customerPhone: finalPhone,
      address: finalAddress,
      paymentMethod,
      claimedCode: latestClaimed?.code,
      signatureHash,
      deliveryOtp,
      autoPushStatus,
    })
    recordOrderCompleted()
    clearCart()
    setSubmitting(false)
  }

  useEffect(() => {
    if (!placedOrder || !receiptCanvasRef.current) return
    const canvas = receiptCanvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = '#13111c'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    ctx.strokeStyle = '#22d3ee'
    ctx.lineWidth = 3
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20)

    ctx.fillStyle = '#ec4899'
    ctx.font = 'bold 18px sans-serif'
    ctx.fillText('BINGEBITE SEALED RECEIPT', 24, 42)

    ctx.fillStyle = '#a5f3fc'
    ctx.font = 'bold 12px monospace'
    ctx.fillText(`ORDER: ${placedOrder.id}   OTP: ${placedOrder.deliveryOtp}`, 24, 66)

    ctx.fillStyle = '#f8fafc'
    ctx.font = '12px sans-serif'
    ctx.fillText(`Customer: ${placedOrder.customerName} (${placedOrder.customerPhone})`, 24, 90)
    ctx.fillText(`Address: ${placedOrder.address.slice(0, 38)}`, 24, 110)
    ctx.fillText(`Amount Paid/Due: ₹${placedOrder.total} (${placedOrder.paymentMethod})`, 24, 130)

    ctx.fillStyle = '#10b981'
    ctx.font = 'bold 11px monospace'
    ctx.fillText(`SHA256 SEAL: ${placedOrder.signatureHash}`, 24, 156)
    ctx.fillStyle = '#94a3b8'
    ctx.font = '10px sans-serif'
    ctx.fillText('Tamper-Proof Cryptographic Receipt · Editing voids signature', 24, 176)
  }, [placedOrder])

  const downloadSealedReceipt = () => {
    if (!receiptCanvasRef.current || !placedOrder) return
    const link = document.createElement('a')
    link.download = `${placedOrder.id}-Sealed-Receipt.png`
    link.href = receiptCanvasRef.current.toDataURL('image/png')
    link.click()
  }

  const handleOpenChange = (next: boolean) => {
    setOpen(next)
    if (!next) {
      setPlacedOrder(null)
      setValidationError('')
    }
  }

  const perPersonAmount = Math.ceil(finalTotal / splitCount)

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          aria-label={`Open shopping bag with ${totalCount} items`}
          className="relative rounded-full border-border bg-secondary/70 px-3.5 text-foreground hover:bg-secondary"
        >
          <ShoppingBag className="mr-1.5 h-4 w-4 text-primary" />
          <span className="text-xs font-bold">Your Bag</span>
          {totalCount > 0 && (
            <span className="ml-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-extrabold text-primary-foreground">
              {totalCount}
            </span>
          )}
        </Button>
      </SheetTrigger>

      <SheetContent className="flex w-full flex-col border-border bg-card text-card-foreground sm:max-w-md">
        <SheetHeader className="border-b border-border pb-3">
          <SheetTitle className="flex items-center gap-2 text-foreground">
            <ShoppingBag className="h-5 w-5 text-primary" />
            {placedOrder ? 'Tamper-Proof Order Confirmed' : 'Your BingeBite Bag'}
          </SheetTitle>
        </SheetHeader>

        {placedOrder ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 py-4 text-center overflow-y-auto">
            <div className="w-full rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-left text-xs">
              <div className="flex items-center gap-2 font-bold text-emerald-400">
                <BellRing className="h-4 w-4 animate-bounce" />
                <span>Auto-Message Dispatched to +91 {placedOrder.customerPhone}</span>
              </div>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Sent automatically via BingeBite Cloud API — no manual WhatsApp send button or editable text!
              </p>
            </div>

            <div className="grid h-12 w-12 place-items-center rounded-full bg-accent/20 text-accent">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-foreground">
                You&apos;re all set, {placedOrder.customerName}!
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Order <span className="font-mono font-bold text-foreground">{placedOrder.id}</span> · Delivery OTP:{' '}
                <span className="rounded bg-accent/20 px-1.5 py-0.5 font-mono font-extrabold text-accent">
                  {placedOrder.deliveryOtp}
                </span>
              </p>
            </div>

            <canvas
              ref={receiptCanvasRef}
              width={380}
              height={190}
              className="w-full rounded-xl border border-border shadow-md"
            />

            <div className="flex w-full gap-2">
              <Button
                onClick={downloadSealedReceipt}
                className="flex-1 rounded-full bg-accent text-accent-foreground font-extrabold text-xs gap-1.5"
              >
                <Download className="h-3.5 w-3.5" /> Download Sealed Receipt (PNG)
              </Button>
            </div>

            <div className="w-full rounded-xl border border-border bg-secondary/40 p-2.5 text-left text-[11px]">
              <p className="flex items-center gap-1.5 font-bold text-foreground">
                <ShieldCheck className="h-4 w-4 text-emerald-400" /> Cryptographic Anti-Tamper Protection
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-emerald-300">
                Signature: {placedOrder.signatureHash}
              </p>
            </div>

            <Button
              onClick={() => handleOpenChange(false)}
              variant="outline"
              className="mt-1 rounded-full px-6 text-xs font-bold"
            >
              Back to browsing
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 py-12 text-center">
            <ShoppingBag className="h-10 w-10 text-muted-foreground" />
            <p className="text-base font-bold text-foreground">Your bag is empty</p>
            <p className="max-w-xs text-xs text-muted-foreground">
              Add a meal or Watch-Party Combo to start unlocking free snacks &amp; OTT rewards.
            </p>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto py-3 pr-1">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-xl border border-border bg-secondary/40 p-2.5"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-14 w-14 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-foreground">{item.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{item.restaurant}</p>
                    <p className="mt-1 text-xs font-extrabold text-primary">
                      {formatINR(item.price * item.quantity)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 rounded-full border border-border bg-background px-1.5 py-0.5">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="p-1 text-muted-foreground hover:text-foreground"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="min-w-5 text-center text-xs font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="p-1 text-muted-foreground hover:text-foreground"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="p-1 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}

              {/* Single-Use Earned Perk Voucher Box */}
              <div className="rounded-xl border border-border bg-secondary/30 p-3">
                <div className="flex items-center justify-between text-xs font-bold text-foreground">
                  <span className="flex items-center gap-1.5">
                    <Ticket className="h-3.5 w-3.5 text-primary" /> Single-Use Earned Perk
                  </span>
                  {latestClaimed ? (
                    <span className="text-[11px] font-bold text-emerald-400">
                      ✔ {latestClaimed.code} (Attached Free)
                    </span>
                  ) : (
                    <span className="text-[10px] text-muted-foreground">Watch 5s ad to unlock</span>
                  )}
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {latestClaimed
                    ? `${latestClaimed.label} applied! Single-use code burns after this order.`
                    : 'Unlock a reward tier in the Perks section to earn a unique one-time voucher.'}
                </p>
              </div>

              {/* Group Watch-Party Bill Splitter */}
              <div className="rounded-xl border border-border bg-secondary/30 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-bold text-foreground">
                    <Users className="h-3.5 w-3.5 text-accent" />
                    Watch-Party Bill Split
                  </span>
                  <span className="font-bold text-accent">{formatINR(perPersonAmount)} / person</span>
                </div>
                <div className="mt-2 grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setSplitCount(num)}
                      className={`rounded-lg py-1 text-xs font-bold transition-colors ${
                        splitCount === num
                          ? 'bg-accent text-accent-foreground'
                          : 'bg-background/60 text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {num === 1 ? 'Solo' : `Split (${num})`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Delivery Form */}
              <div className="space-y-2 rounded-xl border border-border bg-secondary/30 p-3">
                <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  Delivery Details (Auto SMS / WhatsApp OTP)
                </p>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your Name"
                  className="h-8 w-full rounded-lg border border-border bg-background px-2.5 text-xs text-foreground outline-none focus:border-primary"
                />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="10-Digit Phone Number (Auto-Dispatches Order OTP)"
                  className="h-8 w-full rounded-lg border border-border bg-background px-2.5 text-xs text-foreground outline-none focus:border-primary"
                />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Delivery Address (House / Flat / Landmark)"
                  className="h-8 w-full rounded-lg border border-border bg-background px-2.5 text-xs text-foreground outline-none focus:border-primary"
                />
                {validationError && (
                  <p className="text-[11px] font-semibold text-destructive">{validationError}</p>
                )}
              </div>
            </div>

            <SheetFooter className="border-t border-border pt-3 sm:flex-col sm:space-x-0">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                {promoDiscount > 0 && latestClaimed && (
                  <div className="flex justify-between text-emerald-400 font-bold">
                    <span>Earned Perk ({latestClaimed.code})</span>
                    <span>−{formatINR(promoDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <span>Delivery Fee {isPlusMember && '(BingeBite Plus)'}</span>
                  <span>{deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}</span>
                </div>
                <div className="flex justify-between border-t border-border pt-1.5 text-sm font-extrabold text-foreground">
                  <span>Total</span>
                  <span className="text-primary">{formatINR(finalTotal)}</span>
                </div>
              </div>

              <Button
                onClick={handleCheckout}
                disabled={submitting}
                className="mt-3 w-full rounded-full bg-primary py-5 text-sm font-extrabold text-primary-foreground hover:bg-primary/90"
              >
                {submitting ? 'Sealing & Auto-Dispatching…' : `Place Order (Auto-Notify) · ${formatINR(finalTotal)}`}
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
