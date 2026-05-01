// ============================================================
// 占卜台 - 5 种方法
// ============================================================

import { useState, useEffect } from 'react'
import { divine as divineXLR } from '../lib/divination/xiaoLiuRen'
import { divine as divineMH } from '../lib/divination/meiHua'
import { divine as divineDLR } from '../lib/divination/daLiuRen'
import { divine as divineTarot, type SpreadType } from '../lib/divination/tarot'
import { divine as divineBaZi } from '../lib/divination/baZi'
import { saveDivination } from '../lib/trading/account'
import { prefs } from '../lib/storage/local'
import { SIGNAL_DEFINITIONS } from '../lib/signals/mapping'
import type { SignalAction, AccountSummary } from '../lib/types'

interface Props {
  account: AccountSummary | null
  onSaved: () => void
}

type Method = 'xlr' | 'mh' | 'dlr' | 'tarot' | 'bazi'

const METHOD_TABS: Array<{ key: Method; label: string; cn: string }> = [
  { key: 'xlr',   label: 'Xiao Liu Ren',  cn: '小六壬' },
  { key: 'mh',    label: 'Mei Hua',       cn: '梅花易数' },
  { key: 'dlr',   label: 'Da Liu Ren',    cn: '大六壬' },
  { key: 'tarot', label: 'Tarot',         cn: '塔罗' },
  { key: 'bazi',  label: 'Ba Zi',         cn: '八字流年' },
]

export default function Divinations({ account, onSaved }: Props) {
  const [method, setMethod] = useState<Method>('xlr')

  return (
    <div>
      <div className="tabs">
        {METHOD_TABS.map(t => (
          <div
            key={t.key}
            className={'tab' + (method === t.key ? ' active' : '')}
            onClick={() => setMethod(t.key)}
          >
            {t.label} <span className="cn text-dim">· {t.cn}</span>
          </div>
        ))}
      </div>

      {method === 'xlr'   && <XiaoLiuRenPanel account={account} onSaved={onSaved} />}
      {method === 'mh'    && <MeiHuaPanel account={account} onSaved={onSaved} />}
      {method === 'dlr'   && <DaLiuRenPanel account={account} onSaved={onSaved} />}
      {method === 'tarot' && <TarotPanel account={account} onSaved={onSaved} />}
      {method === 'bazi'  && <BaZiPanel account={account} onSaved={onSaved} />}
    </div>
  )
}

// ============================================================
// 通用：信号卡
// ============================================================

function SignalCard({ signal, explanation, future, futureExplanation }: {
  signal: SignalAction
  explanation: string
  future?: SignalAction
  futureExplanation?: string
}) {
  const def = SIGNAL_DEFINITIONS[signal]
  const futureDef = future ? SIGNAL_DEFINITIONS[future] : null

  return (
    <div className="panel-bordered" style={{ background: 'var(--bg-2)', marginTop: 'var(--space-4)' }}>
      <div className="row spread mb-3">
        <span className={`signal signal-${signal}`}>{def.label}</span>
        <span className="text-dim text-sm cn">交易信号</span>
      </div>
      <div className="cn" style={{ color: 'var(--text-bright)', lineHeight: 1.7 }}>{explanation}</div>
      {future && futureDef && (
        <>
          <div className="divider-ornament">· · ·</div>
          <div className="row spread mb-3">
            <span className={`signal signal-${future}`}>{futureDef.label}</span>
            <span className="text-dim text-sm cn">未来走向</span>
          </div>
          <div className="cn text-dim" style={{ lineHeight: 1.7 }}>{futureExplanation}</div>
        </>
      )}
    </div>
  )
}

// ============================================================
// 共享：问题输入 + 标的输入
// ============================================================

function QuestionInputs({
  question, setQuestion, symbol, setSymbol, onDivine, loading, label = '起卦',
}: {
  question: string
  setQuestion: (v: string) => void
  symbol: string
  setSymbol: (v: string) => void
  onDivine: () => void
  loading: boolean
  label?: string
}) {
  return (
    <div className="col">
      <div className="form-row">
        <label>所占之事 · Question</label>
        <input
          className="input cn" placeholder="例如：今日 NVDA 走势如何？是否买入 SPY？"
          value={question} onChange={e => setQuestion(e.target.value)}
        />
      </div>
      <div className="form-row">
        <label>关联标的 · Symbol（可选）</label>
        <input
          className="input mono" placeholder="NVDA / SPY / TSLA..." style={{ textTransform: 'uppercase' }}
          value={symbol} onChange={e => setSymbol(e.target.value.toUpperCase())}
        />
      </div>
      <div>
        <button className="btn btn-primary btn-lg" onClick={onDivine} disabled={loading}>
          {loading ? '求 卦 中...' : label} →
        </button>
      </div>
    </div>
  )
}

// ============================================================
// 1. 小六壬
// ============================================================

function XiaoLiuRenPanel({ account, onSaved }: Props) {
  const [question, setQuestion] = useState('')
  const [symbol, setSymbol] = useState('')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleDivine() {
    setError(''); setLoading(true)
    try {
      const r = divineXLR(new Date(), question)
      setResult(r)
      if (account) {
        await saveDivination(account.id, '小六壬', question, symbol || undefined, r)
        onSaved()
      }
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="grid-2">
      <div className="panel panel-bordered">
        <div className="panel-title">
          Xiao Liu Ren <span className="cn-sub">小六壬 · 掌中决</span>
        </div>
        <div className="note cn">
          以月日时三数游六宫定吉凶，乃古时行军、外出、商旅之占。一卦立断，简洁明了。
        </div>
        <QuestionInputs
          question={question} setQuestion={setQuestion}
          symbol={symbol} setSymbol={setSymbol}
          onDivine={handleDivine} loading={loading}
        />
        {error && <div className="error">{error}</div>}
      </div>

      <div className="col">
        {!result ? (
          <div className="panel"><div className="empty">尚未起卦 · 输入问题后点击「起卦」</div></div>
        ) : (
          <div className="divination-card">
            <div className="divination-card-head">
              <div>
                <div className="divination-card-title">{result.result.宫位}</div>
                <div className="text-dim text-sm cn mt-2">{result.input.公历}</div>
              </div>
              <div className="divination-card-meta">
                <div>农历 {result.input.农历月}/{result.input.农历日}</div>
                <div>{result.input.时辰}</div>
              </div>
            </div>

            <div className="kv"><span className="kv-key">五行</span><span className="kv-val">{result.result.五行}</span></div>
            <div className="kv"><span className="kv-key">方位</span><span className="kv-val">{result.result.方位}</span></div>
            <div className="kv"><span className="kv-key">颜色</span><span className="kv-val">{result.result.颜色}</span></div>
            <div className="kv"><span className="kv-key">数字</span><span className="kv-val mono">{result.result.数字.join(', ')}</span></div>

            <h4 className="mt-4">起卦过程</h4>
            <div className="kv"><span className="kv-key">月起</span><span className="kv-val cn">{result.process.月起}</span></div>
            <div className="kv"><span className="kv-key">日继</span><span className="kv-val cn">{result.process.日继}</span></div>
            <div className="kv"><span className="kv-key">时止</span><span className="kv-val cn">{result.process.时止}</span></div>

            <h4 className="mt-4">解断</h4>
            <p className="cn" style={{ color: 'var(--text)' }}>{result.interpretation.总论}</p>
            <p className="cn text-dim">{result.interpretation.财运}</p>

            <SignalCard signal={result.signal.action} explanation={result.signal.explanation} />
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================
// 2. 梅花易数
// ============================================================

function MeiHuaPanel({ account, onSaved }: Props) {
  const [question, setQuestion] = useState('')
  const [symbol, setSymbol] = useState('')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleDivine() {
    setError(''); setLoading(true)
    try {
      const r = divineMH(new Date(), question)
      setResult(r)
      if (account) {
        await saveDivination(account.id, '梅花易数', question, symbol || undefined, r)
        onSaved()
      }
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="grid-2">
      <div className="panel panel-bordered">
        <div className="panel-title">
          Mei Hua Yi Shu <span className="cn-sub">梅花易数 · 邵雍秘传</span>
        </div>
        <div className="note cn">
          以年月日时起卦，得本卦、互卦、变卦三象。本卦表当下，互卦显过程，变卦示终局。
        </div>
        <QuestionInputs
          question={question} setQuestion={setQuestion}
          symbol={symbol} setSymbol={setSymbol}
          onDivine={handleDivine} loading={loading} label="布卦"
        />
        {error && <div className="error">{error}</div>}
      </div>

      <div className="col">
        {!result ? (
          <div className="panel"><div className="empty">尚未起卦</div></div>
        ) : (
          <div className="divination-card">
            <div className="divination-card-head">
              <div>
                <div className="divination-card-title">{result.main_hexagram.name}</div>
                <div className="text-dim text-sm cn mt-2">{result.main_hexagram.trigrams}</div>
              </div>
              <div className="divination-card-meta">
                <div>{result.input.农历}</div>
                <div>{result.input.年支}</div>
                <div>{result.input.时辰}</div>
              </div>
            </div>

            <div className="hex-ascii">{result.main_hexagram.ascii}</div>

            <div className="mt-3 cn"><strong style={{color:'var(--gold)'}}>卦义：</strong>{result.main_hexagram.meaning}</div>
            <div className="mt-2 cn text-dim"><strong>断曰：</strong>{result.main_hexagram.judgment}</div>
            <div className="mt-2 cn"><strong style={{color:'var(--gold)'}}>财运：</strong>{result.main_hexagram.fortune}</div>

            <div className="grid-2 mt-4">
              <div>
                <h4>互卦 · {result.mutual_hexagram.name}</h4>
                <div className="hex-ascii text-sm">{result.mutual_hexagram.ascii}</div>
                <div className="text-sm cn text-dim mt-2">{result.mutual_hexagram.meaning}</div>
              </div>
              <div>
                <h4>变卦 · {result.changed_hexagram.name}</h4>
                <div className="hex-ascii text-sm">{result.changed_hexagram.ascii}</div>
                <div className="text-sm cn text-dim mt-2">{result.changed_hexagram.meaning}</div>
              </div>
            </div>

            <SignalCard
              signal={result.signal.action}
              explanation={result.signal.explanation}
              future={result.signal.future_action}
              futureExplanation={result.signal.future_explanation}
            />
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================
// 3. 大六壬
// ============================================================

function DaLiuRenPanel({ account, onSaved }: Props) {
  const [question, setQuestion] = useState('')
  const [symbol, setSymbol] = useState('')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleDivine() {
    setError(''); setLoading(true)
    try {
      const r = divineDLR(new Date(), question)
      setResult(r)
      if (account) {
        await saveDivination(account.id, '大六壬', question, symbol || undefined, r)
        onSaved()
      }
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="grid-2">
      <div className="panel panel-bordered">
        <div className="panel-title">
          Da Liu Ren <span className="cn-sub">大六壬 · 三式之首</span>
        </div>
        <div className="note cn">
          月将加时立天地盘，日干寄宫起四课，刑冲克贼定三传，贵人随之。古之最严密占法。
        </div>
        <QuestionInputs
          question={question} setQuestion={setQuestion}
          symbol={symbol} setSymbol={setSymbol}
          onDivine={handleDivine} loading={loading} label="排盘"
        />
        {error && <div className="error">{error}</div>}
      </div>

      <div className="col">
        {!result ? (
          <div className="panel"><div className="empty">尚未排盘</div></div>
        ) : (
          <div className="divination-card">
            <div className="divination-card-head">
              <div>
                <div className="divination-card-title">三传：{result.transmissions.初传} → {result.transmissions.中传} → {result.transmissions.末传}</div>
                <div className="text-dim text-sm cn mt-2">{result.transmissions.method_used}</div>
              </div>
              <div className="divination-card-meta">
                <div>{result.input.日干支}</div>
                <div>{result.input.占时}</div>
                <div>月将 {result.input.月将}</div>
              </div>
            </div>

            <h4>四课</h4>
            <table>
              <thead><tr><th>课</th><th>上神</th><th>下神</th><th>说明</th></tr></thead>
              <tbody>
                {result.courses.map((c: any) => (
                  <tr key={c.name}>
                    <td>{c.name}</td>
                    <td className="mono">{c.upper}</td>
                    <td className="mono">{c.lower}</td>
                    <td className="text-dim cn text-sm">{c.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h4 className="mt-4">天地盘</h4>
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '4px',
              fontFamily: 'var(--font-mono)', fontSize: '12px',
            }}>
              {Object.entries(result.plate.mapping).map(([earth, heaven]) => (
                <div key={earth} style={{
                  background: 'var(--bg-2)', border: '1px solid var(--border-faint)',
                  padding: '6px', textAlign: 'center',
                }}>
                  <div style={{ color: 'var(--gold)' }}>{heaven as string}</div>
                  <div style={{ color: 'var(--text-dim)', fontSize: '10px', marginTop: 2 }}>{earth}</div>
                </div>
              ))}
            </div>

            <h4 className="mt-4">三传五行关系</h4>
            <div className="cn">{result.interpretation.总结}</div>

            <div className="kv mt-3"><span className="kv-key">贵人</span><span className="kv-val cn">{result.noble.note}</span></div>

            <SignalCard signal={result.signal.action} explanation={result.signal.explanation} />
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================
// 4. 塔罗
// ============================================================

const SPREAD_OPTIONS: Array<{ key: SpreadType; label: string }> = [
  { key: 'single',         label: '单牌' },
  { key: 'three_card',     label: '三牌阵' },
  { key: 'trade_decision', label: '交易五牌阵' },
  { key: 'celtic_cross',   label: '凯尔特十字' },
]

function TarotPanel({ account, onSaved }: Props) {
  const [question, setQuestion] = useState('')
  const [symbol, setSymbol] = useState('')
  const [spread, setSpread] = useState<SpreadType>('trade_decision')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleDivine() {
    setError(''); setLoading(true)
    try {
      const r = divineTarot(spread, question, new Date())
      setResult(r)
      if (account) {
        await saveDivination(account.id, '塔罗', question, symbol || undefined, r)
        onSaved()
      }
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="grid-2">
      <div className="panel panel-bordered">
        <div className="panel-title">
          Tarot <span className="cn-sub">塔罗 · 78张牌库</span>
        </div>
        <div className="note cn">
          西洋塔罗，含 22 张大阿尔卡纳与 56 张小阿尔卡纳。每张牌有正逆位之分，为投资决策提供多维参照。
        </div>
        <div className="form-row">
          <label>牌阵 · Spread</label>
          <div className="subtabs">
            {SPREAD_OPTIONS.map(s => (
              <div key={s.key}
                className={'subtab' + (spread === s.key ? ' active' : '')}
                onClick={() => setSpread(s.key)}>{s.label}</div>
            ))}
          </div>
        </div>
        <QuestionInputs
          question={question} setQuestion={setQuestion}
          symbol={symbol} setSymbol={setSymbol}
          onDivine={handleDivine} loading={loading} label="抽牌"
        />
        {error && <div className="error">{error}</div>}
      </div>

      <div className="col">
        {!result ? (
          <div className="panel"><div className="empty">尚未抽牌</div></div>
        ) : (
          <div className="divination-card">
            <div className="divination-card-head">
              <div>
                <div className="divination-card-title">{result.spread.name}</div>
                <div className="text-dim text-sm cn mt-2">{result.spread.description}</div>
              </div>
            </div>

            <div className="col gap-3">
              {result.readings.map((r: any, i: number) => (
                <div key={i} className="panel-bordered" style={{ padding: 'var(--space-3) var(--space-4)' }}>
                  <div className="row spread mb-3">
                    <div>
                      <div className="text-xs text-dim mono" style={{ letterSpacing: '0.1em' }}>
                        {r.position}
                      </div>
                      <div className="cn" style={{ fontSize: 17, color: 'var(--gold-bright)', marginTop: 2 }}>
                        {r.card_name} · <span style={{ color: r.is_reversed ? 'var(--red)' : 'var(--green)' }}>
                          {r.orientation}
                        </span>
                      </div>
                    </div>
                    <span className={`signal signal-${r.trade_signal.signal}`}>
                      {SIGNAL_DEFINITIONS[r.trade_signal.signal as SignalAction].label}
                    </span>
                  </div>
                  <div className="cn text-sm" style={{ color: 'var(--text)' }}>{r.meaning}</div>
                  <div className="cn text-xs text-dim mt-2">{r.trade_signal.note}</div>
                </div>
              ))}
            </div>

            <SignalCard
              signal={result.signal.action}
              explanation={result.signal.explanation}
              future={result.signal.future_action}
              futureExplanation={result.signal.future_explanation}
            />
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================
// 5. 八字流年
// ============================================================

function BaZiPanel({ account, onSaved }: Props) {
  const [birthDate, setBirthDate] = useState('1990-01-01')
  const [birthHour, setBirthHour] = useState('12')
  const [birthMin, setBirthMin] = useState('00')
  const [gender, setGender] = useState<'male' | 'female'>('male')
  const [question, setQuestion] = useState('')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // 加载已保存的生辰
  useEffect(() => {
    const saved = prefs.getBirthInfo()
    if (saved) {
      setBirthDate(saved.date || '1990-01-01')
      setBirthHour(saved.hour || '12')
      setBirthMin(saved.min || '00')
      setGender(saved.gender || 'male')
    }
  }, [])

  async function handleDivine() {
    setError(''); setLoading(true)
    try {
      const [y, m, d] = birthDate.split('-').map(Number)
      const birthDt = new Date(y, m - 1, d, +birthHour, +birthMin, 0)
      if (isNaN(birthDt.getTime())) throw new Error('生辰日期格式错误')

      // 保存生辰
      prefs.setBirthInfo({ date: birthDate, hour: birthHour, min: birthMin, gender })

      const r = divineBaZi(birthDt, new Date(), gender === 'male', question)
      setResult(r)
      if (account) {
        await saveDivination(account.id, '八字流年', question, undefined, r)
        onSaved()
      }
    } catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="grid-2">
      <div className="panel panel-bordered">
        <div className="panel-title">
          Ba Zi <span className="cn-sub">八字流年 · 子平之术</span>
        </div>
        <div className="note cn">
          四柱八字定命局，流年流月流日推时运。日主与用神之关系，决定当下交易吉凶。
        </div>

        <div className="form-row">
          <label>出生日期 · Birth Date</label>
          <input className="input mono" type="date" value={birthDate} onChange={e => setBirthDate(e.target.value)} />
        </div>
        <div className="form-row">
          <label>出生时辰 · Birth Time</label>
          <div className="input-group">
            <select className="select mono" value={birthHour} onChange={e => setBirthHour(e.target.value)}>
              {Array.from({ length: 24 }, (_, i) => (
                <option key={i} value={String(i).padStart(2, '0')}>{String(i).padStart(2, '0')} 时</option>
              ))}
            </select>
            <select className="select mono" value={birthMin} onChange={e => setBirthMin(e.target.value)}>
              {['00', '15', '30', '45'].map(m => (
                <option key={m} value={m}>{m} 分</option>
              ))}
            </select>
          </div>
        </div>
        <div className="form-row">
          <label>性别 · Gender</label>
          <div className="subtabs">
            <div className={'subtab' + (gender === 'male'   ? ' active' : '')} onClick={() => setGender('male')}>男</div>
            <div className={'subtab' + (gender === 'female' ? ' active' : '')} onClick={() => setGender('female')}>女</div>
          </div>
        </div>
        <div className="form-row">
          <label>所占之事 · Question</label>
          <input className="input cn" placeholder="例如：本月投资运势" value={question} onChange={e => setQuestion(e.target.value)} />
        </div>
        <div>
          <button className="btn btn-primary btn-lg" onClick={handleDivine} disabled={loading}>
            {loading ? '推 算 中...' : '排盘'} →
          </button>
        </div>
        {error && <div className="error">{error}</div>}
      </div>

      <div className="col">
        {!result ? (
          <div className="panel"><div className="empty">尚未排盘 · 请填写生辰</div></div>
        ) : (
          <div className="divination-card">
            <div className="divination-card-head">
              <div>
                <div className="divination-card-title">
                  {result.bazi.pillars.year} {result.bazi.pillars.month} {result.bazi.pillars.day} {result.bazi.pillars.hour}
                </div>
                <div className="text-dim text-sm cn mt-2">
                  日主 {result.bazi.day_master.stem}（{result.bazi.day_master.element}, {result.bazi.day_master.yin_yang}）
                </div>
              </div>
              <div className="divination-card-meta">
                <div>用神 · {result.bazi.balance.favorable}</div>
                <div>{result.bazi.gender}命</div>
              </div>
            </div>

            <h4>四柱十神</h4>
            <table>
              <thead><tr><th>年柱</th><th>月柱</th><th>日柱</th><th>时柱</th></tr></thead>
              <tbody>
                <tr>
                  <td className="mono">{result.bazi.pillars.year}</td>
                  <td className="mono">{result.bazi.pillars.month}</td>
                  <td className="mono" style={{ color: 'var(--gold)' }}>{result.bazi.pillars.day}</td>
                  <td className="mono">{result.bazi.pillars.hour}</td>
                </tr>
                <tr className="text-dim text-sm cn">
                  <td>{result.bazi.ten_gods.year_stem}</td>
                  <td>{result.bazi.ten_gods.month_stem}</td>
                  <td>日主</td>
                  <td>{result.bazi.ten_gods.hour_stem}</td>
                </tr>
              </tbody>
            </table>

            <h4 className="mt-4">五行强弱</h4>
            <div className="row mono">
              {Object.entries(result.bazi.elements).map(([elem, count]: any) => (
                <div key={elem} style={{
                  padding: '8px 14px',
                  background: 'var(--bg-2)',
                  border: '1px solid var(--border-faint)',
                  minWidth: 60, textAlign: 'center',
                }}>
                  <div className="cn" style={{ color: 'var(--gold)' }}>{elem}</div>
                  <div style={{ fontSize: 18, color: 'var(--text-bright)' }}>{count}</div>
                </div>
              ))}
            </div>

            <h4 className="mt-4">流年 · 流月 · 流日</h4>
            <table>
              <thead><tr><th>时段</th><th>干支</th><th>十神</th><th>带用神</th></tr></thead>
              <tbody>
                {Object.entries(result.current_period.current_periods).map(([k, p]: any) => (
                  <tr key={k}>
                    <td className="cn">{k}</td>
                    <td className="mono">{p.ganzhi}</td>
                    <td className="cn">{p.ten_god_to_master}</td>
                    <td className="cn">{p.brings_favorable ? '✓' : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <SignalCard signal={result.signal.action} explanation={result.signal.explanation} />
          </div>
        )}
      </div>
    </div>
  )
}
