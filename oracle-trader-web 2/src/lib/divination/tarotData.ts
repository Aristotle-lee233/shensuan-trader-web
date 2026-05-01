// ============================================================
// 塔罗牌完整数据库
// 22 张大阿尔卡纳 + 56 张小阿尔卡纳 = 78 张
// ============================================================

import type { SignalAction } from '../types'

export interface TarotSignal {
  signal: SignalAction
  note: string
}

export interface TarotCard {
  id: string
  name: string
  suit?: 'major' | 'wands' | 'cups' | 'swords' | 'pentacles'
  rank?: string
  number?: number
  element: string
  keywords: string[]
  upright: string
  reversed: string
  trade_upright: TarotSignal
  trade_reversed: TarotSignal
}

// ============================================================
// 22 张大阿尔卡纳
// ============================================================
export const MAJOR_ARCANA: TarotCard[] = [
  { id: 'major_0', number: 0, name: '愚者 The Fool', suit: 'major', element: '风',
    keywords: ['新开始', '天真', '冒险', '潜力'],
    upright: '新的开始，充满潜力，自由冒险，纯真信念。预示崭新机遇，但需谨防鲁莽。',
    reversed: '鲁莽冲动，缺乏计划，逃避责任。计划不周或被诱惑误导。',
    trade_upright: { signal: 'BUY_SMALL', note: '新机会出现，小仓位试探性入场' },
    trade_reversed: { signal: 'AVOID', note: '决策不成熟，避免冲动入场' } },
  { id: 'major_1', number: 1, name: '魔术师 The Magician', suit: 'major', element: '水星',
    keywords: ['创造力', '意志', '技能', '行动'],
    upright: '拥有所需的全部资源和技能，意志力强，可主动创造机会。',
    reversed: '技能误用，自欺欺人，操纵他人或被人操纵。',
    trade_upright: { signal: 'BUY', note: '条件成熟，主动出击' },
    trade_reversed: { signal: 'AVOID', note: '市场可能存在操纵，避险' } },
  { id: 'major_2', number: 2, name: '女祭司 The High Priestess', suit: 'major', element: '月亮',
    keywords: ['直觉', '潜意识', '神秘', '等待'],
    upright: '信任直觉，内心智慧，时机未到需等待。隐藏的真相会显现。',
    reversed: '忽视直觉，秘密被揭，混乱迷茫。',
    trade_upright: { signal: 'WAIT', note: '等待信号明朗，相信第一直觉' },
    trade_reversed: { signal: 'WAIT', note: '信息混乱，不要妄动' } },
  { id: 'major_3', number: 3, name: '皇后 The Empress', suit: 'major', element: '金星',
    keywords: ['丰盛', '孕育', '母性', '繁荣'],
    upright: '丰盛繁荣，财富增长，事业孕育发展。',
    reversed: '依赖过度，停滞不前，资源浪费。',
    trade_upright: { signal: 'BUY_STRONG', note: '丰盛之兆，可加大仓位' },
    trade_reversed: { signal: 'HOLD', note: '成长停滞，不宜加仓' } },
  { id: 'major_4', number: 4, name: '皇帝 The Emperor', suit: 'major', element: '白羊',
    keywords: ['权威', '结构', '纪律', '稳定'],
    upright: '建立秩序，规则清晰，掌控局面。稳健投资，规则至上。',
    reversed: '专制独断，僵化固执，失去控制。',
    trade_upright: { signal: 'BUY', note: '趋势稳固，按计划执行' },
    trade_reversed: { signal: 'SELL', note: '结构破裂，及时止损' } },
  { id: 'major_5', number: 5, name: '教皇 The Hierophant', suit: 'major', element: '金牛',
    keywords: ['传统', '教导', '信念', '群体'],
    upright: '遵循传统智慧，跟随专家或既定方法。蓝筹股稳健投资。',
    reversed: '反传统，挑战权威，独立思考。',
    trade_upright: { signal: 'BUY', note: '蓝筹白马，传统价值' },
    trade_reversed: { signal: 'BUY_SMALL', note: '可考虑非主流标的' } },
  { id: 'major_6', number: 6, name: '恋人 The Lovers', suit: 'major', element: '双子',
    keywords: ['选择', '和谐', '结合', '价值'],
    upright: '重要选择，价值观一致，结合成功。',
    reversed: '失衡，错误选择，价值观冲突。',
    trade_upright: { signal: 'BUY', note: '选对了方向，坚定持有' },
    trade_reversed: { signal: 'SELL', note: '选择失误，及时调整' } },
  { id: 'major_7', number: 7, name: '战车 The Chariot', suit: 'major', element: '巨蟹',
    keywords: ['胜利', '意志', '前进', '控制'],
    upright: '意志力征服困难，方向明确，迅速前进。',
    reversed: '失控，方向迷失，内部冲突。',
    trade_upright: { signal: 'BUY_STRONG', note: '强势趋势，乘势而上' },
    trade_reversed: { signal: 'AVOID', note: '失控行情，远离' } },
  { id: 'major_8', number: 8, name: '力量 Strength', suit: 'major', element: '狮子',
    keywords: ['勇气', '韧性', '耐心', '内在力量'],
    upright: '内在的勇气与韧性，柔克刚，耐心制胜。',
    reversed: '缺乏自信，软弱屈服。',
    trade_upright: { signal: 'HOLD', note: '持仓不动，静待开花' },
    trade_reversed: { signal: 'SELL', note: '信心动摇，宜先止损' } },
  { id: 'major_9', number: 9, name: '隐者 The Hermit', suit: 'major', element: '处女',
    keywords: ['内省', '孤独', '智慧', '指引'],
    upright: '退一步思考，内在智慧指引，独立判断。',
    reversed: '孤立无助，过度封闭，错失良机。',
    trade_upright: { signal: 'WAIT', note: '暂停操作，深入研究' },
    trade_reversed: { signal: 'WAIT', note: '封闭思维，寻求新视角' } },
  { id: 'major_10', number: 10, name: '命运之轮 Wheel of Fortune', suit: 'major', element: '木星',
    keywords: ['变化', '周期', '命运', '转折'],
    upright: '命运转好，周期向上，机遇来临。',
    reversed: '运势下行，周期低谷，时运不济。',
    trade_upright: { signal: 'BUY', note: '周期向上，把握机遇' },
    trade_reversed: { signal: 'SELL', note: '周期下行，规避风险' } },
  { id: 'major_11', number: 11, name: '正义 Justice', suit: 'major', element: '天秤',
    keywords: ['公平', '因果', '决断', '真相'],
    upright: '公正决断，因果报应，真相显现。',
    reversed: '不公，偏见，逃避责任。',
    trade_upright: { signal: 'HOLD', note: '公允定价，无明显偏离' },
    trade_reversed: { signal: 'WAIT', note: '估值有偏，暂不入场' } },
  { id: 'major_12', number: 12, name: '倒吊人 The Hanged Man', suit: 'major', element: '海王星',
    keywords: ['停滞', '牺牲', '新视角', '等待'],
    upright: '改变视角，主动暂停，从牺牲中获得领悟。',
    reversed: '无谓牺牲，停滞不前，徒劳挣扎。',
    trade_upright: { signal: 'WAIT', note: '切换视角，重新审视' },
    trade_reversed: { signal: 'SELL', note: '无谓持有，及早脱身' } },
  { id: 'major_13', number: 13, name: '死神 Death', suit: 'major', element: '天蝎',
    keywords: ['结束', '转化', '重生', '彻底改变'],
    upright: '彻底的结束与新生，旧的让步，新的诞生。',
    reversed: '抗拒变化，停滞，无法放手。',
    trade_upright: { signal: 'SELL_STRONG', note: '趋势终结，彻底清仓' },
    trade_reversed: { signal: 'SELL', note: '抗拒亏损，仍需止损' } },
  { id: 'major_14', number: 14, name: '节制 Temperance', suit: 'major', element: '射手',
    keywords: ['平衡', '调和', '耐心', '中庸'],
    upright: '平衡有度，耐心调和，稳步前行。',
    reversed: '失衡，过度，缺乏耐心。',
    trade_upright: { signal: 'HOLD', note: '平衡仓位，稳步操作' },
    trade_reversed: { signal: 'SELL', note: '仓位失衡，需调整' } },
  { id: 'major_15', number: 15, name: '恶魔 The Devil', suit: 'major', element: '摩羯',
    keywords: ['束缚', '贪欲', '执着', '诱惑'],
    upright: '被欲望束缚，贪婪冲动，执迷不悟。',
    reversed: '挣脱束缚，看清真相，戒除贪念。',
    trade_upright: { signal: 'AVOID', note: '贪念上头，强制远离' },
    trade_reversed: { signal: 'BUY_SMALL', note: '理性回归，可适度参与' } },
  { id: 'major_16', number: 16, name: '塔 The Tower', suit: 'major', element: '火星',
    keywords: ['剧变', '崩塌', '突发', '颠覆'],
    upright: '突发剧变，旧结构崩塌，被迫改变。',
    reversed: '灾难暂时延迟，但根源未除。',
    trade_upright: { signal: 'SELL_STRONG', note: '剧变在即，立即清仓' },
    trade_reversed: { signal: 'AVOID', note: '潜在风险，不宜入场' } },
  { id: 'major_17', number: 17, name: '星星 The Star', suit: 'major', element: '水瓶',
    keywords: ['希望', '灵感', '信念', '疗愈'],
    upright: '希望之光，平静前行，信念支撑。',
    reversed: '失去信念，希望渺茫，自我怀疑。',
    trade_upright: { signal: 'BUY', note: '前景光明，可乐观入场' },
    trade_reversed: { signal: 'WAIT', note: '前景不明，再观察' } },
  { id: 'major_18', number: 18, name: '月亮 The Moon', suit: 'major', element: '双鱼',
    keywords: ['幻象', '迷茫', '潜意识', '恐惧'],
    upright: '迷雾笼罩，真相未明，警惕幻觉。',
    reversed: '迷雾散去，真相显现，恐惧消散。',
    trade_upright: { signal: 'AVOID', note: '信息迷雾，绝不入场' },
    trade_reversed: { signal: 'BUY_SMALL', note: '迷雾散开，可小仓试探' } },
  { id: 'major_19', number: 19, name: '太阳 The Sun', suit: 'major', element: '太阳',
    keywords: ['成功', '喜悦', '活力', '光明'],
    upright: '全面成功，喜悦光明，万事顺意。',
    reversed: '成功被延迟，过度自信。',
    trade_upright: { signal: 'BUY_STRONG', note: '全面看多，重仓持有' },
    trade_reversed: { signal: 'BUY', note: '仍乐观但戒过度' } },
  { id: 'major_20', number: 20, name: '审判 Judgement', suit: 'major', element: '冥王星',
    keywords: ['觉醒', '复苏', '评估', '重生'],
    upright: '觉醒重生，全面评估，做出新决定。',
    reversed: '拒绝面对，自我怀疑，错过觉醒。',
    trade_upright: { signal: 'BUY', note: '重新评估后入场' },
    trade_reversed: { signal: 'HOLD', note: '评估不清，暂不动' } },
  { id: 'major_21', number: 21, name: '世界 The World', suit: 'major', element: '土星',
    keywords: ['完成', '圆满', '成就', '整合'],
    upright: '圆满完成，达到目标，整合成功。',
    reversed: '未竟之业，缺少最后一步。',
    trade_upright: { signal: 'SELL', note: '目标已达，获利了结' },
    trade_reversed: { signal: 'HOLD', note: '尚未完成，再持有' } },
]

// ============================================================
// 56 张小阿尔卡纳 (4 花色 × 14 牌阶)
// ============================================================

const SUITS_INFO = {
  wands:     { cn: '权杖', element: '火', domain: '热情/行动/创造' },
  cups:      { cn: '圣杯', element: '水', domain: '情感/关系/直觉' },
  swords:    { cn: '宝剑', element: '风', domain: '思想/冲突/决策' },
  pentacles: { cn: '星币', element: '土', domain: '物质/财富/事业' },
} as const

const RANKS_EN = ['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Page', 'Knight', 'Queen', 'King']
const RANKS_CN = ['首牌', '二', '三', '四', '五', '六', '七', '八', '九', '十', '侍从', '骑士', '皇后', '国王']

// 每个花色 14 张的释义模板：[正位, 逆位, 正位信号, 逆位信号, 备注]
type MinorRow = [string, string, SignalAction, SignalAction, string]

const WANDS_DATA: MinorRow[] = [
  ['新机遇与启动', '拖延错失良机', 'BUY', 'BUY_SMALL', '新热点启动'],
  ['规划布局，未来选择', '犹豫不决，错失良机', 'WAIT', 'AVOID', '规划阶段，先观察'],
  ['拓展进展，初步成果', '收益延迟，计划受阻', 'BUY', 'WAIT', '趋势已起，可参与'],
  ['庆祝成就，团队和谐', '失去归属感，纷争', 'HOLD', 'SELL', '阶段性成功，持有'],
  ['竞争冲突，混乱无序', '冲突结束，达成共识', 'AVOID', 'BUY_SMALL', '市场混战，远离'],
  ['胜利凯旋，公开认可', '失败感，名不副实', 'BUY', 'SELL', '确认胜利，加仓'],
  ['勇敢应战，坚守阵地', '招架不住，被迫退让', 'HOLD', 'SELL', '需要勇气持有'],
  ['迅速进展，行动如箭', '停滞不前，行动延迟', 'BUY_STRONG', 'WAIT', '趋势加速，跟上'],
  ['严阵以待，谨慎防御', '疲惫不堪，过度警觉', 'HOLD', 'SELL', '防御性持仓'],
  ['重担在身，精疲力竭', '卸下重担，重获自由', 'SELL', 'BUY_SMALL', '持仓过重，减磅'],
  ['年轻探索者，新消息', '坏消息，不可靠传闻', 'BUY_SMALL', 'AVOID', '新消息驱动'],
  ['热情冒险，迅速行动', '冲动鲁莽，欠缺周全', 'BUY', 'AVOID', '热点炒作'],
  ['自信领导，热情引领', '心情低落，控制欲强', 'BUY', 'HOLD', '强势板块龙头'],
  ['远见领袖，掌控大局', '暴君专制，急功近利', 'BUY_STRONG', 'SELL', '板块大佬带动'],
]

const CUPS_DATA: MinorRow[] = [
  ['情感新生，灵感涌现', '情感受阻，机会错失', 'BUY', 'WAIT', '新情绪启动'],
  ['和谐结合，伙伴关系', '关系破裂，失衡', 'BUY', 'SELL', '强力共识'],
  ['庆祝友谊，和睦欢愉', '过度纵情，关系疏远', 'BUY', 'HOLD', '市场欢愉'],
  ['不满足，错失机遇', '重新审视，发现机会', 'WAIT', 'BUY_SMALL', '厌倦盘整'],
  ['失望悲伤，专注损失', '走出阴霾，宽容释怀', 'SELL', 'BUY', '悲观情绪'],
  ['怀旧美好，纯真喜悦', '拒绝长大，沉溺过去', 'HOLD', 'SELL', '怀旧心态持有'],
  ['幻想选择，难以决定', '看清现实，作出选择', 'WAIT', 'BUY', '选择困难'],
  ['放下追寻，转向新方向', '执着停留，错过转机', 'SELL', 'HOLD', '止盈止损切换'],
  ['满足感，愿望实现', '贪心不知足，欲求不满', 'HOLD', 'SELL', '知足常乐'],
  ['圆满和谐，家庭幸福', '失谐，价值观冲突', 'BUY_STRONG', 'SELL', '全面看好'],
  ['敏感感性，艺术启发', '情绪化，幻想破灭', 'BUY_SMALL', 'WAIT', '情绪驱动小机会'],
  ['浪漫追求，理想主义', '过度理想，不切实际', 'BUY', 'AVOID', '过度乐观'],
  ['情感成熟，直觉深邃', '情感操纵，依赖过度', 'HOLD', 'SELL', '成熟情绪持有'],
  ['情感大师，慈悲领导', '情绪化领导，喜怒无常', 'BUY', 'AVOID', '情绪化龙头'],
]

const SWORDS_DATA: MinorRow[] = [
  ['清晰思路，突破认知', '混乱思维，决策错误', 'BUY', 'AVOID', '思路清晰'],
  ['两难抉择，僵局僵持', '走出僵局，做出决定', 'WAIT', 'BUY', '决策两难'],
  ['心痛失落，悲伤打击', '走出心痛，开始疗愈', 'SELL_STRONG', 'BUY_SMALL', '重大利空'],
  ['休整复原，养精蓄锐', '醒来面对，无法继续休息', 'HOLD', 'BUY', '暂停休整'],
  ['惨胜悲伤，得不偿失', '和解妥协，放下争斗', 'SELL', 'HOLD', '得不偿失的胜利'],
  ['过渡转换，离开困境', '停滞抗拒，无法过渡', 'BUY', 'WAIT', '转换期'],
  ['欺骗策略，逃避问题', '诚实面对，承担责任', 'AVOID', 'BUY_SMALL', '市场可能有诈'],
  ['束缚受限，自我设限', '解开束缚，重获自由', 'AVOID', 'BUY', '自我束缚'],
  ['焦虑恐惧，噩梦缠身', '走出焦虑，希望来临', 'AVOID', 'BUY_SMALL', '极度恐慌'],
  ['彻底失败，跌至谷底', '触底反弹，新生开始', 'SELL_STRONG', 'BUY', '谷底信号'],
  ['敏锐观察，求知好奇', '言语刻薄，散布流言', 'WAIT', 'AVOID', '信息收集'],
  ['迅速行动，雷厉风行', '鲁莽冲撞，过度激进', 'BUY_STRONG', 'AVOID', '极速行情'],
  ['理性独立，犀利洞察', '冷漠刻板，过度批判', 'HOLD', 'WAIT', '理性持有'],
  ['权威清晰，公正决断', '专制冷酷，权力滥用', 'BUY', 'SELL', '权威认可'],
]

const PENTACLES_DATA: MinorRow[] = [
  ['财富新机遇，踏实开始', '机遇错失，财务不稳', 'BUY_STRONG', 'WAIT', '明确财务机会'],
  ['平衡资源，灵活管理', '失衡，无法兼顾', 'HOLD', 'SELL', '资金平衡'],
  ['协作成果，技艺精进', '缺乏合作，质量低下', 'BUY', 'WAIT', '团队协作出果'],
  ['守财保守，过度紧握', '慷慨投入，减少囤积', 'HOLD', 'BUY_SMALL', '持币观望'],
  ['贫困忧虑，被排除在外', '走出困境，重获机会', 'AVOID', 'BUY_SMALL', '极度悲观'],
  ['分享给予，慷慨支持', '自私小气，不平等', 'BUY', 'WAIT', '资金支持'],
  ['评估收获，耐心等待', '缺乏耐心，没有回报', 'HOLD', 'SELL', '评估持仓'],
  ['勤奋专注，技艺精进', '懈怠懒惰，质量低下', 'BUY', 'WAIT', '稳步积累'],
  ['独立富足，自给自足', '财务依赖，挥霍无度', 'BUY_STRONG', 'SELL', '全面富足'],
  ['家族传承，长期富足', '财产纠纷，传承断裂', 'BUY_STRONG', 'SELL', '长期价值'],
  ['学习投资，新机会启动', '懒散拖延，学习受阻', 'BUY_SMALL', 'WAIT', '学习中机会'],
  ['勤奋稳健，可靠工作', '停滞不前，效率低下', 'HOLD', 'SELL', '稳健持有'],
  ['富足慷慨，物质安全', '过度物质，自私守财', 'BUY', 'HOLD', '物质富足'],
  ['成功富有，物质成就', '贪婪腐败，物质迷恋', 'BUY_STRONG', 'SELL', '财富顶峰'],
]

const SUIT_DATA = {
  wands: WANDS_DATA, cups: CUPS_DATA, swords: SWORDS_DATA, pentacles: PENTACLES_DATA,
} as const

function makeMinorArcana(): TarotCard[] {
  const cards: TarotCard[] = []
  for (const [suitKey, info] of Object.entries(SUITS_INFO) as Array<[keyof typeof SUITS_INFO, typeof SUITS_INFO[keyof typeof SUITS_INFO]]>) {
    const data = SUIT_DATA[suitKey]
    data.forEach((row, i) => {
      const [up, rev, sigUp, sigRev, note] = row
      cards.push({
        id: `${suitKey}_${i + 1}`,
        name: `${RANKS_EN[i]} of ${info.cn} (${RANKS_CN[i]}${info.cn})`,
        suit: suitKey,
        rank: RANKS_EN[i],
        element: info.element,
        keywords: [info.domain, up.split('，')[0]],
        upright: up,
        reversed: rev,
        trade_upright: { signal: sigUp, note: `${note}（正位）` },
        trade_reversed: { signal: sigRev, note: `${note}（逆位反向）` },
      })
    })
  }
  return cards
}

export const MINOR_ARCANA = makeMinorArcana()
export const FULL_DECK: TarotCard[] = [...MAJOR_ARCANA, ...MINOR_ARCANA]

if (FULL_DECK.length !== 78) {
  throw new Error(`Tarot deck must have 78 cards, got ${FULL_DECK.length}`)
}

// ============================================================
// 牌阵
// ============================================================

export interface TarotSpread {
  name: string
  positions: string[]
  description: string
}

export const SPREADS: Record<string, TarotSpread> = {
  single: {
    name: '单牌阵 (Single Card)',
    positions: ['核心信号'],
    description: '最简单的牌阵，针对单一明确问题。',
  },
  three_card: {
    name: '三牌阵 (Past-Present-Future)',
    positions: ['过去/起因', '现在/状态', '未来/趋势'],
    description: '经典三段式，看事情的起承转合。',
  },
  trade_decision: {
    name: '交易决策五牌阵',
    positions: ['市场状态', '外部环境', '潜在风险', '应对策略', '可能结果'],
    description: '专为交易设计的五牌阵，全面评估一次交易决策。',
  },
  celtic_cross: {
    name: '凯尔特十字 (Celtic Cross)',
    positions: [
      '1.当前情况', '2.挑战障碍', '3.过往根基', '4.近期过去',
      '5.可能未来', '6.近期未来', '7.自我心态', '8.外部影响',
      '9.希望恐惧', '10.最终结果',
    ],
    description: '最经典完整的牌阵，10张牌深度解读。',
  },
}
