// ============================================================
// 行情接入 - 通过 Netlify Function 代理（API key 不暴露给前端）
// ============================================================

import type { Quote } from '../types'

const cache = new Map<string, { ts: number; data: Quote }>()
const CACHE_TTL = 30_000 // 30s

// 推荐观察列表
export const WATCHLIST: Record<string, string[]> = {
  科技: ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'META', 'NVDA'],
  半导体: ['NVDA', 'AMD', 'INTC', 'TSM', 'AVGO'],
  ETF大盘: ['SPY', 'QQQ', 'DIA', 'IWM'],
  ETF行业: ['VOO', 'VTI', 'ARKK', 'GLD', 'TLT'],
  金融: ['JPM', 'V', 'BRK.B'],
  消费: ['WMT', 'PG', 'JNJ', 'NFLX', 'TSLA'],
}

export async function getQuote(symbol: string): Promise<Quote> {
  const upper = symbol.toUpperCase()
  const cached = cache.get(upper)
  if (cached && Date.now() - cached.ts < CACHE_TTL) {
    return cached.data
  }

  const res = await fetch(`/api/quote?symbol=${encodeURIComponent(upper)}`)
  if (!res.ok) throw new Error(`Failed to fetch quote: ${res.status}`)
  const data = await res.json() as Quote

  cache.set(upper, { ts: Date.now(), data })
  return data
}

export async function getQuotes(symbols: string[]): Promise<Quote[]> {
  return Promise.all(symbols.map(s => getQuote(s)))
}

export async function getWatchlist(): Promise<Record<string, Quote[]>> {
  const result: Record<string, Quote[]> = {}
  for (const [category, symbols] of Object.entries(WATCHLIST)) {
    result[category] = await getQuotes(symbols)
  }
  return result
}
