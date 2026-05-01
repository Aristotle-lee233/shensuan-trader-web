// ============================================================
// 顶层 App
// ============================================================

import { useEffect, useState } from 'react'
import Divinations from './components/Divinations'
import { Trading, SignalLog } from './components/Trading'
import {
  listAccounts, createAccount, getAccountSummary, deleteAccount,
} from './lib/trading/account'
import { prefs } from './lib/storage/local'
import { DEFAULT_RISK } from './lib/types'
import type { AccountSummary } from './lib/types'

type Page = 'divine' | 'trade' | 'log'

const PAGES: Array<{ key: Page; label: string; cn: string }> = [
  { key: 'divine', label: 'Oracle',     cn: '占卜台' },
  { key: 'trade',  label: 'Trading',    cn: '模拟交易' },
  { key: 'log',    label: 'Signal Log', cn: '信号日志' },
]

export default function App() {
  const [page, setPage] = useState<Page>('divine')
  const [accounts, setAccounts] = useState<AccountSummary[]>([])
  const [currentId, setCurrentId] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  // 初始加载账户
  useEffect(() => {
    refresh()
  }, [])

  async function refresh() {
    const list = await listAccounts()
    setAccounts(list)

    let id = currentId || prefs.getCurrentAccountId()
    if (!id || !list.find(a => a.id === id)) {
      id = list[0]?.id || null
    }
    if (id !== currentId) {
      setCurrentId(id)
      if (id) prefs.setCurrentAccountId(id)
    }
    setRefreshKey(k => k + 1)
  }

  function selectAccount(id: string) {
    setCurrentId(id)
    prefs.setCurrentAccountId(id)
    setRefreshKey(k => k + 1)
  }

  const current = accounts.find(a => a.id === currentId) || null

  return (
    <div className="app">
      {/* 顶栏 */}
      <div className="topbar">
        <div className="topbar-brand">
          <span className="logo-en">Oracle Trader</span>
          <span style={{ color: 'var(--gold-dim)' }}>·</span>
          <span className="logo-cn">玄机交易台</span>
        </div>

        <div className="topbar-stats">
          {current ? (
            <>
              <div className="topbar-stat">
                <div className="topbar-stat-label">Total Value</div>
                <div className="topbar-stat-value">${current.total_value.toLocaleString()}</div>
              </div>
              <div className="topbar-stat">
                <div className="topbar-stat-label">P&L</div>
                <div className={'topbar-stat-value ' + (current.pnl >= 0 ? 'up' : 'down')}>
                  {current.pnl >= 0 ? '+' : ''}${current.pnl.toFixed(2)}
                  <span className="text-sm" style={{ marginLeft: 6 }}>
                    ({current.pnl_percent >= 0 ? '+' : ''}{current.pnl_percent.toFixed(2)}%)
                  </span>
                </div>
              </div>
              <div className="topbar-stat">
                <div className="topbar-stat-label">Cash</div>
                <div className="topbar-stat-value">${current.cash.toLocaleString()}</div>
              </div>
            </>
          ) : (
            <span className="text-dim cn">尚未创建账户</span>
          )}

          <select
            className="select"
            value={currentId || ''}
            onChange={e => selectAccount(e.target.value)}
            style={{ minWidth: 160 }}
          >
            {accounts.length === 0 && <option value="">— 无账户 —</option>}
            {accounts.map(a => (
              <option key={a.id} value={a.id}>{a.name} (${a.total_value.toLocaleString()})</option>
            ))}
          </select>
          <button className="btn btn-sm" onClick={() => setShowCreate(true)}>+ 新建</button>
        </div>
      </div>

      {/* 主体 */}
      <div className="body">
        {/* 侧栏 */}
        <div className="sidebar">
          {PAGES.map(p => (
            <div key={p.key}
              className={'nav-item' + (page === p.key ? ' active' : '')}
              onClick={() => setPage(p.key)}>
              <div>{p.label}</div>
              <div className="nav-item-cn">{p.cn}</div>
            </div>
          ))}

          <div style={{ flex: 1 }} />

          {current && accounts.length > 1 && (
            <div className="nav-item" onClick={async () => {
              if (confirm(`删除账户「${current.name}」？所有持仓和记录都会清除。`)) {
                await deleteAccount(current.id)
                await refresh()
              }
            }} style={{ color: 'var(--red-dim)' }}>
              <div>Delete</div>
              <div className="nav-item-cn">删除当前账户</div>
            </div>
          )}
        </div>

        {/* 主区 */}
        <div className="main">
          {accounts.length === 0 ? (
            <WelcomeScreen onCreate={() => setShowCreate(true)} />
          ) : (
            <>
              {page === 'divine' && <Divinations account={current} onSaved={refresh} />}
              {page === 'trade'  && <Trading account={current} refreshKey={refreshKey} onChanged={refresh} />}
              {page === 'log'    && <SignalLog account={current} refreshKey={refreshKey} />}
            </>
          )}
        </div>
      </div>

      {/* 创建账户模态框 */}
      {showCreate && (
        <CreateAccountModal
          onCancel={() => setShowCreate(false)}
          onCreated={async (id) => {
            setShowCreate(false)
            await refresh()
            setCurrentId(id)
            prefs.setCurrentAccountId(id)
          }}
        />
      )}
    </div>
  )
}

// ============================================================
// 欢迎页（无账户时）
// ============================================================

function WelcomeScreen({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="panel panel-bordered" style={{ maxWidth: 720, margin: '40px auto', textAlign: 'center', padding: 'var(--space-8)' }}>
      <h1 style={{ fontSize: 36, marginBottom: 16, letterSpacing: '0.1em' }}>
        Oracle Trader
      </h1>
      <div className="cn" style={{ fontSize: 18, color: 'var(--gold)', letterSpacing: '0.3em', marginBottom: 'var(--space-6)' }}>
        玄 机 交 易 台
      </div>

      <p className="cn" style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--text)', maxWidth: 500, margin: '0 auto var(--space-5)' }}>
        融合东方占卜（小六壬、梅花易数、大六壬、八字流年）与西方塔罗，
        将玄学信号映射至美股模拟交易。
      </p>

      <p className="cn text-dim" style={{ marginBottom: 'var(--space-6)' }}>
        所有数据保存在浏览器本地。<br />
        请创建一个独立的「占卜资金」账户开始 —— 不要使用主账户全部资金。
      </p>

      <button className="btn btn-primary btn-lg" onClick={onCreate}>
        创建账户 →
      </button>
    </div>
  )
}

// ============================================================
// 创建账户模态框
// ============================================================

function CreateAccountModal({
  onCancel, onCreated,
}: {
  onCancel: () => void
  onCreated: (id: string) => void
}) {
  const [name, setName] = useState('')
  const [cash, setCash] = useState('10000')
  const [maxPos, setMaxPos] = useState(String(DEFAULT_RISK.max_position_pct * 100))
  const [maxLoss, setMaxLoss] = useState(String(DEFAULT_RISK.max_daily_loss_pct * 100))
  const [maxDD, setMaxDD] = useState(String(DEFAULT_RISK.max_drawdown_pct * 100))
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit() {
    setError('')
    if (!name.trim()) return setError('请填写账户名')
    const initialCash = parseFloat(cash)
    if (!initialCash || initialCash <= 0) return setError('初始资金必须大于 0')

    setLoading(true)
    try {
      const acc = await createAccount(name.trim(), initialCash, {
        max_position_pct:    parseFloat(maxPos)  / 100 || DEFAULT_RISK.max_position_pct,
        max_daily_loss_pct:  parseFloat(maxLoss) / 100 || DEFAULT_RISK.max_daily_loss_pct,
        max_drawdown_pct:    parseFloat(maxDD)   / 100 || DEFAULT_RISK.max_drawdown_pct,
      })
      onCreated(acc.id)
    } catch (e: any) { setError(e.message); setLoading(false) }
  }

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>创建占卜资金账户</h2>
        <div className="note cn">
          建议从主账户拨出 5%-10% 作为「占卜资金」专用账户，与其他持仓严格隔离。
        </div>

        <div className="form-row">
          <label>账户名 · Name</label>
          <input className="input cn" value={name} onChange={e => setName(e.target.value)}
            placeholder="例如：玄机一号 / Oracle Fund #1" />
        </div>

        <div className="form-row">
          <label>初始资金 · Initial Cash (USD)</label>
          <input className="input mono" type="number" value={cash}
            onChange={e => setCash(e.target.value)} />
        </div>

        <h4 className="mt-4">风控参数</h4>
        <div className="grid-3">
          <div className="form-row">
            <label>单笔仓位上限 (%)</label>
            <input className="input mono" type="number" value={maxPos} onChange={e => setMaxPos(e.target.value)} />
          </div>
          <div className="form-row">
            <label>单日亏损熔断 (%)</label>
            <input className="input mono" type="number" value={maxLoss} onChange={e => setMaxLoss(e.target.value)} />
          </div>
          <div className="form-row">
            <label>最大回撤 (%)</label>
            <input className="input mono" type="number" value={maxDD} onChange={e => setMaxDD(e.target.value)} />
          </div>
        </div>

        {error && <div className="error">{error}</div>}

        <div className="row mt-4" style={{ justifyContent: 'flex-end' }}>
          <button className="btn" onClick={onCancel}>取消</button>
          <button className="btn btn-primary" onClick={submit} disabled={loading}>
            {loading ? '创建中...' : '创建 →'}
          </button>
        </div>
      </div>
    </div>
  )
}
