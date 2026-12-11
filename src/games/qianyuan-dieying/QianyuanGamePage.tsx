import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Coins,
  Eye,
  FileWarning,
  Flame,
  Heart,
  Moon,
  RotateCcw,
  Send,
  Settings,
  Shield,
  Sparkles,
  Sun,
  UserCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sfx } from '@/core/sfx';
import { CHARACTER_DEFS, MOOD_LABELS } from '@/games/wendao-hongchen/data/characters';
import type { CharacterId, MoodType } from '@/games/wendao-hongchen/types';
import { useLLMStore } from '@/platform/store/useLLMStore';
import {
  SPY_CASES,
  SPY_CHARACTER_ROLES,
  SPY_ENDINGS,
  SPY_LOCATION_BY_ID,
  SPY_LOCATIONS,
  SPY_ROLE_BY_ID,
} from './data/spyData';
import { runInterrogationTurn } from './engine/interrogationEngine';
import type {
  EvidenceTrace,
  NightApproachOption,
  SpyCharacterRole,
  SpyGameState,
  SpyLocationId,
} from './types';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function createInitialState(): SpyGameState {
  const trustMap = {} as Record<CharacterId, number>;
  for (const role of SPY_CHARACTER_ROLES) {
    trustMap[role.id] = role.initialTrust;
  }
  return {
    phase: 'prologue',
    caseIndex: 0,
    day: 1,
    ap: 3,
    maxAp: 3,
    spiritStones: 50,
    orthodoxCover: 65,
    demonicTrust: 55,
    hasDefectedToOrthodox: false,
    activeLocation: 'herb_garden',
    trustMap,
    evidences: [],
    alibiWitnessIds: [],
    framedCharacterIds: [],
    actionLedger: ['潜入太素观星阁，身负绯月魔尊噬心咒。'],
    currentApproachId: null,
    nightOutcome: null,
    interrogation: null,
    caseSummaryText: null,
    endingId: null,
  };
}

function resolveFinalEnding(state: SpyGameState, interrogationResult: 'passed' | 'exposed' | 'defected'): string {
  if (interrogationResult === 'exposed') {
    // 若有任意红颜信任 >= 75，触发红尘私奔救急结局！
    const devotedLover = SPY_CHARACTER_ROLES.find(
      (r) => CHARACTER_DEFS[r.id]?.isRomance && (state.trustMap[r.id] ?? 0) >= 75,
    );
    if (devotedLover) return 'ending_lover_elope';
    return 'ending_exposed_prison';
  }
  if (interrogationResult === 'defected' || state.hasDefectedToOrthodox) {
    if (state.orthodoxCover >= 50 || (state.trustMap.shen_yanqiu ?? 0) >= 45) {
      return 'ending_righteous_double_agent';
    }
  }
  if (state.demonicTrust < 25 && !state.hasDefectedToOrthodox) {
    return 'ending_demon_purge';
  }
  if (state.currentApproachId === 'c3_play_both' || state.spiritStones >= 110) {
    return 'ending_mastermind_escape';
  }
  if (state.demonicTrust >= 70) {
    return 'ending_demon_triumph';
  }
  return 'ending_mastermind_escape';
}

const FACTION_BADGE: Record<string, { label: string; cls: string }> = {
  orthodox: { label: '正道', cls: 'border-sky-400/40 bg-sky-950/70 text-sky-200' },
  neutral: { label: '中立', cls: 'border-amber-400/40 bg-amber-950/70 text-amber-200' },
  demonic: { label: '魔道', cls: 'border-rose-400/40 bg-rose-950/70 text-rose-200' },
};

export default function QianyuanGamePage() {
  const navigate = useNavigate();
  const { setDialogOpen, isConfigured } = useLLMStore();
  const llmReady = isConfigured();

  const [game, setGame] = useState<SpyGameState>(() => createInitialState());
  const [toast, setToast] = useState<string | null>(null);
  const [speechInput, setSpeechInput] = useState('');
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string | null>(null);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const currentCase = SPY_CASES[game.caseIndex] ?? SPY_CASES[0];
  const activeTraces = useMemo(
    () => game.evidences.filter((e) => e.kind === 'trace' && !e.neutralized),
    [game.evidences],
  );
  const usableEvidences = useMemo(
    () =>
      game.evidences.filter(
        (e) =>
          e.kind !== 'trace' &&
          !(game.interrogation?.usedEvidenceIds ?? []).includes(e.id),
      ),
    [game.evidences, game.interrogation],
  );

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const resetGame = () => {
    sfx.pageTurn();
    setGame(createInitialState());
    setSpeechInput('');
    setSelectedEvidenceId(null);
    setStreamingText('');
    setToast(null);
  };

  // === 子夜抉择 ===
  const handlePickNightApproach = (opt: NightApproachOption) => {
    if (opt.spiritStonesDelta < 0 && game.spiritStones < Math.abs(opt.spiritStonesDelta)) {
      showNotice(`灵石不足（需要 ${Math.abs(opt.spiritStonesDelta)} 灵石）！`);
      return;
    }
    sfx.click();
    setGame((prev) => {
      const nextTrust = { ...prev.trustMap };
      if (opt.trustDeltas) {
        for (const [cid, delta] of Object.entries(opt.trustDeltas)) {
          const id = cid as CharacterId;
          nextTrust[id] = clamp((nextTrust[id] ?? 20) + (delta ?? 0), -50, 100);
        }
      }
      const newTraces: EvidenceTrace[] = opt.generatedTraces.map((t) => ({
        ...t,
        neutralized: false,
      }));
      const newGood: EvidenceTrace[] = (opt.gainedEvidence ?? []).map((e) => ({
        ...e,
        neutralized: false,
      }));
      const framedExtra = newGood
        .filter((e) => e.kind === 'frame' && e.framedTargetId)
        .map((e) => e.framedTargetId!);

      return {
        ...prev,
        spiritStones: Math.max(0, prev.spiritStones + opt.spiritStonesDelta),
        orthodoxCover: clamp(prev.orthodoxCover + opt.orthodoxCoverDelta, 0, 100),
        demonicTrust: clamp(prev.demonicTrust + opt.demonicTrustDelta, 0, 100),
        hasDefectedToOrthodox: prev.hasDefectedToOrthodox || Boolean(opt.isDoubleCross),
        trustMap: nextTrust,
        evidences: [...prev.evidences, ...newTraces, ...newGood],
        framedCharacterIds: Array.from(new Set([...prev.framedCharacterIds, ...framedExtra])),
        currentApproachId: opt.id,
        nightOutcome: {
          speakerId: opt.speakerId,
          mood: opt.speakerMood,
          text: opt.outcomeText,
        },
        actionLedger: [...prev.actionLedger, `${currentCase.title}选择了「${opt.title}」`].slice(-12),
      };
    });
  };

  const enterDayPhase = () => {
    sfx.pageTurn();
    setGame((prev) => ({
      ...prev,
      phase: 'day_action',
      ap: prev.maxAp,
      activeLocation:
        prev.caseIndex === 0
          ? 'herb_garden'
          : prev.caseIndex === 1
            ? 'mirage_market'
            : 'taisu_terrace',
    }));
  };

  // === 白昼 21 位角色交互行动 ===
  const handleCharacterAssist = (role: SpyCharacterRole) => {
    if (game.ap <= 0) {
      showNotice('今日行动力已耗尽，请迎接当面审讯！');
      return;
    }
    if (game.spiritStones < role.assistCost) {
      showNotice(`灵石不足，需要 ${role.assistCost} 灵石。`);
      return;
    }
    const charDef = CHARACTER_DEFS[role.id];
    sfx.click();

    setGame((prev) => {
      const next = {
        ...prev,
        ap: prev.ap - 1,
        spiritStones: prev.spiritStones - role.assistCost,
        trustMap: { ...prev.trustMap },
        evidences: [...prev.evidences],
        alibiWitnessIds: [...prev.alibiWitnessIds],
        framedCharacterIds: [...prev.framedCharacterIds],
        actionLedger: [...prev.actionLedger],
      };

      const curTrust = next.trustMap[role.id] ?? 20;

      if (role.assistType === 'destroy_trace') {
        const targetIdx = next.evidences.findIndex((e) => e.kind === 'trace' && !e.neutralized);
        if (targetIdx === -1) {
          next.trustMap[role.id] = clamp(curTrust + 10, -50, 100);
          next.orthodoxCover = clamp(next.orthodoxCover + 5, 0, 100);
          showNotice(`当前并无残留破绽，你顺势与${charDef.name}拉近了交情（信任 +10）。`);
        } else {
          const removed = next.evidences[targetIdx];
          next.evidences[targetIdx] = { ...removed, neutralized: true };
          next.trustMap[role.id] = clamp(curTrust + 8, -50, 100);
          if (role.id === 'ji_xuanyin') next.orthodoxCover = clamp(next.orthodoxCover - 6, 0, 100);
          next.actionLedger.push(`借助${charDef.name}销毁了破绽【${removed.name}】`);
          showNotice(`已借${charDef.name}之力彻底销毁破绽【${removed.name}】！`);
        }
      } else if (role.assistType === 'frame_rival') {
        const targetIdx = next.evidences.findIndex((e) => e.kind === 'trace' && !e.neutralized);
        const rivalId: CharacterId =
          role.id === 'xiao_chen' ? 'xiao_chen' : 'lu_hanzhou';
        const rivalName = CHARACTER_DEFS[rivalId].name;
        if (targetIdx !== -1) {
          const trace = next.evidences[targetIdx];
          next.evidences[targetIdx] = { ...trace, neutralized: true };
          next.evidences.push({
            id: `framed_${trace.id}_${Date.now()}`,
            name: `嫁祸证物：${rivalName}私藏【${trace.name}】`,
            desc: `你已暗中将【${trace.name}】偷塞入${rivalName}近身物品中，审讯时可直接甩出反咬！`,
            kind: 'frame',
            locationId: role.locationId,
            framedTargetId: rivalId,
          });
          if (!next.framedCharacterIds.includes(rivalId)) {
            next.framedCharacterIds.push(rivalId);
          }
          next.actionLedger.push(`将【${trace.name}】成功嫁祸给${rivalName}`);
          showNotice(`妙计得手！已将【${trace.name}】偷塞嫁祸给${rivalName}，审讯时可直接反咬！`);
        } else {
          next.evidences.push({
            id: `rumor_frame_${rivalId}_${Date.now()}`,
            name: `${rivalName}私通暗市流言`,
            desc: `你在山门散布的关于${rivalName}的可疑行踪，可在审讯时转移视线。`,
            kind: 'frame',
            locationId: role.locationId,
            framedTargetId: rivalId,
          });
          if (!next.framedCharacterIds.includes(rivalId)) {
            next.framedCharacterIds.push(rivalId);
          }
          showNotice(`已备好针对${rivalName}的嫁祸把柄，审讯时可随时出示！`);
        }
      } else if (role.assistType === 'alibi') {
        if (!next.alibiWitnessIds.includes(role.id)) {
          next.alibiWitnessIds.push(role.id);
        }
        const evId = `alibi_${role.id}_${prev.caseIndex}`;
        if (!next.evidences.some((e) => e.id === evId)) {
          next.evidences.push({
            id: evId,
            name: `${charDef.name}的不在场作证`,
            desc: `${charDef.name}愿为你证明昨夜子时与你同行，审讯时出示可大幅洗脱嫌疑。`,
            kind: 'alibi',
            locationId: role.locationId,
          });
        }
        // 反复利用姜知微会扣信任
        if (role.id === 'jiang_zhiwei') {
          next.trustMap[role.id] = clamp(curTrust - 8, -50, 100);
          showNotice(`姜知微红着眼眶答应替你作伪证（信任 -8，已获得【姜知微的不在场作证】）。`);
        } else {
          next.trustMap[role.id] = clamp(curTrust + 8, -50, 100);
          next.orthodoxCover = clamp(next.orthodoxCover + 4, 0, 100);
          showNotice(`已获得【${charDef.name}的不在场作证】！审讯时可直接出示。`);
        }
        next.actionLedger.push(`取得${charDef.name}的不在场作证`);
      } else if (role.assistType === 'intel') {
        if (role.id === 'rong_zhaohua') {
          next.spiritStones += 40;
          next.trustMap[role.id] = clamp(curTrust + 6, -50, 100);
          showNotice(`容昭华替你暗中典当灵物，获得 +40 灵石！`);
        } else if (role.id === 'shang_zhuohua') {
          next.spiritStones += 30;
          next.demonicTrust = clamp(next.demonicTrust + 14, 0, 100);
          next.orthodoxCover = clamp(next.orthodoxCover - 6, 0, 100);
          next.trustMap[role.id] = clamp(curTrust + 10, -50, 100);
          showNotice(`向商灼华密报正道动向：魔宫信任 +14，获得 +30 灵石！`);
        } else if (role.id === 'qin_shuyu') {
          next.evidences.push({
            id: `intel_qin_${Date.now()}`,
            name: '听潮茶寮暗市黑料',
            desc: '秦漱玉卖给你的秘档，记录了陆寒舟与萧沉在黑市暗中交易的铁证。',
            kind: 'frame',
            locationId: 'mirage_market',
            framedTargetId: 'xiao_chen',
          });
          if (!next.framedCharacterIds.includes('xiao_chen')) {
            next.framedCharacterIds.push('xiao_chen');
          }
          next.trustMap[role.id] = clamp(curTrust + 8, -50, 100);
          showNotice(`购得【听潮茶寮暗市黑料】，审讯时可直接甩出反咬萧沉！`);
        } else {
          next.trustMap[role.id] = clamp(curTrust + 14, -50, 100);
          next.orthodoxCover = clamp(next.orthodoxCover + 6, 0, 100);
          next.evidences.push({
            id: `intel_${role.id}_${Date.now()}`,
            name: `${charDef.name}透露的审讯破绽`,
            desc: `你提前摸清了查案官的软肋与案卷细节，审讯时出示可打乱对方节奏。`,
            kind: 'secret',
            locationId: role.locationId,
          });
          showNotice(`已从${charDef.name}处探得关键案情（信任 +14）！`);
        }
      } else if (role.assistType === 'poison_tool') {
        next.trustMap[role.id] = clamp(curTrust + 12, -50, 100);
        next.evidences.push({
          id: `poison_antidote_${Date.now()}`,
          name: '噬心咒解药引 / 迷神香',
          desc: '曲幽昙秘制的奇药，既可作为反杀魔尊的底牌，也能在危急关头助你脱身。',
          kind: 'secret',
          locationId: 'feiyue_main_hall',
        });
        showNotice(`从曲幽昙处换得【噬心咒解药引 / 迷神香】！`);
      } else {
        // confide_ally（沈砚秋、云清洛、太素真人）
        const gain = 14;
        next.trustMap[role.id] = clamp(curTrust + gain, -50, 100);
        next.orthodoxCover = clamp(next.orthodoxCover + 10, 0, 100);
        if (role.id === 'shen_yanqiu' && curTrust + gain >= 50) {
          next.hasDefectedToOrthodox = true;
          next.evidences.push({
            id: `shen_pact_${Date.now()}`,
            name: '沈砚秋暗中默契信物',
            desc: '你已向沈砚秋透露魔宫阴谋，她虽未明言，却已在暗中为你留了退路。',
            kind: 'secret',
            locationId: 'snow_sword_peak',
          });
          next.actionLedger.push('向沈砚秋暗中交底，埋下反水联手之契');
          showNotice(`沈砚秋信任突破 50！她收下你的暗中交底，终局可联手反杀魔尊！`);
        } else if (role.id === 'yun_qingluo') {
          next.evidences.push({
            id: `yun_talisman_${Date.now()}`,
            name: '幽微星仪护心符',
            desc: '云清洛赠予的星符，审讯出示可令查案者对你大为改观。',
            kind: 'alibi',
            locationId: 'moying_library',
          });
          showNotice(`与云清洛论道投机（信任 +14），获赠【幽微星仪护心符】！`);
        } else {
          showNotice(`在${charDef.name}处沉稳应对（信任 +14，正道清白度 +10）。`);
        }
      }

      return next;
    });
  };

  // === 进入 5 轮 AI 当面审讯 ===
  const startInterrogation = () => {
    sfx.pageTurn();
    const interrogatorId = currentCase.interrogatorId;
    const interTrust = game.trustMap[interrogatorId] ?? 20;
    // 初始怀疑度取决于：未销毁破绽数 + 正道清白度 + 审讯官好感
    const initialSuspicion = clamp(
      32 + activeTraces.length * 18 - Math.floor((game.orthodoxCover - 50) * 0.4) - Math.floor(interTrust * 0.25),
      15,
      78,
    );
    const openingText =
      activeTraces.length > 0
        ? `${currentCase.interrogationOpening}\n\n（对方将【${activeTraces.map((t) => t.name).join('、')}】重重拍在案上！）`
        : `${currentCase.interrogationOpening}\n\n（你提前清理了现场，对方手中并无确凿铁证，只能靠语言套你的话！）`;

    setSelectedEvidenceId(null);
    setSpeechInput('');
    setStreamingText('');
    setGame((prev) => ({
      ...prev,
      phase: 'interrogation',
      interrogation: {
        caseIndex: prev.caseIndex,
        interrogatorId,
        round: 1,
        maxRounds: 5,
        suspicion: initialSuspicion,
        persuasion: 15,
        mood: activeTraces.length > 0 ? 'angry' : 'neutral',
        messages: [
          {
            id: `open_${Date.now()}`,
            role: 'interrogator',
            text: openingText,
            mood: activeTraces.length > 0 ? 'angry' : 'neutral',
          },
        ],
        activeTraceIds: activeTraces.map((t) => t.id),
        usedEvidenceIds: [],
      },
    }));
  };

  // === 提交一轮审讯发言 ===
  const handleSendInterrogationSpeech = async (overrideSpeech?: string) => {
    if (isAiThinking || !game.interrogation || game.interrogation.resolved) return;
    const text = (overrideSpeech ?? speechInput).trim();
    if (!text) {
      showNotice('请先输入你的辩解话术，或点击下方策略话术！');
      return;
    }

    const presentedEvidence =
      usableEvidences.find((e) => e.id === selectedEvidenceId) ?? null;

    sfx.click();
    setSpeechInput('');
    setSelectedEvidenceId(null);
    setIsAiThinking(true);
    setStreamingText('');

    const playerMsgId = `p_${Date.now()}`;
    const stateWithPlayerMsg: SpyGameState = {
      ...game,
      interrogation: {
        ...game.interrogation,
        usedEvidenceIds: presentedEvidence
          ? [...game.interrogation.usedEvidenceIds, presentedEvidence.id]
          : game.interrogation.usedEvidenceIds,
        messages: [
          ...game.interrogation.messages,
          {
            id: playerMsgId,
            role: 'player',
            text,
            evidenceUsedName: presentedEvidence?.name,
          },
        ],
      },
    };
    setGame(stateWithPlayerMsg);

    const result = await runInterrogationTurn(
      stateWithPlayerMsg,
      text,
      presentedEvidence,
      (visible) => setStreamingText(visible),
    );

    setIsAiThinking(false);
    setStreamingText('');

    setGame((prev) => {
      const inter = prev.interrogation;
      if (!inter) return prev;
      const nextSuspicion = clamp(inter.suspicion + result.suspicionDelta, 0, 100);
      const nextPersuasion = clamp(inter.persuasion + result.persuasionDelta, 0, 100);
      const nextRound = inter.round + 1;

      let resolved: 'passed' | 'exposed' | 'defected' | undefined;
      if (result.acceptedDefection && prev.caseIndex === 2) {
        resolved = 'defected';
      } else if (nextSuspicion >= 100) {
        resolved = 'exposed';
      } else if (nextPersuasion >= 100) {
        resolved = 'passed';
      } else if (nextRound > inter.maxRounds) {
        resolved = nextPersuasion >= nextSuspicion ? 'passed' : 'exposed';
      }

      return {
        ...prev,
        hasDefectedToOrthodox: prev.hasDefectedToOrthodox || Boolean(result.acceptedDefection),
        orthodoxCover: clamp(
          prev.orthodoxCover + (resolved === 'passed' || resolved === 'defected' ? 8 : 0),
          0,
          100,
        ),
        interrogation: {
          ...inter,
          round: Math.min(nextRound, inter.maxRounds),
          suspicion: nextSuspicion,
          persuasion: nextPersuasion,
          mood: result.mood,
          resolved,
          messages: [
            ...inter.messages,
            {
              id: `ai_${Date.now()}`,
              role: 'interrogator',
              text: result.replyText,
              mood: result.mood,
              innerThought: result.innerThought,
            },
          ],
        },
      };
    });

    window.setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  // === 审讯结算跳转 ===
  const finishInterrogation = () => {
    const inter = game.interrogation;
    if (!inter?.resolved) return;
    sfx.pageTurn();

    if (inter.resolved === 'exposed') {
      const endingId = resolveFinalEnding(game, 'exposed');
      setGame((prev) => ({
        ...prev,
        phase: 'ending',
        endingId,
      }));
      return;
    }

    // 第 3 案结束 -> 终局结算
    if (game.caseIndex >= SPY_CASES.length - 1) {
      const endingId = resolveFinalEnding(game, inter.resolved);
      setGame((prev) => ({
        ...prev,
        phase: 'ending',
        endingId,
      }));
      return;
    }

    // 进入下一案
    const nextCaseIdx = game.caseIndex + 1;
    setGame((prev) => ({
      ...prev,
      phase: 'night_mission',
      caseIndex: nextCaseIdx,
      day: prev.day + 2,
      ap: prev.maxAp,
      currentApproachId: null,
      nightOutcome: null,
      interrogation: null,
      // 过关后旧案破绽归档清空，保留脱罪/秘密证据
      evidences: prev.evidences.filter((e) => e.kind !== 'trace'),
    }));
  };

  const currentLocDef = SPY_LOCATION_BY_ID[game.activeLocation];
  const charactersAtLocation = SPY_CHARACTER_ROLES.filter(
    (r) => r.locationId === game.activeLocation,
  );

  // ================= 序幕视图 =================
  if (game.phase === 'prologue') {
    return (
      <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#0c111a] text-[#E8DFCA]">
        <img
          src="./assets/games/wendao-hongchen/bg_taisu_terrace.webp"
          alt="潜渊谍影"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c111a] via-[#121923]/80 to-[#0c111a]/70" />

        <header className="relative z-10 flex items-center justify-between border-b border-[#C5A46D]/20 px-6 py-4">
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 text-[#E8DFCA]/80 hover:bg-[#24352F] hover:text-[#E8DFCA]"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="h-4 w-4" />
            返回星河游坊
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-2 border-[#C5A46D]/35 bg-[#121923]/80 text-[#E8DFCA] hover:bg-[#24352F]"
            onClick={() => setDialogOpen(true)}
          >
            <Settings className="h-4 w-4 text-[#C5A46D]" />
            <span>灵犀设置</span>
            <span className={`h-2 w-2 rounded-full ${llmReady ? 'bg-emerald-400' : 'bg-[#C5A46D]/40'}`} />
          </Button>
        </header>

        <main className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-6 py-12 text-center">
          <span className="rounded border border-[#C5A46D]/50 bg-[#8F4646]/80 px-3 py-1 font-serif-cn text-xs tracking-[0.25em] text-[#E8DFCA]">
            修仙双面卧底 × AI 当面审讯博弈
          </span>
          <h1 className="mt-5 font-serif-cn text-5xl font-bold tracking-[0.22em] text-[#E8DFCA] sm:text-6xl">
            潜渊谍影
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-[#E8DFCA]/85">
            你身中绯月魔尊商灼华的噬心咒，潜伏于正道魁首太素观星阁。
            子夜暗中执行魔宫密令，白昼在二十一位正邪人物之间销毁破绽、栽赃嫁祸、买通不在场证人——最后直面沈砚秋、温清辞与云清洛的五轮当面审讯。
          </p>

          <div className="mt-8 grid w-full grid-cols-1 gap-4 text-left sm:grid-cols-3">
            <div className="rounded-xl border border-[#C5A46D]/25 bg-[#121923]/85 p-4">
              <div className="flex items-center gap-2 font-serif-cn text-sm font-bold text-[#C5A46D]">
                <Moon className="h-4 w-4" />
                一 · 子夜潜伏抉择
              </div>
              <p className="mt-1.5 text-xs leading-6 text-[#E8DFCA]/75">
                硬偷留痕、哄骗红颜、雇杀手代劳，或暗中调包反水——每种手段都会留下真实后果。
              </p>
            </div>
            <div className="rounded-xl border border-[#C5A46D]/25 bg-[#121923]/85 p-4">
              <div className="flex items-center gap-2 font-serif-cn text-sm font-bold text-[#C5A46D]">
                <Sun className="h-4 w-4" />
                二 · 白昼 3 点 AP 博弈
              </div>
              <p className="mt-1.5 text-xs leading-6 text-[#E8DFCA]/75">
                全部 21 位原班人物各司其职：销毁破绽、嫁祸陆寒舟/萧沉、买黑市假证、暗中向沈砚秋交底。
              </p>
            </div>
            <div className="rounded-xl border border-[#C5A46D]/25 bg-[#121923]/85 p-4">
              <div className="flex items-center gap-2 font-serif-cn text-sm font-bold text-[#C5A46D]">
                <Eye className="h-4 w-4" />
                三 · 五轮 AI 当面审讯
              </div>
              <p className="mt-1.5 text-xs leading-6 text-[#E8DFCA]/75">
                自由打字圆谎或甩出证据袋铁证，对抗怀疑度与脱罪度，活过三案解锁六大截然不同的结局。
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button
              size="lg"
              className="gap-2 border border-[#C5A46D] bg-[#24352F] px-10 font-serif-cn text-base font-bold tracking-[0.2em] text-[#E8DFCA] shadow-[0_0_32px_rgba(197,164,109,0.3)] hover:bg-[#2f473e]"
              onClick={() => {
                sfx.pageTurn();
                setGame((prev) => ({ ...prev, phase: 'night_mission' }));
              }}
            >
              <Flame className="h-4 w-4 text-[#C5A46D]" />
              潜入太素山门
            </Button>
          </div>
        </main>

        <footer className="relative z-10 pb-6 text-center text-xs text-[#E8DFCA]/50">
          {llmReady ? '灵犀模型已就绪：审讯阶段将启用实时 AI 自由对话博弈' : '未配置模型时自动启用离线证据链裁判，随时可点击右上角「灵犀设置」接入大模型'}
        </footer>
      </div>
    );
  }

  // ================= 终局视图 =================
  if (game.phase === 'ending' && game.endingId) {
    const ending = SPY_ENDINGS[game.endingId] ?? SPY_ENDINGS.ending_exposed_prison;
    const spk = CHARACTER_DEFS[ending.speakerId];
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0c111a] px-4 py-10 text-[#E8DFCA]">
        <img
          src={ending.bgUrl}
          alt={ending.title}
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c111a] via-[#121923]/85 to-[#0c111a]/75" />

        <div className="relative z-10 w-full max-w-3xl rounded-2xl border border-[#C5A46D]/50 bg-[#121923]/92 p-6 shadow-2xl sm:p-10">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
            {spk?.portraitUrl && (
              <img
                src={spk.portraitUrl}
                alt={spk.name}
                className="h-56 w-44 shrink-0 rounded-xl border border-[#C5A46D]/45 object-cover object-top shadow-lg"
              />
            )}
            <div className="flex-1 text-left">
              <div className="flex items-center gap-2">
                <span className="rounded border border-[#C5A46D]/60 bg-[#8F4646]/85 px-2.5 py-0.5 font-serif-cn text-xs font-bold text-[#E8DFCA]">
                  终局评级 · {ending.grade}
                </span>
                <span className="text-xs text-[#C5A46D]">{ending.subtitle}</span>
              </div>
              <h2 className="mt-3 font-serif-cn text-3xl font-bold tracking-widest text-[#E8DFCA]">
                {ending.title}
              </h2>
              <p className="mt-4 text-sm leading-7 text-[#E8DFCA]/90">{ending.epilogue}</p>

              <div className="mt-5 grid grid-cols-3 gap-2 rounded-lg border border-[#C5A46D]/20 bg-[#0c111a]/70 p-3 text-center text-xs">
                <div>
                  <div className="text-[#E8DFCA]/55">正道清白</div>
                  <div className="mt-0.5 font-bold text-sky-300">{game.orthodoxCover}</div>
                </div>
                <div>
                  <div className="text-[#E8DFCA]/55">魔宫信任</div>
                  <div className="mt-0.5 font-bold text-rose-300">{game.demonicTrust}</div>
                </div>
                <div>
                  <div className="text-[#E8DFCA]/55">结余灵石</div>
                  <div className="mt-0.5 font-bold text-[#C5A46D]">{game.spiritStones}</div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  className="gap-2 border border-[#C5A46D] bg-[#24352F] font-serif-cn text-[#E8DFCA] hover:bg-[#2f473e]"
                  onClick={resetGame}
                >
                  <RotateCcw className="h-4 w-4 text-[#C5A46D]" />
                  再开一局 · 换条路线
                </Button>
                <Button
                  variant="outline"
                  className="border-[#C5A46D]/35 bg-transparent text-[#E8DFCA] hover:bg-[#24352F]"
                  onClick={() => navigate('/')}
                >
                  返回星河游坊
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ================= 公共顶部谍战 HUD =================
  return (
    <div className="flex min-h-screen flex-col bg-[#0c111a] text-[#E8DFCA]">
      <header className="sticky top-0 z-30 border-b border-[#C5A46D]/25 bg-[#121923]/95 backdrop-blur-md">
        <div className="mx-auto flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 gap-1 px-2 text-xs text-[#E8DFCA]/80 hover:bg-[#24352F] hover:text-[#E8DFCA]"
              onClick={() => navigate('/')}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              大厅
            </Button>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif-cn text-sm font-bold tracking-wider text-[#E8DFCA]">
                  {currentCase.title}
                </span>
                <span className="rounded border border-[#C5A46D]/35 bg-[#24352F]/80 px-2 py-0.5 text-[10px] text-[#C5A46D]">
                  {game.phase === 'night_mission'
                    ? '子夜 · 密令潜伏'
                    : game.phase === 'day_action'
                      ? '白昼 · 反侦察博弈'
                      : '当堂 · 五轮审讯'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="flex items-center gap-1 rounded border border-sky-400/30 bg-sky-950/50 px-2.5 py-1 text-sky-200">
              <Shield className="h-3.5 w-3.5" />
              正道清白 {game.orthodoxCover}
            </span>
            <span className="flex items-center gap-1 rounded border border-rose-400/30 bg-rose-950/50 px-2.5 py-1 text-rose-200">
              <Flame className="h-3.5 w-3.5" />
              魔宫信任 {game.demonicTrust}
            </span>
            <span className="flex items-center gap-1 rounded border border-[#C5A46D]/35 bg-[#121923] px-2.5 py-1 text-[#C5A46D]">
              <Coins className="h-3.5 w-3.5" />
              {game.spiritStones} 灵石
            </span>
            {activeTraces.length > 0 && (
              <span className="flex items-center gap-1 rounded border border-red-500/60 bg-[#8F4646]/75 px-2.5 py-1 font-semibold text-[#E8DFCA]">
                <FileWarning className="h-3.5 w-3.5" />
                未清破绽 {activeTraces.length}
              </span>
            )}
            <Button
              variant="outline"
              size="sm"
              className="h-7 gap-1.5 border-[#C5A46D]/35 bg-[#121923] px-2.5 text-xs text-[#E8DFCA] hover:bg-[#24352F]"
              onClick={() => setDialogOpen(true)}
            >
              <Settings className="h-3.5 w-3.5 text-[#C5A46D]" />
              灵犀
              <span className={`h-1.5 w-1.5 rounded-full ${llmReady ? 'bg-emerald-400' : 'bg-[#C5A46D]/40'}`} />
            </Button>
          </div>
        </div>
      </header>

      {/* 浮动提示条 */}
      {toast && (
        <div className="fixed left-1/2 top-16 z-50 -translate-x-1/2 rounded-lg border border-[#C5A46D]/70 bg-[#121923]/95 px-4 py-2 text-xs font-medium text-[#E8DFCA] shadow-2xl">
          {toast}
        </div>
      )}

      {/* ================= 阶段一：子夜潜伏密令 ================= */}
      {game.phase === 'night_mission' && (
        <main className="relative flex flex-1 flex-col justify-center overflow-hidden px-4 py-8 sm:px-8">
          <img
            src={currentCase.bgUrl}
            alt={currentCase.title}
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0c111a]/80 via-[#121923]/85 to-[#0c111a]" />

          <div className="relative z-10 mx-auto w-full max-w-5xl">
            {!game.nightOutcome ? (
              <>
                <div className="flex flex-col gap-6 rounded-2xl border border-[#C5A46D]/40 bg-[#121923]/92 p-6 sm:flex-row sm:items-center">
                  <img
                    src={CHARACTER_DEFS[currentCase.briefingSpeakerId].portraitUrl}
                    alt={CHARACTER_DEFS[currentCase.briefingSpeakerId].name}
                    className="h-52 w-40 shrink-0 self-center rounded-xl border border-[#C5A46D]/45 object-cover object-top shadow-lg"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <Moon className="h-4 w-4 text-[#C5A46D]" />
                      <span className="font-serif-cn text-sm font-bold text-[#C5A46D]">
                        {CHARACTER_DEFS[currentCase.briefingSpeakerId].name} · 密令下达
                      </span>
                    </div>
                    <h2 className="mt-1 font-serif-cn text-2xl font-bold tracking-wider text-[#E8DFCA]">
                      {currentCase.title}
                    </h2>
                    <p className="mt-3 text-sm leading-7 text-[#E8DFCA]/90">
                      {currentCase.briefingText}
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {currentCase.approaches.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handlePickNightApproach(opt)}
                      className="group flex flex-col justify-between rounded-xl border border-[#C5A46D]/30 bg-[#121923]/90 p-5 text-left transition hover:border-[#C5A46D] hover:bg-[#1a2530]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-serif-cn text-base font-bold text-[#E8DFCA] group-hover:text-[#C5A46D]">
                            {opt.title}
                          </span>
                          <span className="rounded border border-[#C5A46D]/35 bg-[#24352F]/80 px-2 py-0.5 text-[11px] text-[#C5A46D]">
                            {opt.styleLabel}
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-6 text-[#E8DFCA]/75">{opt.desc}</p>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2 border-t border-[#C5A46D]/15 pt-2.5 text-[11px]">
                        {opt.spiritStonesDelta !== 0 && (
                          <span className="text-[#C5A46D]">
                            灵石 {opt.spiritStonesDelta > 0 ? `+${opt.spiritStonesDelta}` : opt.spiritStonesDelta}
                          </span>
                        )}
                        <span className="text-rose-300">
                          留痕 {opt.generatedTraces.length} 处
                        </span>
                        {opt.isDoubleCross && (
                          <span className="text-sky-300">暗中反水倾向</span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="mx-auto max-w-3xl rounded-2xl border border-[#C5A46D]/50 bg-[#121923]/94 p-6 sm:p-8">
                <div className="flex flex-col items-center gap-6 sm:flex-row">
                  <img
                    src={CHARACTER_DEFS[game.nightOutcome.speakerId].portraitUrl}
                    alt={CHARACTER_DEFS[game.nightOutcome.speakerId].name}
                    className="h-52 w-40 shrink-0 rounded-xl border border-[#C5A46D]/45 object-cover object-top"
                  />
                  <div>
                    <div className="text-xs font-bold tracking-widest text-[#C5A46D]">
                      子夜行动结果 · {CHARACTER_DEFS[game.nightOutcome.speakerId].name}
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[#E8DFCA]/92">
                      {game.nightOutcome.text}
                    </p>
                    {activeTraces.length > 0 && (
                      <div className="mt-4 rounded-lg border border-red-500/40 bg-[#8F4646]/25 p-3 text-xs text-rose-200">
                        <div className="font-bold">⚠️ 现场残留破绽（白昼务必销毁或嫁祸）：</div>
                        <ul className="mt-1 list-disc pl-4">
                          {activeTraces.map((t) => (
                            <li key={t.id}>
                              {t.name} — {t.desc}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <Button
                      size="lg"
                      className="mt-6 gap-2 border border-[#C5A46D] bg-[#24352F] font-serif-cn text-[#E8DFCA] hover:bg-[#2f473e]"
                      onClick={enterDayPhase}
                    >
                      <Sun className="h-4 w-4 text-[#C5A46D]" />
                      天色将明 · 进入白昼反侦察（3 点行动力）
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      )}

      {/* ================= 阶段二：白昼反侦察（全部 21 位角色） ================= */}
      {game.phase === 'day_action' && (
        <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-5 px-4 py-5 lg:grid-cols-12">
          {/* 左侧：6 大势力地点切换 */}
          <aside className="space-y-2 lg:col-span-3">
            <div className="flex items-center justify-between rounded-xl border border-[#C5A46D]/35 bg-[#121923] px-4 py-3">
              <span className="font-serif-cn text-sm font-bold text-[#C5A46D]">今日剩余行动力</span>
              <span className="font-serif-cn text-xl font-bold text-[#E8DFCA]">
                {game.ap} / {game.maxAp}
              </span>
            </div>

            <div className="rounded-xl border border-[#C5A46D]/25 bg-[#121923]/90 p-3">
              <div className="mb-2 px-1 text-xs font-semibold text-[#C5A46D]/85">
                六大区域（全员 21 人分布）
              </div>
              <div className="space-y-1.5">
                {SPY_LOCATIONS.map((loc) => {
                  const isActive = loc.id === game.activeLocation;
                  const count = SPY_CHARACTER_ROLES.filter((r) => r.locationId === loc.id).length;
                  const hasTrace = activeTraces.some((t) => t.locationId === loc.id);
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        sfx.click();
                        setGame((prev) => ({ ...prev, activeLocation: loc.id as SpyLocationId }));
                      }}
                      className={`flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left transition ${
                        isActive
                          ? 'border-[#C5A46D] bg-[#24352F] text-[#E8DFCA]'
                          : 'border-transparent bg-[#0c111a]/60 text-[#E8DFCA]/75 hover:border-[#C5A46D]/35'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-1.5 font-serif-cn text-sm font-bold">
                          {loc.name}
                          {hasTrace && (
                            <span className="h-2 w-2 rounded-full bg-red-500" title="此地有未清破绽" />
                          )}
                        </div>
                        <div className="text-[11px] text-[#C5A46D]/75">{loc.factionLabel}</div>
                      </div>
                      <span className="text-xs text-[#E8DFCA]/60">{count} 人</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 迎接审讯主按钮 */}
            <Button
              size="lg"
              className="w-full gap-2 border border-[#C5A46D] bg-[#8F4646] font-serif-cn text-sm font-bold text-[#E8DFCA] shadow-lg hover:bg-[#a65353]"
              onClick={startInterrogation}
            >
              <Eye className="h-4 w-4" />
              结束白昼 · 迎接当面审讯
            </Button>
          </aside>

          {/* 中间：当前区域场景与驻守人物卡片 */}
          <section className="space-y-4 lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-[#C5A46D]/35 bg-[#121923]">
              <img
                src={currentLocDef.bgUrl}
                alt={currentLocDef.name}
                className="h-36 w-full object-cover opacity-55"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121923] via-[#121923]/40 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4">
                <h2 className="font-serif-cn text-xl font-bold tracking-wider text-[#E8DFCA]">
                  {currentLocDef.name}
                </h2>
                <p className="text-xs text-[#E8DFCA]/80">{currentLocDef.desc}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {charactersAtLocation.map((role) => {
                const def = CHARACTER_DEFS[role.id];
                const trust = game.trustMap[role.id] ?? role.initialTrust;
                const badge = FACTION_BADGE[role.faction];
                const disabled = game.ap <= 0 || game.spiritStones < role.assistCost;
                return (
                  <div
                    key={role.id}
                    className="flex flex-col justify-between rounded-xl border border-[#C5A46D]/25 bg-[#121923]/92 p-3.5 transition hover:border-[#C5A46D]/60"
                  >
                    <div className="flex gap-3">
                      <img
                        src={def.portraitUrl}
                        alt={def.name}
                        className="h-20 w-16 shrink-0 rounded-lg border border-[#C5A46D]/35 object-cover object-top"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate font-serif-cn text-sm font-bold text-[#E8DFCA]">
                            {def.name}
                          </span>
                          <span className={`rounded border px-1.5 py-0.5 text-[10px] ${badge.cls}`}>
                            {badge.label}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] font-medium text-[#C5A46D]">
                          {role.spyTitle}
                        </div>
                        <div className="mt-1 flex items-center gap-1 text-[11px] text-[#E8DFCA]/65">
                          <Heart className="h-3 w-3 text-rose-400" />
                          信任 {trust}
                        </div>
                      </div>
                    </div>

                    <p className="mt-2.5 text-[11px] leading-5 text-[#E8DFCA]/75">
                      {role.assistDesc}
                    </p>

                    <Button
                      size="sm"
                      disabled={disabled}
                      className="mt-3 h-8 w-full border border-[#C5A46D]/50 bg-[#24352F] text-xs text-[#E8DFCA] hover:bg-[#2f473e] disabled:opacity-40"
                      onClick={() => handleCharacterAssist(role)}
                    >
                      {role.assistLabel}（-1 AP）
                    </Button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 右侧：破绽警示与证据袋 */}
          <aside className="space-y-4 lg:col-span-3">
            <div className="rounded-xl border border-red-500/35 bg-[#121923]/92 p-4">
              <div className="flex items-center gap-1.5 font-serif-cn text-sm font-bold text-rose-300">
                <AlertTriangle className="h-4 w-4" />
                未清破绽（审讯铁证）
              </div>
              {activeTraces.length === 0 ? (
                <p className="mt-2 text-xs text-emerald-300/85">
                  现场干干净净！审讯官手里没有物理铁证。
                </p>
              ) : (
                <div className="mt-2 space-y-2">
                  {activeTraces.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-lg border border-red-500/30 bg-[#8F4646]/25 p-2.5 text-xs"
                    >
                      <div className="font-bold text-rose-200">{t.name}</div>
                      <div className="mt-0.5 text-[11px] text-[#E8DFCA]/75">{t.desc}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#C5A46D]/30 bg-[#121923]/92 p-4">
              <div className="flex items-center gap-1.5 font-serif-cn text-sm font-bold text-[#C5A46D]">
                <UserCheck className="h-4 w-4" />
                我的脱罪 / 嫁祸证据袋
              </div>
              {usableEvidences.length === 0 ? (
                <p className="mt-2 text-xs text-[#E8DFCA]/55">
                  暂无可用证据。建议花 AP 去找红颜作证、云崖买假证，或栽赃陆寒舟/萧沉！
                </p>
              ) : (
                <div className="mt-2 space-y-2">
                  {usableEvidences.map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-lg border border-[#C5A46D]/30 bg-[#24352F]/45 p-2.5 text-xs"
                    >
                      <div className="font-bold text-[#C5A46D]">{ev.name}</div>
                      <div className="mt-0.5 text-[11px] text-[#E8DFCA]/80">{ev.desc}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </main>
      )}

      {/* ================= 阶段三：5 轮 AI 当面审讯对质舞台 ================= */}
      {game.phase === 'interrogation' && game.interrogation && (
        <main className="relative flex flex-1 flex-col overflow-hidden">
          <img
            src={currentCase.interrogationBgUrl}
            alt="审讯殿宇"
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0c111a]/85 via-[#121923]/75 to-[#0c111a]/95" />

          <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-4">
            {/* 顶部对抗进度条 */}
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#C5A46D]/40 bg-[#121923]/92 p-4 sm:grid-cols-3 sm:items-center">
              <div>
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-rose-300">对方怀疑度（满100暴露）</span>
                  <span className="font-bold text-rose-200">{game.interrogation.suspicion}%</span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#0c111a]">
                  <div
                    className="h-full bg-gradient-to-r from-[#8F4646] to-red-500 transition-all duration-500"
                    style={{ width: `${game.interrogation.suspicion}%` }}
                  />
                </div>
              </div>

              <div className="text-center">
                <div className="font-serif-cn text-base font-bold text-[#C5A46D]">
                  第 {game.interrogation.round} / {game.interrogation.maxRounds} 轮对质
                </div>
                <div className="text-[11px] text-[#E8DFCA]/70">
                  审讯官：{CHARACTER_DEFS[game.interrogation.interrogatorId].name} · 情绪「
                  {MOOD_LABELS[game.interrogation.mood as MoodType]}」
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <span className="font-bold text-emerald-300">你的脱罪说服度（满100过关）</span>
                  <span className="font-bold text-emerald-200">{game.interrogation.persuasion}%</span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#0c111a]">
                  <div
                    className="h-full bg-gradient-to-r from-[#24352F] to-emerald-400 transition-all duration-500"
                    style={{ width: `${game.interrogation.persuasion}%` }}
                  />
                </div>
              </div>
            </div>

            {/* 中央舞台：左侧大立绘 + 右侧实时对质记录 */}
            <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="relative flex flex-col items-center justify-end overflow-hidden rounded-2xl border border-[#C5A46D]/30 bg-[#121923]/60 p-4 lg:col-span-4">
                <img
                  src={CHARACTER_DEFS[game.interrogation.interrogatorId].portraitUrl}
                  alt={CHARACTER_DEFS[game.interrogation.interrogatorId].name}
                  className="max-h-[420px] w-auto rounded-xl object-contain drop-shadow-[0_16px_32px_rgba(0,0,0,0.8)]"
                />
                <div className="mt-3 w-full rounded-lg border border-[#C5A46D]/30 bg-[#0c111a]/85 p-2.5 text-center">
                  <div className="font-serif-cn text-sm font-bold text-[#E8DFCA]">
                    {CHARACTER_DEFS[game.interrogation.interrogatorId].name}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#C5A46D]/85">
                    {currentCase.interrogationHint}
                  </div>
                </div>
              </div>

              <div className="flex flex-col rounded-2xl border border-[#C5A46D]/35 bg-[#121923]/92 lg:col-span-8">
                <div className="flex-1 space-y-3 overflow-y-auto p-4" style={{ maxHeight: '360px' }}>
                  {game.interrogation.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col ${m.role === 'player' ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-6 ${
                          m.role === 'player'
                            ? 'border border-[#C5A46D]/45 bg-[#24352F] text-[#E8DFCA]'
                            : 'border border-[#C5A46D]/25 bg-[#0c111a]/90 text-[#E8DFCA]/95'
                        }`}
                      >
                        {m.evidenceUsedName && (
                          <div className="mb-1.5 inline-flex items-center gap-1 rounded border border-[#C5A46D]/60 bg-[#8F4646]/60 px-2 py-0.5 text-[11px] font-bold text-[#E8DFCA]">
                            <Sparkles className="h-3 w-3 text-[#C5A46D]" />
                            当堂出示：{m.evidenceUsedName}
                          </div>
                        )}
                        <div className="whitespace-pre-wrap">{m.text}</div>
                        {m.innerThought && (
                          <div className="mt-2 border-t border-[#C5A46D]/15 pt-1.5 text-xs italic text-[#C5A46D]/85">
                            （对方心声：{m.innerThought}）
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {isAiThinking && (
                    <div className="rounded-xl border border-[#C5A46D]/25 bg-[#0c111a]/80 px-4 py-3 text-sm text-[#C5A46D]">
                      {streamingText || '对方正紧盯你的双目，审视你话中破绽……'}
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* 底部交互区：审讯结束判定 或 证据袋+输入框+策略按钮 */}
                <div className="border-t border-[#C5A46D]/25 p-4">
                  {game.interrogation.resolved ? (
                    <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                      <div className="text-sm font-bold">
                        {game.interrogation.resolved === 'exposed' ? (
                          <span className="text-rose-300">
                            ❌ 怀疑度爆表，你的卧底身份当场败露！
                          </span>
                        ) : game.interrogation.resolved === 'defected' ? (
                          <span className="text-sky-300">
                            ⚔️ 孤忠反水成功！对方决定与你暗中联手反杀魔尊！
                          </span>
                        ) : (
                          <span className="text-emerald-300">
                            ✅ 滴水不漏！你成功骗过本轮审讯官！
                          </span>
                        )}
                      </div>
                      <Button
                        size="lg"
                        className="border border-[#C5A46D] bg-[#24352F] font-serif-cn text-[#E8DFCA] hover:bg-[#2f473e]"
                        onClick={finishInterrogation}
                      >
                        {game.interrogation.resolved === 'exposed' ||
                        game.caseIndex >= SPY_CASES.length - 1
                          ? '查看终局判词'
                          : '进入下一案 · 子夜密令'}
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {/* 证据袋快捷出示条 */}
                      {usableEvidences.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-semibold text-[#C5A46D]">
                            随本句出示证据：
                          </span>
                          {usableEvidences.map((ev) => {
                            const picked = selectedEvidenceId === ev.id;
                            return (
                              <button
                                key={ev.id}
                                type="button"
                                onClick={() =>
                                  setSelectedEvidenceId(picked ? null : ev.id)
                                }
                                className={`rounded-full border px-2.5 py-1 text-[11px] transition ${
                                  picked
                                    ? 'border-[#C5A46D] bg-[#8F4646] font-bold text-[#E8DFCA]'
                                    : 'border-[#C5A46D]/35 bg-[#0c111a] text-[#E8DFCA]/80 hover:border-[#C5A46D]'
                                }`}
                              >
                                {picked ? '✓ ' : ''}
                                {ev.name}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* 自由输入框 */}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={speechInput}
                          disabled={isAiThinking}
                          onChange={(e) => setSpeechInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              void handleSendInterrogationSpeech();
                            }
                          }}
                          placeholder="自由输入你的圆谎、嫁祸、攻心或坦白话术（回车提交）..."
                          className="flex-1 rounded-lg border border-[#C5A46D]/35 bg-[#0c111a] px-3.5 py-2 text-sm text-[#E8DFCA] placeholder:text-[#E8DFCA]/40 focus:border-[#C5A46D] focus:outline-none"
                        />
                        <Button
                          disabled={isAiThinking || !speechInput.trim()}
                          className="gap-1.5 border border-[#C5A46D] bg-[#24352F] text-[#E8DFCA] hover:bg-[#2f473e]"
                          onClick={() => void handleSendInterrogationSpeech()}
                        >
                          <Send className="h-4 w-4 text-[#C5A46D]" />
                          发言
                        </Button>
                      </div>

                      {/* 策略话术快捷选项 */}
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {currentCase.offlineTactics.map((tac) => (
                          <button
                            key={tac.id}
                            type="button"
                            disabled={isAiThinking}
                            onClick={() => void handleSendInterrogationSpeech(tac.speech)}
                            className="rounded-lg border border-[#C5A46D]/25 bg-[#0c111a]/80 px-3 py-2 text-left text-xs text-[#E8DFCA]/85 transition hover:border-[#C5A46D] hover:bg-[#24352F]/60 disabled:opacity-45"
                          >
                            {tac.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
