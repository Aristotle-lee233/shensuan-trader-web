// ============================================================
// 风控模块 - 硬性规则，不可绕过
// ============================================================

import type { Account, AccountSummary, PositionWithMarket, RiskRule } from '../types'

export class RiskViolation extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'RiskViolation'
  }
}

export function checkRiskPreTrade(
  account: AccountSummary,
  positions: PositionWithMarket[],
  symbol: string,
  side: 'BUY' | 'SELL',
  quantity: number,
  price: number,
  rule: RiskRule
): void {
  symbol = symbol.toUpperCase()
  const tradeValue = price * quantity

  // 1. 标的白名单
  if (rule.allowed_symbols && rule.allowed_symbols.length > 0) {
    const allowed = rule.allowed_symbols.map(s => s.toUpperCase())
    if (!allowed.includes(symbol)) {
      throw new RiskViolation(`标的 ${symbol} 不在白名单中`)
    }
  }

  // 2. 单笔交易金额上限
  if (rule.max_single_trade_value > 0 && tradeValue > rule.max_single_trade_value) {
    throw new RiskViolation(`单笔金额 $${tradeValue.toFixed(2)} 超过上限 $${rule.max_single_trade_value}`)
  }

  if (side === 'BUY') {
    // 3. 现金充足
    if (tradeValue > account.cash) {
      throw new RiskViolation(`现金不足：需要 $${tradeValue.toFixed(2)}，可用 $${account.cash.toFixed(2)}`)
    }

    // 4. 单笔仓位上限
    const existingValue = positions
      .filter(p => p.symbol === symbol)
      .reduce((sum, p) => sum + p.market_value, 0)
    const newPositionValue = existingValue + tradeValue
    const totalAfter = account.total_value
    const positionPct = totalAfter ? newPositionValue / totalAfter : 0

    if (positionPct > rule.max_position_pct) {
      throw new RiskViolation(
        `${symbol} 仓位将达 ${(positionPct * 100).toFixed(1)}%，超过上限 ${(rule.max_position_pct * 100).toFixed(0)}%`
      )
    }

    // 5. 单日亏损 / 最大回撤熔断
    const lossPct = account.initial_cash ? -account.pnl / account.initial_cash : 0
    if (lossPct > rule.max_daily_loss_pct) {
      throw new RiskViolation(
        `账户已亏损 ${(lossPct * 100).toFixed(1)}%，超过单日熔断阈值 ${(rule.max_daily_loss_pct * 100).toFixed(0)}%`
      )
    }
    if (lossPct > rule.max_drawdown_pct) {
      throw new RiskViolation(
        `账户回撤已达 ${(lossPct * 100).toFixed(1)}%，超过最大回撤 ${(rule.max_drawdown_pct * 100).toFixed(0)}%`
      )
    }
  } else {
    // 6. SELL: 持仓数量
    const existing = positions.find(p => p.symbol === symbol)
    if (!existing) {
      if (!rule.allow_short) throw new RiskViolation(`无 ${symbol} 持仓，且未启用做空`)
    } else if (existing.quantity < quantity && !rule.allow_short) {
      throw new RiskViolation(`持仓不足：${symbol} 仅持有 ${existing.quantity} 股`)
    }
  }
}
