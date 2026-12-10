# 《问道红尘》待生成美术资产清单与统一提示词队列

> **强制画风约束**（详见 `docs/wendao-hongchen-art-style.md`）：
> 全系列场景、地图、立绘、表情图、妖兽均必须采用**真人古装仙侠影视剧写实风 / 电影级实拍与 3D VFX CG 质感**，严禁使用二次元、动漫、厚涂插画或卡通渲染。
>
> **使用方式**：
> 1. 当前所有未生成素材在游戏内均已由水墨星轨意象占位兜底，不影响运行与构建。
> 2. 后续统一批量生成图片后，严格按本清单的**序号顺序**转换为 `.webp` 并放入 `public/assets/games/wendao-hongchen/` 对应的精确文件名，**无需改动任何前端代码即可自动生效**。

---

## 统一负面提示词（Negative Prompt，所有图片通用）

```text
anime, 2D illustration, digital painting, thick paint brushstrokes, cartoon, chibi, cel shading, oil painting, watercolor illustration, plastic skin, doll face, text, watermark, logo, UI border, frame, split panel borders, lowres, blurry
```

---

## 一、世界舆图底图（1 张 · 16:9）

### #01 九霄浮洲世界舆图底图
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/map_jiuxiao_world.webp`
- **尺寸比例**：`16:9`（建议 1920×1080）
- **用途**：九霄世界舆图背景（衬托 6 大宗门与外域节点）
- **提示词（Prompt）**：
  > Ultra-realistic aerial drone cinematography of a vast mystical Chinese xianxia floating archipelago above a sea of clouds at twilight, photorealistic live-action epic fantasy film still. Central towering jade-and-gold celestial mountain peaks, northern misty pine valleys, southeastern glowing lantern cliffside market city, southwestern volcanic red-stone canyons, northwestern crimson-moon obsidian cliffs, eastern untamed bamboo forests and frozen abyss lake, golden starlight aurora drifting softly in the dark indigo sky, dark atmospheric color grading with open space for map UI overlays, shot on ARRI Alexa, 8K photorealistic landscape, no text, no labels.

---

## 二、宗门内部各殿实景背景（10 张 · 16:9）

> 已有实拍图 5 张无需重绘：`bg_taisu_terrace.webp`（太素星台）、`bg_herb_garden.webp`（百草悬圃）、`bg_snow_sword_peak.webp`（剑雪峰）、`bg_battle_arena.webp`（演武场）、`bg_mirage_market.webp`（云崖夜市）。

### #02 太素观星阁 · 太素大殿
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/bg_taisu_main_hall.webp`
- **尺寸比例**：`16:9`
- **提示词（Prompt）**：
  > Photorealistic live-action Chinese xianxia drama film still of a grand celestial sect main hall interior at dusk, towering carved dark wood pillars inlaid with subtle gold constellation patterns, glowing floating brass armillary sphere in the center, warm incense smoke drifting through shafts of golden sunset light, polished dark jade floor reflections, monumental Chinese classical palace architecture, shot on 35mm cinema lens, dramatic cinematic lighting, 8K realism, empty hall with no people.

### #03 太素观星阁 · 天机器阁
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/bg_tianji_workshop.webp`
- **尺寸比例**：`16:9`
- **提示词（Prompt）**：
  > Photorealistic live-action Chinese xianxia drama film still of an ancient celestial mechanics and array-crafting workshop inside a cliffside pavilion, intricate rotating bronze gears, glowing sapphire spirit-stone astrolabes, floating jade talisman blueprints, warm lantern light contrasting with cool cyan array energy, wooden workbenches with brass calipers and crystals, cinematic shallow depth of field, high-budget TV drama set photography, no people.

### #04 沧溟蜃楼 · 蜃楼珍宝阁
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/bg_mirage_treasure_hall.webp`
- **尺寸比例**：`16:9`
- **提示词（Prompt）**：
  > Photorealistic live-action Chinese xianxia drama film still of a luxurious multi-story immortal auction house and treasure pavilion interior at night, warm amber silk lanterns, carved mahogany display shelves holding glowing jade artifacts, antique porcelain elixirs, and iridescent spirit stones, velvet curtains, golden reflections on dark marble floors, opulent East Asian fantasy cinema set photography, 8K realistic lighting, no people.

### #05 沧溟蜃楼 · 听潮茶寮
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/bg_tingchao_teahouse.webp`
- **尺寸比例**：`16:9`
- **提示词（Prompt）**：
  > Photorealistic live-action Chinese xianxia drama film still of a cliffside wooden teahouse overlooking a misty moonlit sea of clouds at night, warm paper lanterns swaying gently, low antique tea tables with steaming celadon porcelain teapots, sheer silk curtains blowing in the mountain breeze, atmospheric film cinematography, moody warm-and-cool contrast, 8K realism, no people.

### #06 烬火锻庭 · 赤炎锻魂殿
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/bg_jinhuo_forge_hall.webp`
- **尺寸比例**：`16:9`
- **提示词（Prompt）**：
  > Photorealistic live-action Chinese xianxia drama film still of a colossal subterranean sword-forging hall built inside a volcanic cavern, glowing molten lava channels flowing beneath dark basalt stone bridges, massive ancient bronze furnace roaring with realistic embers and sparks, racks of gleaming forged spirit swords, dramatic orange firelight and dark smoky shadows, epic cinema production design, 8K photorealistic, no people.

### #07 烬火锻庭 · 百炼试剑台
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/bg_bailian_sword_stage.webp`
- **尺寸比例**：`16:9`
- **提示词（Prompt）**：
  > Photorealistic live-action Chinese xianxia drama film still of an open-air ancient stone sword-dueling platform suspended over a dramatic red-rock canyon at fiery sunset, weathered stone floor etched with sword marks and glowing formation runes, iron chains linking to canyon cliffs, drifting volcanic embers and windblown dust, epic wide-angle cinema shot, 8K realism, no people.

### #08 幽微斋 · 观星秘阁
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/bg_youwei_star_pavilion.webp`
- **尺寸比例**：`16:9`
- **提示词（Prompt）**：
  > Photorealistic live-action Chinese xianxia drama film still of a serene secluded stargazing pavilion surrounded by misty dark pine mountains at midnight, shallow mirror-like water pool reflecting the Milky Way and constellations, delicate white marble railings, hanging crystal star chimes glowing softly in cool silver-blue moonlight, tranquil ethereal cinema photography, 8K realistic, no people.

### #09 幽微斋 · 墨影藏经楼
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/bg_moying_library.webp`
- **尺寸比例**：`16:9`
- **提示词（Prompt）**：
  > Photorealistic live-action Chinese xianxia drama film still of a towering ancient Chinese scripture library pavilion interior, floor-to-ceiling dark lacquered wooden bookshelves packed with bamboo scrolls and glowing jade slips, soft shafts of moonlight piercing high lattice windows, floating dust motes, quiet scholarly mystical atmosphere, high-budget live-action drama set photography, 8K realism, no people.

### #10 绯月魔宫 · 绯月大殿
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/bg_feiyue_main_hall.webp`
- **尺寸比例**：`16:9`
- **提示词（Prompt）**：
  > Photorealistic live-action Chinese xianxia drama film still of a grand ominous demonic sect palace hall, polished black obsidian pillars carved with crimson lotus motifs, an elevated dark-jade throne framed by a massive glowing blood-red full moon visible through the grand archway, fluttering sheer crimson silk banners, moody cinematic crimson and dark-slate lighting, 8K film set photography, no people.

### #11 绯月魔宫 · 血月秘坛
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/bg_blood_moon_altar.webp`
- **尺寸比例**：`16:9`
- **提示词（Prompt）**：
  > Photorealistic live-action Chinese xianxia drama film still of an ancient open-air obsidian ritual altar perched on a jagged dark cliff under a huge crimson moon, glowing scarlet runic circles carved into wet stone, swirling dark mist and floating crimson embers, cracks of starry void light on the horizon, epic dark fantasy cinematography, 8K realistic, no people.

---

## 三、九霄外域 · 讨妖险地实景背景（4 张 · 16:9）

### #12 九霄外域 · 云崖荒坡（主线第 1 幕 · 妖狼战）
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/bg_wild_cliff_slope.webp`
- **尺寸比例**：`16:9`
- **提示词（Prompt）**：
  > Photorealistic live-action Chinese xianxia drama film still of a rugged wind-swept mountain cliffside wilderness outside an immortal sect gate at twilight, jagged mossy boulders, dry tall grass swaying in cold wind, distant misty peaks and swirling dark storm clouds tinged with eerie cyan demonic mist, realistic natural cinematography, 8K film still, no people.

### #13 九霄外域 · 迷雾竹林（主线第 2 幕 · 九尾赤狐战）
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/bg_wild_bamboo_forest.webp`
- **尺寸比例**：`16:9`
- **提示词（Prompt）**：
  > Photorealistic live-action Chinese xianxia drama film still of a dense ancient bamboo forest shrouded in thick moonlight fog at night, towering emerald bamboo stalks, damp stone forest path, subtle eerie crimson-orange foxfire wisps hovering deep between the trees, cinematic atmospheric lighting like a wuxia movie, 8K photorealistic landscape, no people.

### #14 九霄外域 · 寒潭秘境（主线第 3 幕 · 玄冥黑蛟战）
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/bg_wild_cold_abyss.webp`
- **尺寸比例**：`16:9`
- **提示词（Prompt）**：
  > Photorealistic live-action Chinese xianxia drama film still of a vast frozen glacial abyss lake surrounded by towering icicle cliffs during a dark thunderstorm, cracked translucent dark-blue ice sheets over churning black water, vivid violet lightning bolts illuminating storm clouds above, dramatic freezing mist, epic blockbuster VFX environment photography, 8K realism, no people.

### #15 九霄外域 · 九霄星渊（主线第 4 幕 · 太古星渊苍龙终局战）
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/bg_wild_star_abyss.webp`
- **尺寸比例**：`16:9`
- **提示词（Prompt）**：
  > Photorealistic live-action Chinese xianxia movie climax VFX environment shot of a shattered ancient celestial stone bridge floating in the heart of a cosmic starry abyss above golden cloud seas, massive swirling nebula and golden starlight rifts tearing open the night sky, drifting luminous dust and shattered floating monoliths, IMAX cinematic scale, 8K photorealistic, no people.

---

## 四、待生成红颜角色立绘与表情六宫格（4 张）

> 注意：同一角色的主立绘（`3:4`）与 3×2 表情六宫格（`3:2`）必须保持**同一真人演员、同一服装与发饰**；先生成主立绘，再以主立绘作为参考图生成对应 3×2 表情六宫格（六格顺序：第1行 `平静 / 开心 / 害羞`，第2行 `担忧 / 生气 / 惊讶`，无边框无文字）。

### #16 慕容绯 · 真人主立绘（绯月魔宫少宫主）
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/murong_fei.webp`
- **尺寸比例**：`3:4`
- **提示词（Prompt）**：
  > Photorealistic live-action Chinese xianxia TV drama editorial portrait still of a captivating young East Asian woman in her early 20s, alluring and proud demonic sect princess, natural fair skin texture, sharp phoenix eyes with subtle crimson eyeshadow, sleek long black hair adorned with intricate silver and ruby hairpins, wearing luxurious layered black and crimson embroidered silk hanfu with subtle gold trim, standing in a candlelit dark obsidian palace with a glowing red moon blurred in the background, cinematic lighting, shot on 85mm f/1.4 lens, 8K realistic photography.

### #17 慕容绯 · 3×2 表情六宫格
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/murong_fei_expr.webp`
- **尺寸比例**：`3:2`（严格 3 列 × 2 行，无边框分割线，无文字）
- **参考图**：`murong_fei.webp`
- **提示词（Prompt）**：
  > Seamless 3x2 grid contact sheet of 6 live-action close-up portraits of the exact same East Asian actress from the reference image, wearing the exact same black-and-crimson embroidered hanfu and silver-ruby hairpins against the same blurred dark palace background. Row 1: (1) calm confident neutral expression, (2) charming sly smile, (3) subtle shy blush looking slightly aside. Row 2: (4) furrowed brow worried expression, (5) fierce angry glare, (6) surprised widened eyes. Photorealistic film still lighting, natural skin texture, zero borders, zero grid lines, zero text.

### #18 苏晚星 · 真人主立绘（太素天机器阁首席）
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/su_wanxing.webp`
- **尺寸比例**：`3:4`
- **提示词（Prompt）**：
  > Photorealistic live-action Chinese xianxia TV drama editorial portrait still of an intelligent young East Asian woman in her early 20s, celestial array-master scholar, natural skin texture, bright focused eyes, wearing delicate thin gold-rimmed monocle chain accessory, half-up black hair secured with a subtle brass astrolabe hairpin, wearing refined indigo and ivory embroidered silk hanfu robes, holding a small glowing bronze celestial compass, softly blurred ancient wooden workshop with warm lanterns in background, 85mm f/1.4 cinema portrait, 8K realistic photography.

### #19 苏晚星 · 3×2 表情六宫格
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/su_wanxing_expr.webp`
- **尺寸比例**：`3:2`（严格 3 列 × 2 行，无边框分割线，无文字）
- **参考图**：`su_wanxing.webp`
- **提示词（Prompt）**：
  > Seamless 3x2 grid contact sheet of 6 live-action close-up portraits of the exact same East Asian actress from the reference image, wearing the exact same indigo-and-ivory embroidered hanfu and brass astrolabe hairpin against the same blurred warm workshop background. Row 1: (1) calm analytical neutral expression, (2) bright excited smile, (3) flustered shy blush. Row 2: (4) serious worried expression, (5) stern annoyed frown, (6) amazed wide-eyed eureka expression. Photorealistic cinema lighting, natural skin texture, zero borders, zero grid lines, zero text.

---

## 五、待生成妖兽与 Boss 电影级 3D CG（5 张 · 4:3）

### #20 通臂灵猿
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/monster_spirit_ape.webp`
- **尺寸比例**：`4:3`
- **提示词（Prompt）**：
  > Photorealistic film-grade VFX 3D CG creature shot of a towering mythical white-furred spirit ape standing on a misty mountain cliff at dusk, hyper-detailed realistic snow-white fur, glowing amber eyes, ancient bronze spirit shackles around massive muscular arms, wielding a weathered stone staff crackling with faint golden qi, real rocky mountain environment, dramatic cinematic lighting, 8K blockbuster movie still.

### #21 赤莲妖花
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/monster_crimson_lotus.webp`
- **尺寸比例**：`4:3`
- **提示词（Prompt）**：
  > Photorealistic film-grade VFX 3D CG creature shot of a colossal bioluminescent crimson lotus demon emerging from a misty dark swamp at night, wet translucent scarlet petals with glowing veins, thorny dark vines coiling through shallow water, drifting luminous spores and eerie red fog, realistic water reflections and macro botanical textures, Hollywood xianxia film still, 8K realism.

### #22 紫霄雷鹏
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/monster_thunder_roc.webp`
- **尺寸比例**：`4:3`
- **提示词（Prompt）**：
  > Photorealistic film-grade VFX 3D CG creature shot of a gigantic mythical thunder roc bird spreading metallic dark-violet feathered wings amidst roaring storm clouds above mountain peaks, realistic razor-sharp feathers crackling with physical purple lightning arcs, piercing golden eyes, heavy rain and wind-blown mist, IMAX epic fantasy cinematography, 8K realism.

### #23 玄骨战将
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/monster_bone_general.webp`
- **尺寸比例**：`4:3`
- **提示词（Prompt）**：
  > Photorealistic film-grade VFX 3D CG creature shot of an ancient undead skeletal war general in battered bronze-and-iron Chinese Warring States armor standing in a misty ruined battlefield at night, realistic weathered bone and rusted metal textures, faint ghostly cyan spirit flames burning inside hollow eye sockets and along a colossal halberd, cinematic dark fantasy movie lighting, 8K realism.

### #24 九霄灵凤（高阶 Boss）
- **状态**：`[ ] 待生成`
- **输出路径**：`public/assets/games/wendao-hongchen/boss_celestial_phoenix.webp`
- **尺寸比例**：`4:3`
- **提示词（Prompt）**：
  > Photorealistic film-grade VFX 3D CG creature shot of a majestic celestial phoenix soaring above a sea of clouds at golden twilight, hyper-realistic iridescent crimson and gold plumage radiating physically accurate solar fire embers and glowing heat shimmer, long flowing luminous tail feathers, awe-inspiring cinematic wide shot, blockbuster xianxia film still, 8K realism.
