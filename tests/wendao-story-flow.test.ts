import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  deleteSaveSlot,
  exportGameSavesJson,
  getSaveSlot,
  importGameSavesJson,
  listGameSaveSlots,
  putSaveSlot,
  putSaveSlotSync,
} from '../src/core/storage';
import { CHARACTER_DEFS, CHARACTER_LIST, ROMANCE_IDS } from '../src/games/wendao-hongchen/data/characters';
import {
  CAULDRON_DEFS,
  DUAL_CULTIVATION_THEMES,
  EQUIPMENT_DEFS,
  MASTER_DEFS,
  PILL_RECIPES,
  STORY_ONBOARDING_GUIDES,
  TECHNIQUE_DEFS,
} from '../src/games/wendao-hongchen/data/cultivationSystems';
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
  WORLD_REGION_BY_ID,
  WORLD_REGIONS,
} from '../src/games/wendao-hongchen/data/mainQuests';
import { CHARACTER_OUTFITS } from '../src/games/wendao-hongchen/data/outfits';
import { PET_DEFS } from '../src/games/wendao-hongchen/data/petsAndPuzzles';
import { getStageMaxCultivation, ORIGINS } from '../src/games/wendao-hongchen/data/world';
import {
  createCombatBattle,
  createSeededRng,
  executeCombatSkill,
  pickEnemySkill,
} from '../src/games/wendao-hongchen/engine/combatEngine';
import {
  attemptBreakthrough,
  generateOfflineChatReply,
  grantInventoryItem,
} from '../src/games/wendao-hongchen/engine/eventDirector';
import {
  appendCharacterMemory,
  evaluateRelationshipStage,
  parseAndArbitrateAiIntent,
} from '../src/games/wendao-hongchen/engine/relationshipEngine';
import {
  CHEAT_AWAKENING_CHAINS,
  STORY_PUZZLES,
  validateStoryData,
} from '../src/games/wendao-hongchen/engine/storyLoader';
import { useXiuxianStore } from '../src/games/wendao-hongchen/store/useXiuxianStore';
import type { CharacterId, XiuxianSaveState } from '../src/games/wendao-hongchen/types';

// 8 位新生成红颜立绘待用户保存至 public/assets/games/wendao-hongchen/ 并执行 scripts/stitch-sprites.py 后落盘
const NEW_HEROINE_IDS = [
  'wen_qingci',
  'nangong_qingtan',
  'qin_shuyu',
  'rong_zhaohua',
  'ji_xuanyin',
  'qu_youtan',
  'chu_hanyi',
  'shang_zhuohua',
];
const PENDING_NEW_ASSETS = new Set<string>(
  NEW_HEROINE_IDS.flatMap((id) => [`${id}.webp`, `${id}_anim.webp`]),
);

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
      coldShoulderUntilTurn: 0,
      lastDualCultivationTurn: -5,
      chatHistory: [],
    };
  }
  return {
    meta: { schemaVersion: 2, slotId: 'autosave', updatedAt: Date.now(), turnCount: 0 },
    player: {
      name: '林清玄',
      origin: 'clan_branch',
      spiritRoot: 'chaos',
      spiritRootTier: 'flawed',
      hasMeridianInjury: true,
      cauldronId: 'bronze_cracked',
      realmIndex: 0,
      realmStage: 0,
      cultivation: 20,
      maxCultivation: getStageMaxCultivation(0, 0),
      hp: 460,
      maxHp: 460,
      mp: 120,
      maxMp: 120,
      dualCultivationQiFloat: 0,
      lifespan: 78,
      spiritStones: ORIGINS.clan_branch.spiritStones,
      mindset: ORIGINS.clan_branch.mindset,
      ap: 3,
      maxAp: 3,
      year: 1,
      month: 3,
      phase: 'early',
      alignment: { righteous: 0, cunning: 0, romantic: 0 },
      ownedGearIds: ['eq_rust_sword', 'eq_servant_robe', 'eq_cracked_jade', 'eq_star_disk_broken'],
      equippedGear: {
        weapon: 'eq_rust_sword',
        armor: 'eq_servant_robe',
        talisman: 'eq_cracked_jade',
        relic: 'eq_star_disk_broken',
      },
      gearEnhanceLevels: {},
      learnedTechniqueIds: ['tech_basic_qi', 'skill_split_stone'],
      mainMethodId: 'tech_basic_qi',
      battleSkillIds: ['skill_split_stone'],
      techniqueLevels: { tech_basic_qi: 1, skill_split_stone: 1 },
      masterId: null,
      lastMasterImpartTurn: -10,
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
    factLedger: ['外门起步'],
    branchTags: ['外门苦修'],
    quest: {
      currentIndex: 0,
      stage: 'intro',
      highestIndex: 0,
      pickedChoices: {},
      unlockedBranches: {},
      unlockedEndings: [],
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

// 1. 静态引用完整性测试：15 红颜、正/中立/魔阵营、外置 JSON 剧情与解谜、修仙系统交叉校验
runTest('12步外置主线/6势力/19场景/15红颜(正6中4魔5)/15独立双修主题/5解谜/全系统交叉引用完整', () => {
  assert.equal(MAIN_QUEST_STEPS.length, 12, '外置 JSON 主线应包含完整 12 步');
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

  // 15 位可攻略且全员可双修的女性角色（正道6 + 中立4 + 魔教5）
  assert.equal(ROMANCE_IDS.length, 15, '可攻略女性角色应为 15 位');
  const orthodoxCount = ROMANCE_IDS.filter((id) => CHARACTER_DEFS[id].faction === 'orthodox').length;
  const neutralCount = ROMANCE_IDS.filter((id) => CHARACTER_DEFS[id].faction === 'neutral').length;
  const demonicCount = ROMANCE_IDS.filter((id) => CHARACTER_DEFS[id].faction === 'demonic').length;
  assert.equal(orthodoxCount, 6, '正道女性角色应为 6 位');
  assert.equal(neutralCount, 4, '中立女性角色应为 4 位');
  assert.equal(demonicCount, 5, '魔教女性角色应为 5 位');

  for (const rid of ROMANCE_IDS) {
    assert.equal(CHARACTER_DEFS[rid].canDualCultivate, true, `${rid} 必须支持双修`);
    assert.ok(DUAL_CULTIVATION_THEMES[rid], `${rid} 必须配置专属双修动画主题`);
  }

  // 5 大剧情解密 + 4 奇遇开挂链 + 装备/功法/拜师/丹炉
  assert.equal(STORY_PUZZLES.length, 5, '外置古阵剧情解密应为 5 个');
  for (const pz of STORY_PUZZLES) {
    assert.ok(MAP_SCENE_BY_ID[pz.sceneId], `解谜 ${pz.id} 指向无效场景: ${pz.sceneId}`);
    assert.ok(
      pz.options.some((o) => o.id === pz.correctOptionId),
      `解谜 ${pz.id} 的正确选项 ID 不在选项列表中`,
    );
  }
  assert.equal(CHEAT_AWAKENING_CHAINS.length, 4, '奇遇开挂链应为 4 条');
  assert.ok(EQUIPMENT_DEFS.length >= 8, '装备库应至少包含 8 件装备');
  assert.ok(TECHNIQUE_DEFS.length >= 6, '功法神通库应至少包含 6 门功法');
  assert.equal(MASTER_DEFS.length, 5, '拜师系统应包含 5 位正/中立/魔师尊');
  assert.equal(Object.keys(CAULDRON_DEFS).length, 3, '炼丹炉应包含 3 阶丹炉');

  assert.ok(Object.keys(COMBAT_ENCOUNTERS).length >= 16, '讨妖悬赏关卡应不少于 16 关');
  assert.equal(ENDING_LIST.length, 17, '结局图鉴应包含 17 个结局');
  assert.equal(Object.keys(VIDEO_CUTSCENES).length, 4, '过场 CG 槽位应为 4 个');

  // 灵宠去解谜校验：5 只灵宠全部改为修仙机缘结契，无解谜字段
  assert.equal(PET_DEFS.length, 5, '灵宠仙苑应包含 5 只灵宠');
  for (const pet of PET_DEFS) {
    assert.ok(pet.taming?.conditionLabel, `灵宠 ${pet.id} 必须配置修仙结契条件`);
    assert.equal('puzzle' in pet, false, `灵宠 ${pet.id} 不应再包含解谜问答`);
  }

  assert.equal(DESTINY_PERKS.length, 15, '渡劫先天道果应为 15 个');
  assert.equal(ARTIFACT_CORES.length, 4, '本命星盘妖兽核心应为 4 枚');
  assert.equal(CAVE_FACILITIES.length, 3, '洞府基建应为 3 项');
  assert.equal(SECT_RANKS.length, 5, '宗门晋升阶位应为 5 阶');
  assert.equal(TOURNAMENT_ROUNDS.length, 3, '九霄天骄大比应为 3 轮');
  assert.equal(AUCTION_LOTS.length, 4, '珍宝阁拍卖行拍品应为 4 件');
  assert.equal(JIANGHU_NEWS_POOL.length, 8, '九霄江湖闻录应为 8 条');
  assert.ok(REGION_RANDOM_ENCOUNTERS.length >= 14, '跨宗门随机奇遇应不少于 14 个');

  MAIN_QUEST_STEPS.forEach((step, idx) => {
    assert.equal(step.index, idx, `主线第 ${idx + 1} 步 index 不连续`);
    assert.ok(MAP_SCENE_BY_ID[step.introScene], `introScene 无效: ${step.introScene}`);
    assert.ok(MAP_SCENE_BY_ID[step.targetScene], `targetScene 无效: ${step.targetScene}`);
    assert.ok(MAP_SCENE_BY_ID[step.turnInScene], `turnInScene 无效: ${step.turnInScene}`);
    assert.ok(step.introBeats.length >= 1, `主线 ${step.title} 缺少开场对白`);
    assert.equal(step.introChoices.length, 3, `主线 ${step.title} 必须有 3 个抉择选项`);
    assert.ok(step.turnInBeats.length >= 1, `主线 ${step.title} 缺少交付对白`);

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

// 2. 全量美术与扩展素材文件落盘完整性测试
runTest('全部既有高清美术、7位动图立绘、世界舆图与灵宠资源均完整落盘', () => {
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
    'murong_fei_anim.webp',
    'su_wanxing_anim.webp',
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
  console.log(`   ↳ 已校验 ${verifiedCount} 个高清美术/灵宠/场景/动图资源落盘（8位新红颜待补落盘 ${pendingCount} 项）`);
});

// 3. 端到端 12 步外置 JSON 主线全流程可通关回归测试
runTest('端到端全流程模拟：从外门暗伤起步打通全部 12 步外置主线无卡死', () => {
  const save = makeTestSave();

  for (let i = 0; i < MAIN_QUEST_STEPS.length; i++) {
    const step = MAIN_QUEST_STEPS[i];
    assert.equal(save.quest?.currentIndex, i);
    assert.equal(save.quest?.stage, 'intro');

    const chosen = step.introChoices.find((c) => !c.endingId) ?? step.introChoices[0];
    const spk = chosen.replyBeats[0].speakerId;
    save.characters[spk].relation += chosen.relationBonus ?? 5;
    save.quest = { ...save.quest!, currentIndex: i, stage: 'active' };

    switch (i) {
      case 0:
        save.worldFlags.q1_herb_gathered = true;
        break;
      case 1:
        save.worldFlags.puzzle_herb_theft_solved = true;
        save.worldFlags.q2_pill_refined = true;
        break;
      case 2:
        save.worldFlags.puzzle_wuxing_gate_solved = true;
        save.worldFlags.defeated_cliff_wolf = true;
        break;
      case 3: {
        save.player.cultivation = save.player.maxCultivation + 20;
        const bt = attemptBreakthrough(save.player);
        assert.equal(bt.success, true, '炼气初期突破至炼气中期必须成功');
        save.player = bt.player;
        save.characters.shen_yanqiu.relation = 25;
        break;
      }
      case 4:
        save.worldFlags.q3_bought_item = true;
        break;
      case 5:
        save.worldFlags.subdued_nine_tail_fox = true;
        break;
      case 6:
        save.player.realmIndex = 1;
        save.worldFlags.puzzle_cold_abyss_stars_solved = true;
        save.worldFlags.slain_abyss_flood_dragon = true;
        break;
      case 7:
        save.worldFlags.puzzle_elixir_balance_solved = true;
        break;
      case 8:
        save.worldFlags.q9_tournament_won = true;
        break;
      case 9:
        save.player.realmIndex = 2;
        save.worldFlags.q10_feiyue_talked = true;
        break;
      case 10:
        save.worldFlags.puzzle_heart_illusion_solved = true;
        save.characters.murong_fei.daoCompanion = true;
        save.worldFlags.q11_oath_done = true;
        break;
      case 11:
        save.worldFlags.passed_star_dragon_trial = true;
        break;
      default:
        throw new Error(`未覆盖的主线步骤: ${i}`);
    }

    assert.equal(
      step.checkCompleted(save),
      true,
      `第 ${i + 1} 步「${step.title}」执行完行动后 checkCompleted 仍为 false`,
    );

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

// 4. 战斗引擎严格境界压制 & 正常结算校验
runTest('战斗引擎：炼气期越级挑战高阶Boss必触发严格境界压制，同阶装备成型可稳胜', () => {
  // 4A. 炼气期（realmIndex=0）越级挑战太古星渊苍龙（recommendedRealm=3）
  const weakSave = makeTestSave();
  let suppressedBattle = createCombatBattle(weakSave, COMBAT_ENCOUNTERS.celestial_star_dragon, []);
  assert.equal(suppressedBattle.realmSuppressionGap, 3, '炼气期打元婴Boss应触发 3 重境界压制');
  let guardSup = 0;
  while (suppressedBattle.status === 'ongoing' && guardSup < 60) {
    const actor = suppressedBattle.units.find((u) => u.uid === suppressedBattle.activeUnitUid)!;
    if (actor.side === 'ally') {
      const target = suppressedBattle.units.find((u) => u.side === 'enemy' && u.alive);
      suppressedBattle = executeCombatSkill(suppressedBattle, actor.skills[0], target?.uid).next;
    } else {
      const target = suppressedBattle.units.find((u) => u.side === 'ally' && u.alive);
      suppressedBattle = executeCombatSkill(suppressedBattle, pickEnemySkill(actor), target?.uid).next;
    }
    guardSup += 1;
  }
  assert.equal(suppressedBattle.status, 'defeat', '炼气期越级挑战元婴Boss必须战败，倒逼闭关刷怪提升实力');

  // 4B. 装备与功法成型后挑战新手妖狼应正常获胜
  const lowSave = makeTestSave();
  lowSave.player.hasMeridianInjury = false;
  lowSave.player.destinyPerks = ['perk_heart_seal', 'perk_ten_li_sword'];
  lowSave.natalArtifact = {
    name: '太素星盘',
    forgeLevel: 2,
    spiritLevel: 2,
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
  assert.equal(battle.status, 'victory', '治愈暗伤并配置红颜助战后，新手妖狼关应稳定获胜');
  console.log(`   ↳ 炼气期越级打元婴Boss ${guardSup} 回合战败（境界压制生效）；新手妖狼关 ${guard} 回合胜利`);
});

// 5. React Rules of Hooks 静态守卫 + UI 布局与 Phaser 3 集成校验
runTest('全组件 React Hook 顺序守卫、Phaser 3 舞台与移动端横屏全屏校验', () => {
  const rootDir = path.resolve(process.cwd(), 'src/games/wendao-hongchen');
  const gamePage = fs.readFileSync(path.join(rootDir, 'WendaoGamePage.tsx'), 'utf8');
  assert.ok(gamePage.includes('PhaserStageCanvas'), 'WendaoGamePage.tsx 必须挂载 PhaserStageCanvas');
  assert.ok(gamePage.includes('建议横屏全屏畅游'), 'WendaoGamePage.tsx 必须支持移动端横屏提示');
  assert.ok(gamePage.includes('requestFullscreen'), 'WendaoGamePage.tsx 必须支持全屏切换');

  const tsxFiles: string[] = [];
  const walk = (d: string) => {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.name.endsWith('.tsx')) tsxFiles.push(full);
    }
  };
  walk(rootDir);
  assert.ok(tsxFiles.length >= 18, '应扫描到全部核心 TSX 组件');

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
        violations.push(`${path.relative(rootDir, file)}:${i + 1}: ${line.trim()}`);
      }
    }
  }
  assert.deepEqual(violations, [], `发现 React Hook 顺序违规：\n${violations.join('\n')}`);
});

// 6. 聊天好感、有限求助封顶（<=30灵石/日常补给）与触犯底线冷落校验
runTest('NPC当面聊天加好感、求助封顶（<=30灵石/日常补给）与触犯底线机制校验', () => {
  const save = makeTestSave();
  save.characters.jiang_zhiwei.relation = 32;
  save.characters.jiang_zhiwei.lastGiftTurn = -5;

  const chatPraise = generateOfflineChatReply(save, 'jiang_zhiwei', '师姐辛苦了，今日药香清雅，多谢指点。');
  assert.ok((chatPraise.parsed.relationDelta ?? 0) >= 3, '真诚夸奖聊天应提升好感度');

  const chatAsk = generateOfflineChatReply(save, 'jiang_zhiwei', '我气血不足，能给我一颗星露凝气丹救急吗？');
  assert.ok(chatAsk.parsed.grantItem?.itemId, '好感达标时讨要日常补给应返回 grantItem');
  const granted = grantInventoryItem(save.inventory, chatAsk.parsed.grantItem!.itemId, 1);
  assert.ok(granted.addedName, '日常补给必须可真实入纳戒');

  save.characters.xie_fuguang.relation = 35;
  const chatAskStones = generateOfflineChatReply(save, 'xie_fuguang', '最近囊中羞涩，能借点灵石应急吗？');
  const stonesDelta = chatAskStones.parsed.spiritStonesDelta ?? 0;
  assert.ok(stonesDelta > 0 && stonesDelta <= 30, `求助灵石应严格封顶在 1~30 之间（实际 ${stonesDelta}）`);

  const offended = generateOfflineChatReply(save, 'shen_yanqiu', '滚开，废物罢了');
  assert.equal(offended.parsed.offended, true, '出言不逊必须触发触犯底线标记');
  assert.ok((offended.parsed.relationDelta ?? 0) < 0, '触犯底线必须扣除好感度');
});

// 7. 双层持久化与多版本存档回归校验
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
    assert.equal(slots.length, 2, '旧周目历史版本快照必须完整保留');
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

  try {
    assert.ok(PILL_RECIPES.length >= 6, '必须包含至少 6 卷完整丹方体系');
    for (const r of PILL_RECIPES) {
      assert.ok(ITEM_CATALOG[r.outputItemId], `丹方 ${r.id} 产出的丹药 ${r.outputItemId} 必须存在于物品图鉴`);
      assert.ok(CAULDRON_DEFS[r.requiredCauldron], `丹方 ${r.id} 要求的丹炉 ${r.requiredCauldron} 必须存在`);
    }
    assert.ok(ITEM_CATALOG.scroll_recipe_huichun?.unlockRecipeId === 'recipe_huichun', '坊市须售卖《玉露回春散方》古卷');
    assert.ok(ITEM_CATALOG.scroll_recipe_zhuji?.unlockRecipeId === 'recipe_zhuji', '坊市须售卖《凝星筑基丹方》古卷');
    assert.ok(STORY_ONBOARDING_GUIDES.length >= 8, '必须提供覆盖全主线玩法的渐进式问道初引引导');
    assert.equal(MAIN_QUEST_STEPS[8]?.highlightAction, 'open_tournament', '第 9 幕宗门大比应直接联动九霄天骄大比入口');
    console.log('✅ PASS: 丹方前置、问道初引引导与主线玩法联动回归测试通过');
  } catch (err) {
    console.error('❌ FAIL: 丹方前置、问道初引引导与主线玩法联动回归测试');
    console.error(err);
    process.exitCode = 1;
  }

  // 新增 P0/P1 回归：剧情 JSON 强校验 + 存档墓碑与导出导入 + 战斗种子复现 + 关系门禁/AI 裁决/防刷 + 真实 Store 动作通关
  try {
    const validActions = new Set<string>([
      'meditate',
      'gather_herb',
      'refine_pill',
      'spar_sword',
      'open_shop',
      'open_gift',
      'open_arena',
      'open_tournament',
      'open_auction',
      'open_mentorship',
      'open_puzzle',
      'open_gamble',
      'open_scan',
      'open_secret_realm',
      'investigate_market',
      'fight_wild_boss',
      'date_chat',
      'banquet_oath',
    ]);
    const validationErrors = validateStoryData({
      validSceneIds: new Set(MAP_SCENES.map((s) => s.id)),
      validCharacterIds: new Set(Object.keys(CHARACTER_DEFS)),
      validItemIds: new Set(Object.keys(ITEM_CATALOG)),
      validEncounterIds: new Set(Object.keys(COMBAT_ENCOUNTERS)),
      validActionIds: validActions,
    });
    assert.deepEqual(validationErrors, [], `剧情 JSON 强校验发现错误:\n${validationErrors.join('\n')}`);

    // 存档墓碑与导入导出回环
    const exportGameId = 'wendao-export-test';
    const sample = makeTestSave();
    sample.player.name = '导出测试剑修';
    await putSaveSlot({
      id: `${exportGameId}:slot_1`,
      gameId: exportGameId,
      slotId: 'slot_1',
      title: '导出测试',
      summary: '测试',
      updatedAt: 5000,
      data: sample,
    });
    const exportedJson = await exportGameSavesJson<XiuxianSaveState>(exportGameId);
    await deleteSaveSlot(`${exportGameId}:slot_1`);
    assert.equal(await getSaveSlot(`${exportGameId}:slot_1`), null, '删除后应写入墓碑，不可再读出');
    const imp = await importGameSavesJson<XiuxianSaveState>(exportGameId, exportedJson);
    assert.equal(imp.imported, 1, '导入 JSON 应成功恢复 1 个槽位');
    const restored = await getSaveSlot<XiuxianSaveState>(`${exportGameId}:slot_1`);
    assert.equal(restored?.data.player.name, '导出测试剑修', '导入后存档内容应完整一致');

    // 战斗种子随机数确定性复现
    const sCombat = makeTestSave();
    const b1 = createCombatBattle(sCombat, COMBAT_ENCOUNTERS.cliff_wolf, ['shen_yanqiu']);
    const b2 = createCombatBattle(sCombat, COMBAT_ENCOUNTERS.cliff_wolf, ['shen_yanqiu']);
    const rng1 = createSeededRng(20261211);
    const rng2 = createSeededRng(20261211);
    const act1 = b1.units.find((u) => u.uid === b1.activeUnitUid)!;
    const act2 = b2.units.find((u) => u.uid === b2.activeUnitUid)!;
    const r1 = executeCombatSkill(b1, act1.skills[0], undefined, rng1);
    const r2 = executeCombatSkill(b2, act2.skills[0], undefined, rng2);
    assert.deepEqual(
      r1.next.units.map((u) => u.hp),
      r2.next.units.map((u) => u.hp),
      '相同随机种子下战斗技能伤害与暴击结果必须完全一致',
    );

    // 关系阶段门禁 + 长期记忆上限 + AI 意图裁决 + 离线对话防刷衰减
    const relSave = makeTestSave();
    relSave.characters.shen_yanqiu.relation = 80;
    const beforeGate = evaluateRelationshipStage('shen_yanqiu', relSave.characters.shen_yanqiu, relSave.worldFlags);
    assert.equal(beforeGate.stage.id, 'devoted', '80 好感未结契应停留在倾心阶段');
    assert.equal(beforeGate.gateMet, false, '未完成专属主线门禁前不可直接达标');
    relSave.worldFlags.q8_done = true;
    const afterGate = evaluateRelationshipStage('shen_yanqiu', relSave.characters.shen_yanqiu, relSave.worldFlags);
    assert.equal(afterGate.gateMet, true, '完成专属事件后应解锁道侣门禁');

    let mem: string[] = [];
    for (let i = 1; i <= 12; i++) mem = appendCharacterMemory(mem, `共同经历_${i}`);
    assert.equal(mem.length, 8, '单角色长期记忆应自动收敛至最近 8 条');

    const badIntent = parseAndArbitrateAiIntent(
      '师弟拿去吧 [INTENT]{"intent":"request_stones","stones":999999}[/INTENT]',
      relSave,
      'jiang_zhiwei',
      'taisu_terrace',
    );
    assert.equal(badIntent.arbitration.allowed, false, '不在同场景时确定性引擎必须拦截 AI 刷灵石意图');

    relSave.characters.jiang_zhiwei.relation = 65;
    const goodIntent = parseAndArbitrateAiIntent(
      '这几枚灵石应急 [INTENT]{"intent":"request_stones","stones":999999}[/INTENT]',
      relSave,
      'jiang_zhiwei',
      'herb_garden',
    );
    assert.equal(goodIntent.arbitration.allowed, true, '同场景高好感允许救急相赠');
    assert.ok((goodIntent.arbitration.spiritStonesDelta ?? 0) <= 30, '确定性引擎必须将灵石上限钳制在 30 以内');

    const firstPraise = generateOfflineChatReply(relSave, 'jiang_zhiwei', '师姐炼丹火候真厉害');
    relSave.characters.jiang_zhiwei.lastPraiseTurn = relSave.meta.turnCount;
    const repeatPraise = generateOfflineChatReply(relSave, 'jiang_zhiwei', '师姐炼丹火候真厉害');
    assert.ok(
      (firstPraise.parsed.relationDelta ?? 0) > (repeatPraise.parsed.relationDelta ?? 0),
      '同旬重复夸赞必须触发好感衰减，防止无限刷好感',
    );

    // 真实 Zustand Store 动作端到端通关校验（核心交互动作链路）
    const st = useXiuxianStore.getState();
    await st.initGame('真机试炼客', 'humble_rogue', 'star_water');
    assert.equal(useXiuxianStore.getState().save?.quest?.currentIndex, 0, '新开局应处于第 1 幕');
    useXiuxianStore.getState().enterScene('taisu_terrace');
    useXiuxianStore.getState().pickQuestIntroChoice(0);
    useXiuxianStore.getState().enterScene('herb_garden');
    useXiuxianStore.getState().performSceneAction('gather_herb', 'jiang_zhiwei');
    assert.equal(useXiuxianStore.getState().save?.quest?.stage, 'turnin', '采药后第 1 幕应自动进入可交付阶段');
    useXiuxianStore.getState().turnInCurrentQuest();
    assert.equal(useXiuxianStore.getState().save?.quest?.currentIndex, 1, '交付后应推进至第 2 幕');

    // 第 2 幕：先破案拿《星露凝气丹方》，再依方炼丹
    useXiuxianStore.getState().enterScene('herb_garden');
    useXiuxianStore.getState().pickQuestIntroChoice(0);
    const p1 = STORY_PUZZLES.find((p) => p.id === 'puzzle_herb_theft')!;
    const p1CorrectIdx = p1.options.findIndex((o) => o.id === p1.correctOptionId);
    useXiuxianStore.getState().solveStoryPuzzle(p1.id, p1CorrectIdx);
    assert.ok(
      useXiuxianStore.getState().save?.player.unlockedRecipeIds?.includes('recipe_ningqi'),
      '破译供词查伪后必须自动习得《星露凝气丹方》',
    );
    useXiuxianStore.getState().resolveAlchemyMiniGame({
      grade: 'great',
      hits: 3,
      total: 3,
      recipeId: 'recipe_ningqi',
    });
    assert.equal(useXiuxianStore.getState().save?.quest?.stage, 'turnin', '依方炼丹后第 2 幕应可交付');
    useXiuxianStore.getState().turnInCurrentQuest();
    assert.equal(useXiuxianStore.getState().save?.quest?.currentIndex, 2, '第 2 幕交付后应推进至第 3 幕');
    const autoSlotsAfterPlay = await listGameSaveSlots<XiuxianSaveState>('wendao-hongchen');
    const autoVerCopies = autoSlotsAfterPlay.filter((s) => s.slotId.startsWith('ver_'));
    assert.equal(autoVerCopies.length, 0, '常规游玩与交付主线不得自动堆砌多余的 ver_* 副本');

    console.log('✅ PASS: P0/P1 剧情强校验、存档墓碑导出导入、种子战斗复现、关系门禁/AI裁决与真实 Store 动作通关校验通过');
  } catch (err) {
    console.error('❌ FAIL: P0/P1 工程底座与玩法引擎回归测试');
    console.error(err);
    process.exitCode = 1;
  }
}

runAsyncTests().then(() => {
  if (process.exitCode && process.exitCode !== 0) {
    process.exit(process.exitCode);
  }
  console.log('\n🎉 《问道红尘》全部回归测试通过！');
});
