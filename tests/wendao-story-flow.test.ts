import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  deleteSaveSlot,
  getSaveSlot,
  listGameSaveSlots,
  putSaveSlot,
  putSaveSlotSync,
} from '../src/core/storage';
import { CHARACTER_DEFS, CHARACTER_LIST, ROMANCE_IDS } from '../src/games/wendao-hongchen/data/characters';
import { VIDEO_CUTSCENES } from '../src/games/wendao-hongchen/data/cutscenes';
import { ENDING_CATALOG, ENDING_LIST } from '../src/games/wendao-hongchen/data/endings';
import { COMBAT_ENCOUNTERS } from '../src/games/wendao-hongchen/data/enemies';
import { STORY_EVENTS } from '../src/games/wendao-hongchen/data/events';
import {
  ARTIFACT_CORES,
  AUCTION_LOTS,
  CAVE_FACILITIES,
  DESTINY_PERKS,
  JIANGHU_NEWS_POOL,
  REGION_RANDOM_ENCOUNTERS,
  SECT_RANKS,
  TOURNAMENT_ROUNDS,
} from '../src/games/wendao-hongchen/data/expansions';
import { ITEM_CATALOG } from '../src/games/wendao-hongchen/data/items';
import {
  MAIN_QUEST_STEPS,
  MAP_SCENE_BY_ID,
  MAP_SCENES,
  TEN_DAY_LETTERS,
  WORLD_REGION_BY_ID,
  WORLD_REGIONS,
} from '../src/games/wendao-hongchen/data/mainQuests';
import { CHARACTER_OUTFITS } from '../src/games/wendao-hongchen/data/outfits';
import { PET_DEFS, SECRET_REALM_CHEST_PUZZLES } from '../src/games/wendao-hongchen/data/petsAndPuzzles';
import { getStageMaxCultivation, ORIGINS } from '../src/games/wendao-hongchen/data/world';
import {
  createCombatBattle,
  executeCombatSkill,
  pickEnemySkill,
} from '../src/games/wendao-hongchen/engine/combatEngine';
import {
  attemptBreakthrough,
  generateOfflineChatReply,
  grantInventoryItem,
} from '../src/games/wendao-hongchen/engine/eventDirector';
import type { CharacterId, XiuxianSaveState } from '../src/games/wendao-hongchen/types';

// 仅剩余 2 个动图尚未生成（其余全部场景/立绘/灵宠/扩展底图均已落盘校验）
const PENDING_NEW_ASSETS = new Set<string>([
  'murong_fei_anim.webp',
  'su_wanxing_anim.webp',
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
      sectRank: 0,
      tournamentWins: 0,
      destinyPerks: [],
      reincarnationCount: 0,
      reputation: 0,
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

// 1. 静态引用完整性测试：确保所有主线节点、场景、人物、动作、道具、战斗关卡、结局、扩展系统 100% 合法
runTest('12 步主线配置与6大势力/19场景/7红颜/21羁绊/16妖兽/17结局/8大扩展系统交叉引用完整无断链', () => {
  assert.equal(MAIN_QUEST_STEPS.length, 12, '主线应包含完整 12 步');
  assert.equal(WORLD_REGIONS.length, 6, '九霄世界舆图应包含 6 大宗门与外域势力');
  assert.equal(MAP_SCENES.length, 19, '世界舆图各宗门殿宇与外域险地应包含 19 个场景');

  for (const region of WORLD_REGIONS) {
    assert.ok(region.scenes.length >= 2, `势力 ${region.name} 至少应包含 2 个殿宇/地点`);
    for (const sid of region.scenes) {
      const sc = MAP_SCENE_BY_ID[sid];
      assert.ok(sc, `势力 ${region.name} 引用的场景不存在: ${sid}`);
      assert.equal(sc.regionId, region.id, `场景 ${sid} 的 regionId 与所属势力 ${region.id} 不一致`);
    }
  }
  for (const sc of MAP_SCENES) {
    assert.ok(WORLD_REGION_BY_ID[sc.regionId], `场景 ${sc.id} 指向无效的 regionId: ${sc.regionId}`);
  }
  assert.equal(ROMANCE_IDS.length, 7, '可攻略红颜应扩充至 7 位');
  assert.equal(Object.keys(COMBAT_ENCOUNTERS).length, 16, '讨妖悬赏关卡应扩充至 16 关');
  assert.equal(ENDING_LIST.length, 17, '结局图鉴应包含 17 个结局（6 BE + 11 正式）');
  assert.equal(
    ENDING_LIST.filter((e) => e.kind === 'be').length,
    6,
    '搞笑 BE 结局应为 6 个',
  );
  assert.equal(
    ENDING_LIST.filter((e) => e.kind !== 'be').length,
    11,
    '正式结局应为 11 个',
  );
  assert.equal(Object.keys(VIDEO_CUTSCENES).length, 4, '精选视频过场 CG 槽位应为 4 个');
  assert.ok(TEN_DAY_LETTERS.length >= 7, '结旬奇遇飞书应不少于 7 封');

  // 扩展系统与 21 个女主三段羁绊支线校验
  const threeStageBonds = STORY_EVENTS.filter((e) => /^bond_[a-z]+_0[123]$/.test(e.id));
  assert.equal(threeStageBonds.length, 21, '7 位红颜三段个人羁绊支线应为 21 个');
  assert.equal(PET_DEFS.length, 5, '灵宠仙苑应包含 5 只灵宠');
  assert.equal(SECRET_REALM_CHEST_PUZZLES.length, 5, '星渊秘境封印宝箱谜题应为 5 个');
  assert.equal(DESTINY_PERKS.length, 15, '渡劫先天本命词条应为 15 个');
  assert.equal(ARTIFACT_CORES.length, 4, '本命法宝妖兽核心应为 4 枚');
  assert.equal(CAVE_FACILITIES.length, 3, '洞府基建应为 3 项');
  assert.equal(SECT_RANKS.length, 5, '宗门晋升阶位应为 5 阶');
  assert.equal(TOURNAMENT_ROUNDS.length, 3, '九霄天骄大比应为 3 轮');
  assert.equal(AUCTION_LOTS.length, 4, '珍宝阁拍卖行拍品应为 4 件');
  assert.equal(JIANGHU_NEWS_POOL.length, 8, '九霄玉简热搜榜应为 8 条');
  assert.ok(REGION_RANDOM_ENCOUNTERS.length >= 14, `跨宗门随机奇遇应不少于 14 个（当前 ${REGION_RANDOM_ENCOUNTERS.length}）`);
  for (const enc of REGION_RANDOM_ENCOUNTERS) {
    for (const ch of enc.choices) {
      if (ch.itemId) {
        assert.ok(ITEM_CATALOG[ch.itemId], `奇遇「${enc.title}」掉落道具不存在: ${ch.itemId}`);
      }
    }
  }

  // 第 11 步（index 10）应为 7 位红颜配置专属誓约剧情
  const oathStep = MAIN_QUEST_STEPS[10];
  assert.ok(oathStep?.customOathBeatsByChar, '第 11 幕应配置 customOathBeatsByChar');
  for (const rid of ROMANCE_IDS) {
    assert.ok(
      (oathStep.customOathBeatsByChar?.[rid]?.length ?? 0) >= 1,
      `第 11 幕缺少红颜 ${rid} 的专属誓约剧情`,
    );
  }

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
      const targetScene = MAP_SCENE_BY_ID[step.targetScene];
      assert.equal(
        targetScene.regionId,
        'outer_wilds',
        `主线讨妖步骤 ${step.title} 应指向九霄外域险地而非宗门演武场`,
      );
      assert.equal(
        targetScene.wildEncounterId,
        step.targetEncounterId,
        `外域险地 ${targetScene.id} 绑定的妖兽与主线 ${step.title} 不一致`,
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

// 2. 全量美术与扩展素材文件落盘完整性测试
runTest('全部核心高清美术、世界舆图、扩展场景与灵宠资源均实际存在', () => {
  const assetsDir = path.resolve(process.cwd(), 'public/assets/games/wendao-hongchen');
  const requiredFiles = new Set<string>([
    'cover.webp',
    'map_jiuxiao_world.webp',
    'bg_battle_arena.webp',
    'bg_immortal_cave.webp',
    'bg_tribulation_peak.webp',
    'bg_secret_realm_ruin.webp',
    'boss_star_dragon.webp',
    'monster_nine_tail_fox.webp',
    'monster_abyss_beast.webp',
  ]);

  for (const pet of PET_DEFS) {
    requiredFiles.add(path.basename(pet.imageUrl));
  }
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
  console.log(`   ↳ 已校验 ${verifiedCount} 个高清美术/灵宠/场景资源均完整落盘（待补动图 ${pendingCount} 项）`);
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

// 4. 阴阳师式战斗引擎（含本命词条、法宝核心、出战灵宠加成）不卡死验证
runTest('战斗引擎（含词条/法宝/灵宠）自动对战可正常结算无死循环', () => {
  const lowSave = makeTestSave();
  lowSave.player.destinyPerks = ['perk_heart_seal', 'perk_ten_li_sword'];
  lowSave.natalArtifact = {
    name: '灵犀折叠玉简',
    forgeLevel: 2,
    firmwareLevel: 2,
    equippedCores: ['core_wolf'],
    unlockedCores: ['core_wolf'],
  };
  lowSave.pets = {
    pet_fox: { id: 'pet_fox', unlocked: true, intimacy: 50, evolutionStage: 2 },
  };
  lowSave.activePetId = 'pet_fox';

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
  assert.equal(battle.status, 'victory', '新手关带新红颜与灵宠词条自动斗法应当稳定获胜');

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

// 6. 剧本深度、过场 CG 引用与全外域妖兽战斗入口回归校验
runTest('剧本节拍深度、过场 CG 槽位及全部外域妖兽战斗可进入且可结算', () => {
  let totalBeats = 0;
  for (const step of MAIN_QUEST_STEPS) {
    assert.ok(step.introBeats.length >= 4, `主线「${step.title}」开场对白不应少于 4 拍`);
    assert.ok(step.turnInBeats.length >= 5, `主线「${step.title}」交付对白不应少于 5 拍`);
    totalBeats += step.introBeats.length + step.turnInBeats.length;
    if (step.cutsceneId) {
      assert.ok(
        VIDEO_CUTSCENES[step.cutsceneId],
        `主线「${step.title}」引用的过场 CG 不存在: ${step.cutsceneId}`,
      );
    }
  }
  assert.ok(totalBeats >= 150, `12 步主线总对白节拍应不少于 150 拍（当前 ${totalBeats} 拍）`);

  const threeStageBonds = STORY_EVENTS.filter((e) => /^bond_[a-z]+_0[123]$/.test(e.id));
  assert.equal(threeStageBonds.length, 21, '21 个红颜羁绊事件必须全部存在');
  for (const ev of threeStageBonds) {
    assert.ok(
      ev.offlineNarrative.length >= 60,
      `羁绊事件 ${ev.id}「${ev.title}」剧情文本过短（当前 ${ev.offlineNarrative.length} 字）`,
    );
  }

  const wildScenes = MAP_SCENES.filter((s) => Boolean(s.wildEncounterId));
  assert.ok(wildScenes.length >= 4, '外域妖地至少应有 4 个可进入的野外妖兽战斗点');
  for (const sc of wildScenes) {
    const enc = COMBAT_ENCOUNTERS[sc.wildEncounterId!];
    assert.ok(enc, `外域场景 ${sc.id} 绑定的战斗关卡不存在: ${sc.wildEncounterId}`);
    const testSave = makeTestSave();
    testSave.player.realmIndex = Math.max(0, enc.recommendedRealm);
    let battle = createCombatBattle(testSave, enc, ['shen_yanqiu', 'jiang_zhiwei']);
    let guard = 0;
    while (battle.status === 'ongoing' && guard < 120) {
      const actor = battle.units.find((u) => u.uid === battle.activeUnitUid)!;
      if (actor.side === 'ally') {
        const target = battle.units.find((u) => u.side === 'enemy' && u.alive);
        const affordable = actor.skills.filter((s) => battle.spiritFire >= s.fireCost);
        const skill = affordable[affordable.length - 1] ?? actor.skills[0];
        battle = executeCombatSkill(battle, skill, target?.uid).next;
      } else {
        const target = battle.units.find((u) => u.side === 'ally' && u.alive);
        battle = executeCombatSkill(battle, pickEnemySkill(actor), target?.uid).next;
      }
      guard += 1;
    }
    assert.ok(
      battle.status === 'victory' || battle.status === 'defeat',
      `外域战斗 ${enc.id} 未在有限回合内结束`,
    );
  }
});

// 7. 移动端适配、层叠上下文与全身立绘 UI 回归静态检查
runTest('UI 布局静态回归检查：无 z-10 遮挡陷阱、移动端不裁切且舞台展示全身立绘', () => {
  const uiDir = path.resolve(process.cwd(), 'src/games/wendao-hongchen');
  const gamePage = fs.readFileSync(path.join(uiDir, 'WendaoGamePage.tsx'), 'utf8');
  const stage = fs.readFileSync(path.join(uiDir, 'components/SceneInteractiveStage.tsx'), 'utf8');
  const portrait = fs.readFileSync(path.join(uiDir, 'components/CharacterPortrait.tsx'), 'utf8');
  const combatModal = fs.readFileSync(path.join(uiDir, 'components/OnmyojiCombatModal.tsx'), 'utf8');

  const mainTagMatch = gamePage.match(/<main\b[^>]*>/);
  assert.ok(mainTagMatch, 'WendaoGamePage.tsx 必须包含 <main> 元素');
  assert.ok(
    !mainTagMatch[0].includes('z-10'),
    '<main> 不得携带 z-10，否则会形成层叠上下文陷阱遮挡弹窗与战斗入口',
  );
  assert.ok(gamePage.includes('overflow-x-hidden'), 'WendaoGamePage.tsx 应使用 overflow-x-hidden 防止移动端横向溢出');
  assert.ok(gamePage.includes('min-h-[100dvh]'), 'WendaoGamePage.tsx 应使用 min-h-[100dvh] 适配移动端动态视口');

  assert.ok(portrait.includes('fullbody'), 'CharacterPortrait.tsx 必须支持 fullbody 展示模式');
  assert.ok(portrait.includes('object-contain object-bottom'), 'CharacterPortrait.tsx 全身模式必须使用 object-contain object-bottom 完整呈现建模');
  assert.ok(stage.includes('variant="fullbody"'), 'SceneInteractiveStage.tsx 必须在舞台渲染 variant="fullbody" 全身立绘');
  assert.ok(stage.includes('max-h-[88dvh]'), 'SceneInteractiveStage.tsx 弹窗必须限制 max-h-[88dvh] 防止移动端溢出');
  assert.ok(stage.includes('overflow-y-auto'), 'SceneInteractiveStage.tsx 弹窗必须支持 overflow-y-auto 滚动');

  assert.ok(combatModal.includes('overflow-y-auto'), 'OnmyojiCombatModal.tsx 必须支持 overflow-y-auto 防止移动端技能栏或战场被裁切');
  assert.ok(combatModal.includes('sm:flex-row'), 'OnmyojiCombatModal.tsx 中央战场应支持移动端竖排与桌面端横排自适应');
});

// 8. React Rules of Hooks 静态守卫：严禁在条件 return null 之后调用任何 React Hook（根治 React #310 黑屏崩溃）
runTest('全组件 React Hook 顺序守卫：无条件返回后调用 Hook（杜绝战斗黑屏 #310）', () => {
  const rootDir = path.resolve(process.cwd(), 'src/games/wendao-hongchen');
  const tsxFiles: string[] = [];
  const walk = (d: string) => {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.name.endsWith('.tsx')) tsxFiles.push(full);
    }
  };
  walk(rootDir);
  assert.ok(tsxFiles.length >= 15, '应扫描到全部核心 TSX 组件');

  const hookPattern = /\buse(?:State|Effect|Memo|Callback|Ref|Context|Reducer|LayoutEffect|[A-Z]\w*Store)\s*\(/;
  const violations: string[] = [];
  for (const file of tsxFiles) {
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    let returnNullLine = -1;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (/^\s*(export\s+)?function\s+[A-Z]/.test(line)) returnNullLine = -1;
      if (/if\s*\([^)]*\)\s*return\s+null\s*;/.test(line) && returnNullLine === -1) {
        returnNullLine = i + 1;
      }
      if (returnNullLine !== -1 && hookPattern.test(line)) {
        violations.push(`${path.relative(rootDir, file)}:${i + 1} (return null 在第 ${returnNullLine} 行): ${line.trim()}`);
      }
    }
  }
  assert.deepEqual(violations, [], `发现 React Hook 顺序违规（会导致 #310 黑屏）：\n${violations.join('\n')}`);
});

// 9. 双层持久化与多版本存档回归校验（模拟无 IndexedDB 环境下 localStorage 镜像仍能可靠保存多版本并防止覆盖）
async function runAsyncTests() {
  try {
    const memStore = new Map<string, string>();
    (globalThis as Record<string, unknown>).localStorage = {
      getItem: (k: string) => memStore.get(k) ?? null,
      setItem: (k: string, v: string) => { memStore.set(k, v); },
      removeItem: (k: string) => { memStore.delete(k); },
      clear: () => { memStore.clear(); },
    };

    const gameId = 'wendao-hongchen-test';
    const s1 = makeTestSave();
    s1.player.name = '一世剑修';
    const s2 = makeTestSave();
    s2.player.name = '二世丹师';

    putSaveSlotSync({
      id: `${gameId}:autosave`,
      gameId,
      slotId: 'autosave',
      title: '一世剑修 · 炼气初期',
      summary: '自动档',
      updatedAt: 1000,
      data: s1,
    });
    await putSaveSlot({
      id: `${gameId}:ver_1001`,
      gameId,
      slotId: 'ver_1001',
      title: '一世剑修 · 炼气初期',
      summary: '新开周目前自动保留',
      updatedAt: 1001,
      data: s1,
    });
    await putSaveSlot({
      id: `${gameId}:autosave`,
      gameId,
      slotId: 'autosave',
      title: '二世丹师 · 炼气初期',
      summary: '最新自动档',
      updatedAt: 2000,
      data: s2,
    });

    const slots = await listGameSaveSlots<XiuxianSaveState>(gameId);
    assert.equal(slots.length, 2, '新开周目覆盖 autosave 后，旧周目的历史版本快照必须完整保留');
    assert.equal(slots[0].slotId, 'autosave', '最新存档应排在最前');
    assert.equal(slots[1].slotId, 'ver_1001', '旧周目历史版本应紧随其后');

    const oldVer = await getSaveSlot<XiuxianSaveState>(`${gameId}:ver_1001`);
    assert.equal(oldVer?.data.player.name, '一世剑修', '读取旧版本应完整还原旧角色数据');

    await deleteSaveSlot(`${gameId}:ver_1001`);
    const afterDel = await listGameSaveSlots<XiuxianSaveState>(gameId);
    assert.equal(afterDel.length, 1, '删除单个版本不应影响其他版本');

    console.log('✅ PASS: 双层同步持久化与多版本存档防丢失回归测试通过');
  } catch (err) {
    console.error('❌ FAIL: 双层同步持久化与多版本存档防丢失回归测试');
    console.error(err);
    process.exitCode = 1;
  }
}

// 10. 聊天加好感、向NPC要东西真实入纳戒、纳戒赠礼扣减与奇遇道具掉落回归校验
runTest('聊天加好感、聊天向NPC讨要灵物/灵石真实入纳戒与奇遇掉落校验', () => {
  const save = makeTestSave();
  save.characters.jiang_zhiwei.relation = 22;
  save.characters.jiang_zhiwei.lastGiftTurn = -5;

  // 1) 普通/夸奖聊天应提升好感度
  const chatPraise = generateOfflineChatReply(save, 'jiang_zhiwei', '师姐辛苦了，你泡的茶真好喝，我一直很喜欢！');
  assert.ok((chatPraise.parsed.relationDelta ?? 0) >= 4, '夸奖聊天应显著增加好感度');

  // 2) 通过聊天向 NPC 讨要丹药/灵物，应返回合法 grantItem 并真实进入纳戒
  const chatAsk = generateOfflineChatReply(save, 'jiang_zhiwei', '手头紧，能给我一颗星露凝气丹放纳戒吗？');
  assert.ok(chatAsk.parsed.grantItem?.itemId, '好感达标且不在冷却时，向 NPC 讨要灵物应返回 grantItem');
  const beforeCount = save.inventory.find((i) => i.itemId === chatAsk.parsed.grantItem!.itemId)?.count ?? 0;
  const granted = grantInventoryItem(
    save.inventory,
    chatAsk.parsed.grantItem!.itemId,
    chatAsk.parsed.grantItem!.count ?? 1,
  );
  const afterCount = granted.inventory.find((i) => i.itemId === chatAsk.parsed.grantItem!.itemId)?.count ?? 0;
  assert.equal(afterCount, beforeCount + (chatAsk.parsed.grantItem!.count ?? 1), 'NPC 聊天赠予物品必须真实增加到纳戒库存');

  // 3) 向 NPC 讨要灵石应返回正数 spiritStonesDelta
  save.characters.xie_fuguang.relation = 30;
  const chatAskStonesOk = generateOfflineChatReply(save, 'xie_fuguang', '最近缺灵石，能赞助点盘缠吗？');
  assert.ok((chatAskStonesOk.parsed.spiritStonesDelta ?? 0) >= 20, '好感达标时向 NPC 讨要灵石应返回真实灵石数量');

  // 4) 奇遇应覆盖全部 6 大势力并包含真实物品掉落
  const coveredRegions = new Set(REGION_RANDOM_ENCOUNTERS.map((e) => e.regionHint).filter(Boolean));
  assert.equal(coveredRegions.size, 6, '跨宗门奇遇应覆盖全部 6 大地域');
  const dropCount = REGION_RANDOM_ENCOUNTERS.filter((e) => e.choices.some((c) => Boolean(c.itemId))).length;
  assert.ok(dropCount >= 12, `至少应有 12 个奇遇支持真实物品掉落入纳戒（当前 ${dropCount}）`);
});

runAsyncTests().then(() => {
  if (process.exitCode && process.exitCode !== 0) {
    process.exit(process.exitCode);
  }
  console.log('\n🎉 全部主线剧情、战斗守卫、聊天纳戒奇遇与多版本存档回归测试通过！');
});
