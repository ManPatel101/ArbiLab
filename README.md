# ArbiLab — Arbitrum & Web3 Explorer

A 4-page educational website built for the **Arbitrum Builder Pods Assignment (LamprosDAO)**. ArbiLab explains why Arbitrum and Layer 2 scaling matter, breaks down core Web3 concepts side-by-side, tracks live crypto prices, and lets you actually mine a simulated blockchain in your browser — all in one cohesive React app.

**Theme chosen:** Arbitrum / Layer 2 Overview

---

## 🚀 Live Demo / Repo

- GitHub: https://github.com/manpatel101
- Built by **Man Patel**

---

## 📄 Pages

### 1. Home / Landing (`/`)
A single-theme landing page built entirely around **Arbitrum & Layer 2 scaling**. Covers:
- Why Ethereum needed Layer 2 (≈15 TPS, $50–$200 gas spikes on mainnet)
- What Arbitrum is and how Optimistic Rollups work (off-chain execution → batched on-chain settlement → fraud-proof window)
- Real-world benefits over mainnet (10–100× lower fees, ~40,000 TPS, full EVM compatibility, Ethereum-level security)
- Animated network-grid hero, animated stat counters, a "How It Works" step list, and a benefits/features grid

### 2. Concepts (`/concepts`)
An educational reference page presenting four core Web3 concepts as expandable, searchable comparison cards (not paragraphs):
- **Web2 vs Web3**
- **Ethereum vs Bitcoin**
- **Public Key vs Private Key**
- **Blockchain vs Traditional Databases**

Each card includes a comparison table, advantages, real-world use cases, and a "Did You Know?" fact. Includes search, category filters, and a learning-progress ring that tracks which cards you've explored.

### 3. Live Prices (`/live-prices`)
A real-time cryptocurrency dashboard powered by the **CoinGecko public API** (no API key required):
- Live prices + 24h % change for **BTC, ETH, ARB, SOL, and POL (MATIC)**
- Green/red arrows for positive/negative 24h change
- Manual **Refresh** button
- Click any coin to load its interactive 24-hour price chart (via Recharts), with loading skeletons and error/retry states

### 4. Block Simulator (`/simulator`)
An interactive, pure-JavaScript Proof-of-Work simulator using the browser's native **Web Crypto API (SHA-256)**:
- A 4-block chain, each block with editable transaction data, a Previous Hash field, a Nonce, and a Mine button
- Mining increments the nonce until the hash starts with the selected difficulty prefix (`0`, `00`, or `000`)
- Live mining stats (attempts, time, hashes/sec) and a "Validate Chain" check
- **The core insight:** editing any block's data invalidates that block and cascades invalidity to every block after it — demonstrating blockchain immutability
- A simulated transaction pool (mempool) lets you pick pending transactions to include in the next block

---

## 🧭 Navigation & Structure

All four pages share a single persistent Navbar (with the active route highlighted) and Footer, built with **React Router**, so you can move between Home, Concepts, Live Prices, and Block Simulator without touching the URL bar. Styling (fonts, color palette, spacing) is consistent across all pages via shared `global.css` and CSS variables.

---

## 🛠 Tech Stack

- **React 19** + **Vite** — app shell and dev/build tooling
- **React Router v7** — client-side routing/navigation across the 4 pages
- **Recharts** — 24-hour price area chart on the Live Prices page
- **CoinGecko Public API** — live price + market chart data
- **Web Crypto API (SHA-256)** — real hashing in the Block Simulator
- **CSS Modules** — scoped component styling
- Plain JavaScript (no blockchain libraries) for the mining logic

---

## 💻 How to Install & Run Locally

**Prerequisites:** Node.js (v18+) and npm installed.

```bash
# 1. Clone the repository
git clone https://github.com/manpatel101/arbitrum-explorer.git
cd arbitrum-explorer

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

The app will be available at `http://localhost:5173` (Vite's default port).

Other available scripts:

```bash
npm run build     # Production build (output in /dist)
npm run preview   # Preview the production build locally
npm run lint       # Run oxlint
```

---

## ⚠️ Known Issues / Things to Improve

- The Live Prices page depends on the public CoinGecko API, which is rate-limited and occasionally throttles rapid refreshes — a brief retry/backoff message appears if a request fails.
- No mini-sparkline indicators on the price cards yet (only on the expanded chart) — listed as an optional enhancement.
- No coin search bar on the Live Prices page yet — currently limited to the 5 preset coins (BTC, ETH, ARB, SOL, POL).
- The Block Simulator mining loop runs on the main thread (yielding periodically); a Web Worker would let mining run fully async without any UI throttling at higher difficulties.
- No automated tests yet — would add component/unit tests for the hashing and chain-validation logic.

---

## 🙋 Author

**Man Patel** — GitHub: [manpatel101](https://github.com/manpatel101)
Built as part of the **Arbitrum Builder Pods** program by LamprosDAO.
