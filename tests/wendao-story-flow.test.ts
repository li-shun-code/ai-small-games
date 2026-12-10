import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CHARACTER_DEFS, CHARACTER_LIST, ROMANCE_IDS } from '../src/games/wendao-hongchen/data/characters';
import { VIDEO_CUTSCENES } from '../src/games/wendao-hongchen/data/cutscenes';
import { ENDING_CATALOG, ENDING_LIST } from '../src/games/wendao-hongchen/data/endings';
import { COMBAT_ENCOUNTERS } from '../src/games/wendao-hongchen/data/enemies';
import { ITEM_CATALOG } from '../src/games/wendao-hongchen/data/items';
import {
  MAIN_QUEST_STEPS,
  MAP_SCENE_BY_ID,
  MAP_SCENES,
  TEN_DAY_LETTERS,
} from '../src/games/wendao-hongchen/data/mainQuests';
import { CHARACTER_OUTFITS } from '../src/games/wendao-hongchen/data/outfits';
import { getStageMaxCultivation, ORIGINS } from '../src/games/wendao-hongchen/data/world';
import {
  createCombatBattle,
  executeCombatSkill,
  pickEnemySkill,
} from '../src/games/wendao-hongchen/engine/combatEngine';
import { attemptBreakthrough } from '../src/games/wendao-hongchen/engine/eventDirector';
import type { CharacterId, XiuxianSaveState } from '../src/games/wendao-hongchen/types';

// 新增待生图角色与怪物清单（未上传前不阻塞单元测试，上传后自动校验）
const PENDING_NEW_ASSETS = new Set<string>([
  'murong_fei.webp',
  'murong_fei_expr.webp',
  'murong_fei_anim.webp',
  'su_wanxing.webp',
  'su_wanxing_expr.webp',
  'su_wanxing_anim.webp',
  'monster_spirit_ape.webp',
  'monster_crimson_lotus.webp',
  'monster_thunder_roc.webp',
  'monster_bone_general.webp',
  'boss_celestial_phoenix.webp',
]);

function makeTestSave(): XiuxianSaveState {
  const characters = {} as XiuxianSaveState['characters'];
  for (const def of CHARACTER_LIST) {
    characters[def.id] = {
      id: def.id,
      relation: def.initialRelation,
      mood: 'neutral',
      daoCompanion: false,
      unlockedEvents: [],
      impressionSummary: '测试初始印象',
      lastGiftTurn: -5,
      chatHistory: [],
    };
  }
  return {
    meta: { schemaVersion: 1, slotId: 'autosave', updatedAt: Date.now(), turnCount: 0 },
    player: {
      name: '测试穿越者',
      origin: 'clan_branch',
      spiritRoot: 'chaos',
      realmIndex: 0,
      realmStage: 0,
      cultivation: 20,
      maxCultivation: getStageMaxCultivation(0, 0),
      lifespan: 78,
      spiritStones: ORIGINS.clan_branch.spiritStones,
      mindset: ORIGINS.clan_branch.mindset,
      ap: 3,
      maxAp: 3,
      year: 1,
      month: 3,
      phase: 'early',
      alignment: { righteous: 0, cunning: 0, romantic: 0 },
    },
    characters,
    inventory: [
      { itemId: 'ningqi_pill', count: 2 },
      { itemId: 'ningxing_tea', count: 1 },
    ],
    worldFlags: {},
    factLedger: ['测试开局'],
    branchTags: ['现代穿越者'],
    quest: {
      currentIndex: 0,
      stage: 'intro',
      highestIndex: 0,
      pickedChoices: {},
      unlockedBranches: {},
      unlockedEndings: [],
      cyclesRemaining: 12,
    },
    story: {
      chapter: 1,
      location: '太素星台',
      memorySummary: '',
      logs: [],
      pendingChoices: [],
      activeCharacterId: 'shen_yanqiu',
      triggeredEvents: {},
    },
  };
}

function runTest(name: string, fn: () => void) {
  try {
    fn();
    console.log(`✅ PASS: ${name}`);
  } catch (err) {
    console.error(`❌ FAIL: ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

// 1. 静态引用完整性测试：确保所有主线节点、场景、人物、动作、道具、战斗关卡、结局 100% 合法
runTest('12 步主线配置与场景/7红颜/16妖兽/15结局/4视频CG交叉引用完整无断链', () => {
  assert.equal(MAIN_QUEST_STEPS.length, 12, '主线应包含完整 12 步');
  assert.equal(MAP_SCENES.length, 5, '宗门大地图应包含 5 个场景');
  assert.equal(ROMANCE_IDS.length, 7, '可攻略红颜应扩充至 7 位');
  assert.equal(Object.keys(COMBAT_ENCOUNTERS).length, 16, '讨妖悬赏关卡应扩充至 16 关');
  assert.equal(ENDING_LIST.length, 15, '结局图鉴应包含 15 个结局（6 BE + 9 正式）');
  assert.equal(
    ENDING_LIST.filter((e) => e.kind === 'be').length,
    6,
    '搞笑 BE 结局应为 6 个',
  );
  assert.equal(Object.keys(VIDEO_CUTSCENES).length, 4, '精选视频过场 CG 槽位应为 4 个');
  assert.ok(TEN_DAY_LETTERS.length >= 7, '结旬奇遇飞书应不少于 7 封');

  MAIN_QUEST_STEPS.forEach((step, idx) => {
    assert.equal(step.index, idx, `主线第 ${idx + 1} 步 index 不连续`);
    assert.ok(MAP_SCENE_BY_ID[step.introScene], `introScene 无效: ${step.introScene}`);
    assert.ok(MAP_SCENE_BY_ID[step.targetScene], `targetScene 无效: ${step.targetScene}`);
    assert.ok(MAP_SCENE_BY_ID[step.turnInScene], `turnInScene 无效: ${step.turnInScene}`);
    assert.ok(step.introBeats.length >= 1, `主线 ${step.title} 缺少开场对白`);
    assert.equal(step.introChoices.length, 3, `主线 ${step.title} 必须有 3 个抉择选项`);
    assert.ok(step.turnInBeats.length >= 1, `主线 ${step.title} 缺少交付对白`);

    const safeChoices = step.introChoices.filter((c) => !c.endingId);
    assert.ok(safeChoices.length >= 2, `主线 ${step.title} 至少需要 2 个安全主线选项`);

    for (const beat of [...step.introBeats, ...step.turnInBeats]) {
      assert.ok(CHARACTER_DEFS[beat.speakerId], `对白人物不存在: ${beat.speakerId}`);
    }
    for (const opt of step.introChoices) {
      assert.ok(opt.replyBeats.length >= 1, `选项缺少回复对白: ${opt.label}`);
      if (opt.endingId) {
        assert.ok(ENDING_CATALOG[opt.endingId], `分支指向的结局不存在: ${opt.endingId}`);
      }
      for (const rb of opt.replyBeats) {
        assert.ok(CHARACTER_DEFS[rb.speakerId], `选项回复人物不存在: ${rb.speakerId}`);
      }
    }

    if (step.highlightAction) {
      const sceneActions = MAP_SCENE_BY_ID[step.targetScene].actions.map((a) => a.id);
      assert.ok(
        sceneActions.includes(step.highlightAction),
        `主线 ${step.title} 的引导动作 ${step.highlightAction} 不在目标场景 ${step.targetScene} 中`,
      );
    }

    if (step.targetEncounterId) {
      assert.ok(
        COMBAT_ENCOUNTERS[step.targetEncounterId],
        `主线 ${step.title} 指向的战斗关卡不存在: ${step.targetEncounterId}`,
      );
    }

    if (step.rewards.itemId) {
      assert.ok(
        ITEM_CATALOG[step.rewards.itemId],
        `主线 ${step.title} 奖励道具不存在: ${step.rewards.itemId}`,
      );
    }
  });
});

// 2. 既有 32 张美术与动图文件落盘完整性测试（新增待生图素材单独统计不阻塞构建）
runTest('全部既有 32 个核心高清美术与动图文件均实际存在', () => {
  const assetsDir = path.resolve(process.cwd(), 'public/assets/games/wendao-hongchen');
  const requiredFiles = new Set<string>([
    'cover.webp',
    'bg_battle_arena.webp',
    'boss_star_dragon.webp',
    'monster_nine_tail_fox.webp',
    'monster_abyss_beast.webp',
  ]);

  for (const scene of MAP_SCENES) {
    requiredFiles.add(path.basename(scene.bgUrl));
  }
  for (const ch of CHARACTER_LIST) {
    requiredFiles.add(path.basename(ch.portraitUrl));
    if (ch.exprSheetUrl) {
      requiredFiles.add(path.basename(ch.exprSheetUrl));
      requiredFiles.add(`${ch.id}_anim.webp`);
    }
  }
  for (const outfits of Object.values(CHARACTER_OUTFITS)) {
    for (const o of outfits ?? []) {
      requiredFiles.add(path.basename(o.url));
    }
  }

  let verifiedCount = 0;
  let pendingCount = 0;
  for (const file of requiredFiles) {
    const full = path.join(assetsDir, file);
    if (PENDING_NEW_ASSETS.has(file) && !fs.existsSync(full)) {
      pendingCount += 1;
      continue;
    }
    assert.ok(fs.existsSync(full), `缺少美术文件: ${file}`);
    const stat = fs.statSync(full);
    assert.ok(stat.size > 10_000, `美术文件异常过小 (${stat.size}B): ${file}`);
    verifiedCount += 1;
  }
  console.log(`   ↳ 已校验 ${verifiedCount} 个既有核心美术/动图文件均完整存在（待生图预留 ${pendingCount} 项）`);
});

// 3. 端到端 12 步主线全流程可通关回归测试（模拟玩家从第 1 步一路打到第 12 步屠龙通关）
runTest('端到端全流程模拟：从穿越序章一路打通全部 12 步主线无卡死', () => {
  const save = makeTestSave();

  for (let i = 0; i < MAIN_QUEST_STEPS.length; i++) {
    const step = MAIN_QUEST_STEPS[i];
    assert.equal(save.quest?.currentIndex, i);
    assert.equal(save.quest?.stage, 'intro');

    // Step A: 选择安全主线开场选项 -> 进入 active 阶段
    const chosen = step.introChoices.find((c) => !c.endingId) ?? step.introChoices[0];
    const spk = chosen.replyBeats[0].speakerId;
    save.characters[spk].relation += chosen.relationBonus ?? 5;
    save.quest = { ...save.quest!, currentIndex: i, stage: 'active' };

    // Step B: 执行本步主线要求的实际玩家行动
    switch (i) {
      case 0:
        save.worldFlags.q1_herb_gathered = true;
        break;
      case 1:
        save.worldFlags.q2_pill_refined = true;
        break;
      case 2:
        save.worldFlags.q3_bought_item = true;
        break;
      case 3:
        save.worldFlags.defeated_cliff_wolf = true;
        break;
      case 4: {
        save.player.cultivation = save.player.maxCultivation + 20;
        const bt = attemptBreakthrough(save.player);
        assert.equal(bt.success, true, '炼气初期突破至炼气中期必须成功');
        save.player = bt.player;
        break;
      }
      case 5:
        save.characters.murong_fei.relation = 35;
        break;
      case 6:
        save.worldFlags.subdued_nine_tail_fox = true;
        break;
      case 7:
        save.worldFlags.q8_intel_found = true;
        break;
      case 8:
        save.worldFlags.q9_banquet_done = true;
        break;
      case 9:
        save.worldFlags.slain_abyss_flood_dragon = true;
        break;
      case 10:
        save.characters.murong_fei.daoCompanion = true;
        save.worldFlags.q11_oath_done = true;
        break;
      case 11:
        save.worldFlags.passed_star_dragon_trial = true;
        break;
      default:
        throw new Error(`未覆盖的主线步骤: ${i}`);
    }

    // Step C: 校验目标达成条件一定为 true
    assert.equal(
      step.checkCompleted(save),
      true,
      `第 ${i + 1} 步「${step.title}」执行完行动后 checkCompleted 仍为 false，会导致流程卡死！`,
    );

    // Step D: 模拟交付任务并推进到下一步
    save.player.cultivation += step.rewards.cultivation;
    save.player.spiritStones += step.rewards.spiritStones;
    if (step.rewards.flag) save.worldFlags[step.rewards.flag] = true;
    const isLast = i + 1 >= MAIN_QUEST_STEPS.length;
    save.quest = { ...save.quest!, currentIndex: i + 1, stage: isLast ? 'completed' : 'intro' };
  }

  assert.equal(save.quest?.currentIndex, 12);
  assert.equal(save.quest?.stage, 'completed');
  assert.equal(save.worldFlags.main_story_cleared, true);
});

// 4. 阴阳师式战斗引擎（自动出招）不卡死验证：新手关 & 新增Boss & 终极真龙关均可正常分出胜负
runTest('战斗引擎自动对战可正常结算无死循环（新手妖狼关 + 新增红颜助战 + 终极真龙关）', () => {
  const lowSave = makeTestSave();
  let battle = createCombatBattle(lowSave, COMBAT_ENCOUNTERS.cliff_wolf, [
    'murong_fei',
    'su_wanxing',
  ]);
  let guard = 0;
  while (battle.status === 'ongoing' && guard < 80) {
    const actor = battle.units.find((u) => u.uid === battle.activeUnitUid)!;
    assert.ok(actor, '必须存在当前行动单位');
    if (actor.side === 'ally') {
      const target = battle.units.find((u) => u.side === 'enemy' && u.alive);
      const affordable = actor.skills.filter((s) => battle.spiritFire >= s.fireCost);
      const skill = affordable[affordable.length - 1] ?? actor.skills[0];
      battle = executeCombatSkill(battle, skill, target?.uid).next;
    } else {
      const target = battle.units.find((u) => u.side === 'ally' && u.alive);
      battle = executeCombatSkill(battle, pickEnemySkill(actor), target?.uid).next;
    }
    guard++;
  }
  assert.equal(battle.status, 'victory', '新手关带新红颜慕容绯与苏晚星自动斗法应当稳定获胜');

  const highSave = makeTestSave();
  highSave.player.realmIndex = 3;
  highSave.player.realmStage = 2;
  (['shen_yanqiu', 'pei_shuying'] as CharacterId[]).forEach((id) => {
    highSave.characters[id].relation = 90;
    highSave.characters[id].daoCompanion = true;
  });
  let dragonBattle = createCombatBattle(highSave, COMBAT_ENCOUNTERS.celestial_star_dragon, [
    'shen_yanqiu',
    'pei_shuying',
  ]);
  let guard2 = 0;
  while (dragonBattle.status === 'ongoing' && guard2 < 120) {
    const actor = dragonBattle.units.find((u) => u.uid === dragonBattle.activeUnitUid)!;
    if (actor.side === 'ally') {
      const target = dragonBattle.units.find((u) => u.side === 'enemy' && u.alive);
      const affordable = actor.skills.filter((s) => dragonBattle.spiritFire >= s.fireCost);
      const skill = affordable[affordable.length - 1] ?? actor.skills[0];
      dragonBattle = executeCombatSkill(dragonBattle, skill, target?.uid).next;
    } else {
      const target = dragonBattle.units.find((u) => u.side === 'ally' && u.alive);
      dragonBattle = executeCombatSkill(dragonBattle, pickEnemySkill(actor), target?.uid).next;
    }
    guard2++;
  }
  assert.ok(
    dragonBattle.status === 'victory' || dragonBattle.status === 'defeat',
    '终极真龙关必须在有限回合内正常结算',
  );
  console.log(`   ↳ 新手妖狼关 ${guard} 回合胜利；元婴期终极真龙关 ${guard2} 回合结算：${dragonBattle.status}`);
});

// 5. 旁白隐藏头像与节点回溯校验
runTest('旁白/内心独白均已标记 hidePortrait 且支持故事线节点回溯', () => {
  let hiddenCount = 0;
  for (const step of MAIN_QUEST_STEPS) {
    for (const beat of step.introBeats) {
      if (beat.speakerLabel && /旁白|内心|吐槽|剧本杀/.test(beat.speakerLabel)) {
        assert.equal(
          beat.hidePortrait,
          true,
          `主线「${step.title}」的旁白/独白「${beat.speakerLabel}」必须设置 hidePortrait: true`,
        );
        hiddenCount += 1;
      }
    }
  }
  assert.ok(hiddenCount >= 5, `应至少有 5 处旁白/独白隐藏头像（实际 ${hiddenCount} 处）`);
});

if (process.exitCode && process.exitCode !== 0) {
  process.exit(process.exitCode);
}
console.log('\n🎉 全部主线剧情、新增玩法与战斗回归单元测试通过！');
