// ============================================================
// 六十四卦数据库
// ============================================================

import type { SignalAction } from '../types'

export interface Trigram {
  name: string
  symbol: string
  nature: string
  attribute: string
  lines: [number, number, number]  // 从下到上：1=阳 0=阴
}

export const TRIGRAMS: Record<number, Trigram> = {
  1: { name: '乾', symbol: '☰', nature: '天', attribute: '刚健', lines: [1, 1, 1] },
  2: { name: '兑', symbol: '☱', nature: '泽', attribute: '喜悦', lines: [1, 1, 0] },
  3: { name: '离', symbol: '☲', nature: '火', attribute: '光明', lines: [1, 0, 1] },
  4: { name: '震', symbol: '☳', nature: '雷', attribute: '动',   lines: [1, 0, 0] },
  5: { name: '巽', symbol: '☴', nature: '风', attribute: '入',   lines: [0, 1, 1] },
  6: { name: '坎', symbol: '☵', nature: '水', attribute: '陷',   lines: [0, 1, 0] },
  7: { name: '艮', symbol: '☶', nature: '山', attribute: '止',   lines: [0, 0, 1] },
  8: { name: '坤', symbol: '☷', nature: '地', attribute: '顺',   lines: [0, 0, 0] },
}

export interface Hexagram {
  num: number
  name: string
  meaning: string
  judgment: string
  fortune: string
  signal: SignalAction
  signal_note: string
}

// 64卦数据：键 = "上卦,下卦"
export const HEXAGRAMS: Record<string, Hexagram> = {
  '1,1':  { num: 1, name: '乾为天', meaning: '刚健中正，元亨利贞', judgment: '元亨利贞。万物之始，纯阳至刚。', fortune: '财运极佳，但需自强不息，慎防过亢。盛极而衰，宜在高位逐步获利了结。', signal: 'BUY_STRONG', signal_note: '强烈看多，但需注意上九亢龙有悔，逢高减仓' },
  '8,8':  { num: 2, name: '坤为地', meaning: '厚德载物，柔顺包容', judgment: '元亨。利牝马之贞。先迷后得主。', fortune: '财运稳健，宜守不宜攻。顺势而为，跟随大盘。', signal: 'HOLD', signal_note: '持守为主，跟随主流方向' },
  '6,4':  { num: 3, name: '水雷屯', meaning: '万物始生，艰难险阻', judgment: '元亨利贞。勿用，有攸往，利建侯。', fortune: '起步艰难，不宜急进。资金被困或开局受阻，需耐心。', signal: 'WAIT', signal_note: '新仓不宜，等待破局信号' },
  '7,6':  { num: 4, name: '山水蒙', meaning: '蒙昧待启，求学求教', judgment: '亨。匪我求童蒙，童蒙求我。', fortune: '信息不明，不宜盲动。需做功课，搞清楚再入场。', signal: 'WAIT', signal_note: '信息不足，先研究再决策' },
  '6,1':  { num: 5, name: '水天需', meaning: '等待时机，饮食有道', judgment: '有孚，光亨贞吉。利涉大川。', fortune: '财运需等待时机，急则有失。耐心持有可获利。', signal: 'HOLD', signal_note: '持仓等待，时机未到不宜动作' },
  '1,6':  { num: 6, name: '天水讼', meaning: '争讼冲突，宜和不宜争', judgment: '有孚窒惕，中吉，终凶。不利涉大川。', fortune: '财上多有纠纷，避免与人争利。市场分歧大，宜避战。', signal: 'AVOID', signal_note: '市场分歧大，避免参与' },
  '8,6':  { num: 7, name: '地水师', meaning: '兴师动众，纪律严明', judgment: '贞，丈人吉，无咎。', fortune: '可成大事但需纪律。投资如打仗，遵守规则方能取胜。', signal: 'BUY', signal_note: '可入场，但严守纪律和止损' },
  '6,8':  { num: 8, name: '水地比', meaning: '亲近团结，依附相助', judgment: '吉。原筮元永贞，无咎。', fortune: '宜合作共赢。跟随强势板块或主力。', signal: 'BUY', signal_note: '跟随趋势，与主流站在一起' },
  '5,1':  { num: 9, name: '风天小畜', meaning: '小有积蓄，蓄势待发', judgment: '亨。密云不雨，自我西郊。', fortune: '积累阶段，小有进财。蓄势之时，不宜激进。', signal: 'BUY_SMALL', signal_note: '小仓位试探，蓄势中' },
  '1,2':  { num: 10, name: '天泽履', meaning: '如履薄冰，谨慎前行', judgment: '履虎尾，不咥人，亨。', fortune: '财运中需谨慎，履险如夷。投资需小心。', signal: 'HOLD', signal_note: '谨慎为上，不宜重仓' },
  '8,1':  { num: 11, name: '地天泰', meaning: '天地交泰，万事亨通', judgment: '小往大来，吉亨。', fortune: '财运通达，万事顺意。市场和谐，大势向上。', signal: 'BUY_STRONG', signal_note: '大势向上，可加大仓位' },
  '1,8':  { num: 12, name: '天地否', meaning: '天地不交，闭塞不通', judgment: '否之匪人，不利君子贞。大往小来。', fortune: '财运闭塞，多有阻碍。市场流动性差，宜清仓观望。', signal: 'SELL', signal_note: '市场闭塞，减仓避险' },
  '1,3':  { num: 13, name: '天火同人', meaning: '与人同心，志同道合', judgment: '同人于野，亨。利涉大川。', fortune: '合作可成大事。跟随大势或抱团板块。', signal: 'BUY', signal_note: '跟随主流共识方向' },
  '3,1':  { num: 14, name: '火天大有', meaning: '大获丰收，富有兴盛', judgment: '元亨。', fortune: '大有所得，财运极旺。但物极必反，要见好就收。', signal: 'BUY_STRONG', signal_note: '大势极强，但接近顶部要警觉' },
  '8,7':  { num: 15, name: '地山谦', meaning: '谦虚谨慎，福报自来', judgment: '亨。君子有终。', fortune: '守谦得福。低位布局，不张扬反而有所得。', signal: 'BUY', signal_note: '低位布局，谦守得利' },
  '4,8':  { num: 16, name: '雷地豫', meaning: '和悦欢乐，预备先行', judgment: '利建侯行师。', fortune: '有喜事可期。提前布局，可获先机。', signal: 'BUY', signal_note: '可提前布局，预期向好' },
  '2,4':  { num: 17, name: '泽雷随', meaning: '随顺时势，跟从而动', judgment: '元亨利贞，无咎。', fortune: '顺势而为，财源自来。跟随趋势不逆势。', signal: 'BUY', signal_note: '顺势操作，随大流' },
  '7,5':  { num: 18, name: '山风蛊', meaning: '积弊待整，治乱革新', judgment: '元亨，利涉大川。先甲三日，后甲三日。', fortune: '需整顿旧账。清仓换股或调整持仓结构。', signal: 'SELL', signal_note: '需调仓换股，旧仓位处理' },
  '8,2':  { num: 19, name: '地泽临', meaning: '由上临下，大有作为', judgment: '元亨利贞。至于八月有凶。', fortune: '财运渐入佳境。但需注意时间性，到顶要离场。', signal: 'BUY', signal_note: '趋势渐好，但有时间窗口' },
  '5,8':  { num: 20, name: '风地观', meaning: '观察形势，审视思考', judgment: '盥而不荐，有孚颙若。', fortune: '宜观察不宜行动。市场需观望。', signal: 'WAIT', signal_note: '观望为主，等明确信号' },
  '3,4':  { num: 21, name: '火雷噬嗑', meaning: '刚柔相济，啮合除害', judgment: '亨，利用狱。', fortune: '需果断处理障碍。止损切割不利持仓。', signal: 'SELL', signal_note: '果断处理亏损仓位' },
  '7,3':  { num: 22, name: '山火贲', meaning: '文饰之卦，注重外表', judgment: '亨。小利有攸往。', fortune: '外表光鲜内里一般。表面强势的标的需小心。', signal: 'HOLD', signal_note: '看清基本面，勿被表象迷惑' },
  '7,8':  { num: 23, name: '山地剥', meaning: '剥落崩塌，阴盛阳衰', judgment: '不利有攸往。', fortune: '财运剥落，多有损失。市场下行，避险为主。', signal: 'SELL_STRONG', signal_note: '强烈卖出，避免抄底' },
  '8,4':  { num: 24, name: '地雷复', meaning: '一阳来复，否极泰来', judgment: '亨。出入无疾，朋来无咎。', fortune: '运势回升，触底反弹。可以左侧布局。', signal: 'BUY', signal_note: '底部信号，可分批建仓' },
  '1,4':  { num: 25, name: '天雷无妄', meaning: '无妄之灾，顺其自然', judgment: '元亨利贞。其匪正有眚。', fortune: '守正得利，妄动有灾。不要贪心追涨。', signal: 'HOLD', signal_note: '不贪不抢，守正即可' },
  '7,1':  { num: 26, name: '山天大畜', meaning: '大有积蓄，止健蓄德', judgment: '利贞，不家食吉。利涉大川。', fortune: '积蓄丰厚，可大有作为。资金充足时可重仓优质标的。', signal: 'BUY_STRONG', signal_note: '资金充足时可重仓' },
  '7,4':  { num: 27, name: '山雷颐', meaning: '颐养之道，注重养护', judgment: '贞吉。观颐，自求口实。', fortune: '需自食其力。投资靠自己研究判断。', signal: 'HOLD', signal_note: '靠自己研究，不盲从' },
  '2,5':  { num: 28, name: '泽风大过', meaning: '栋桡阳刚，过盛之极', judgment: '栋桡。利有攸往，亨。', fortune: '过犹不及。仓位过重需减磅。', signal: 'SELL', signal_note: '仓位过重，减仓' },
  '6,6':  { num: 29, name: '坎为水', meaning: '重重险陷，习坎之卦', judgment: '习坎，有孚，维心亨。', fortune: '重重险阻，财运凶险。市场极度危险。', signal: 'AVOID', signal_note: '极度危险，绝对避险' },
  '3,3':  { num: 30, name: '离为火', meaning: '光明附丽，文明之象', judgment: '利贞，亨。畜牝牛，吉。', fortune: '光明顺利，但需依附主流。跟随强势板块。', signal: 'BUY', signal_note: '跟随主流热点' },
  '2,7':  { num: 31, name: '泽山咸', meaning: '感应交流，相互感化', judgment: '亨，利贞，取女吉。', fortune: '感应迅速，市场情绪共振。情绪驱动行情，需快速反应。', signal: 'BUY', signal_note: '情绪驱动行情，快进快出' },
  '4,5':  { num: 32, name: '雷风恒', meaning: '持之以恒，长久之道', judgment: '亨，无咎，利贞。利有攸往。', fortune: '长久之道，宜长期持有。趋势行情中坚定持有。', signal: 'HOLD', signal_note: '长线持有，不被短线扰动' },
  '1,7':  { num: 33, name: '天山遁', meaning: '退避隐遁，明哲保身', judgment: '亨。小利贞。', fortune: '宜退不宜进。高位减仓避险。', signal: 'SELL', signal_note: '高位退场避险' },
  '4,1':  { num: 34, name: '雷天大壮', meaning: '阳刚壮盛，但戒妄动', judgment: '利贞。', fortune: '气势壮盛但易过头。趋势强但要警惕过热。', signal: 'BUY', signal_note: '强势行情但戒过度' },
  '3,8':  { num: 35, name: '火地晋', meaning: '晋升发达，光明上进', judgment: '康侯用锡马蕃庶，昼日三接。', fortune: '财运晋升，蒸蒸日上。', signal: 'BUY_STRONG', signal_note: '上升趋势明确' },
  '8,3':  { num: 36, name: '地火明夷', meaning: '光明受损，韬光养晦', judgment: '利艰贞。', fortune: '财运受困，宜韬光养晦。市场低迷，藏拙为上。', signal: 'AVOID', signal_note: '市场低迷，藏拙避险' },
  '5,3':  { num: 37, name: '风火家人', meaning: '齐家之卦，内部和睦', judgment: '利女贞。', fortune: '财运在内不在外。整理自己持仓为主。', signal: 'HOLD', signal_note: '整理内部持仓' },
  '3,2':  { num: 38, name: '火泽睽', meaning: '背离不合，求同存异', judgment: '小事吉。', fortune: '意见分歧，财运反复。市场多空分歧大。', signal: 'WAIT', signal_note: '多空分歧，不宜重仓' },
  '6,7':  { num: 39, name: '水山蹇', meaning: '前阻后险，蹇难之时', judgment: '利西南，不利东北。利见大人。', fortune: '财运受阻，举步维艰。市场行进困难。', signal: 'AVOID', signal_note: '市场艰难，避免新仓' },
  '4,6':  { num: 40, name: '雷水解', meaning: '解除危难，化险为夷', judgment: '利西南。无所往，其来复吉。', fortune: '危难化解，财运转好。困境后的转机。', signal: 'BUY', signal_note: '困境转机，可入场' },
  '7,2':  { num: 41, name: '山泽损', meaning: '损下益上，损己利人', judgment: '有孚，元吉，无咎。', fortune: '短期损失换长期收益。短线亏损可承受换长线机会。', signal: 'BUY', signal_note: '短亏长盈，可建仓' },
  '5,4':  { num: 42, name: '风雷益', meaning: '损上益下，增益获利', judgment: '利有攸往，利涉大川。', fortune: '财运增益，得人相助。明显的获利机会。', signal: 'BUY_STRONG', signal_note: '明确获利机会' },
  '2,1':  { num: 43, name: '泽天夬', meaning: '决断果决，刚柔决断', judgment: '扬于王庭，孚号有厉。', fortune: '需果断决策。该止损止损，该获利获利。', signal: 'SELL', signal_note: '果断了结，不拖泥带水' },
  '1,5':  { num: 44, name: '天风姤', meaning: '邂逅相遇，阴长阳消', judgment: '女壮，勿用取女。', fortune: '意外相遇但隐藏风险。看似机会实则陷阱。', signal: 'AVOID', signal_note: '看似机会实为陷阱' },
  '2,8':  { num: 45, name: '泽地萃', meaning: '聚集众人，万物聚合', judgment: '亨。王假有庙，利见大人。', fortune: '财富聚集。资金抱团，跟随主流。', signal: 'BUY', signal_note: '资金抱团方向' },
  '8,5':  { num: 46, name: '地风升', meaning: '积小成大，循序上升', judgment: '元亨。用见大人，勿恤。南征吉。', fortune: '财运渐升，日积月累。慢牛行情。', signal: 'BUY', signal_note: '慢牛持有，逐步加仓' },
  '2,6':  { num: 47, name: '泽水困', meaning: '处境困窘，穷困之时', judgment: '亨，贞，大人吉，无咎。', fortune: '财运受困，难有突破。资金困境。', signal: 'AVOID', signal_note: '资金困境，先解困' },
  '6,5':  { num: 48, name: '水风井', meaning: '井水养人，源源不断', judgment: '改邑不改井，无丧无得。', fortune: '稳定收入，但增长有限。稳定收益类资产。', signal: 'HOLD', signal_note: '稳定收益，不求暴利' },
  '2,3':  { num: 49, name: '泽火革', meaning: '变革之卦，去故鼎新', judgment: '已日乃孚。元亨利贞，悔亡。', fortune: '变革带来机遇。重大调整后有新机。', signal: 'BUY', signal_note: '变革后新机，可布局' },
  '3,5':  { num: 50, name: '火风鼎', meaning: '鼎新之卦，革新创立', judgment: '元吉，亨。', fortune: '新格局形成，财运稳固。新趋势确立。', signal: 'BUY_STRONG', signal_note: '新趋势确立，重仓' },
  '4,4':  { num: 51, name: '震为雷', meaning: '震动惊恐，雷霆万钧', judgment: '亨。震来虩虩，笑言哑哑。', fortune: '市场剧烈震荡。波动巨大需警觉。', signal: 'AVOID', signal_note: '剧烈震荡，远离' },
  '7,7':  { num: 52, name: '艮为山', meaning: '止之卦，知止有定', judgment: '艮其背，不获其身。行其庭，不见其人。', fortune: '宜止不宜行。该停手时就停手。', signal: 'HOLD', signal_note: '停手不动，静观' },
  '5,7':  { num: 53, name: '风山渐', meaning: '循序渐进，按部就班', judgment: '女归吉，利贞。', fortune: '财运渐进，不可急躁。慢慢累积。', signal: 'BUY_SMALL', signal_note: '小仓位逐步建仓' },
  '4,2':  { num: 54, name: '雷泽归妹', meaning: '归之嫁人，有失常理', judgment: '征凶，无攸利。', fortune: '财运不顺，多有挫折。不正常的机会要远离。', signal: 'AVOID', signal_note: '不正常机会，远离' },
  '4,3':  { num: 55, name: '雷火丰', meaning: '丰盛繁荣，盛极必衰', judgment: '亨，王假之，勿忧，宜日中。', fortune: '财运丰盛，但盛极必衰。顶部信号要警觉。', signal: 'SELL', signal_note: '顶部信号，逢高减仓' },
  '3,7':  { num: 56, name: '火山旅', meaning: '羁旅他乡，谨慎处之', judgment: '小亨，旅贞吉。', fortune: '异地求财，小有所得。短期投资为主。', signal: 'BUY_SMALL', signal_note: '短线投资，小仓位' },
  '5,5':  { num: 57, name: '巽为风', meaning: '顺从谦逊，循序渐进', judgment: '小亨，利有攸往，利见大人。', fortune: '财运需顺应大势。小赚即可，不贪。', signal: 'BUY_SMALL', signal_note: '顺势小赚' },
  '2,2':  { num: 58, name: '兑为泽', meaning: '和悦喜悦，朋友讲习', judgment: '亨，利贞。', fortune: '财运和悦，多有进财。市场情绪好。', signal: 'BUY', signal_note: '市场情绪向好' },
  '5,6':  { num: 59, name: '风水涣', meaning: '涣散流通，离散之象', judgment: '亨。王假有庙，利涉大川，利贞。', fortune: '财运涣散，宜整合。资金分散需聚焦。', signal: 'HOLD', signal_note: '整合持仓，聚焦核心' },
  '6,2':  { num: 60, name: '水泽节', meaning: '节制之卦，适度而行', judgment: '亨。苦节，不可贞。', fortune: '节制开支，适度投资。控制仓位最重要。', signal: 'HOLD', signal_note: '节制仓位，不贪' },
  '5,2':  { num: 61, name: '风泽中孚', meaning: '中正诚信，孚信于内', judgment: '豚鱼吉，利涉大川，利贞。', fortune: '诚信得财。靠基本面而非投机。', signal: 'BUY', signal_note: '基本面投资，不投机' },
  '4,7':  { num: 62, name: '雷山小过', meaning: '稍有过度，小事可为', judgment: '亨，利贞。可小事，不可大事。', fortune: '小事可成，大事难成。小仓位试水。', signal: 'BUY_SMALL', signal_note: '小仓位试水' },
  '6,3':  { num: 63, name: '水火既济', meaning: '事已成，须防患于未然', judgment: '亨小，利贞。初吉终乱。', fortune: '已经获利，需防变化。盈利状态防回吐。', signal: 'SELL', signal_note: '已经盈利，逢高了结' },
  '3,6':  { num: 64, name: '火水未济', meaning: '事未成，需慎终如始', judgment: '亨。小狐汔济，濡其尾，无攸利。', fortune: '事未成，前景未明。机会未到。', signal: 'WAIT', signal_note: '前景未明，等待' },
}

export function getHexagram(upper: number, lower: number): Hexagram {
  const key = `${upper},${lower}`
  const hex = HEXAGRAMS[key]
  if (!hex) throw new Error(`Hexagram not found: ${key}`)
  return hex
}
