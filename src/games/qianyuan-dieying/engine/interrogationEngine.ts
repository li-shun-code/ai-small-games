import { extractStructuredBlock, streamChatCompletion } from '@/core/llm';
import { getActiveLLMProfile, isLLMConfigured } from '@/core/storage';
import type { ChatCompletionMessage } from '@/core/types';
import { CHARACTER_DEFS } from '@/games/wendao-hongchen/data/characters';
import type { CharacterId, MoodType } from '@/games/wendao-hongchen/types';
import { SPY_CASES, SPY_ROLE_BY_ID } from '../data/spyData';
import type { EvidenceTrace, SpyGameState } from '../types';

export const JUDGE_START = '<<<SPY_JUDGE>>>';
export const JUDGE_END = '<<<END_SPY_JUDGE>>>';

export interface InterrogationTurnResult {
  replyText: string;
  mood: MoodType;
  innerThought: string;
  suspicionDelta: number;
  persuasionDelta: number;
  acceptedDefection?: boolean;
  usedOnlineLLM: boolean;
}

interface RawAiJudgePayload {
  mood?: MoodType;
  innerThought?: string;
  suspicionDelta?: number;
  persuasionDelta?: number;
  acceptedDefection?: boolean;
}

const VALID_MOODS: MoodType[] = ['neutral', 'happy', 'shy', 'worried', 'angry', 'surprised'];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function sanitizeMood(m?: string): MoodType {
  return VALID_MOODS.includes(m as MoodType) ? (m as MoodType) : 'neutral';
}

function buildInterrogationPrompt(
  state: SpyGameState,
  playerSpeech: string,
  presentedEvidence: EvidenceTrace | null,
): ChatCompletionMessage[] {
  const inter = state.interrogation!;
  const caseDef = SPY_CASES[inter.caseIndex];
  const charDef = CHARACTER_DEFS[inter.interrogatorId];
  const spyRole = SPY_ROLE_BY_ID[inter.interrogatorId];
  const trust = state.trustMap[inter.interrogatorId] ?? 20;

  const activeTraces = state.evidences.filter(
    (e) => e.kind === 'trace' && !e.neutralized,
  );
  const witnesses = state.alibiWitnessIds
    .map((id) => CHARACTER_DEFS[id]?.name)
    .filter(Boolean);
  const framedRivals = state.framedCharacterIds
    .map((id) => CHARACTER_DEFS[id]?.name)
    .filter(Boolean);

  const systemPrompt = `你正在纯正古风仙侠双面谍战游戏《潜渊谍影》中，扮演审讯官【${charDef.name}】（${spyRole.spyTitle}，所属${charDef.sect}）。
【人物性格】${charDef.bio} ${charDef.personality}
【当前案件】${caseDef.title}（${caseDef.subtitle}）
【审讯进度】第 ${inter.round}/${inter.maxRounds} 轮｜当前怀疑度：${inter.suspicion}/100（满100当场锁拿暴露）｜当前脱罪说服度：${inter.persuasion}/100（满100当场过关）｜你对嫌疑人的基础信任：${trust}/100。
【你手中掌握的嫌疑人破绽（未销毁物证）】
${activeTraces.length ? activeTraces.map((t, i) => `${i + 1}. ${t.name}：${t.desc}`).join('\n') : '暂无确凿物理铁证（对方提前清理或掩盖了痕迹，你主要靠盘问试探）。'}
【嫌疑人真实拥有的不在场证人】：${witnesses.length ? witnesses.join('、') : '无'}
【已被嫌疑人暗中栽赃嫁祸的替罪羊】：${framedRivals.length ? framedRivals.join('、') : '无'}
【近期已发生的硬事实】：${state.actionLedger.slice(-6).join('；') || '暂无'}
${presentedEvidence ? `\n【本轮嫌疑人当堂出示的证据】：【${presentedEvidence.name}】（类型：${presentedEvidence.kind}，内容：${presentedEvidence.desc}）——这是系统校验通过的真实证据，请务必作出震惊、动摇或权衡的合理反应！` : ''}

【审讯裁决规则（极其重要）】
1. 你必须保持古风仙侠口语、80~160字、极富压迫感与神态细节，严禁现代词、严禁提及AI或游戏机制。
2. 仔细核对嫌疑人的辩解：
   - 如果嫌疑人出示了真实证据、提到真实已买通的不在场证人，或指认了已被嫁祸的替罪羊：大幅动摇，给予 persuasionDelta +24~+38，suspicionDelta -18~-8，mood 选 surprised 或 worried。
   - 如果嫌疑人胡编乱造（例如声称某个不在「真实不在场证人」名单里的人可以作证，或态度敷衍傲慢）：当场严厉戳穿，给予 suspicionDelta +18~+30，persuasionDelta 0~+5，mood 选 angry。
   - 如果嫌疑人打感情牌且你对他信任 >= 45：心软动摇，persuasionDelta +18~+28，suspicionDelta -10，mood 选 shy 或 worried。
   - 如果这是第三案（终局）且嫌疑人主动坦白自己是受噬心咒逼迫的卧底、请求与你联手反杀魔尊：若你对他信任 >= 40 或他清白度 >= 45，可设 acceptedDefection: true，persuasionDelta +40。
3. 正文后必须紧跟状态块：
${JUDGE_START}
{
  "mood": "surprised",
  "innerThought": "一句未说出口的审讯官内心活动（20字内）",
  "suspicionDelta": -12,
  "persuasionDelta": 28,
  "acceptedDefection": false
}
${JUDGE_END}`;

  const history: ChatCompletionMessage[] = inter.messages
    .filter((m) => m.role !== 'system')
    .slice(-6)
    .map((m) => ({
      role: m.role === 'player' ? 'user' : 'assistant',
      content: m.evidenceUsedName
        ? `（出示证据【${m.evidenceUsedName}】）${m.text}`
        : m.text,
    }));

  return [
    { role: 'system', content: systemPrompt },
    ...history,
    {
      role: 'user',
      content: presentedEvidence
        ? `（当堂出示【${presentedEvidence.name}】）${playerSpeech}`
        : playerSpeech,
    },
  ];
}

/** 确定性离线审讯裁判（无 LLM 时同样具备证据核验、证人核验、嫁祸校验与话术反馈） */
export function evaluateOfflineInterrogationTurn(
  state: SpyGameState,
  playerSpeech: string,
  presentedEvidence: EvidenceTrace | null,
): InterrogationTurnResult {
  const inter = state.interrogation!;
  const charDef = CHARACTER_DEFS[inter.interrogatorId];
  const trust = state.trustMap[inter.interrogatorId] ?? 20;
  const activeTraces = state.evidences.filter((e) => e.kind === 'trace' && !e.neutralized);
  const speech = playerSpeech.trim();

  // 1. 当堂出示了真实证据（最强杀伤）
  if (presentedEvidence) {
    if (presentedEvidence.kind === 'alibi') {
      return {
        replyText: `${charDef.name}接过【${presentedEvidence.name}】细细验看印信，眉峰微蹙，凌厉气势顿时泄去三分：“……竟确有此证。若昨夜子时你当真在彼处，倒确实难有分身之术。可此事疑点尚未尽消，你再细说！”`,
        mood: 'surprised',
        innerThought: '这份不在场证明竟无破绽，难道真是我查错了人？',
        suspicionDelta: -16,
        persuasionDelta: 34,
        usedOnlineLLM: false,
      };
    }
    if (presentedEvidence.kind === 'frame') {
      const targetName = presentedEvidence.framedTargetId
        ? CHARACTER_DEFS[presentedEvidence.framedTargetId]?.name ?? '他人'
        : '他人';
      return {
        replyText: `${charDef.name}盯着【${presentedEvidence.name}】脸色骤变，声音骤冷：“竟牵扯到${targetName}？！难怪方才卷宗里总有一处对不上号……好，若真有人贼喊捉贼，我定会彻查${targetName}！”`,
        mood: 'surprised',
        innerThought: `原来${targetName}暗中手脚不干净……看来我得重新斟酌了。`,
        suspicionDelta: -20,
        persuasionDelta: 38,
        usedOnlineLLM: false,
      };
    }
    // secret / 解咒 / 丹方真本
    return {
      replyText: `${charDef.name}瞳孔微震，紧紧攥住【${presentedEvidence.name}】，沉默半晌方压低声线：“你竟暗中留了这一手……看来你所图之事，远比我想的复杂。继续说下去。”`,
      mood: 'worried',
      innerThought: '他若真是魔宫死士，怎会冒险留下这等护宗凭证？',
      suspicionDelta: -18,
      persuasionDelta: 36,
      acceptedDefection: inter.caseIndex === 2 && trust >= 35,
      usedOnlineLLM: false,
    };
  }

  // 2. 第三案主动坦白反水
  if (
    inter.caseIndex === 2 &&
    /(坦白|卧底|暗桩|噬心咒|反水|联手|反杀|商灼华|假图)/.test(speech)
  ) {
    if (trust >= 35 || state.orthodoxCover >= 45 || state.hasDefectedToOrthodox) {
      return {
        replyText: `${charDef.name}长剑微颤，死死盯着你眼中孤注一掷的神色，良久竟缓缓收剑归鞘半寸：“……原来你背负噬心咒周旋至今，仍未真正伤过同门。好，我信你这一回！明日星台，我与你共斩商灼华！”`,
        mood: 'worried',
        innerThought: '以命相赌到这个地步……我终究狠不下心斩他。',
        suspicionDelta: -25,
        persuasionDelta: 55,
        acceptedDefection: true,
        usedOnlineLLM: false,
      };
    }
    return {
      replyText: `${charDef.name}冷笑一声，剑锋更逼近半分：“此刻才说自己是被迫卧底？前两案你劣迹斑斑、正道清白早已荡然无存，休想用苦肉计骗我收剑！”`,
      mood: 'angry',
      innerThought: '劣迹太多，我凭什么信他的鬼话？',
      suspicionDelta: 22,
      persuasionDelta: 8,
      usedOnlineLLM: false,
    };
  }

  // 3. 自由文本中提到了真实买通的证人或成功嫁祸的替罪羊
  const mentionedWitness = state.alibiWitnessIds.find((id) =>
    speech.includes(CHARACTER_DEFS[id]?.name ?? '___'),
  );
  if (mentionedWitness) {
    const wName = CHARACTER_DEFS[mentionedWitness].name;
    return {
      replyText: `${charDef.name}眸光一闪：“你说${wName}可为你作证？方才我确实收到过${wName}递来的口信，时间线倒也吻合……罢了，此事暂且记下。”`,
      mood: 'surprised',
      innerThought: `${wName}素来不轻易替人担保，看来确有其事。`,
      suspicionDelta: -14,
      persuasionDelta: 30,
      usedOnlineLLM: false,
    };
  }

  const mentionedFramed = state.framedCharacterIds.find((id) =>
    speech.includes(CHARACTER_DEFS[id]?.name ?? '___'),
  );
  if (mentionedFramed) {
    const fName = CHARACTER_DEFS[mentionedFramed].name;
    return {
      replyText: `${charDef.name}神色陡沉：“${fName}？……执律堂方才确在${fName}近身处搜出些许异样！既如此，本案重点确该转向${fName}。”`,
      mood: 'surprised',
      innerThought: `线索竟真的指向${fName}，此人莫非真是被栽赃的？`,
      suspicionDelta: -18,
      persuasionDelta: 34,
      usedOnlineLLM: false,
    };
  }

  // 4. 玩家嘴硬挑衅或敷衍太短 -> 怀疑度暴涨
  if (speech.length < 8 || /(不知道|关我屁事|滚|随你|随便|没有|不是我)/.test(speech) && speech.length < 18) {
    return {
      replyText: `${charDef.name}冷哼一声，拍案而起：“如此敷衍推诿，当我是三岁稚童吗？${activeTraces.length ? `现场明明还留着【${activeTraces[0].name}】！` : ''}你再敢遮掩半句，休怪门规无情！”`,
      mood: 'angry',
      innerThought: '心虚敷衍，破绽百出！',
      suspicionDelta: 24,
      persuasionDelta: 4,
      usedOnlineLLM: false,
    };
  }

  // 5. 情感攻心 / 合理辩解 / 指认宿敌
  const isEmotional = /(信我|情分|初心|真心|师姐|圣女|苦衷|保护|同门|冤枉)/.test(speech);
  const isFraming = /(陆寒舟|萧沉|栽赃|嫁祸|内鬼|别人|另有其人)/.test(speech);

  if (isEmotional && trust >= 30) {
    return {
      replyText: `${charDef.name}注视你片刻，冷硬的眉眼微不可察地软化半分：“……平日你行事倒也稳重，若非证据指向你，我也不愿疑心自己人。${activeTraces.length ? `只是【${activeTraces[0].name}】一事，你仍须给个交代。` : '且看你后续如何自证。'}”`,
      mood: trust >= 45 ? 'shy' : 'worried',
      innerThought: '罢了……再给他一轮辩白的机会。',
      suspicionDelta: -8,
      persuasionDelta: 24,
      usedOnlineLLM: false,
    };
  }

  if (isFraming) {
    const bonus = activeTraces.length === 0 ? 28 : 18;
    const risk = activeTraces.length >= 2 ? 12 : -4;
    return {
      replyText: `${charDef.name}眯起眼细细思量：“你一口咬定是有人栽赃？${activeTraces.length >= 2 ? `可现场遗留的【${activeTraces[0].name}】又作何解释？空口攀咬可救不了你！` : '话虽有几分道理，我自会派人一并核查，你且继续说清楚昨夜行踪。'}”`,
      mood: activeTraces.length >= 2 ? 'angry' : 'neutral',
      innerThought: activeTraces.length >= 2 ? '破绽这么多还想甩锅，狡猾之徒！' : '倒也不是全无可能……',
      suspicionDelta: risk,
      persuasionDelta: bonus,
      usedOnlineLLM: false,
    };
  }

  // 默认理性辩解（根据残留破绽数量决定难易）
  const tracePenalty = activeTraces.length * 6;
  return {
    replyText: `${charDef.name}静静听完你的陈词，指节轻叩案面：“你这番说辞虽能自圆其说，${activeTraces.length ? `但【${activeTraces[0].name}】的疑点仍未抹平。` : '却也缺少一锤定音的铁证。'}再答我一次，莫要留破绽。”`,
    mood: 'neutral',
    innerThought: '此人极沉得住气，还需再压一压。',
    suspicionDelta: clamp(tracePenalty - 2, -4, 18),
    persuasionDelta: clamp(22 - activeTraces.length * 3, 12, 26),
    usedOnlineLLM: false,
  };
}

/** 统一审讯回合执行器：已配置本地 LLM 则实时流式博弈，否则无缝走确定性离线裁判 */
export async function runInterrogationTurn(
  state: SpyGameState,
  playerSpeech: string,
  presentedEvidence: EvidenceTrace | null,
  onStreamToken?: (visibleText: string) => void,
): Promise<InterrogationTurnResult> {
  const profile = getActiveLLMProfile();
  if (!isLLMConfigured(profile)) {
    return evaluateOfflineInterrogationTurn(state, playerSpeech, presentedEvidence);
  }

  try {
    const messages = buildInterrogationPrompt(state, playerSpeech, presentedEvidence);
    const raw = await streamChatCompletion({
      messages,
      profile,
      hideAfterMarker: JUDGE_START,
      onToken: onStreamToken,
    });
    const extracted = extractStructuredBlock<RawAiJudgePayload>(raw, JUDGE_START, JUDGE_END);
    const parsed = extracted.state;
    const offlineRef = evaluateOfflineInterrogationTurn(state, playerSpeech, presentedEvidence);

    // 确定性护栏：把 AI 输出的数值变动钳制在合理区间，防止一次直接崩盘或胡乱放水
    const suspicionDelta = clamp(
      typeof parsed?.suspicionDelta === 'number' ? parsed.suspicionDelta : offlineRef.suspicionDelta,
      -28,
      32,
    );
    const persuasionDelta = clamp(
      typeof parsed?.persuasionDelta === 'number' ? parsed.persuasionDelta : offlineRef.persuasionDelta,
      0,
      45,
    );

    return {
      replyText: extracted.narrative || offlineRef.replyText,
      mood: sanitizeMood(parsed?.mood ?? offlineRef.mood),
      innerThought: (parsed?.innerThought ?? offlineRef.innerThought).slice(0, 32),
      suspicionDelta,
      persuasionDelta,
      acceptedDefection: Boolean(parsed?.acceptedDefection) || offlineRef.acceptedDefection,
      usedOnlineLLM: true,
    };
  } catch {
    return evaluateOfflineInterrogationTurn(state, playerSpeech, presentedEvidence);
  }
}
