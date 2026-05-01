// ============================================================
// 占卜信号 → 交易动作映射
// ============================================================

import type { SignalAction } from '../types'

export interface SignalDefinition {
  level: number
  label: string
  color: string
  suggested_position_pct: number
  action_type: 'BUY' | 'SELL' | 'NONE'
  description: string
}

export const SIGNAL_DEFINITIONS: Record<SignalAction, SignalDefinition> = {
  BUY_STRONG: {
    level: 5, label: '强烈买入', color: '#4ade80',
    suggested_position_pct: 0.15, action_type: 'BUY',
    description: '占卜结果极为有利，可重仓建仓',
  },
  BUY: {
    level: 4, label: '买入', color: '#84cc16',
    suggested_position_pct: 0.08, action_type: 'BUY',
    description: '信号有利，可正常建仓',
  },
  BUY_SMALL: {
    level: 3, label: '小仓位试探', color: '#a3a635',
    suggested_position_pct: 0.03, action_type: 'BUY',
    description: '信号偏向有利但不强，小仓位试探',
  },
  HOLD: {
    level: 2, label: '持有', color: '#a3a3a3',
    suggested_position_pct: 0, action_type: 'NONE',
    description: '保持现状，不开新仓也不减仓',
  },
  WAIT: {
    level: 1, label: '观望', color: '#94a3b8',
    suggested_position_pct: 0, action_type: 'NONE',
    description: '信号不明朗，等待更清晰的信号再行动',
  },
  SELL: {
    level: -1, label: '卖出/减仓', color: '#f97316',
    suggested_position_pct: -0.5, action_type: 'SELL',
    description: '信号转向不利，建议减仓',
  },
  SELL_STRONG: {
    level: -2, label: '强烈卖出/清仓', color: '#dc2626',
    suggested_position_pct: -1.0, action_type: 'SELL',
    description: '信号极为不利，建议清仓',
  },
  AVOID: {
    level: -3, label: '回避', color: '#7f1d1d',
    suggested_position_pct: 0, action_type: 'NONE',
    description: '今日整体不利，避免任何操作',
  },
}

export interface ActionSuggestion {
  signal: SignalAction
  label: string
  level: number
  color: string
  description: string
  action_type: 'BUY' | 'SELL' | 'NONE'
  suggested_quantity: number
  suggested_value: number
  suggested_position_pct: number
  current_price: number
}

export function signalToAction(
  signal: SignalAction,
  accountTotal: number,
  currentPrice: number,
  currentQuantity = 0
): ActionSuggestion {
  const def = SIGNAL_DEFINITIONS[signal] || SIGNAL_DEFINITIONS.WAIT
  let qty = 0, val = 0

  if (def.action_type === 'BUY') {
    val = accountTotal * def.suggested_position_pct
    if (currentPrice > 0) {
      qty = Math.floor(val / currentPrice)
      val = qty * currentPrice
    }
  } else if (def.action_type === 'SELL' && currentQuantity > 0) {
    const ratio = Math.abs(def.suggested_position_pct)
    qty = Math.floor(currentQuantity * ratio)
    val = qty * currentPrice
  }

  return {
    signal,
    label: def.label,
    level: def.level,
    color: def.color,
    description: def.description,
    action_type: def.action_type,
    suggested_quantity: qty,
    suggested_value: Math.round(val * 100) / 100,
    suggested_position_pct: def.suggested_position_pct,
    current_price: currentPrice,
  }
}

export interface AggregatedSignal {
  signal: SignalAction
  score: number
  total: number
  count: number
  breakdown: Array<{ signal: SignalAction; level: number; label: string }>
}

export function aggregateSignals(signals: SignalAction[]): AggregatedSignal {
  if (signals.length === 0) {
    return { signal: 'WAIT', score: 0, total: 0, count: 0, breakdown: [] }
  }

  const breakdown = signals.map(s => {
    const d = SIGNAL_DEFINITIONS[s] || SIGNAL_DEFINITIONS.WAIT
    return { signal: s, level: d.level, label: d.label }
  })
  const total = breakdown.reduce((sum, b) => sum + b.level, 0)
  const avg = total / signals.length

  let agg: SignalAction
  if (avg >= 4) agg = 'BUY_STRONG'
  else if (avg >= 2) agg = 'BUY'
  else if (avg >= 0.5) agg = 'BUY_SMALL'
  else if (avg >= -0.5) agg = 'HOLD'
  else if (avg >= -1.5) agg = avg > -1 ? 'WAIT' : 'SELL'
  else if (avg >= -2.5) agg = 'SELL_STRONG'
  else agg = 'AVOID'

  return {
    signal: agg,
    score: Math.round(avg * 100) / 100,
    total,
    count: signals.length,
    breakdown,
  }
}
