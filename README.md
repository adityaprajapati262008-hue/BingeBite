# BingeBite MVP — Greater Noida Campus Pilot (NIET & Galgotias) + Global Demo

BingeBite is a Food Delivery + OTT & Free Snack Rewards platform built for college hostels and young professionals.

## What's New in This Upgraded Version (v2.0)

1. **🇮🇳 Greater Noida Pilot (`₹`) vs 🇺🇸 US / YC Global Demo (`$`) Switcher**:
   - Default mode is tailored for **NIET, Galgotias College/University, Knowledge Park II/III, Alpha-1, and Jagat Farm** in INR (`₹`).
   - One click in the top navigation switches the entire app to **US / Y Combinator Demo Mode (`$`)** for global investor pitches.
2. **Interactive Category & Search Filtering**:
   - Filter between **Watch-Party Combos, Pizza, Burgers & Cravings, and Healthy Bowls**, or use the live search bar.
   - Added Binge-Pairing tags (*"Pairs with: IPL / Breaking Bad / Anime"*) and Phase-1 *"Cafe Self-Delivery · 20-25 min"* badges.
3. **Hybrid Student Rewards (Solving the OTT Piracy & Discount Problem)**:
   - **Tier 1 (₹149+)**: Free 250ml Chilled Coke/Fries on this order + 3-Day OTT Pass
   - **Tier 2 (₹299+)**: Flat ₹50 Watch-Party Cashback + Free Delivery + 1-Week OTT Pass
   - **Tier 3 (₹499+)**: Free Choco Lava Cake + 1-Month OTT / ₹150 BookMyShow Movie Voucher
   - **Weekly Binge Streak Tracker (2/3 Orders)**: Gamified retention bar encouraging 3 orders/week.
   - **Auto-Sync to Cart**: Claimed reward codes automatically attach to the student's cart and WhatsApp order receipt.
4. **Hostel Watch-Party Bill Splitter & Live WhatsApp Order Dispatch (`wa.me`)**:
   - Split the cart bill between **1, 2, 3, or 4 hostel friends** with real-time per-person calculation.
   - Captures **Student Name, WhatsApp Number, Campus/Hostel Drop Point (NIET / Galgotias / KP-II / KP-III / Alpha-1), and Payment Mode (UPI on Delivery / COD)**.
   - Zero-cost backend hack: Generates a formatted WhatsApp order receipt (`https://wa.me/...`) ready to send directly to the founder or partner cafe!
5. **Partner Cafe Onboarding Modal (Phase-1 Asset-Light Model)**:
   - Explains the 5–10% commission, zero-fleet self-delivery model, and FSSAI compliance for local Greater Noida cafe owners.

## How to Run Locally or Deploy on Vercel

1. **Install dependencies**:
   ```bash
   pnpm install
   # or: npm install
   ```
2. **Run development server**:
   ```bash
   pnpm dev
   # or: npm run dev
   ```
3. **Optional Environment Variable (`.env.local`)**:
   - Add `TMDB_API_KEY=your_tmdb_key` in Vercel Environment Variables (or `.env.local`).
   - Even if `TMDB_API_KEY` is not set, the app now includes a built-in fallback catalogue of trending movies, anime, and series with working YouTube trailers so it never crashes!
