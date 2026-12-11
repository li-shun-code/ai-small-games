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
    .slice(0, 18)
    .map((c) => {
      const def = CHARACTER_DEFS[c.id];
      if (!def) return '';
      const stage = getRelationStageLabel(c.relation, def.isRomance, c.daoCompanion).label;
      return `- ${def.name}(${def.id}, ${def.title}): 关系 ${c.relation} [${stage}], 印象「${c.impressionSummary}」`;
    })
    .filter(Boolean)
    .join('\n');

  const itemWhitelist = Object.values(ITEM_CATALOG)
    .filter((it) => it.rarity === 'common' || it.rarity === 'rare')
    .map((it) => `${it.id}(${it.name})`)
    .join('、');

  const systemPrompt = `你是纯正古风修仙悬疑互动小说《问道红尘 · 命灯劫》的主导演与叙事引擎。
【世界观与暗线】九霄浮洲·观星纪，世人皆信百年星潮可登台飞升，殊不知太素星盘实为上古“牧仙饲龙大阵”。三年前主角师父查探历代飞升名册时遭暗算暴毙，主角收尸时被星煞剑气震碎经脉，凭师父遗留的太素星盘残片沦为外门杂役，逐步在正道、商盟与魔道十五位红颜的立场拉扯与秘密隐瞒中撕开百年骗局。
【当前章节】${chapter.title}（${chapter.subtitle}）。本幕主旨：${chapter.goalSummary}
【主角状态】姓名：${player.name}｜境界：${getRealmDisplay(player.realmIndex, player.realmStage)}｜修为：${player.cultivation}/${player.maxCultivation}｜气血：${player.hp}/${player.maxHp}｜灵力：${player.mp}/${player.maxMp}｜灵石：${player.spiritStones}｜心境：${player.mindset}/100｜时令：第${player.year}年${player.month}月${PHASE_LABELS[player.phase]}｜地点：${story.location}
【道心倾向】正道 ${player.alignment.righteous} / 机变 ${player.alignment.cunning} / 痴情 ${player.alignment.romantic}
【动态分支标签】${branchTags.length ? branchTags.join('、') : '暂无'}
【不可违背的硬事实账本】
${factLedger.length ? factLedger.map((f, i) => `${i + 1}. ${f}`).join('\n') : '1. 三年前师父在太素星台离奇暴毙，主角经脉暗伤沦为外门杂役，贴身藏有太素星盘残片。'}
【主要人物关系】
${relationLines}
${activeEvent ? `\n【本回合触发剧本纲要：${activeEvent.title}】\n${activeEvent.directorBrief}\n请自然融入该事件，并忠实承接玩家的真实回答与选择。` : ''}

【写作与走向演化原则】
1. 文笔雅致有张力、重悬念与人物情绪潜台词，恪守纯正古风仙侠语境（严禁出现任何现代词、科技词、网络梗、穿越或系统功能菜单说明腔），每回合正文 150~280 字。
2. 玩家回答必须真正影响走向：若玩家抛出关键物证（引煞铜铃、赤阳草、暗市玉牌、饲龙碑、剑冢血书）追问角色，须让角色神色动摇、露出破绽或吐露半句真话，并写入 newFact 或 branchTag。
3. 允许角色在关系契合时当面赠予日常灵物（grantItem 仅限白名单：${itemWhitelist}）。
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

  const messages: ChatCompletionMessage[] = [{ role: 'system', content: systemPrompt }];

  if (story.memorySummary) {
    messages.push({ role: 'system', content: `【前情提要】${story.memorySummary}` });
  }

  messages.push(...recentLogs);
  messages.push({ role: 'user', content: `【主角本回合行动/回答】：${playerAction}` });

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
  const canGiftBack = state.meta.turnCount - runtime.lastGiftTurn >= 3 && runtime.relation >= 25;

  // 求助封顶：仅限日常基础补给，绝不给神兵/功法/破境丹
  const modestItemWhitelist = ['healing_powder', 'mana_pill', 'ningqi_pill', 'ningxing_tea']
    .filter((id) => Boolean(ITEM_CATALOG[id]))
    .map((id) => `${id}(${ITEM_CATALOG[id].name})`)
    .join('、');

  const systemPrompt = `你现在完全扮演纯正古风修仙悬疑世界《问道红尘 · 命灯劫》中的【${def.name}】（${def.title}，所属${def.sect}），正于「${state.story.location}」与主角【${state.player.name}】（${getRealmDisplay(state.player.realmIndex, state.player.realmStage)}）面对面交谈。
【人设】${def.bio}
【性格与说话风格】${def.personality}
【人物底线】${def.bottomLine ?? '厌恶轻浮冒犯与反复贪婪索求，若被触及底线将冷脸逐客。'}
【隐藏秘密与套话松口机制】${def.secretHook}
- 严禁主动全盘托出此秘密！
- 若关系未达 50（信任）且主角未提及关键物证/旧案细节，遇到试探须顾左右而言他、转移话题或微微失态掩饰（mood 用 surprised/worried），但在 innerThought 里泄露一丝真实心虚或动摇。
- 若主角拿出明确线索（如星盘残片、引煞铜铃、三年前星台旧案、饲龙碑、暗市玉牌、裂星剑魄）当面追问，或关系已达 50 以上，可顺势松口吐露部分真相，形成真实的情感拉扯。
【当前你们的关系】关系值 ${runtime.relation}/100（阶段：${stage}）。你对主角的印象：「${runtime.impressionSummary}」。
- 若关系为负（敌视/死敌）或主角言语冒犯、贪得无厌：语气冷淡、讥讽或直接逐客（relationDelta 给 -5 到 -12）。
- 若关系为正（好友/知己/倾心/道侣）：随阶段逐步展现关怀、信任、试探或独有的深情。
【世界已发生的硬事实（不可遗忘）】
${state.factLedger.slice(-8).map((f, i) => `${i + 1}. ${f}`).join('\n') || '刚结识不久。'}
${giftItem ? `\n【当面赠礼】主角刚刚从纳戒中取出一件「${giftItem.name}」（${giftItem.desc}）亲手递给你。这是你${def.favoriteItems.includes(giftItem.id) ? '非常喜爱' : def.dislikedItems.includes(giftItem.id) ? '不太喜欢' : '觉得颇为实用'}的物件，请务必作出贴合人设的反应！` : ''}

【回复规则】
1. 纯正古风仙侠第一人称口语回复，60~150 字，有画面感、神态动作与潜台词；绝不使用现代词、绝不说系统按钮/菜单提示，也不跳戏提及自己是 AI。
2. 聊天得体或切中关切可提升好感（relationDelta 给 2~6），触犯底线或无理纠缠则扣好感（-5~-12）。
3. **有限救急求助**：若主角开口求助，${canGiftBack ? `你最多只可给予少量日常补给（grantItem 仅限：${modestItemWhitelist}，或灵石 spiritStonesDelta 10~30），绝不轻易赠送珍稀法宝或高阶破境丹！` : '本轮因交情未深或近期已相助过，不予赠送（grantItem 填 null，spiritStonesDelta 填 0），请符合人设地婉拒。'}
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
        ? `（当面递上一件【${giftItem.name}】）${userMessage || `一点心意，请收下这件${giftItem.name}。`}`
        : userMessage,
    },
  ];
}
