// ============================================================
// Netlify Function: /api/quote
// 行情数据代理 - API key 在服务端，不暴露给前端
// 支持三种数据源：mock（默认，无需 key）/ polygon / finnhub
// ============================================================

import type { Handler, HandlerEvent, HandlerContext, HandlerResponse } from '@netlify/functions'

interface Quote {
  symbol: string
  price: number
  previous_close: number
  change: number
  change_percent: number
  volume?: number
  high?: number | null
  low?: number | null
  open?: number | null
  timestamp: string
  source: 'mock' | 'polygon' | 'finnhub'
}

// 25 个常见标的的基础价格（用于 mock）
const MOCK_BASE_PRICES: Record<string, number> = {
  AAPL: 195, MSFT: 425, GOOGL: 175, AMZN: 185, META: 510,
  NVDA: 880, AMD: 165, INTC: 35, TSM: 145, AVGO: 1380,
  SPY: 525, QQQ: 445, DIA: 395, IWM: 205,
  VOO: 480, VTI: 260, ARKK: 50, GLD: 215, TLT: 95,
  JPM: 200, V: 280, 'BRK.B': 415,
  WMT: 78, PG: 165, JNJ: 152, NFLX: 645, TSLA: 195,
}

/**
 * Mock 价格生成器：用多周期正弦波构造确定性的"实时价格"
 * 给定 symbol 和当前时间，会生成稳定但缓慢波动的价格
 */
function mockQuote(symbol: string): Quote {
  const upper = symbol.toUpperCase()
  const base = MOCK_BASE_PRICES[upper] || 100

  // 用 symbol 字符串生成一个稳定的种子
  let seed = 0
  for (let i = 0; i < upper.length; i++) seed = ((seed << 5) - seed + upper.charCodeAt(i)) | 0

  const now = Date.now() / 1000
  const dayPhase = Math.sin(now / 86400 + (seed % 100) / 10) * 0.015
  const hourPhase = Math.sin(now / 3600 + (seed % 50) / 5) * 0.008
  const minPhase = Math.sin(now / 600 + seed) * 0.003

  const price = base * (1 + dayPhase + hourPhase + minPhase)
  const previousClose = base * (1 + Math.sin(now / 86400 - 1 + (seed % 100) / 10) * 0.015)
  const change = price - previousClose
  const changePct = (change / previousClose) * 100

  return {
    symbol: upper,
    price: round2(price),
    previous_close: round2(previousClose),
    change: round2(change),
    change_percent: round3(changePct),
    volume: Math.floor(1_000_000 + Math.abs(seed) % 5_000_000),
    high: round2(price * 1.005),
    low: round2(price * 0.995),
    open: round2(previousClose * 1.001),
    timestamp: new Date().toISOString(),
    source: 'mock',
  }
}

async function polygonQuote(symbol: string, apiKey: string): Promise<Quote> {
  const upper = symbol.toUpperCase()
  // Polygon: previous close
  const prevRes = await fetch(
    `https://api.polygon.io/v2/aggs/ticker/${upper}/prev?adjusted=true&apiKey=${apiKey}`
  )
  if (!prevRes.ok) throw new Error(`Polygon prev failed: ${prevRes.status}`)
  const prev: any = await prevRes.json()
  const prevClose = prev.results?.[0]?.c || 0
  const open = prev.results?.[0]?.o ?? null
  const high = prev.results?.[0]?.h ?? null
  const low = prev.results?.[0]?.l ?? null
  const volume = prev.results?.[0]?.v

  // Last trade
  const lastRes = await fetch(
    `https://api.polygon.io/v2/last/trade/${upper}?apiKey=${apiKey}`
  )
  if (!lastRes.ok) throw new Error(`Polygon last failed: ${lastRes.status}`)
  const last: any = await lastRes.json()
  const price = last.results?.p || prevClose

  const change = price - prevClose
  const changePct = prevClose ? (change / prevClose) * 100 : 0

  return {
    symbol: upper,
    price: round2(price),
    previous_close: round2(prevClose),
    change: round2(change),
    change_percent: round3(changePct),
    volume,
    high: high ? round2(high) : null,
    low: low ? round2(low) : null,
    open: open ? round2(open) : null,
    timestamp: new Date().toISOString(),
    source: 'polygon',
  }
}

async function finnhubQuote(symbol: string, apiKey: string): Promise<Quote> {
  const upper = symbol.toUpperCase()
  const res = await fetch(`https://finnhub.io/api/v1/quote?symbol=${upper}&token=${apiKey}`)
  if (!res.ok) throw new Error(`Finnhub failed: ${res.status}`)
  const j: any = await res.json()
  // Finnhub: c=current, pc=prev close, h/l/o, dp=change percent
  const price = j.c || 0
  const prevClose = j.pc || 0
  const change = price - prevClose
  const changePct = j.dp ?? (prevClose ? (change / prevClose) * 100 : 0)

  return {
    symbol: upper,
    price: round2(price),
    previous_close: round2(prevClose),
    change: round2(change),
    change_percent: round3(changePct),
    high: j.h ? round2(j.h) : null,
    low: j.l ? round2(j.l) : null,
    open: j.o ? round2(j.o) : null,
    timestamp: new Date().toISOString(),
    source: 'finnhub',
  }
}

function round2(n: number): number { return Math.round(n * 100) / 100 }
function round3(n: number): number { return Math.round(n * 1000) / 1000 }

export const handler: Handler = async (event: HandlerEvent, _ctx: HandlerContext): Promise<HandlerResponse> => {
  const symbol = event.queryStringParameters?.symbol
  if (!symbol) {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Missing required parameter: symbol' }),
    }
  }

  // 选择数据源（Netlify 环境变量）
  const provider = (process.env.DATA_PROVIDER || 'mock').toLowerCase()
  const polygonKey = process.env.POLYGON_API_KEY
  const finnhubKey = process.env.FINNHUB_API_KEY

  try {
    let quote: Quote

    if (provider === 'polygon' && polygonKey) {
      quote = await polygonQuote(symbol, polygonKey)
    } else if (provider === 'finnhub' && finnhubKey) {
      quote = await finnhubQuote(symbol, finnhubKey)
    } else {
      // 默认 mock —— 没配 API key 时也能用
      quote = mockQuote(symbol)
    }

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=15',
      },
      body: JSON.stringify(quote),
    }
  } catch (e: any) {
    // 真实数据源出错 —— 降级到 mock 而不是 500，体验更好
    console.error('Quote provider error, falling back to mock:', e?.message)
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...mockQuote(symbol), source: 'mock' as const }),
    }
  }
}
