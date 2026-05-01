// ============================================================
// 模拟交易 + 信号日志
// ============================================================

import { useEffect, useState } from 'react'
import {
  getAccountSummary, getPositionsWithMarket, getOrders, placeOrder, getDivinations,
} from '../lib/trading/account'
import { getQuote, WATCHLIST } from '../lib/trading/marketData'
import { SIGNAL_DEFINITIONS, signalToAction } from '../lib/signals/mapping'
import type {
  AccountSummary, PositionWithMarket, Order, Quote, DivinationLog, SignalAction,
} from '../lib/types'

interface Props {
  account: AccountSummary | null
  refreshKey: number
  onChanged: () => void
}

// ============================================================
// 交易主面板
// ============================================================

export function Trading({ account, refreshKey, onChanged }: Props) {
  const [positions, setPositions] = useState<PositionWithMarket[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [watchlist, setWatchlist] = useState<Record<string, Quote[]>>({})
  const [loading, setLoading] = useState(false)
  const [activeCategory, setActiveCategory] = useState(Object.keys(WATCHLIST)[0])
  const [refreshNonce, setRefreshNonce] = useState(0)

  useEffect(() => {
    if (!account) return
    setLoading(true)
    Promise.all([
      getPositionsWithMarket(account.id),
      getOrders(account.id, 30),
    ]).then(([pos, ord]) => {
      setPositions(pos)
      setOrders(ord)
    }).finally(() => setLoading(false))
  }, [account?.id, refreshKey, refreshNonce])

  // 加载 watchlist
  useEffect(() => {
    let cancelled = false
    async function load() {
      const symbols = WATCHLIST[activeCategory]
      const quotes = await Promise.all(symbols.map(s => getQuote(s).catch(() => null)))
      if (cancelled) return
      const valid = quotes.filter(Boolean) as Quote[]
      setWatchlist(prev => ({ ...prev, [activeCategory]: valid }))
    }
    load()
    return () => { cancelled = true }
  }, [activeCategory, refreshNonce])

  if (!account) {
    return <div className="panel"><div className="empty">请先创建或选择账户</div></div>
  }

  return (
    <div className="col">
      {/* 摘要 */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Total Value · 总资产</div>
          <div className="stat-value mono">${account.total_value.toLocaleString()}</div>
          <div className={'stat-sub ' + (account.pnl >= 0 ? 'up' : 'down')}>
            {account.pnl >= 0 ? '+' : ''}${account.pnl.toFixed(2)} ({account.pnl_percent >= 0 ? '+' : ''}{account.pnl_percent.toFixed(2)}%)
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Cash · 现金</div>
          <div className="stat-value mono">${account.cash.toLocaleString()}</div>
          <div className="stat-sub">可用资金</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Positions · 持仓市值</div>
          <div className="stat-value mono">${account.positions_value.toLocaleString()}</div>
          <div className="stat-sub">{account.positions_count} 只</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Initial · 起始本金</div>
          <div className="stat-value mono">${account.initial_cash.toLocaleString()}</div>
          <div className="stat-sub">创建于 {new Date(account.created_at).toLocaleDateString()}</div>
        </div>
      </div>

      <div className="grid-2">
        {/* 下单 */}
        <OrderPanel account={account} onPlaced={() => { onChanged(); setRefreshNonce(n => n + 1) }} />

        {/* 自选行情 */}
        <div className="panel panel-bordered">
          <div className="panel-title">
            Watchlist <span className="cn-sub">观察列表</span>
          </div>
          <div className="subtabs">
            {Object.keys(WATCHLIST).map(cat => (
              <div key={cat}
                className={'subtab' + (activeCategory === cat ? ' active' : '')}
                onClick={() => setActiveCategory(cat)}>{cat}</div>
            ))}
          </div>
          <table>
            <thead>
              <tr><th>Symbol</th><th className="num">Price</th><th className="num">Change</th><th className="num">Source</th></tr>
            </thead>
            <tbody>
              {(watchlist[activeCategory] || []).map(q => (
                <tr key={q.symbol}>
                  <td><strong>{q.symbol}</strong></td>
                  <td className="num">${q.price.toFixed(2)}</td>
                  <td className={'num ' + (q.change >= 0 ? 'up' : 'down')}>
                    {q.change >= 0 ? '+' : ''}{q.change_percent.toFixed(2)}%
                  </td>
                  <td className="num text-xs text-dim">{q.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 持仓 */}
      <div className="panel panel-bordered">
        <div className="panel-title">
          Positions <span className="cn-sub">当前持仓</span>
        </div>
        {positions.length === 0 ? (
          <div className="empty">暂无持仓</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Symbol</th>
                <th className="num">Qty</th>
                <th className="num">Avg Cost</th>
                <th className="num">Current</th>
                <th className="num">Market Value</th>
                <th className="num">P&L</th>
              </tr>
            </thead>
            <tbody>
              {positions.map(p => (
                <tr key={p.symbol}>
                  <td><strong>{p.symbol}</strong></td>
                  <td className="num">{p.quantity}</td>
                  <td className="num">${p.avg_cost.toFixed(2)}</td>
                  <td className="num">${p.current_price.toFixed(2)}</td>
                  <td className="num">${p.market_value.toFixed(2)}</td>
                  <td className={'num ' + (p.unrealized_pnl >= 0 ? 'up' : 'down')}>
                    {p.unrealized_pnl >= 0 ? '+' : ''}${p.unrealized_pnl.toFixed(2)}
                    <span className="text-xs"> ({p.unrealized_pnl_percent >= 0 ? '+' : ''}{p.unrealized_pnl_percent.toFixed(2)}%)</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* 订单历史 */}
      <div className="panel panel-bordered">
        <div className="panel-title">
          Orders <span className="cn-sub">订单历史</span>
        </div>
        {orders.length === 0 ? (
          <div className="empty">暂无订单</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Time</th><th>Symbol</th><th>Side</th>
                <th className="num">Qty</th><th className="num">Price</th>
                <th>Status</th><th>Note</th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td className="text-xs text-dim">{new Date(o.created_at).toLocaleString('zh-CN', {hour12:false})}</td>
                  <td><strong>{o.symbol}</strong></td>
                  <td className={o.side === 'BUY' ? 'up' : 'down'}>{o.side}</td>
                  <td className="num">{o.quantity}</td>
                  <td className="num">{o.fill_price ? `$${o.fill_price.toFixed(2)}` : '—'}</td>
                  <td>
                    {o.status === 'FILLED'   && <span className="up">FILLED</span>}
                    {o.status === 'REJECTED' && <span className="down">REJECTED</span>}
                    {o.status === 'PENDING'  && <span className="text-dim">PENDING</span>}
                  </td>
                  <td className="text-xs text-dim cn">{o.reject_reason || o.note || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

// ============================================================
// 下单面板
// ============================================================

function OrderPanel({ account, onPlaced }: {
  account: AccountSummary
  onPlaced: () => void
}) {
  const [symbol, setSymbol] = useState('NVDA')
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY')
  const [quantity, setQuantity] = useState('10')
  const [quote, setQuote] = useState<Quote | null>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  async function refreshQuote() {
    if (!symbol) return
    try {
      const q = await getQuote(symbol)
      setQuote(q)
    } catch { setQuote(null) }
  }

  useEffect(() => {
    refreshQuote()
  }, [symbol])

  async function submit() {
    setMessage(null); setLoading(true)
    try {
      const result = await placeOrder(account.id, {
        symbol, side, quantity: parseInt(quantity, 10), type: 'MARKET',
      })
      if (result.status === 'FILLED') {
        setMessage({ type: 'ok', text: `${side} ${result.quantity} ${result.symbol} @ $${result.fill_price?.toFixed(2)}, 总额 $${result.total?.toFixed(2)}` })
      } else {
        setMessage({ type: 'err', text: `订单被拒：${result.reason}` })
      }
      onPlaced()
    } catch (e: any) {
      setMessage({ type: 'err', text: e.message })
    } finally { setLoading(false) }
  }

  const tradeValue = quote ? quote.price * (parseInt(quantity, 10) || 0) : 0

  return (
    <div className="panel panel-bordered">
      <div className="panel-title">
        Order Entry <span className="cn-sub">下单</span>
      </div>

      <div className="form-row">
        <label>Symbol · 标的</label>
        <input className="input mono" style={{ textTransform: 'uppercase' }}
          value={symbol} onChange={e => setSymbol(e.target.value.toUpperCase())} />
      </div>

      {quote && (
        <div className="row spread mb-3" style={{ background: 'var(--bg-2)', padding: '8px 12px', border: '1px solid var(--border-faint)' }}>
          <div>
            <span className="text-dim text-xs">实时价</span>
            <span className="mono ml-2" style={{ color: 'var(--gold-bright)', fontSize: 16, marginLeft: 8 }}>
              ${quote.price.toFixed(2)}
            </span>
          </div>
          <span className={'mono ' + (quote.change >= 0 ? 'up' : 'down')}>
            {quote.change >= 0 ? '+' : ''}{quote.change_percent.toFixed(2)}%
          </span>
        </div>
      )}

      <div className="form-row">
        <label>Side · 方向</label>
        <div className="subtabs">
          <div className={'subtab' + (side === 'BUY' ? ' active' : '')}
            style={side === 'BUY' ? { color: 'var(--green)', borderColor: 'var(--green-dim)' } : {}}
            onClick={() => setSide('BUY')}>Buy 买入</div>
          <div className={'subtab' + (side === 'SELL' ? ' active' : '')}
            style={side === 'SELL' ? { color: 'var(--red)', borderColor: 'var(--red-dim)' } : {}}
            onClick={() => setSide('SELL')}>Sell 卖出</div>
        </div>
      </div>

      <div className="form-row">
        <label>Quantity · 数量</label>
        <input className="input mono" type="number" min="1"
          value={quantity} onChange={e => setQuantity(e.target.value)} />
      </div>

      {tradeValue > 0 && (
        <div className="kv">
          <span className="kv-key">预估金额</span>
          <span className="kv-val mono">${tradeValue.toFixed(2)}</span>
        </div>
      )}

      <div className="mt-4">
        <button
          className={'btn btn-lg ' + (side === 'BUY' ? 'btn-buy' : 'btn-sell')}
          onClick={submit} disabled={loading}
          style={{ width: '100%' }}
        >
          {loading ? '提 交 中...' : `${side === 'BUY' ? 'Buy 市价买入' : 'Sell 市价卖出'} →`}
        </button>
      </div>

      {message && (
        <div className={message.type === 'ok' ? 'success' : 'error'} style={{ marginTop: 'var(--space-3)' }}>
          {message.text}
        </div>
      )}
    </div>
  )
}

// ============================================================
// 信号日志
// ============================================================

export function SignalLog({ account, refreshKey }: { account: AccountSummary | null; refreshKey: number }) {
  const [logs, setLogs] = useState<DivinationLog[]>([])
  const [filter, setFilter] = useState<'all' | SignalAction>('all')

  useEffect(() => {
    if (!account) return
    getDivinations(account.id, 100).then(setLogs)
  }, [account?.id, refreshKey])

  if (!account) return <div className="panel"><div className="empty">请先创建账户</div></div>

  const filtered = filter === 'all' ? logs : logs.filter(l => l.signal_action === filter)

  return (
    <div>
      <div className="panel panel-bordered">
        <div className="panel-title">
          Signal Log <span className="cn-sub">占卜信号日志</span>
        </div>

        <div className="subtabs">
          <div className={'subtab' + (filter === 'all' ? ' active' : '')} onClick={() => setFilter('all')}>全部 ({logs.length})</div>
          {(Object.keys(SIGNAL_DEFINITIONS) as SignalAction[]).map(s => {
            const count = logs.filter(l => l.signal_action === s).length
            if (count === 0) return null
            return (
              <div key={s}
                className={'subtab' + (filter === s ? ' active' : '')}
                onClick={() => setFilter(s)}
                style={{ color: SIGNAL_DEFINITIONS[s].color }}
              >
                {SIGNAL_DEFINITIONS[s].label} ({count})
              </div>
            )
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="empty">暂无记录 · 在「占卜台」起卦后会自动保存</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Method</th>
                <th>Question</th>
                <th>Symbol</th>
                <th>Signal</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(l => (
                <tr key={l.id}>
                  <td className="text-xs text-dim">{new Date(l.created_at).toLocaleString('zh-CN', {hour12: false})}</td>
                  <td className="cn">{l.method}</td>
                  <td className="cn">{l.question || <span className="text-faint">无</span>}</td>
                  <td className="mono">{l.symbol || '—'}</td>
                  <td><span className={`signal signal-${l.signal_action}`}>{SIGNAL_DEFINITIONS[l.signal_action].label}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
