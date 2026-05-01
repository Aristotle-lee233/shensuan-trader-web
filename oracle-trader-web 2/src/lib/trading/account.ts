// ============================================================
// 账户、订单、PnL 核心逻辑
// ============================================================

import { storage } from '../storage/local'
import { checkRiskPreTrade, RiskViolation } from './risk'
import { getQuote } from './marketData'
import { DEFAULT_RISK } from '../types'
import type {
  Account, AccountSummary, Position, PositionWithMarket,
  Order, RiskRule, DivinationLog, PnLSnapshot,
  SignalAction, DivinationMethod,
} from '../types'

function shortId(): string {
  return Math.random().toString(36).slice(2, 10)
}

// ============================================================
// Account
// ============================================================

export async function createAccount(
  name: string,
  initialCash: number,
  riskConfig?: Partial<RiskRule>
): Promise<AccountSummary> {
  if (initialCash <= 0) throw new Error('初始资金必须大于 0')

  const account: Account = {
    id: shortId(),
    name,
    initial_cash: initialCash,
    cash: initialCash,
    created_at: new Date().toISOString(),
    risk_config: { ...DEFAULT_RISK, ...riskConfig },
  }

  await storage.saveAccount(account)
  return getAccountSummary(account.id)
}

export async function listAccounts(): Promise<AccountSummary[]> {
  const accounts = await storage.listAccounts()
  return Promise.all(accounts.map(a => buildSummary(a)))
}

export async function getAccountSummary(id: string): Promise<AccountSummary> {
  const account = await storage.getAccount(id)
  if (!account) throw new Error(`Account not found: ${id}`)
  return buildSummary(account)
}

async function buildSummary(account: Account): Promise<AccountSummary> {
  const positions = await getPositionsWithMarket(account.id)
  const positions_value = positions.reduce((sum, p) => sum + p.market_value, 0)
  const total_value = account.cash + positions_value
  const pnl = total_value - account.initial_cash
  const pnl_percent = account.initial_cash ? (pnl / account.initial_cash) * 100 : 0

  return {
    ...account,
    positions_value: round2(positions_value),
    total_value: round2(total_value),
    pnl: round2(pnl),
    pnl_percent: round3(pnl_percent),
    positions_count: positions.length,
  }
}

export async function deleteAccount(id: string): Promise<void> {
  await storage.deleteAccount(id)
}

// ============================================================
// Positions
// ============================================================

export async function getPositionsWithMarket(accountId: string): Promise<PositionWithMarket[]> {
  const positions = await storage.getPositions(accountId)
  return Promise.all(positions.filter(p => p.quantity > 0).map(async p => {
    let currentPrice = p.avg_cost
    try {
      const q = await getQuote(p.symbol)
      currentPrice = q.price
    } catch { /* 网络失败时回落到成本价 */ }

    const market_value = p.quantity * currentPrice
    const cost_basis = p.quantity * p.avg_cost
    const unrealized_pnl = market_value - cost_basis
    const unrealized_pnl_percent = cost_basis ? (unrealized_pnl / cost_basis) * 100 : 0

    return {
      ...p,
      current_price: round2(currentPrice),
      market_value: round2(market_value),
      unrealized_pnl: round2(unrealized_pnl),
      unrealized_pnl_percent: round3(unrealized_pnl_percent),
    }
  }))
}

// ============================================================
// Orders
// ============================================================

export interface PlaceOrderInput {
  symbol: string
  side: 'BUY' | 'SELL'
  quantity: number
  type?: 'MARKET' | 'LIMIT'
  limit_price?: number
  signal_id?: string
  note?: string
}

export interface PlaceOrderResult {
  status: 'FILLED' | 'REJECTED'
  order_id: string
  reason?: string
  symbol?: string
  side?: string
  quantity?: number
  fill_price?: number
  fill_time?: string
  total?: number
}

export async function placeOrder(accountId: string, input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const symbol = input.symbol.toUpperCase()
  const side = input.side
  const quantity = input.quantity
  const type = input.type || 'MARKET'

  if (quantity <= 0) throw new Error('数量必须大于 0')

  const account = await getAccountSummary(accountId)
  const positions = await getPositionsWithMarket(accountId)

  // 取价
  const quote = await getQuote(symbol)
  const fillPrice = type === 'MARKET' ? quote.price : (input.limit_price || quote.price)

  // 风控检查
  try {
    checkRiskPreTrade(account, positions, symbol, side, quantity, fillPrice, account.risk_config)
  } catch (e) {
    if (e instanceof RiskViolation) {
      const orderId = shortId()
      await storage.saveOrder({
        id: orderId,
        account_id: accountId,
        symbol, side, type,
        quantity,
        limit_price: input.limit_price,
        status: 'REJECTED',
        signal_id: input.signal_id,
        note: input.note || '',
        reject_reason: e.message,
        created_at: new Date().toISOString(),
      })
      return { status: 'REJECTED', order_id: orderId, reason: e.message }
    }
    throw e
  }

  // 撮合
  const orderId = shortId()
  const fillTime = new Date().toISOString()
  const rawAccount = await storage.getAccount(accountId)
  if (!rawAccount) throw new Error('Account not found')

  if (side === 'BUY') {
    const cost = fillPrice * quantity
    rawAccount.cash -= cost
    await storage.saveAccount(rawAccount)

    const existing = (await storage.getPositions(accountId)).find(p => p.symbol === symbol)
    if (existing) {
      const newQty = existing.quantity + quantity
      const newCost = (existing.quantity * existing.avg_cost + cost) / newQty
      await storage.upsertPosition({ ...existing, quantity: newQty, avg_cost: newCost })
    } else {
      await storage.upsertPosition({
        account_id: accountId, symbol, quantity, avg_cost: fillPrice,
      })
    }
  } else {
    const proceeds = fillPrice * quantity
    rawAccount.cash += proceeds
    await storage.saveAccount(rawAccount)

    const existing = (await storage.getPositions(accountId)).find(p => p.symbol === symbol)
    if (!existing || existing.quantity < quantity) {
      throw new Error(`持仓不足：无法卖出 ${quantity} 股 ${symbol}`)
    }
    const newQty = existing.quantity - quantity
    if (newQty === 0) {
      await storage.deletePosition(accountId, symbol)
    } else {
      await storage.upsertPosition({ ...existing, quantity: newQty })
    }
  }

  await storage.saveOrder({
    id: orderId,
    account_id: accountId,
    symbol, side, type,
    quantity,
    limit_price: input.limit_price,
    status: 'FILLED',
    fill_price: fillPrice,
    fill_time: fillTime,
    signal_id: input.signal_id,
    note: input.note || '',
    created_at: new Date().toISOString(),
  })

  await snapshotPnL(accountId)

  return {
    status: 'FILLED',
    order_id: orderId,
    symbol, side, quantity,
    fill_price: round2(fillPrice),
    fill_time: fillTime,
    total: round2(fillPrice * quantity),
  }
}

export async function getOrders(accountId: string, limit = 50): Promise<Order[]> {
  return storage.getOrders(accountId, limit)
}

// ============================================================
// Divination logs
// ============================================================

export async function saveDivination(
  accountId: string,
  method: DivinationMethod,
  question: string,
  symbol: string | undefined,
  result: any
): Promise<DivinationLog> {
  const log: DivinationLog = {
    id: shortId(),
    account_id: accountId,
    method,
    question,
    symbol,
    result,
    signal_action: result.signal?.action || 'WAIT',
    created_at: new Date().toISOString(),
  }
  await storage.saveDivination(log)
  return log
}

export async function getDivinations(accountId: string, limit = 50): Promise<DivinationLog[]> {
  return storage.getDivinations(accountId, limit)
}

// ============================================================
// PnL
// ============================================================

export async function snapshotPnL(accountId: string): Promise<void> {
  const acc = await getAccountSummary(accountId)
  await storage.savePnLSnapshot({
    account_id: accountId,
    cash: acc.cash,
    positions_value: acc.positions_value,
    total_value: acc.total_value,
    created_at: new Date().toISOString(),
  })
}

export async function getPnLHistory(accountId: string, limit = 200): Promise<PnLSnapshot[]> {
  return storage.getPnLHistory(accountId, limit)
}

// ============================================================
// Helpers
// ============================================================

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000
}
