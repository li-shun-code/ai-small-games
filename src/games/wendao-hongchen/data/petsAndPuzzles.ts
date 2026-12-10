import type { CharacterId } from '../types';

export type PetId = 'pet_fox' | 'pet_dragon' | 'pet_sparrow' | 'pet_toad' | 'pet_star';

export interface PetTamingRequirement {
  requiredFlag?: string;
  minRealm?: number;
  requiredCharId?: CharacterId;
  requiredRelation?: number;
  costStones: number;
  preferredItemId?: string;
  conditionLabel: string;
}

export interface PetDef {
  id: PetId;
  name: string;
  title: string;
  species: string;
  imageUrl: string;
  unlockHint: string;
  taming: PetTamingRequirement;
  passiveDesc: string;
  stageNames: [string, string, string];
  combatBonus: {
    atkPct: number;
    critPct: number;
    hpBonus: number;
    startFire?: number;
    stonesPerCycle?: number;
  };
  travelDiaries: string[];
}

export const PET_DEFS: PetDef[] = [
  {
    id: 'pet_fox',
    name: '绒绒',
    title: '青丘九尾灵狐幼崽',
    species: '九尾火狐',
    imageUrl: './assets/games/wendao-hongchen/pet_fox.webp',
    unlockHint: '在迷雾竹林击败【九尾赤狐妖】后，献上灵石或灵草诚心结契收服',
    taming: {
      requiredFlag: 'subdued_nine_tail_fox',
      costStones: 60,
      preferredItemId: 'ningxing_tea',
      conditionLabel: '击败迷雾竹林【九尾赤狐妖】+ 献上 60 灵石（或 1 份灵茶）结契',
    },
    passiveDesc: '暴击率 +10%，攻击附带【绒绒灼烧】额外星火伤；进化至三阶解锁全队首回合暴击提升',
    stageNames: ['一尾幼狐', '三尾赤狐', '九尾圣狐'],
    combatBonus: { atkPct: 8, critPct: 10, hpBonus: 18 },
    travelDiaries: [
      '绒绒溜去剑雪峰啃了半串糖葫芦，被沈砚秋罚站在雪地里用蓬松尾巴给自己取暖。',
      '绒绒把姜知微晒的星露草当软垫打了个滚，浑身沾满清甜草药香。',
      '绒绒偷偷从林间石缝叼回几块亮晶晶的碎灵石，摇着尾巴向你邀功。',
    ],
  },
  {
    id: 'pet_dragon',
    name: '玄雷',
    title: '太古紫电幼蛟',
    species: '雷蛟幼体',
    imageUrl: './assets/games/wendao-hongchen/pet_dragon.webp',
    unlockHint: '踏入筑基期并在寒潭秘境斩杀【玄冥黑蛟】后，以灵石温养雷卵孵化',
    taming: {
      requiredFlag: 'slain_abyss_flood_dragon',
      minRealm: 1,
      costStones: 120,
      conditionLabel: '踏入筑基期 + 斩杀【玄冥黑蛟】+ 消耗 120 灵石温养雷卵',
    },
    passiveDesc: '战斗开局自带 +1 点星火，全队攻伐有概率触发【紫霄引雷】额外回灵',
    stageNames: ['玄雷幼蛟', '紫电雷蛟', '九霄星雷龙'],
    combatBonus: { atkPct: 12, critPct: 6, hpBonus: 30, startFire: 1 },
    travelDiaries: [
      '玄雷钻进天机器阁帮苏晚星引雷淬火，差点把炉边青铜灯盏劈出焦痕。',
      '玄雷在寒潭边吐出一串小电弧烤熟三条银鱼，自己吃两条还给你留了一条。',
      '玄雷对着裴疏影的玄铁重剑打了个喷嚏，剑身顿时泛起凌厉紫电。',
    ],
  },
  {
    id: 'pet_sparrow',
    name: '玄雀',
    title: '天机器阁星铜灵禽',
    species: '天机灵禽',
    imageUrl: './assets/games/wendao-hongchen/pet_sparrow.webp',
    unlockHint: '与天机器阁苏晚星好感达到 25 后，献上灵石助其点睛认主',
    taming: {
      requiredCharId: 'su_wanxing',
      requiredRelation: 25,
      costStones: 90,
      conditionLabel: '与苏晚星好感 ≥ 25 + 90 灵石点睛认主',
    },
    passiveDesc: '神识巡查与秘境探宝避险率大幅提升，全队攻击 +12%',
    stageNames: ['木芯灵雀', '星铜灵雀', '天机玄鸟'],
    combatBonus: { atkPct: 12, critPct: 6, hpBonus: 16 },
    travelDiaries: [
      '玄雀悬停在太素星台檐角巡视半日，顺手叼回一片陆寒舟练剑斩落的玉佩流苏。',
      '玄雀帮苏晚星叼齐了散落满地的星纹铜钉，换得一小撮赤精砂当零嘴。',
      '玄雀试图偷窥秦漱玉茶盏里的灵茶，反被她笑吟吟喂了一颗松子。',
    ],
  },
  {
    id: 'pet_toad',
    name: '招财',
    title: '云崖聚宝三足金蟾',
    species: '聚宝瑞兽',
    imageUrl: './assets/games/wendao-hongchen/pet_toad.webp',
    unlockHint: '在云崖夜市完成采买交易且与谢扶光好感达到 20 后，以灵石引其归心',
    taming: {
      requiredFlag: 'q3_bought_item',
      requiredCharId: 'xie_fuguang',
      requiredRelation: 20,
      costStones: 100,
      conditionLabel: '完成云崖夜市交易 + 与谢扶光好感 ≥ 20 + 100 灵石结契',
    },
    passiveDesc: '每旬自动吐出额外灵石收益，坊市与秘境战利品灵石加成',
    stageNames: ['铜钱小蟾', '鎏金聚宝蟾', '九霄吞金圣蟾'],
    combatBonus: { atkPct: 6, critPct: 5, hpBonus: 24, stonesPerCycle: 35 },
    travelDiaries: [
      '招财蹲在蜃楼珍宝阁门口朝过路修士吐出漫天金光虚影，谢扶光笑着给它赏了块灵玉。',
      '招财从云崖荒坡泥缝里刨出十几块被人遗落的碎灵石，得意地鼓起腮帮子。',
      '招财试图吞下你的青铜小丹炉盖，发现硌牙后委屈地吐了回来。',
    ],
  },
  {
    id: 'pet_star',
    name: '星宝',
    title: '太古星魂灵兽',
    species: '星辰幻灵',
    imageUrl: './assets/games/wendao-hongchen/pet_star.webp',
    unlockHint: '踏入金丹期并与云清洛好感达到 30 后，在观星台以灵石感召觉醒',
    taming: {
      minRealm: 2,
      requiredCharId: 'yun_qingluo',
      requiredRelation: 30,
      costStones: 180,
      conditionLabel: '踏入金丹期 + 与云清洛好感 ≥ 30 + 180 灵石感召觉醒',
    },
    passiveDesc: '全属性大幅提升，战斗开局 +1 星火、气血上限 +45、暴击 +12%',
    stageNames: ['微光星灵', '银河星灵', '太素星神幼体'],
    combatBonus: { atkPct: 16, critPct: 12, hpBonus: 45, startFire: 1 },
    travelDiaries: [
      '星宝昨晚飘在观星秘阁水镜上空发呆，云清洛说它梦里都在替你推演灵脉吉凶。',
      '星宝悄悄溜进你的纳戒，把所有瓷瓶丹药按品阶整齐排成了一条璀璨星河。',
      '星宝在太素星台打了个滚，散落的星屑令附近弟子打坐吐纳顺畅了一小截。',
    ],
  },
];

export const PET_BY_ID: Record<PetId, PetDef> = PET_DEFS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<PetId, PetDef>,
);

export interface SecretRealmPuzzleDef {
  id: string;
  title: string;
  prompt: string;
  options: Array<{ id: string; label: string }>;
  correctOptionId: string;
  successText: string;
  failText: string;
  rewardStones: number;
  rewardScore: number;
}

export const SECRET_REALM_CHEST_PUZZLES: SecretRealmPuzzleDef[] = [
  {
    id: 'chest_huapi',
    title: '画皮供词石匣',
    prompt: '封印石匣刻着三名画皮妖修的供词（仅有一人说真话）：甲说“乙在撒谎”；乙说“丙在撒谎”；丙说“甲乙都在撒谎”。究竟谁说了真话？',
    options: [
      { id: '甲', label: '甲说了真话' },
      { id: '乙', label: '乙说了真话' },
      { id: '丙', label: '丙说了真话' },
    ],
    correctOptionId: '乙',
    successText: '咔嗒！若乙真则丙假、甲假，逻辑自洽，石匣应声弹开！',
    failText: '石匣阵纹一闪发出闷响，推演有误，你仅强行取出少量碎灵石。',
    rewardStones: 75,
    rewardScore: 45,
  },
  {
    id: 'chest_alchemy',
    title: '古丹配比石匣',
    prompt: '丹匣铭文：“九纹凝气丹一炉需星露草 3 两配火灵珠 2 枚；今有星露草 12 两、火灵珠 9 枚，至多可成几炉？”',
    options: [
      { id: '3', label: '至多 3 炉' },
      { id: '4', label: '至多 4 炉' },
      { id: '5', label: '至多 5 炉' },
    ],
    correctOptionId: '4',
    successText: '精准无误！12 除以 3 得 4 炉，余火灵珠 1 枚，珍稀丹材尽数归你！',
    failText: '配比算差导致药气外泄，仅保住半匣灵石。',
    rewardStones: 70,
    rewardScore: 40,
  },
  {
    id: 'chest_couplet',
    title: '太素风雅对联石碑',
    prompt: '古碑上联刻着：“星台剑冷寒云渡”，请选出意境与平仄最工整的下联开启碑底暗格：',
    options: [
      { id: '问尘心暖映云崖', label: '问尘心暖映云崖' },
      { id: '山野狂风吹破屋', label: '山野狂风吹破屋' },
      { id: '灵石满仓随便花', label: '灵石满仓随便花' },
    ],
    correctOptionId: '问尘心暖映云崖',
    successText: '石碑金光大作，“问尘心暖映云崖”融入碑文，暗格珍宝尽数现世！',
    failText: '石碑因诗意不合而缓缓合拢，只勉强取出些许残余灵石。',
    rewardStones: 80,
    rewardScore: 45,
  },
];
