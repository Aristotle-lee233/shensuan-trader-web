// ============================================================
// 小六壬 - 掌中决
// 算法：月日时三数到六宫
// ============================================================

import { Solar } from 'lunar-typescript'
import type { SignalAction } from '../types'

export const PALACES = ['大安', '留连', '速喜', '赤口', '小吉', '空亡'] as const
export type Palace = typeof PALACES[number]

interface PalaceMeaning {
  五行: string
  方位: string
  颜色: string
  数字: number[]
  总论: string
  财运: string
  signal: SignalAction
  signal_note: string
}

export const PALACE_MEANINGS: Record<Palace, PalaceMeaning> = {
  大安: {
    五行: '木', 方位: '东方', 颜色: '青绿', 数字: [1, 2, 7],
    总论: '身不动时之卦。诸事吉利，宜静不宜动，宜守不宜攻。事情发展平稳。',
    财运: '财运平稳，不宜大动。守成为佳，不宜激进追高。',
    signal: 'HOLD',
    signal_note: '持仓不动，不开新仓。已有仓位继续持有。',
  },
  留连: {
    五行: '水', 方位: '北方', 颜色: '黑色', 数字: [3, 8, 10],
    总论: '事久未决之卦。事情拖延，反复纠缠，宜耐心等待，不宜冒进。',
    财运: '财运迟滞，资金易被套牢，宜耐心持有，急用钱者不宜入。',
    signal: 'WAIT',
    signal_note: '暂不交易，观望为主。已持仓位需有耐心，可能需要更长时间。',
  },
  速喜: {
    五行: '火', 方位: '南方', 颜色: '红色', 数字: [3, 6, 9],
    总论: '速速喜来临之卦。喜事将至，事情进展迅速，宜把握时机。',
    财运: '财运将至，宜抓紧机会，行动要快。短期内有收获。',
    signal: 'BUY',
    signal_note: '买入信号。短期内可能有上行机会，但要快进快出。',
  },
  赤口: {
    五行: '金', 方位: '西方', 颜色: '白色', 数字: [4, 7, 9],
    总论: '口舌是非之卦。多有争执、纠纷、惊扰，宜慎言慎行，避免冲突。',
    财运: '财运不利，易破财，谨防诈骗与冲动决策。',
    signal: 'SELL',
    signal_note: '卖出信号或减仓。市场可能出现冲突性行情，宜规避。',
  },
  小吉: {
    五行: '水', 方位: '西北', 颜色: '白色', 数字: [1, 6, 7],
    总论: '小有喜庆之卦。吉事在前，事情顺利但程度有限，宜稳中求进。',
    财运: '小有进财，吉中带稳，宜稳健投资，不宜投机过猛。',
    signal: 'BUY_SMALL',
    signal_note: '小仓位买入。机会存在但收益有限，控制仓位。',
  },
  空亡: {
    五行: '土', 方位: '中央', 颜色: '黄色', 数字: [5, 8, 0],
    总论: '万事皆空之卦。事情虚而不实，多劳无功，宜停止行动，重新评估。',
    财运: '财运空虚，投入难有回报，慎防上当受骗。',
    signal: 'AVOID',
    signal_note: '回避操作。所有信号失效，今日不入场。已有仓位审慎评估。',
  },
}

/**
 * 24 小时制 -> 时辰序数 (1-12)
 * 子时 23-01 -> 1
 */
export function hourToShichen(hour: number): number {
  if (hour === 23 || hour === 0) return 1
  return Math.floor((hour + 1) / 2) + 1
}

const SHICHEN_NAMES = ['', '子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']

export interface XiaoLiuRenResult {
  method: '小六壬'
  timestamp: string
  question: string
  input: {
    公历: string
    农历月: number
    农历日: number
    时辰: string
  }
  process: {
    月起: string
    日继: string
    时止: string
  }
  result: {
    宫位: Palace
    五行: string
    方位: string
    颜色: string
    数字: number[]
  }
  interpretation: {
    总论: string
    财运: string
  }
  signal: {
    action: SignalAction
    explanation: string
  }
}

export function divine(dt: Date, question = ''): XiaoLiuRenResult {
  const solar = Solar.fromYmdHms(
    dt.getFullYear(), dt.getMonth() + 1, dt.getDate(),
    dt.getHours(), dt.getMinutes(), dt.getSeconds()
  )
  const lunar = solar.getLunar()
  const lunarMonth = lunar.getMonth()
  // 处理闰月：getMonth() 返回负数表示闰月
  const month = Math.abs(lunarMonth)
  const lunarDay = lunar.getDay()

  const shichen = hourToShichen(dt.getHours())
  const shichenName = SHICHEN_NAMES[shichen]

  // 算法：月起 大安 → 推月 → 推日 → 推时
  const monthPos = (month - 1) % 6
  const dayPos = (monthPos + (lunarDay - 1)) % 6
  const finalPos = (dayPos + (shichen - 1)) % 6

  const palace = PALACES[finalPos]
  const meaning = PALACE_MEANINGS[palace]

  return {
    method: '小六壬',
    timestamp: dt.toISOString(),
    question,
    input: {
      公历: dt.toLocaleString('zh-CN', { hour12: false }),
      农历月: month,
      农历日: lunarDay,
      时辰: `${shichen}（${shichenName}时）`,
    },
    process: {
      月起: `从大安起${month}步 → ${PALACES[monthPos]}`,
      日继: `从${PALACES[monthPos]}起${lunarDay}步 → ${PALACES[dayPos]}`,
      时止: `从${PALACES[dayPos]}起${shichen}步 → ${PALACES[finalPos]}`,
    },
    result: {
      宫位: palace,
      五行: meaning.五行,
      方位: meaning.方位,
      颜色: meaning.颜色,
      数字: meaning.数字,
    },
    interpretation: {
      总论: meaning.总论,
      财运: meaning.财运,
    },
    signal: {
      action: meaning.signal,
      explanation: meaning.signal_note,
    },
  }
}
