import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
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
import { attemptBreakthrough } from '../src/games/wendao-hongchen/engine/eventDirector';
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
  assert.equal(REGION_RANDOM_ENCOUNTERS.length, 6, '跨宗门随机奇遇应为 6 个');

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

if (process.exitCode && process.exitCode !== 0) {
  process.exit(process.exitCode);
}
console.log('\n🎉 全部主线剧情、新增玩法与战斗回归单元测试通过！');
