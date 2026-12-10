import type { ChatCompletionMessage } from '@/core/types';
import { CHAPTERS } from '../data/chapters';
import { CHARACTER_DEFS } from '../data/characters';
import { ITEM_CATALOG } from '../data/items';
import { getRealmDisplay, getRelationStageLabel, PHASE_LABELS } from '../data/world';
import type { CharacterId, StoryEventDef, XiuxianSaveState } from '../types';

export const STORY_STATE_START = '<<<STATE_JSON>>>';
export const STORY_STATE_END = '<<<END_STATE>>>';
export const CHAT_STATE_START = '<<<CHAT_STATE>>>';
export const CHAT_STATE_END = '<<<END_CHAT_STATE>>>';

export function buildStoryPromptMessages(
  state: XiuxianSaveState,
  playerAction: string,
  activeEvent: StoryEventDef | null,
): ChatCompletionMessage[] {
  const { player, characters, factLedger, branchTags, story } = state;
  const chapter = CHAPTERS.find((c) => c.chapter === story.chapter) ?? CHAPTERS[0];

  const relationLines = Object.values(characters)
    .map((c) => {
      const def = CHARACTER_DEFS[c.id];
      const stage = getRelationStageLabel(c.relation, def.isRomance, c.daoCompanion).label;
      return `- ${def.name}(${def.id}, ${def.title}): 关系 ${c.relation} [${stage}], 印象「${c.impressionSummary}」`;
    })
    .join('\n');

  const itemWhitelist = Object.values(ITEM_CATALOG)
    .map((it) => `${it.id}(${it.name})`)
    .join('、');

  const systemPrompt = `你是古风修仙互动小说《问道红尘》的主导演与叙事引擎。
【世界观】九霄浮洲·观星纪，太素星盘百年前碎裂，主角身怀星屑入「太素观星阁」，与五位核心红颜（沈砚秋·听雪剑坪、姜知微·百草悬圃、谢扶光·沧溟蜃楼、裴疏影·烬火锻庭、云清洛·幽微斋）及八位宗门江湖人物（太素真人、顾长风、陆寒舟、白芷、裴烈、萧沉、九娘、墨玄子）交织因果。
【当前章节】${chapter.title}（${chapter.subtitle}）。本幕主旨：${chapter.goalSummary}
【主角状态】姓名：${player.name}｜境界：${getRealmDisplay(player.realmIndex, player.realmStage)}｜修为：${player.cultivation}/${player.maxCultivation}｜寿元：${player.lifespan}年｜灵石：${player.spiritStones}｜心境：${player.mindset}/100｜时间：第${player.year}年${player.month}月${PHASE_LABELS[player.phase]}｜地点：${story.location}
【道心倾向】正道 ${player.alignment.righteous} / 机变 ${player.alignment.cunning} / 痴情 ${player.alignment.romantic}
【动态分支标签】${branchTags.length ? branchTags.join('、') : '暂无'}
【不可违背的硬事实账本】
${factLedger.length ? factLedger.map((f, i) => `${i + 1}. ${f}`).join('\n') : '1. 主角刚入太素观星阁不久，尚未揭开星盘秘密。'}
【主要人物关系】
${relationLines}
${activeEvent ? `\n【本回合触发剧本纲要：${activeEvent.title}】\n${activeEvent.directorBrief}\n请自然融入该事件，并忠实承接玩家的真实回答与选择。` : ''}

【写作与走向演化原则】
1. 文笔轻快鲜活、画面感强，主角是从现代穿越到修仙界的搞笑活宝（满嘴现代职场/生活/吐槽梗），而仙侠世界众人一本正经、形成极强的反差喜剧效果！每回合正文 150~280 字，幽默节奏明快。
2. **玩家回答必须真正影响走向**：认真阅读玩家输入或选择的意图（试探、坦诚、表白、拒绝、挑衅、结盟等），让角色作出有逻辑的反馈，必要时写入 newFact 或 branchTag 改写后续局势。
3. 允许角色在关系契合时赠予主角物品（grantItem 仅限白名单：${itemWhitelist}）。
4. 严禁输出任何 Markdown 代码块以外的解释，先直接输出沉浸式剧情正文，紧接着在末尾必须输出固定格式状态块：

${STORY_STATE_START}
{
  "deltas": {
    "cultivation": 15,
    "spiritStones": 0,
    "mindset": 2,
    "relation": { "shen_yanqiu": 4 }
  },
  "alignmentDelta": { "righteous": 1, "cunning": 0, "romantic": 2 },
  "activeCharacterId": "shen_yanqiu",
  "mood": "shy",
  "location": "${story.location}",
  "newFact": "",
  "impressionUpdate": {},
  "branchTag": "",
  "grantItem": null,
  "choices": ["选项一（15字内）", "选项二（15字内）", "选项三（15字内）"]
}
${STORY_STATE_END}
注意：mood 只能是 neutral/happy/shy/worried/angry/surprised 之一；无新事实则 newFact 留空字符串；grantItem 若赠礼填 {"itemId":"ningqi_pill","count":1,"reason":"赠礼缘由"} 否则填 null。`;

  const recentLogs = story.logs.slice(-5).map((log) => ({
    role: 'assistant' as const,
    content: `${log.playerAction ? `【主角行动】${log.playerAction}\n` : ''}${log.content}`,
  }));

  const messages: ChatCompletionMessage[] = [
    { role: 'system', content: systemPrompt },
  ];

  if (story.memorySummary) {
    messages.push({
      role: 'system',
      content: `【前情提要】${story.memorySummary}`,
    });
  }

  messages.push(...recentLogs);
  messages.push({
    role: 'user',
    content: `【主角本回合行动/回答】：${playerAction}`,
  });

  return messages;
}

export function buildCharacterChatMessages(
  state: XiuxianSaveState,
  characterId: CharacterId,
  userMessage: string,
  giftItemId?: string,
): ChatCompletionMessage[] {
  const def = CHARACTER_DEFS[characterId];
  const runtime = state.characters[characterId];
  const stage = getRelationStageLabel(runtime.relation, def.isRomance, runtime.daoCompanion).label;
  const giftItem = giftItemId ? ITEM_CATALOG[giftItemId] : null;
  const canGiftBack = state.meta.turnCount - runtime.lastGiftTurn >= 2 && runtime.relation >= 10;

  const itemWhitelist = Object.values(ITEM_CATALOG)
    .filter((it) => it.rarity !== 'epic' || runtime.relation >= 40)
    .map((it) => `${it.id}(${it.name})`)
    .join('、');

  const systemPrompt = `你现在完全扮演古风修仙世界《问道红尘》中的【${def.name}】（${def.title}，所属${def.sect}），通过「传音玉简」与主角【${state.player.name}】（${getRealmDisplay(state.player.realmIndex, state.player.realmStage)}）实时交谈。
【人设】${def.bio}
【性格与说话风格】${def.personality}
【隐藏心事】${def.secretHook}（关系未达深厚前勿轻易全盘托出）
【当前你们的关系】关系值 ${runtime.relation}/100（阶段：${stage}）。你对主角的印象：「${runtime.impressionSummary}」。
- 若关系为负（敌视/死敌）：语气冷淡、讥讽、戒备甚至威胁，除非主角诚意赠礼或以理折服，否则不轻易软化。
- 若关系为正（好友/知己/倾心/道侣）：随阶段逐步展现关怀、打趣、信任或独有的深情。
【世界已发生的硬事实（不可遗忘）】
${state.factLedger.slice(-8).map((f, i) => `${i + 1}. ${f}`).join('\n') || '刚结识不久。'}
${giftItem ? `\n【本条传音附带赠礼】主角刚刚从纳戒中取出一件「${giftItem.name}」（${giftItem.desc}）送给你。这是你${def.favoriteItems.includes(giftItem.id) ? '非常喜爱' : def.dislikedItems.includes(giftItem.id) ? '不太喜欢' : '觉得颇为实用'}的物件，请务必在回复中作出贴合人设的反应！` : ''}

【回复规则】
1. 用第一人称自然口语回复，60~150 字，有温度与画面感，可带少量动作神态描写，绝不跳戏提及自己是 AI。
2. 聊天即可提升好感（relationDelta 依据对话氛围给 2~8，冒犯则可给负值）。
3. **支持主角通过聊天向你讨要物品或灵石**：若主角开口讨要丹药、灵物或灵石，或你觉得关系融洽想回赠礼物，${canGiftBack ? `你可以真实赠予主角一件物品（grantItem 仅限白名单：${itemWhitelist}），或资助 20~60 灵石（spiritStonesDelta），这些都会真实进入主角纳戒！` : '本轮因关系尚浅或刚送过礼物暂不赠予（grantItem 填 null，spiritStonesDelta 填 0），请用符合人设的语气婉拒并提醒多聊天增进感情。'}
4. 回复正文结束后，末尾必须附带状态块：
${CHAT_STATE_START}
{
  "mood": "happy",
  "relationDelta": 4,
  "spiritStonesDelta": 0,
  "innerThought": "一句未说出口的真实内心独白（20字内）",
  "impressionUpdate": "",
  "newFact": "",
  "grantItem": null
}
${CHAT_STATE_END}`;

  const history = runtime.chatHistory
    .filter((m) => m.role !== 'system')
    .slice(-8)
    .map((m) => ({
      role: m.role === 'player' ? ('user' as const) : ('assistant' as const),
      content: m.content,
    }));

  return [
    { role: 'system', content: systemPrompt },
    ...history,
    {
      role: 'user',
      content: giftItem
        ? `（赠予你一件【${giftItem.name}】）${userMessage || `一点心意，请收下这件${giftItem.name}。`}`
        : userMessage,
    },
  ];
}
