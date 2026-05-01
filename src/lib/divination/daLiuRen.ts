// ============================================================
// 大六壬基础排盘
// 月将加时 + 天地盘 + 四课 + 三传(贼克法/比用法) + 贵人
// ============================================================

import { Solar } from 'lunar-typescript'
import type { SignalAction } from '../types'

export const HEAVENLY_STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const
export const EARTHLY_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const

const STEM_ELEMENT: Record<string, string> = {
  甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土',
  己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水',
}
const BRANCH_ELEMENT: Record<string, string> = {
  子: '水', 丑: '土', 寅: '木', 卯: '木', 辰: '土', 巳: '火',
  午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水',
}

const STEM_YIN_YANG: Record<string, '阳' | '阴'> =
  Object.fromEntries(HEAVENLY_STEMS.map((s, i) => [s, i % 2 === 0 ? '阳' : '阴']))

const BRANCH_YIN_YANG: Record<string, '阳' | '阴'> =
  Object.fromEntries(EARTHLY_BRANCHES.map((b, i) => [b, i % 2 === 0 ? '阳' : '阴']))

// 日干寄宫
const STEM_LODGE: Record<string, string> = {
  甲: '寅', 乙: '辰', 丙: '巳', 丁: '未', 戊: '巳',
  己: '未', 庚: '申', 辛: '戌', 壬: '亥', 癸: '丑',
}

// 月将（按农历月，简化版）
const MONTH_GENERAL_BY_LUNAR_MONTH: Record<number, [string, string]> = {
  1:  ['亥', '登明'], 2:  ['戌', '河魁'], 3:  ['酉', '从魁'],
  4:  ['申', '传送'], 5:  ['未', '小吉'], 6:  ['午', '胜光'],
  7:  ['巳', '太乙'], 8:  ['辰', '天罡'], 9:  ['卯', '太冲'],
  10: ['寅', '功曹'], 11: ['丑', '大吉'], 12: ['子', '神后'],
}

// 贵人定位 (日干 -> [昼贵人, 夜贵人])
const NOBLE_POSITION: Record<string, [string, string]> = {
  甲: ['丑', '未'], 戊: ['丑', '未'], 庚: ['丑', '未'],
  乙: ['子', '申'], 己: ['子', '申'],
  丙: ['亥', '酉'], 丁: ['亥', '酉'],
  壬: ['巳', '卯'], 癸: ['巳', '卯'],
  辛: ['午', '寅'],
}

function hourToBranch(hour: number): string {
  if (hour === 23 || hour === 0) return '子'
  const idx = (Math.floor((hour + 1) / 2)) % 12
  return EARTHLY_BRANCHES[idx]
}

function isDayTime(hour: number): boolean {
  return hour >= 5 && hour < 17
}

function getBranchIndex(b: string): number {
  return EARTHLY_BRANCHES.indexOf(b as any)
}

/** 天地盘构建 */
function buildPlate(monthGeneral: string, timeBranch: string): Record<string, string> {
  const generalIdx = getBranchIndex(monthGeneral)
  const timeIdx = getBranchIndex(timeBranch)
  const offset = ((timeIdx - generalIdx) % 12 + 12) % 12

  const plate: Record<string, string> = {}
  EARTHLY_BRANCHES.forEach((earth, i) => {
    const heavenIdx = ((i - offset) % 12 + 12) % 12
    plate[earth] = EARTHLY_BRANCHES[heavenIdx]
  })
  return plate
}

interface Course {
  name: string
  lower: string
  upper: string
  note: string
}

function buildFourCourses(dayStem: string, dayBranch: string, plate: Record<string, string>): Course[] {
  const stemLodge = STEM_LODGE[dayStem]
  const c1Lower = stemLodge
  const c1Upper = plate[c1Lower]
  const c2Lower = c1Upper
  const c2Upper = plate[c2Lower]
  const c3Lower = dayBranch
  const c3Upper = plate[c3Lower]
  const c4Lower = c3Upper
  const c4Upper = plate[c4Lower]

  return [
    { name: '一课', lower: c1Lower, upper: c1Upper, note: `日干${dayStem}寄${stemLodge}宫` },
    { name: '二课', lower: c2Lower, upper: c2Upper, note: '一课上神为下' },
    { name: '三课', lower: c3Lower, upper: c3Upper, note: `日支${dayBranch}` },
    { name: '四课', lower: c4Lower, upper: c4Upper, note: '三课上神为下' },
  ]
}

function getRelation(upper: string, lower: string): '克' | '贼' | '无' {
  const ue = BRANCH_ELEMENT[upper], le = BRANCH_ELEMENT[lower]
  const overcomes: Record<string, string> = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' }
  if (overcomes[ue] === le) return '克'
  if (overcomes[le] === ue) return '贼'
  return '无'
}

interface ThreeTransmissions {
  method: string
  initial: string
  middle: string
  final: string
  overcomings: Array<Course & { relation: string }>
}

function findThreeTransmissions(courses: Course[], dayStem: string, plate: Record<string, string>): ThreeTransmissions {
  const overcomings = courses
    .map(c => ({ ...c, relation: getRelation(c.upper, c.lower) }))
    .filter(c => c.relation !== '无')

  let methodUsed = ''
  let initial = ''

  if (overcomings.length === 0) {
    methodUsed = '无克贼，简化处理：取一课上神'
    initial = courses[0].upper
  } else if (overcomings.length === 1) {
    methodUsed = `贼克法（唯一${overcomings[0].relation}）`
    initial = overcomings[0].upper
  } else {
    const thieves = overcomings.filter(o => o.relation === '贼')
    const clashes = overcomings.filter(o => o.relation === '克')
    const candidates = thieves.length > 0 ? thieves : clashes
    const relType = thieves.length > 0 ? '贼' : '克'

    if (candidates.length === 1) {
      methodUsed = `贼克法（取唯一${relType}）`
      initial = candidates[0].upper
    } else {
      const dayYY = STEM_YIN_YANG[dayStem]
      const matched = candidates.filter(c => BRANCH_YIN_YANG[c.upper] === dayYY)
      if (matched.length === 1) {
        methodUsed = `比用法（取与日干${dayYY}同${relType}）`
        initial = matched[0].upper
      } else {
        methodUsed = `涉害（简化：取首个${relType}）`
        initial = (matched.length > 0 ? matched : candidates)[0].upper
      }
    }
  }

  const middle = plate[initial]
  const final = plate[middle]
  return { method: methodUsed, initial, middle, final, overcomings }
}

function getNoblePosition(dayStem: string, hour: number): [string, '昼' | '夜'] {
  const [day, night] = NOBLE_POSITION[dayStem]
  return isDayTime(hour) ? [day, '昼'] : [night, '夜']
}

function interpretTransmissions(initial: string, middle: string, final: string, dayStem: string) {
  const dayElem = STEM_ELEMENT[dayStem]
  const elements = [BRANCH_ELEMENT[initial], BRANCH_ELEMENT[middle], BRANCH_ELEMENT[final]]
  const generates: Record<string, string> = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' }
  const overcomes: Record<string, string> = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' }

  function rel(elem: string): string {
    if (elem === dayElem) return '比和'
    if (generates[elem] === dayElem) return '生我'
    if (generates[dayElem] === elem) return '我生'
    if (overcomes[elem] === dayElem) return '克我'
    if (overcomes[dayElem] === elem) return '我克'
    return '无关'
  }

  const rels = elements.map(rel)
  const benefitCount = rels.filter(r => ['生我', '我克', '比和'].includes(r)).length
  const harmCount = rels.filter(r => ['克我', '我生'].includes(r)).length

  let signal: SignalAction = 'HOLD', explanation = '吉凶参半，保持现状'

  if (benefitCount >= 2 && ['生我', '比和'].includes(rels[2])) {
    signal = 'BUY'; explanation = '三传整体有利，末传得吉，可入场'
  } else if (harmCount >= 2 || rels[2] === '克我') {
    signal = 'AVOID'; explanation = '三传不利，末传受克，不宜行动'
  } else if (rels[0] === '克我') {
    signal = 'WAIT'; explanation = '初传不利，开局即有阻碍，宜观望'
  } else if (rels[2] === '我生') {
    signal = 'HOLD'; explanation = '我生末传，劳而少功，持仓但不加仓'
  }

  return {
    elements, relations: rels,
    trans_summary: `初传${initial}(${elements[0]},${rels[0]}) → 中传${middle}(${elements[1]},${rels[1]}) → 末传${final}(${elements[2]},${rels[2]})`,
    signal, explanation,
  }
}

export interface DaLiuRenResult {
  method: '大六壬'
  timestamp: string
  question: string
  input: {
    公历: string
    农历月: number
    日干支: string
    占时: string
    月将: string
  }
  plate: {
    description: string
    mapping: Record<string, string>
  }
  courses: Course[]
  transmissions: {
    method_used: string
    初传: string
    中传: string
    末传: string
    overcomings_found: Array<Course & { relation: string }>
  }
  noble: {
    position: string
    type: string
    note: string
  }
  interpretation: {
    三传五行: string[]
    三传关系: string[]
    总结: string
  }
  signal: {
    action: SignalAction
    explanation: string
  }
}

export function divine(dt: Date, question = ''): DaLiuRenResult {
  const solar = Solar.fromYmdHms(
    dt.getFullYear(), dt.getMonth() + 1, dt.getDate(),
    dt.getHours(), dt.getMinutes(), dt.getSeconds()
  )
  const lunar = solar.getLunar()
  const lunarMonth = Math.abs(lunar.getMonth())

  const [monthGeneral, generalName] = MONTH_GENERAL_BY_LUNAR_MONTH[lunarMonth]
  const timeBranch = hourToBranch(dt.getHours())

  // 用 lunar-typescript 取日干支
  const dayStem = lunar.getDayGan()
  const dayBranch = lunar.getDayZhi()

  const plate = buildPlate(monthGeneral, timeBranch)
  const courses = buildFourCourses(dayStem, dayBranch, plate)
  const transmissions = findThreeTransmissions(courses, dayStem, plate)
  const [noblePos, dayNight] = getNoblePosition(dayStem, dt.getHours())

  const interp = interpretTransmissions(transmissions.initial, transmissions.middle, transmissions.final, dayStem)

  return {
    method: '大六壬',
    timestamp: dt.toISOString(),
    question,
    input: {
      公历: dt.toLocaleString('zh-CN', { hour12: false }),
      农历月: lunarMonth,
      日干支: `${dayStem}${dayBranch}日`,
      占时: `${timeBranch}时（${dayNight}时）`,
      月将: `${monthGeneral}（${generalName}）`,
    },
    plate: {
      description: '天地盘（地盘12宫各位上对应的天盘地支）',
      mapping: plate,
    },
    courses,
    transmissions: {
      method_used: transmissions.method,
      初传: transmissions.initial,
      中传: transmissions.middle,
      末传: transmissions.final,
      overcomings_found: transmissions.overcomings,
    },
    noble: {
      position: noblePos,
      type: `${dayNight}贵`,
      note: `日干${dayStem}的${dayNight}贵人位于${noblePos}`,
    },
    interpretation: {
      三传五行: interp.elements,
      三传关系: interp.relations,
      总结: interp.trans_summary,
    },
    signal: {
      action: interp.signal,
      explanation: interp.explanation,
    },
  }
}
