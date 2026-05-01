// ============================================================
// 八字流年
// 基于 lunar-typescript 的精确农历/节气/八字
// ============================================================

import { Solar } from 'lunar-typescript'
import type { SignalAction } from '../types'

const STEM_ELEMENT: Record<string, string> = {
  甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土',
  己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水',
}
const BRANCH_ELEMENT: Record<string, string> = {
  子: '水', 丑: '土', 寅: '木', 卯: '木', 辰: '土', 巳: '火',
  午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水',
}

// 十神在投资中的含义
const TEN_GOD_INVESTMENT: Record<string, string> = {
  比肩: '竞争对手强，需差异化策略',
  劫财: '破财风险，警惕分仓被分流',
  食神: '稳健生财，长期投资',
  伤官: '创新机会，但波动大',
  偏财: '意外之财，投机机会',
  正财: '稳定收入，价值投资',
  七杀: '风险高但回报大，需要严格风控',
  正官: '规则内运作，蓝筹股',
  偏印: '另类投资，非主流机会',
  正印: '贵人助力，长线持有',
}

const POSITIVE_GODS = new Set(['正财', '偏财', '正官', '正印', '食神'])
const NEGATIVE_GODS = new Set(['七杀', '伤官', '劫财'])

export interface BaziData {
  birth: string
  gender: '男' | '女'
  pillars: { year: string; month: string; day: string; hour: string }
  day_master: { stem: string; element: string; yin_yang: '阳' | '阴' }
  ten_gods: { year_stem: string; month_stem: string; hour_stem: string }
  elements: Record<string, number>
  balance: { weakest: string; strongest: string; favorable: string; note: string }
}

export interface FlowAnalysis {
  target: string
  command_master: string
  favorable_element: string
  current_periods: {
    流年: PeriodInfo
    流月: PeriodInfo
    流日: PeriodInfo
  }
  summary: { favorable_count: number; positive_god_count: number; negative_god_count: number }
  signal: { action: SignalAction; explanation: string }
}

interface PeriodInfo {
  ganzhi: string
  ten_god_to_master: string
  investment_note: string
  brings_favorable: boolean
}

export interface BaziResult {
  method: '八字流年'
  timestamp: string
  question: string
  bazi: BaziData
  current_period: FlowAnalysis
  signal: { action: SignalAction; explanation: string }
}

/**
 * 计算他干相对于日干的十神
 */
function getTenGod(dayStem: string, otherStem: string): string {
  const dayElem = STEM_ELEMENT[dayStem]
  const otherElem = STEM_ELEMENT[otherStem]
  const stemsArr = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
  const dayYY = stemsArr.indexOf(dayStem) % 2 === 0 ? '阳' : '阴'
  const otherYY = stemsArr.indexOf(otherStem) % 2 === 0 ? '阳' : '阴'
  const sameYY = dayYY === otherYY

  const generates: Record<string, string> = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' }
  const overcomes: Record<string, string> = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' }

  if (otherElem === dayElem) return sameYY ? '比肩' : '劫财'
  if (generates[dayElem] === otherElem) return sameYY ? '食神' : '伤官'
  if (overcomes[dayElem] === otherElem) return sameYY ? '偏财' : '正财'
  if (overcomes[otherElem] === dayElem) return sameYY ? '七杀' : '正官'
  if (generates[otherElem] === dayElem) return sameYY ? '偏印' : '正印'
  return '未知'
}

export function getBaziFromBirth(birthDt: Date, isMale = true): BaziData {
  const solar = Solar.fromYmdHms(
    birthDt.getFullYear(), birthDt.getMonth() + 1, birthDt.getDate(),
    birthDt.getHours(), birthDt.getMinutes(), birthDt.getSeconds()
  )
  const lunar = solar.getLunar()
  const eight = lunar.getEightChar()

  const dayStem = eight.getDayGan()
  const stemsArr = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
  const dayYY: '阳' | '阴' = stemsArr.indexOf(dayStem) % 2 === 0 ? '阳' : '阴'

  // 五行统计
  const elements: Record<string, number> = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 }
  for (const stem of [eight.getYearGan(), eight.getMonthGan(), dayStem, eight.getTimeGan()]) {
    elements[STEM_ELEMENT[stem]]++
  }
  for (const branch of [eight.getYearZhi(), eight.getMonthZhi(), eight.getDayZhi(), eight.getTimeZhi()]) {
    elements[BRANCH_ELEMENT[branch]]++
  }

  const sorted = Object.entries(elements).sort((a, b) => a[1] - b[1])
  const weakest = sorted[0][0]
  const strongest = sorted[sorted.length - 1][0]

  return {
    birth: birthDt.toISOString(),
    gender: isMale ? '男' : '女',
    pillars: {
      year: eight.getYear(),
      month: eight.getMonth(),
      day: eight.getDay(),
      hour: eight.getTime(),
    },
    day_master: {
      stem: dayStem,
      element: STEM_ELEMENT[dayStem],
      yin_yang: dayYY,
    },
    ten_gods: {
      year_stem: eight.getYearShiShenGan(),
      month_stem: eight.getMonthShiShenGan(),
      hour_stem: eight.getTimeShiShenGan(),
    },
    elements,
    balance: {
      weakest, strongest, favorable: weakest,
      note: `日主${dayStem}(${STEM_ELEMENT[dayStem]})，五行最缺${weakest}，最旺${strongest}`,
    },
  }
}

export function analyzeCurrentPeriod(bazi: BaziData, targetDt: Date): FlowAnalysis {
  const solar = Solar.fromYmdHms(
    targetDt.getFullYear(), targetDt.getMonth() + 1, targetDt.getDate(),
    12, 0, 0  // 流月流日按中午为基准
  )
  const lunar = solar.getLunar()

  const flowYearGan = lunar.getYearGan()
  const flowYearZhi = lunar.getYearZhi()
  const flowMonthGan = lunar.getMonthGan()
  const flowMonthZhi = lunar.getMonthZhi()
  const flowDayGan = lunar.getDayGan()
  const flowDayZhi = lunar.getDayZhi()

  const dayStem = bazi.day_master.stem
  const favorable = bazi.balance.favorable

  const yearGod = getTenGod(dayStem, flowYearGan)
  const monthGod = getTenGod(dayStem, flowMonthGan)
  const dayGod = getTenGod(dayStem, flowDayGan)

  const yearFav = STEM_ELEMENT[flowYearGan] === favorable || BRANCH_ELEMENT[flowYearZhi] === favorable
  const monthFav = STEM_ELEMENT[flowMonthGan] === favorable || BRANCH_ELEMENT[flowMonthZhi] === favorable
  const dayFav = STEM_ELEMENT[flowDayGan] === favorable || BRANCH_ELEMENT[flowDayZhi] === favorable

  const favorableCount = [yearFav, monthFav, dayFav].filter(Boolean).length
  const posCount = [yearGod, monthGod, dayGod].filter(g => POSITIVE_GODS.has(g)).length
  const negCount = [yearGod, monthGod, dayGod].filter(g => NEGATIVE_GODS.has(g)).length

  let signal: SignalAction = 'HOLD'
  let explanation = '吉凶参半，保持现状'

  if (favorableCount >= 2 && posCount >= 2) {
    signal = 'BUY_STRONG'
    explanation = '流年流月流日多带用神且十神有利，强势看多'
  } else if (favorableCount >= 2) {
    signal = 'BUY'
    explanation = '用神出现，整体有利'
  } else if (negCount >= 2 || (negCount >= 1 && favorableCount === 0)) {
    signal = 'AVOID'
    explanation = '凶神当道且无用神扶助，不宜行动'
  } else if (favorableCount === 0) {
    signal = 'WAIT'
    explanation = '用神不现，先观望'
  }

  const yyyymmdd = targetDt.toISOString().slice(0, 10)
  return {
    target: yyyymmdd,
    command_master: `${dayStem}(${bazi.day_master.element})`,
    favorable_element: favorable,
    current_periods: {
      流年: {
        ganzhi: `${flowYearGan}${flowYearZhi}`,
        ten_god_to_master: yearGod,
        investment_note: TEN_GOD_INVESTMENT[yearGod] || '',
        brings_favorable: yearFav,
      },
      流月: {
        ganzhi: `${flowMonthGan}${flowMonthZhi}`,
        ten_god_to_master: monthGod,
        investment_note: TEN_GOD_INVESTMENT[monthGod] || '',
        brings_favorable: monthFav,
      },
      流日: {
        ganzhi: `${flowDayGan}${flowDayZhi}`,
        ten_god_to_master: dayGod,
        investment_note: TEN_GOD_INVESTMENT[dayGod] || '',
        brings_favorable: dayFav,
      },
    },
    summary: {
      favorable_count: favorableCount,
      positive_god_count: posCount,
      negative_god_count: negCount,
    },
    signal: { action: signal, explanation },
  }
}

export function divine(birthDt: Date, targetDt: Date, isMale = true, question = ''): BaziResult {
  const bazi = getBaziFromBirth(birthDt, isMale)
  const flow = analyzeCurrentPeriod(bazi, targetDt)
  return {
    method: '八字流年',
    timestamp: targetDt.toISOString(),
    question,
    bazi,
    current_period: flow,
    signal: flow.signal,
  }
}
