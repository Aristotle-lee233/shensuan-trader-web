// ============================================================
// 塔罗牌占卜算法
// ============================================================

import { FULL_DECK, SPREADS, type TarotCard, type TarotSignal } from './tarotData'
import type { SignalAction } from '../types'

// 简单的种子化随机：mulberry32
function mulberry32(seed: number) {
  return function () {
    seed |= 0
    seed = (seed + 0x6D2B79F5) | 0
    let t = seed
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface DrawnCard extends TarotCard {
  is_reversed: boolean
  current_meaning: string
  current_signal: TarotSignal
}

function drawCards(numCards: number, seed: number): DrawnCard[] {
  const rng = mulberry32(seed)
  const indices = Array.from({ length: FULL_DECK.length }, (_, i) => i)

  // Fisher-Yates shuffle
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[indices[i], indices[j]] = [indices[j], indices[i]]
  }

  return indices.slice(0, numCards).map(idx => {
    const card = FULL_DECK[idx]
    const isReversed = rng() < 0.5
    return {
      ...card,
      is_reversed: isReversed,
      current_meaning: isReversed ? card.reversed : card.upright,
      current_signal: isReversed ? card.trade_reversed : card.trade_upright,
    }
  })
}

export type SpreadType = 'single' | 'three_card' | 'trade_decision' | 'celtic_cross'

export interface TarotReading {
  position: string
  card_id: string
  card_name: string
  is_reversed: boolean
  orientation: '正位' | '逆位'
  keywords: string[]
  meaning: string
  trade_signal: TarotSignal
  element: string
}

export interface TarotResult {
  method: '塔罗'
  timestamp: string
  question: string
  spread: {
    type: SpreadType
    name: string
    description: string
  }
  readings: TarotReading[]
  signal: {
    action: SignalAction
    explanation: string
    future_action?: SignalAction
    future_explanation?: string
  }
}

/**
 * 字符串简单哈希 → 32 位整数
 */
function hashString(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h) + s.charCodeAt(i)
    h |= 0
  }
  return h
}

export function divine(
  spreadType: SpreadType = 'trade_decision',
  question = '',
  dt: Date = new Date()
): TarotResult {
  const seed = (dt.getTime() & 0xffffffff) ^ (hashString(question) & 0xffffffff)

  const spread = SPREADS[spreadType]
  if (!spread) throw new Error(`Unknown spread type: ${spreadType}`)

  const cards = drawCards(spread.positions.length, seed)

  const readings: TarotReading[] = spread.positions.map((pos, i) => {
    const c = cards[i]
    return {
      position: pos,
      card_id: c.id,
      card_name: c.name,
      is_reversed: c.is_reversed,
      orientation: c.is_reversed ? '逆位' : '正位',
      keywords: c.keywords,
      meaning: c.current_meaning,
      trade_signal: c.current_signal,
      element: c.element || '',
    }
  })

  const signals = cards.map(c => c.current_signal)

  // 综合信号选取
  let primary: TarotSignal, future: TarotSignal | undefined
  if (spreadType === 'single') {
    primary = signals[0]
  } else if (spreadType === 'three_card') {
    primary = signals[1]
    future = signals[2]
  } else if (spreadType === 'trade_decision') {
    primary = signals[3]  // 应对策略
    future = signals[4]   // 可能结果
  } else {
    primary = signals[9]  // 凯尔特十字 最终结果
    future = signals[5]
  }

  return {
    method: '塔罗',
    timestamp: dt.toISOString(),
    question,
    spread: {
      type: spreadType,
      name: spread.name,
      description: spread.description,
    },
    readings,
    signal: {
      action: primary.signal,
      explanation: primary.note,
      ...(future && { future_action: future.signal, future_explanation: future.note }),
    },
  }
}
