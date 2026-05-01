// ============================================================
// 共享类型定义
// ============================================================

// 标准化的 8 档交易信号
export type SignalAction =
  | 'BUY_STRONG'
  | 'BUY'
  | 'BUY_SMALL'
  | 'HOLD'
  | 'WAIT'
  | 'SELL'
  | 'SELL_STRONG'
  | 'AVOID'

export interface DivinationSignal {
  action: SignalAction
  explanation: string
  future_action?: SignalAction
  future_explanation?: string
}

// 占卜方式
export type DivinationMethod =
  | '小六壬'
  | '大六壬'
  | '梅花易数'
  | '塔罗'
  | '八字流年'

// 通用占卜结果
export interface BaseDivinationResult {
  method: DivinationMethod
  timestamp: string
  question: string
  signal: DivinationSignal
}

// 账户
export interface Account {
  id: string
  name: string
  initial_cash: number
  cash: number
  created_at: string
  risk_config: RiskRule
}

export interface AccountSummary extends Account {
  positions_value: number
  total_value: number
  pnl: number
  pnl_percent: number
  positions_count: number
}

export interface RiskRule {
  max_position_pct: number      // 单笔仓位上限 (0-1)
  max_daily_loss_pct: number    // 单日亏损熔断 (0-1)
  max_drawdown_pct: number      // 最大回撤熔断 (0-1)
  max_single_trade_value: number // 单笔金额上限 (0=无限制)
  allowed_symbols: string[]     // 标的白名单 (空=不限)
  allow_short: boolean          // 是否允许做空
}

export const DEFAULT_RISK: RiskRule = {
  max_position_pct: 0.20,
  max_daily_loss_pct: 0.05,
  max_drawdown_pct: 0.15,
  max_single_trade_value: 0,
  allowed_symbols: [],
  allow_short: false,
}

// 持仓
export interface Position {
  account_id: string
  symbol: string
  quantity: number
  avg_cost: number
}

export interface PositionWithMarket extends Position {
  current_price: number
  market_value: number
  unrealized_pnl: number
  unrealized_pnl_percent: number
}

// 订单
export interface Order {
  id: string
  account_id: string
  symbol: string
  side: 'BUY' | 'SELL'
  type: 'MARKET' | 'LIMIT'
  quantity: number
  limit_price?: number
  status: 'FILLED' | 'REJECTED' | 'PENDING'
  fill_price?: number
  fill_time?: string
  signal_id?: string
  note?: string
  reject_reason?: string
  created_at: string
}

// 行情
export interface Quote {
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

// 占卜日志
export interface DivinationLog {
  id: string
  account_id: string
  method: DivinationMethod
  question: string
  symbol?: string
  result: any  // 完整结果 JSON
  signal_action: SignalAction
  created_at: string
}

// PnL 快照
export interface PnLSnapshot {
  account_id: string
  cash: number
  positions_value: number
  total_value: number
  created_at: string
}
