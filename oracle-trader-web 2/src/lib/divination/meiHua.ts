// ============================================================
// 梅花易数 - 邵雍创立
// 时间起卦法：年支 + 月 + 日 + 时
// ============================================================

import { Solar } from 'lunar-typescript'
import { TRIGRAMS, getHexagram, type Trigram, type Hexagram } from './yijingData'
import type { SignalAction } from '../types'

const EARTHLY_BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
const ZODIAC = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪']

/** 获取农历年地支序数 (1-12)，公元 4 年甲子年 */
function getYearBranchNumber(lunarYear: number): number {
  return ((lunarYear - 4) % 12 + 12) % 12 + 1
}

function hourToShichen(hour: number): number {
  if (hour === 23 || hour === 0) return 1
  return Math.floor((hour + 1) / 2) + 1
}

function numToTrigram(n: number): number {
  const m = ((n % 8) + 8) % 8
  return m === 0 ? 8 : m
}

function numToLine(n: number): number {
  const m = ((n % 6) + 6) % 6
  return m === 0 ? 6 : m
}

/** 把两个三爻卦合成 6 爻：[初, 二, 三, 四, 五, 上] */
function trigramsToLines(upper: number, lower: number): number[] {
  return [...TRIGRAMS[lower].lines, ...TRIGRAMS[upper].lines]
}

/** 反查：6 爻 -> [上卦号, 下卦号] */
function linesToTrigrams(lines: number[]): [number, number] {
  const lower = lines.slice(0, 3) as [number, number, number]
  const upper = lines.slice(3) as [number, number, number]
  let lowerNum = 0, upperNum = 0
  for (const [num, t] of Object.entries(TRIGRAMS)) {
    if (t.lines.every((v, i) => v === lower[i])) lowerNum = +num
    if (t.lines.every((v, i) => v === upper[i])) upperNum = +num
  }
  return [upperNum, lowerNum]
}

/** 互卦：取 2,3,4 爻为下卦，3,4,5 爻为上卦 */
function getMutualLines(lines: number[]): number[] {
  return [...lines.slice(1, 4), ...lines.slice(2, 5)]
}

/** 变卦：动爻阴阳互换 */
function getChangedLines(lines: number[], changingLine: number): number[] {
  const out = [...lines]
  out[changingLine - 1] = 1 - out[changingLine - 1]
  return out
}

/** ASCII 卦象（从上爻到初爻显示） */
function renderHexagramAscii(lines: number[], changingLine = 0): string {
  const names = ['初', '二', '三', '四', '五', '上']
  const out: string[] = []
  for (let i = 5; i >= 0; i--) {
    const marker = changingLine === i + 1 ? ' ←动' : ''
    if (lines[i] === 1) out.push(`  ${names[i]} ━━━━━${marker}`)
    else                out.push(`  ${names[i]} ━━ ━━${marker}`)
  }
  return out.join('\n')
}

export interface MeiHuaResult {
  method: '梅花易数'
  timestamp: string
  question: string
  input: {
    公历: string
    农历: string
    年支: string
    时辰: string
  }
  calculation: {
    上卦计算: string
    下卦计算: string
    动爻计算: string
  }
  main_hexagram: HexInfo
  mutual_hexagram: HexInfo & { note: string }
  changed_hexagram: HexInfo & { note: string }
  changing_line: number
  signal: {
    action: SignalAction
    explanation: string
    future_action: SignalAction
    future_explanation: string
  }
}

export interface HexInfo {
  name: string
  num: number
  trigrams: string
  lines?: number[]
  ascii: string
  meaning: string
  judgment?: string
  fortune: string
}

export function divine(dt: Date, question = ''): MeiHuaResult {
  const solar = Solar.fromYmdHms(
    dt.getFullYear(), dt.getMonth() + 1, dt.getDate(),
    dt.getHours(), dt.getMinutes(), dt.getSeconds()
  )
  const lunar = solar.getLunar()
  const lunarYear = lunar.getYear()
  const lunarMonth = Math.abs(lunar.getMonth())
  const lunarDay = lunar.getDay()

  const yearBranchNum = getYearBranchNumber(lunarYear)
  const yearBranchName = EARTHLY_BRANCHES[yearBranchNum - 1]
  const zodiacName = ZODIAC[yearBranchNum - 1]

  const shichen = hourToShichen(dt.getHours())
  const shichenName = EARTHLY_BRANCHES[shichen - 1]

  // 起卦核心算法
  const upperSum = yearBranchNum + lunarMonth + lunarDay
  const lowerSum = upperSum + shichen

  const upperNum = numToTrigram(upperSum)
  const lowerNum = numToTrigram(lowerSum)
  const changingLine = numToLine(lowerSum)

  const mainLines = trigramsToLines(upperNum, lowerNum)
  const mainHex = getHexagram(upperNum, lowerNum)

  const mutualLines = getMutualLines(mainLines)
  const [mUp, mLow] = linesToTrigrams(mutualLines)
  const mutualHex = getHexagram(mUp, mLow)

  const changedLines = getChangedLines(mainLines, changingLine)
  const [cUp, cLow] = linesToTrigrams(changedLines)
  const changedHex = getHexagram(cUp, cLow)

  return {
    method: '梅花易数',
    timestamp: dt.toISOString(),
    question,
    input: {
      公历: dt.toLocaleString('zh-CN', { hour12: false }),
      农历: `${lunarYear}年${lunarMonth}月${lunarDay}日`,
      年支: `${yearBranchName}（${zodiacName}年, 数${yearBranchNum}）`,
      时辰: `${shichenName}时（数${shichen}）`,
    },
    calculation: {
      上卦计算: `(${yearBranchNum}+${lunarMonth}+${lunarDay}) mod 8 = ${upperSum % 8 || 8} → ${TRIGRAMS[upperNum].name}`,
      下卦计算: `(${yearBranchNum}+${lunarMonth}+${lunarDay}+${shichen}) mod 8 = ${lowerSum % 8 || 8} → ${TRIGRAMS[lowerNum].name}`,
      动爻计算: `(${yearBranchNum}+${lunarMonth}+${lunarDay}+${shichen}) mod 6 = ${lowerSum % 6 || 6} → 第${changingLine}爻`,
    },
    main_hexagram: {
      name: mainHex.name,
      num: mainHex.num,
      trigrams: `上${TRIGRAMS[upperNum].name}(${TRIGRAMS[upperNum].symbol}) + 下${TRIGRAMS[lowerNum].name}(${TRIGRAMS[lowerNum].symbol})`,
      lines: mainLines,
      ascii: renderHexagramAscii(mainLines, changingLine),
      meaning: mainHex.meaning,
      judgment: mainHex.judgment,
      fortune: mainHex.fortune,
    },
    mutual_hexagram: {
      name: mutualHex.name,
      num: mutualHex.num,
      trigrams: `上${TRIGRAMS[mUp].name} + 下${TRIGRAMS[mLow].name}`,
      ascii: renderHexagramAscii(mutualLines),
      meaning: mutualHex.meaning,
      fortune: mutualHex.fortune,
      note: '互卦反映事情发展过程中的中间状态',
    },
    changed_hexagram: {
      name: changedHex.name,
      num: changedHex.num,
      trigrams: `上${TRIGRAMS[cUp].name} + 下${TRIGRAMS[cLow].name}`,
      ascii: renderHexagramAscii(changedLines),
      meaning: changedHex.meaning,
      fortune: changedHex.fortune,
      note: '变卦反映事情最终的发展结果',
    },
    changing_line: changingLine,
    signal: {
      action: mainHex.signal,
      explanation: mainHex.signal_note,
      future_action: changedHex.signal,
      future_explanation: changedHex.signal_note,
    },
  }
}
