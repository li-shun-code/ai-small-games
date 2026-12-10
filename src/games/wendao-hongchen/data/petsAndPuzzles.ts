export type PetId = 'pet_fox' | 'pet_dragon' | 'pet_sparrow' | 'pet_toad' | 'pet_star';

export interface PetDef {
  id: PetId;
  name: string;
  title: string;
  species: string;
  imageUrl: string;
  unlockHint: string;
  puzzleId: string;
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
    unlockHint: '在迷雾竹林击败【九尾赤狐妖】并解开四象镜阵后契约收养',
    puzzleId: 'puzzle_fox_mirror',
    passiveDesc: '暴击率 +10%，攻击附带【绒绒灼烧】额外星火伤；进化至三阶解锁全队首回合暴击提升',
    stageNames: ['一尾奶狐', '三尾赤狐', '九尾圣狐'],
    combatBonus: { atkPct: 8, critPct: 10, hpBonus: 12 },
    travelDiaries: [
      '绒绒溜去剑雪峰啃了沈砚秋半串糖葫芦，被罚站在雪地里用尾巴给自己取暖。',
      '绒绒把姜知微晒的凝星草当成猫薄荷滚了一身，现在打喷嚏都在冒绿光。',
      '绒绒偷偷叼回一枚亮晶晶的废旧灵石，摇着尾巴邀功求顺毛。',
    ],
  },
  {
    id: 'pet_dragon',
    name: '充宝',
    title: '太古雷电迷你黑蛟',
    species: '雷蛟幼体',
    imageUrl: './assets/games/wendao-hongchen/pet_dragon.webp',
    unlockHint: '在寒潭秘境斩杀【玄冥黑蛟】并调平寒潭四柱灵压后孵化',
    puzzleId: 'puzzle_dragon_pillars',
    passiveDesc: '战斗开局自带 +1 点星火，全队普攻有概率触发【120W快充】额外回火',
    stageNames: ['充电宝泥鳅', '紫电雷蛟', '九霄星雷龙'],
    combatBonus: { atkPct: 10, critPct: 5, hpBonus: 20, startFire: 1 },
    travelDiaries: [
      '充宝钻进天机器阁帮苏晚星给折叠玉简无线快充，差点把工坊电表干烧。',
      '充宝在寒潭边吐出一串小电弧烤熟三条银鱼，自己吃两条还给你留了一条焦的。',
      '充宝对着裴疏影的玄铁重剑打了个喷嚏，剑身居然亮起炫酷电弧特效。',
    ],
  },
  {
    id: 'pet_sparrow',
    name: '小天',
    title: '天机器阁赛博机关雀',
    species: '星械灵禽',
    imageUrl: './assets/games/wendao-hongchen/pet_sparrow.webp',
    unlockHint: '前往天机器阁完成苏晚星的三重星阵逻辑门校验后激活',
    puzzleId: 'puzzle_sparrow_logic',
    passiveDesc: '神识辨妖与秘境搜打撤陷阱免疫率大幅提升，全队攻击 +12%',
    stageNames: ['木芯小麻雀', '星铜机械雀', '天机玄鸟'],
    combatBonus: { atkPct: 12, critPct: 6, hpBonus: 10 },
    travelDiaries: [
      '小天悬停在太素星台当了半天免费无人机，顺便拍下陆寒舟偷练台词的黑历史。',
      '小天帮苏晚星自动清理了 327 条垃圾传音简讯，被评为工坊年度优秀员工。',
      '小天试图用红外星眼扫描九娘的茶杯，反被九娘喂了一颗瓜子。',
    ],
  },
  {
    id: 'pet_toad',
    name: '招财',
    title: '云崖聚宝三足金蟾',
    species: '聚宝瑞兽',
    imageUrl: './assets/games/wendao-hongchen/pet_toad.webp',
    unlockHint: '在云崖夜市通过掌柜九娘的天平称重智斗考验后获赠',
    puzzleId: 'puzzle_toad_scale',
    passiveDesc: '每旬自动吐出额外灵石收益，坊市与秘境战利品灵石加成',
    stageNames: ['铜钱小蟾', '鎏金聚宝蟾', '九霄吞金圣蟾'],
    combatBonus: { atkPct: 5, critPct: 5, hpBonus: 18, stonesPerCycle: 35 },
    travelDiaries: [
      '招财蹲在蜃楼珍宝阁门口朝过路修士狂吐铜钱虚影，谢扶光连夜给它挂了“吉祥物”牌子。',
      '招财从云崖荒坡泥缝里刨出 18 块被人遗落的碎灵石，得意地鼓起腮帮子。',
      '招财试图吞下你的折叠屏玉简，发现太硬硌牙后委屈巴巴吐了出来。',
    ],
  },
  {
    id: 'pet_star',
    name: '星宝',
    title: '太古星魂团子',
    species: '星辰幻灵',
    imageUrl: './assets/games/wendao-hongchen/pet_star.webp',
    unlockHint: '破解藏经阁千年星辰密匣（四位天干星数）后唤醒',
    puzzleId: 'puzzle_star_vault',
    passiveDesc: '全属性大幅提升，战斗开局 +1 星火、生命上限 +35、暴击 +12%',
    stageNames: ['微光星团子', '银河星灵', '太素星神幼体'],
    combatBonus: { atkPct: 15, critPct: 12, hpBonus: 35, startFire: 1 },
    travelDiaries: [
      '星宝昨晚飘在观星秘阁水镜上空发呆，云清洛说它梦里都在帮你数灵脉吉凶。',
      '星宝悄悄溜进你的纳戒把所有丹药按颜色强迫症摆成了一条银河。',
      '星宝在太素星台打了个滚，散落的星屑让全宗弟子打坐效率涨了一小截。',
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
    title: '画皮供词逻辑锁',
    prompt: '封印石匣刻着三名画皮妖修的供词（已知仅有一人说真话）：甲说“乙在撒谎”；乙说“丙在撒谎”；丙说“甲乙都在撒谎”。究竟谁说了真话？',
    options: [
      { id: '甲', label: '甲说了真话' },
      { id: '乙', label: '乙说了真话' },
      { id: '丙', label: '丙说了真话' },
    ],
    correctOptionId: '乙',
    successText: '咔嗒！若乙真则丙假、甲假（丙确实并非全假，自洽），石匣应声弹开！',
    failText: '石匣阵纹一闪发出闷响——逻辑推理偏差，你只能强行撬开拿走少量碎灵石。',
    rewardStones: 75,
    rewardScore: 45,
  },
  {
    id: 'chest_alchemy',
    title: '古代炼丹配比算术',
    prompt: '丹匣铭文：“九纹凝气丹一炉需星露草 3 两配火灵珠 2 枚；今有星露草 12 两、火灵珠 9 枚，至多可成几炉？”',
    options: [
      { id: '3', label: '至多 3 炉' },
      { id: '4', label: '至多 4 炉' },
      { id: '5', label: '至多 5 炉' },
    ],
    correctOptionId: '4',
    successText: '正确！12÷3=4 炉，消耗 8 枚火灵珠还余 1 枚，珍稀丹材尽数归你！',
    failText: '算错炉数导致药气外泄，仅保住半匣灵石。',
    rewardStones: 70,
    rewardScore: 40,
  },
  {
    id: 'chest_change',
    title: '坊市砍价算账锁',
    prompt: '掌柜玉牌考题：“一瓶凝露原价 120 灵石，凭黑市八折券后再满减 31 灵石，实付多少灵石？”',
    options: [
      { id: '65', label: '65 灵石' },
      { id: '69', label: '69 灵石' },
      { id: '72', label: '72 灵石' },
    ],
    correctOptionId: '65',
    successText: '120×0.8=96，96-31=65！算账如神，商盟密匣直接吐出厚厚一袋灵石！',
    failText: '算术失误多付了冤枉钱，密匣只吐出安慰奖。',
    rewardStones: 65,
    rewardScore: 38,
  },
  {
    id: 'chest_couplet',
    title: '太素风雅对联石碑',
    prompt: '古碑上联刻着：“星台剑冷寒云渡”，请选出意境与平仄最工整的下联开启碑底暗格：',
    options: [
      { id: '问尘心暖映云崖', label: '问尘心暖映云崖' },
      { id: '火锅真香吃两顿', label: '火锅真香吃两顿' },
      { id: '灵石很多随便花', label: '灵石很多随便花' },
    ],
    correctOptionId: '问尘心暖映云崖',
    successText: '石碑金光大作，“问尘心暖映云崖”融入碑文，暗格珍宝全部现世！',
    failText: '石碑被你整活的歪诗气得合拢了一半，勉强捡回些残余灵石。',
    rewardStones: 80,
    rewardScore: 45,
  },
  {
    id: 'chest_sequence',
    title: '星轨数列机关锁',
    prompt: '星盘机关刻着一串上古灵气脉冲频率：2, 6, 12, 20, (?) —— 下一格应输入多少？',
    options: [
      { id: '30', label: '30（差值+4/+6/+8/+10）' },
      { id: '32', label: '32（星渊倍增常数）' },
      { id: '28', label: '28（等差递增）' },
    ],
    correctOptionId: '32',
    successText: '你顺手按太素星渊古律输入 32，机关竟然意外共鸣全开，掉出隐藏双倍灵石！',
    failText: '星环微微卡顿，仅掉落基础探索战利品。',
    rewardStones: 85,
    rewardScore: 50,
  },
];
