# 《问道红尘》旗舰级全量美术与视频资源圣经（高精版）

本规范按**旗舰级、不计成本、全动态化**标准编制，彻底取消“多人共用立绘”与“纯静态凑合”的妥协，覆盖：
1. **封面与大地图**（静态高清底图 + 10秒动态星云流转视频）
2. **15 位核心可攻略 / 双修女主全套套件**（站姿立绘 + 战斗动态立绘 + 专属双修立绘 + 12 格全情绪表情差分 + 专属登场/双修短视频）
3. **6 位具名男性 / 长老 NPC 独立定制立绘与表情**（太素真人、顾长风、陆寒舟、裴烈、萧沉、墨玄子全部独立建档）
4. **45 套全员高定剧情与私服换装**（15 位女主每人标配：盛会礼服/微服、仙婚红妆嫁衣、洞府常服/轻装）
5. **22 张全横屏场景图 + 22 段 8–10 秒无缝场景动态循环视频**（让每一个大殿与外域都活起来）
6. **5 只灵宠 + 8 只妖兽与终极神兽 Boss**（含高清立绘 + 战斗大招/登场 8–10 秒视频）
7. **12 段主线高燃电影级分镜过场视频**（严格适配单条 AI 视频 **最长 10 秒** 限制，采用多机位分镜无缝衔接）

---

## 一、全局美术与视频制作规范（Art & Video Bible）

### 1. 统一画风基准
- **画风定位**：顶级真人写实古风仙侠院线电影质感（Photorealistic Chinese Xianxia live-action cinema），质感对标顶级实拍电影剧照与高定影视定妆照。严禁二次元/动漫/赛璐璐/廉价 3D 网游塑料感。
- **差异化要求**：15 位女主必须**骨相、眼型、气质、服饰色系、手持法器完全错开**，绝不撞脸。
- **单条视频 10 秒上限策略**：
  - **场景与界面动态背景（`bg_*.mp4` / `cover_loop.mp4`）**：统一生成 **`8–10 秒` 无缝循环慢动作微动态**（运镜极稳、微风吹拂、星盘慢转、云海流动），前端 `<video loop muted playsinline>` 无限循环无跳帧感。
  - **剧情高燃过场（`cutscene_*.mp4`）**：凡涉及长剧情的大场面（如开场、渡劫、终局苍龙战），拆分为 **Shot A（8–10s）+ Shot B（8–10s）** 两段式电影分镜连续播放，既突破 10 秒限制，又更有大片蒙太奇节奏。

### 2. 通用正向/负向提示词模板
- **全身立绘通用后缀（纯白底去背景用）**：
  ```text
  photorealistic Chinese Xianxia live-action film still, ultra-detailed East Asian skin texture, intricate silk hanfu embroidery and flowing translucent gauze, full-body head-to-toe standing pose including shoes, centered with clean margin around head and feet, isolated on pure solid white background #FFFFFF, crisp silhouette edges for background removal, studio rim lighting, 8k UHD, Hasselblad 85mm f/2.8
  ```
- **战斗 / 双修特殊立绘通用后缀**：
  ```text
  photorealistic Chinese Xianxia live-action film still, dynamic full-body head-to-toe pose, flowing silk sleeves and hair ribbons in motion, intricate spiritual energy wisps, isolated on pure solid white background #FFFFFF, crisp silhouette edges, dramatic rim lighting, 8k UHD
  ```
- **3×2 表情差分通用后缀**：
  ```text
  exact 3 columns by 2 rows grid sheet (6 equal panels, NO borders, NO text, NO labels), identical face identity, identical hairstyle and collar across all 6 cells, bust-up framing centered in each panel, photorealistic Chinese Xianxia cinema lighting, 8k UHD
  ```
- **横屏静态场景通用后缀**：
  ```text
  photorealistic Chinese Xianxia fantasy movie environment matte painting, epic wide-angle landscape, volumetric mist and cinematic lighting, intricate ancient Chinese architecture, natural depth of field, NO characters, NO people, NO text, 16:9 widescreen, 8k UHD
  ```
- **通用负向词（Negative Prompt）**：
  ```text
  anime, cartoon, 2D illustration, cel-shaded, chibi, 3D plastic CGI, blurry, lowres, watermark, signature, text, UI, cropped feet, cut off head, extra fingers, deformed hands, bad anatomy, modern clothing, sci-fi
  ```

### 3. 技术规格总表

| 素材后缀/命名 | 比例与尺寸 | 背景与格式 | 用途与游戏内效果 |
| :--- | :--- | :--- | :--- |
| `<id>.webp` | `2:3` (`1200×1800`) | 纯白底 `#FFFFFF` 或透明 PNG | 主立绘，经脚本去底后在 Phaser 舞台悬浮呼吸 |
| `<id>_combat.webp` | `2:3` (`1200×1800`) | 纯白底 `#FFFFFF` 或透明 PNG | 斗法出战与大招特写立绘 |
| `<id>_dual.webp` | `2:3` (`1200×1800`) | 纯白底 `#FFFFFF` 或透明 PNG | **专属双修法阵**中的仙姿/交互立绘 |
| `<id>_expr.webp` | `3:2` (`1620×1080`) | 深色对应主题虚化底 | 核心 6 情绪差分：`平静/欣喜/娇羞/忧虑/微怒/讶异` + 6 帧动态 WebP |
| `<id>_expr_extra.webp` | `3:2` (`1620×1080`) | 深色对应主题虚化底 | 进阶 6 情绪差分：`深情/狡黠/战意/受伤/微醺/落泪` |
| `<id>_intro.mp4` / `<id>_dual.mp4` | `16:9` (`1280×720`) | `8–10s` H.264 MP4 | 角色初遇/大招高光视频 & 双修专属灵气缭绕循环视频 |
| `bg_<scene>.webp` / `bg_<scene>.mp4` | `16:9` (`1920×1080` / `1280×720`) | 无人物环境图 + `8–10s` 循环视频 | 全屏场景底图与实时动态场景 |

---

## 二、封面与九霄世界大地图（含 10s 动态视频）

存放目录：`public/assets/games/wendao-hongchen/`（视频放入 `videos/` 子目录）

1. **`cover.webp`（主封面静态底图）** + **`videos/cover_loop.mp4`（8–10s 封面循环视频）**
   - **静态 Prompt**：
     ```text
     Epic photorealistic Chinese Xianxia movie poster background, ancient Taoist celestial observatory palace perched atop dramatic floating cloud-sea cliffs, massive glowing golden bronze armillary star-disk hovering above a marble terrace, swirling Milky Way galaxy reflected in mist, warm amber lanterns contrasting with deep indigo sky, volumetric god rays, NO text, NO people, 16:9 widescreen, 8k UHD
     ```
   - **视频 Prompt（8–10s 无缝循环）**：
     ```text
     Seamless 8-second loopable cinematic Chinese Xianxia shot, the colossal golden bronze armillary star-disk rotates slowly and majestically above the cloud-sea marble terrace, wisps of luminous white mist drift gently past the cliffside lanterns, stars shimmer softly in the deep indigo sky, ultra-steady subtle push-in camera, 24fps
     ```

2. **`map_jiuxiao_world.webp`（九霄舆图底图）** + **`videos/map_jiuxiao_loop.mp4`（8–10s 舆图云海流转视频）**
   - **静态 Prompt**（严格匹配 6 大区域坐标：`中(50,46)`太素、`北(52,16)`幽微、`东南(80,66)`沧溟、`西南(22,72)`烬火、`西北(18,26)`绯月、`东北(82,26)`外域）：
     ```text
     Aerial angled photorealistic Chinese Xianxia fantasy world map painting, six distinct landmarks arranged harmoniously: center sunlit cloud-sea immortal peaks with golden observatory; north misty indigo pine valleys and hidden pavilions; southeast glowing lantern-lit coastal mirage market islands; southwest volcanic crimson canyons and glowing forge peaks; northwest obsidian abyss cliffs bathed in crimson moonlight; northeast emerald mist bamboo forest, frozen abyss lake, and glowing starlight rift; swirling clouds and gold-leaf sea currents, NO text, NO icons, 16:9 widescreen, 8k UHD
     ```
   - **视频 Prompt（8–10s 无缝循环）**：
     ```text
     Seamless 8-second loopable aerial fantasy map animation, soft white clouds drift slowly across the six mountain and island regions, tiny golden spiritual leyline particles shimmer along the valleys, subtle shimmering water reflections on the coastal sea, locked steady top-down camera, 24fps
     ```

---

## 三、15 位可攻略 / 双修女主全套旗舰资源

存放目录：`public/assets/games/wendao-hongchen/`（视频放 `videos/`）。
每位女主配置 **5 项静态图（主立绘、战斗立绘、双修立绘、核心6表情、进阶6表情）+ 2 段 8–10s 视频（登场高光 + 专属双修循环）**。

> **通用双修立绘姿势说明**：双修立绘（`*_dual.webp`）为盘膝悬浮或并肩静坐、长发微散、轻纱垂落、周身萦绕太极星辉或本命灵气的唯美浪漫高洁仙姿，兼顾美感与合规性；双修视频（`*_dual.mp4`）为 `8–10s` 双修法阵灵气共振的氛围镜头。

### 【正道仙门 · 6 位】

#### 1. 沈砚秋（太素观星阁 · 剑雪峰首席）
- **文件清单**：`shen_yanqiu.webp` / `shen_yanqiu_combat.webp` / `shen_yanqiu_dual.webp` / `shen_yanqiu_expr.webp` / `shen_yanqiu_expr_extra.webp` / `videos/shen_yanqiu_intro.mp4` / `videos/shen_yanqiu_dual.mp4`
- **主立绘 (`shen_yanqiu.webp`)**：
  ```text
  Breathtaking 23-year-old Chinese Xianxia swordswoman, aloof ice-cold beauty, sharp phoenix eyes, oval face, high jet-black ponytail with translucent white jade hairpin, snow-white and silver-embroidered Taoist martial robe with flowing sleeves, holding a frosted silver longsword vertically, full-body head-to-toe standing pose including white embroidered boots, isolated on #FFFFFF, photorealistic film still, 8k UHD
  ```
- **战斗立绘 (`shen_yanqiu_combat.webp`)**：
  ```text
  Same aloof snow-white robed swordswoman Shen Yanqiu in a dynamic mid-swing swordsmanship stance, lunging forward gracefully with frosted silver sword slashing out arcs of icy blue sword-qi, flowing silver ribbons and high ponytail whipping in wind, full-body head-to-toe pose, isolated on #FFFFFF, photorealistic film still, 8k UHD
  ```
- **双修立绘 (`shen_yanqiu_dual.webp`)**：
  ```text
  Same refined beauty Shen Yanqiu seated gracefully in a meditative lotus pose, hair partially loosened cascading over shoulders with jade pin, wearing flowing translucent snow-white and pale-ice silk inner robes, eyes gently half-closed with a rare tender blush, faint frost-lotus and starlight wisps orbiting her hands in a serene spiritual resonance mudra, full-body head-to-toe seated silhouette, isolated on #FFFFFF, photorealistic film still, 8k UHD
  ```
- **核心 6 表情 (`shen_yanqiu_expr.webp`)**：
  ```text
  Exact 3x2 grid sheet of the same snow-white robed swordswoman Shen Yanqiu against frosted midnight-blue bokeh, top row left-to-right: (1) calm cold neutral, (2) subtle rare gentle smile, (3) shy slight blush averting gaze; bottom row left-to-right: (4) worried furrowed brow, (5) fierce icy anger, (6) startled wide eyes; consistent face and white-jade hairpin, NO borders, NO text, 8k UHD
  ```
- **进阶 6 表情 (`shen_yanqiu_expr_extra.webp`)**：
  ```text
  Exact 3x2 grid sheet of the same snow-white robed swordswoman Shen Yanqiu against frosted midnight-blue bokeh, top row left-to-right: (1) deep affectionate tender gaze, (2) cold teasing slight smirk, (3) intense battle determination; bottom row left-to-right: (4) pale injured wince with disheveled strand of hair, (5) flushed dizzy slight intoxication, (6) glistening tearful moved eyes; consistent face, NO borders, NO text, 8k UHD
  ```
- **登场视频 (`videos/shen_yanqiu_intro.mp4`, 8s)**：
  ```text
  Cinematic 8-second photorealistic Chinese Xianxia shot, on a snowy mountain sword peak, the aloof snow-white robed swordswoman slowly unsheathes a frosted silver sword, a gust of wind lifts her black ponytail and falling snowflakes swirl around the glowing blade as she turns her sharp gaze toward camera, slow-motion 24fps
  ```
- **双修循环视频 (`videos/shen_yanqiu_dual.mp4`, 8s)**：
  ```text
  Seamless 8-second loopable romantic Xianxia shot, inside a serene moonlit snow pavilion, soft icy-blue and golden starlight ribbons spiral gently upward around the snow-white robed swordswoman meditating with eyes closed and a soft gentle blush, glowing snowflakes floating weightlessly, 24fps
  ```

#### 2. 姜知微（太素观星阁 · 百草悬圃灵植丹修）
- **文件清单**：`jiang_zhiwei.webp` / `jiang_zhiwei_combat.webp` / `jiang_zhiwei_dual.webp` / `jiang_zhiwei_expr.webp` / `jiang_zhiwei_expr_extra.webp` / `videos/jiang_zhiwei_intro.mp4` / `videos/jiang_zhiwei_dual.mp4`
- **主立绘 (`jiang_zhiwei.webp`)**：
  ```text
  Gentle 20-year-old Chinese Xianxia herbalist maiden, warm sweet beauty with luminous almond eyes, half-up hair with white magnolia jade hairpin and pale green ribbons, layered celadon-green and cream silk hanfu dress with leaf embroidery, cradling a glowing starlight herb, full-body head-to-toe pose, isolated on #FFFFFF, photorealistic film still, 8k UHD
  ```
- **战斗立绘 (`jiang_zhiwei_combat.webp`)**：
  ```text
  Same celadon-green dressed herbalist maiden Jiang Zhiwei casting a healing wood-element spell, gracefully raising one hand while swirling emerald spirit petals and glowing golden-green healing runes spiral around her flowing sleeves, full-body head-to-toe dynamic pose, isolated on #FFFFFF, photorealistic film still, 8k UHD
  ```
- **双修立绘 (`jiang_zhiwei_dual.webp`)**：
  ```text
  Same sweet herbalist maiden Jiang Zhiwei seated softly on a faint jade-lotus aura cushion, magnolia hairpin gently resting in loose silky hair, wearing sheer pastel-green and ivory silk robes, shy affectionate smile with rosy cheeks, hands forming a warm glowing emerald-gold heart-resonance mudra, full-body seated pose, isolated on #FFFFFF, photorealistic film still, 8k UHD
  ```
- **核心 6 表情 (`jiang_zhiwei_expr.webp`)**：
  ```text
  Exact 3x2 grid sheet of Jiang Zhiwei against soft emerald misty bokeh, top: (1) serene neutral, (2) radiant sweet smile, (3) shy blushing cheeks; bottom: (4) anxious worried eyes, (5) cute determined pouty anger, (6) surprised gasp; consistent face and magnolia hairpin, NO borders, NO text, 8k UHD
  ```
- **进阶 6 表情 (`jiang_zhiwei_expr_extra.webp`)**：
  ```text
  Exact 3x2 grid sheet of Jiang Zhiwei against soft emerald misty bokeh, top: (1) loving tender gaze, (2) playful innocent wink-smile, (3) brave focused resolve; bottom: (4) fatigued pale worried look, (5) dreamy flushed shyness, (6) teary-eyed touched expression; consistent face, NO borders, NO text, 8k UHD
  ```
- **登场视频 (`videos/jiang_zhiwei_intro.mp4`, 8s)**：
  ```text
  Cinematic 8-second photorealistic Chinese Xianxia shot, in a sunlit misty mountain herb garden, the celadon-green dressed maiden bends over glowing spirit herbs, then looks up toward camera with a warm radiant smile as luminous emerald petals drift softly in morning sunbeams, 24fps
  ```
- **双修循环视频 (`videos/jiang_zhiwei_dual.mp4`, 8s)**：
  ```text
  Seamless 8-second loopable romantic Xianxia shot, warm emerald and golden firefly-like spirit orbs float slowly in circles around the gentle herbalist maiden sitting serenely by a lotus pond, soft translucent green silk sleeves swaying gently, 24fps
  ```

#### 3. 裴疏影（烬火锻庭 · 铸剑女将）
- **文件清单**：`pei_shuying.webp` / `pei_shuying_combat.webp` / `pei_shuying_dual.webp` / `pei_shuying_expr.webp` / `pei_shuying_expr_extra.webp` / `videos/pei_shuying_intro.mp4` / `videos/pei_shuying_dual.mp4`
- **主立绘 (`pei_shuying.webp`)**：
  ```text
  Heroic 24-year-old Chinese Xianxia warrior woman, bold charismatic beauty, arched brows, high windswept ponytail bound with crimson ribbon, obsidian-black and crimson lightweight lamellar armor over dark silk skirts, resting a massive dark-iron runic greatsword by her side, full-body head-to-toe pose, isolated on #FFFFFF, 8k UHD
  ```
- **战斗立绘 (`pei_shuying_combat.webp`)**：
  ```text
  Same heroic warrior woman Pei Shuying mid-leap swinging her massive dark-iron greatsword trailing blazing crimson-gold magma sparks and fiery sword-wind, fierce battle cry expression, full-body head-to-toe action pose, isolated on #FFFFFF, 8k UHD
  ```
- **双修立绘 (`pei_shuying_dual.webp`)**：
  ```text
  Same bold beauty Pei Shuying without heavy armor, seated gracefully in flowing crimson-and-black soft silk inner martial robes, long hair unbound cascading loosely with a red ribbon, looking slightly aside with an uncharacteristically shy proud blush, warm golden-red ember spirit energy circling her, full-body seated pose, isolated on #FFFFFF, 8k UHD
  ```
- **核心 6 表情 (`pei_shuying_expr.webp`)**：
  ```text
  Exact 3x2 grid sheet of Pei Shuying against warm ember dark bokeh, top: (1) confident neutral, (2) hearty bright grin, (3) awkward flustered blush; bottom: (4) grave worried frown, (5) blazing fierce battle anger, (6) surprised wide eyes; consistent face, NO borders, NO text, 8k UHD
  ```
- **进阶 6 表情 (`pei_shuying_expr_extra.webp`)**：
  ```text
  Exact 3x2 grid sheet of Pei Shuying against warm ember dark bokeh, top: (1) fiercely protective warm gaze, (2) cocky triumphant smirk, (3) unyielding warrior focus; bottom: (4) battle-weary grit teeth wince, (5) tipsy rosy-cheeked laugh, (6) deeply moved softened eyes; consistent face, NO borders, NO text, 8k UHD
  ```
- **登场视频 (`videos/pei_shuying_intro.mp4`, 8s)**：
  ```text
  Cinematic 8-second photorealistic Chinese Xianxia shot, inside a volcanic forge hall with rising embers, the armored warrior woman slams her massive iron greatsword onto the stone floor sending a ring of golden sparks outward, then looks up with a bold confident grin, 24fps
  ```
- **双修循环视频 (`videos/pei_shuying_dual.mp4`, 8s)**：
  ```text
  Seamless 8-second loopable romantic Xianxia shot, warm golden-red firelight and glowing ember wisps swirl gently around the crimson-robed warrior woman seated calmly with a shy rare smile as sparks float upward like fireflies, 24fps
  ```

#### 4. 云清洛（幽微斋 · 司命圣女）
- **文件清单**：`yun_qingluo.webp` / `yun_qingluo_combat.webp` / `yun_qingluo_dual.webp` / `yun_qingluo_expr.webp` / `yun_qingluo_expr_extra.webp` / `videos/yun_qingluo_intro.mp4` / `videos/yun_qingluo_dual.mp4`
- **主立绘 (`yun_qingluo.webp`)**：
  ```text
  Ethereal 22-year-old Chinese Xianxia celestial oracle saintess, delicate beauty with a tiny beauty mark under her left eye, silver crescent moon and pearl hairpins, sheer moon-white and pale-lavender starlight gauze hanfu, holding a small floating antique bronze astrolabe, full-body head-to-toe pose, isolated on #FFFFFF, 8k UHD
  ```
- **战斗立绘 (`yun_qingluo_combat.webp`)**：
  ```text
  Same ethereal oracle saintess Yun Qingluo levitating slightly as she summons a glowing silver-lavender celestial constellation array beneath her feet, long sheer gauze ribbons floating upward, bronze astrolabe spinning above her palm, full-body head-to-toe pose, isolated on #FFFFFF, 8k UHD
  ```
- **双修立绘 (`yun_qingluo_dual.webp`)**：
  ```text
  Same ethereal saintess Yun Qingluo seated in weightless cosmic meditation, translucent lavender and moon-white starlight silk flowing around her like mist, tiny tear-mole visible as she offers a serene tender gaze, glowing silver galaxy threads weaving around her fingertips, full-body seated pose, isolated on #FFFFFF, 8k UHD
  ```
- **核心 6 表情 (`yun_qingluo_expr.webp`)**：
  ```text
  Exact 3x2 grid sheet of Yun Qingluo with tear mole against deep violet starry bokeh, top: (1) tranquil distant neutral, (2) soft compassionate smile, (3) delicate shy blush; bottom: (4) sorrowful worried gaze, (5) cold solemn displeasure, (6) startled wide eyes; consistent face, NO borders, NO text, 8k UHD
  ```
- **进阶 6 表情 (`yun_qingluo_expr_extra.webp`)**：
  ```text
  Exact 3x2 grid sheet of Yun Qingluo against deep violet starry bokeh, top: (1) devoted destiny-defying tender gaze, (2) serene knowing smile, (3) mystical trance focus; bottom: (4) exhausted prophetic pale look, (5) gentle moonlit blush, (6) silent crystal tear rolling down cheek; consistent face, NO borders, NO text, 8k UHD
  ```
- **登场视频 (`videos/yun_qingluo_intro.mp4`, 8s)**：
  ```text
  Cinematic 8-second photorealistic Chinese Xianxia shot, beside a dark mirror-water pool reflecting the Milky Way, the moon-white and lavender robed saintess gently rotates a floating bronze astrolabe in her palms as silver starlight ripples across the water, 24fps
  ```
- **双修循环视频 (`videos/yun_qingluo_dual.mp4`, 8s)**：
  ```text
  Seamless 8-second loopable romantic Xianxia shot, silver and violet nebula stardust streams spiral slowly in an infinity figure around the ethereal lavender-robed saintess meditating above a starry mirror pool, 24fps
  ```

#### 5. 温清辞（幽微斋 · 墨影藏经楼守阁师姐）
- **文件清单**：`wen_qingci.webp` / `wen_qingci_combat.webp` / `wen_qingci_dual.webp` / `wen_qingci_expr.webp` / `wen_qingci_expr_extra.webp` / `videos/wen_qingci_intro.mp4` / `videos/wen_qingci_dual.mp4`
- **主立绘 (`wen_qingci.webp`)**：
  ```text
  Refined 24-year-old Chinese Xianxia scholar senior sister, graceful intellectual beauty, black hair coiled in classic bun with dark ink-jade hairpin, bamboo-teal and ivory Confucian silk robe with ink-wash mountain embroidery, holding a jade-trimmed scroll, full-body head-to-toe pose, isolated on #FFFFFF, 8k UHD
  ```
- **战斗立绘 (`wen_qingci_combat.webp`)**：
  ```text
  Same refined scholar woman Wen Qingci unfurling a glowing ancient bamboo-jade scroll into the air, golden calligraphy talisman runes flying outward around her flowing bamboo-teal sleeves, poised protective stance, full-body head-to-toe pose, isolated on #FFFFFF, 8k UHD
  ```
- **双修立绘 (`wen_qingci_dual.webp`)**：
  ```text
  Same graceful scholar woman Wen Qingci seated serenely on an antique woven mat, hair loosely pinned with soft strands framing her face, wearing sheer bamboo-teal and ivory silk robes, gentle shy affectionate smile, subtle cyan-gold Daoist formation runes orbiting gently, full-body seated pose, isolated on #FFFFFF, 8k UHD
  ```
- **核心 6 表情 (`wen_qingci_expr.webp`)**：
  ```text
  Exact 3x2 grid sheet of Wen Qingci against warm library candlelight bokeh, top: (1) composed scholarly neutral, (2) warm approving smile, (3) subtle shy blush; bottom: (4) concerned thoughtful frown, (5) strict dignified anger, (6) surprised raised brows; consistent face, NO borders, NO text, 8k UHD
  ```
- **进阶 6 表情 (`wen_qingci_expr_extra.webp`)**：
  ```text
  Exact 3x2 grid sheet of Wen Qingci against warm library candlelight bokeh, top: (1) gentle admiring fond gaze, (2) clever knowing smile, (3) calm formation-casting focus; bottom: (4) weary midnight-study look, (5) flustered scholarly blush, (6) quietly moved misty eyes; consistent face, NO borders, NO text, 8k UHD
  ```
- **登场视频 (`videos/wen_qingci_intro.mp4`, 8s)**：
  ```text
  Cinematic 8-second photorealistic Chinese Xianxia shot, inside a candlelit ancient scripture library with floating dust motes, the bamboo-teal robed scholar woman gently closes an ancient scroll and turns toward camera with a serene warm smile, 24fps
  ```
- **双修循环视频 (`videos/wen_qingci_dual.mp4`, 8s)**：
  ```text
  Seamless 8-second loopable romantic Xianxia shot, golden glowing ink-calligraphy characters and soft teal spirit mist drift slowly around the serene scholar woman seated in candlelight, 24fps
  ```

#### 6. 南宫青檀（太素观星阁 · 百草谷丹圣 / 正道师尊）
- **文件清单**：`nangong_qingtan.webp` / `nangong_qingtan_combat.webp` / `nangong_qingtan_dual.webp` / `nangong_qingtan_expr.webp` / `nangong_qingtan_expr_extra.webp` / `videos/nangong_qingtan_intro.mp4` / `videos/nangong_qingtan_dual.mp4`
- **主立绘 (`nangong_qingtan.webp`)**：
  ```text
  Majestic 28-year-old Chinese Xianxia grand alchemy master woman, noble serene mature beauty, white-jade lotus diadem on topknot, opulent snow-white and antique-gold trimmed Taoist grandmaster robe with golden crane embroidery, holding a miniature floating white-jade alchemy censer, full-body head-to-toe pose, isolated on #FFFFFF, 8k UHD
  ```
- **战斗立绘 (`nangong_qingtan_combat.webp`)**：
  ```text
  Same majestic grandmaster Nangong Qingtan summoning a giant phantom golden-violet alchemy lotus fire wheel behind her back, sweeping wide white-and-gold ceremonial sleeves forward with regal authority, full-body head-to-toe pose, isolated on #FFFFFF, 8k UHD
  ```
- **双修立绘 (`nangong_qingtan_dual.webp`)**：
  ```text
  Same noble mature immortal master Nangong Qingtan seated gracefully atop a faint white-jade lotus aura, lotus crown replaced by a simple pearl pin in cascading black hair, wearing flowing pearl-white and gold-trimmed silk robes, rare softened tender gaze with subtle rose blush, golden-jade spirit mist circling her, full-body seated pose, isolated on #FFFFFF, 8k UHD
  ```
- **核心 6 表情 (`nangong_qingtan_expr.webp`)**：
  ```text
  Exact 3x2 grid sheet of Nangong Qingtan against soft golden-jade bokeh, top: (1) serene dignified neutral, (2) gracious gentle smile, (3) rare subtle blush; bottom: (4) solemn worried eyes, (5) authoritative stern displeasure, (6) surprised calm widening of eyes; consistent face and lotus crown, NO borders, NO text, 8k UHD
  ```
- **进阶 6 表情 (`nangong_qingtan_expr_extra.webp`)**：
  ```text
  Exact 3x2 grid sheet of Nangong Qingtan against soft golden-jade bokeh, top: (1) deeply affectionate indulgent gaze, (2) serene amused smile, (3) supreme alchemy-master concentration; bottom: (4) drained spiritual fatigue, (5) rare bashful aristocratic blush, (6) proud moved expression; consistent face, NO borders, NO text, 8k UHD
  ```
- **登场视频 (`videos/nangong_qingtan_intro.mp4`, 8s)**：
  ```text
  Cinematic 8-second photorealistic Chinese Xianxia shot, in a mist-shrouded white-jade pavilion, the snow-white and gold robed grandmaster raises one graceful hand as a golden alchemy lotus blooms silently above a floating jade censer, serene majestic gaze, 24fps
  ```
- **双修循环视频 (`videos/nangong_qingtan_dual.mp4`, 8s)**：
  ```text
  Seamless 8-second loopable romantic Xianxia shot, luminous white-gold lotus petals and warm golden-jade spiritual mist orbit slowly around the noble white-robed immortal grandmaster seated in tranquil harmony, 24fps
  ```

---

### 【中立江湖 / 商盟 / 器阁 · 4 位】

#### 7. 谢扶光（沧溟蜃楼 · 雾隐楼少主）
- **文件清单**：`xie_fuguang.webp` / `xie_fuguang_combat.webp` / `xie_fuguang_dual.webp` / `xie_fuguang_expr.webp` / `xie_fuguang_expr_extra.webp` / `videos/xie_fuguang_intro.mp4` / `videos/xie_fuguang_dual.mp4`
- **主立绘**：`Dazzling 25-year-old Chinese Xianxia merchant guild heiress, glamorous radiant beauty with upturned eyes, golden phoenix buyao hairpins, vermilion-red and burnished-gold brocade hanfu with flowing pibo shawl, holding a painted jade-ribbed folding fan half-open, full-body head-to-toe pose, isolated on #FFFFFF, 8k UHD`
- **战斗立绘 (`xie_fuguang_combat.webp`)**：`Same glamorous lady Xie Fuguang snapping open her jade-gold fan to unleash swirling aquamarine mirage sea-waves and golden light blades, swirling vermilion silk shawl in dynamic motion, full-body pose, isolated on #FFFFFF, 8k UHD`
- **双修立绘 (`xie_fuguang_dual.webp`)**：`Same glamorous lady Xie Fuguang seated gracefully on silk cushions, golden hairpins loosened slightly, wearing sheer scarlet-gold and ivory silk robes, alluring affectionate smile with warm blush, golden mirage-water ribbons orbiting her, full-body seated pose, isolated on #FFFFFF, 8k UHD`
- **核心 6 表情 (`xie_fuguang_expr.webp`)**：`Exact 3x2 grid sheet of Xie Fuguang against warm lantern-gold bokeh, top: (1) poised sly neutral, (2) enchanting knowing smile, (3) flustered crimson blush; bottom: (4) troubled worried gaze, (5) sharp icy furious glare, (6) surprised raised eyebrows; NO borders, NO text, 8k UHD`
- **进阶 6 表情 (`xie_fuguang_expr_extra.webp`)**：`Exact 3x2 grid sheet of Xie Fuguang against warm lantern-gold bokeh, top: (1) passionate devoted gaze, (2) playful teasing wink-smirk, (3) sharp ruthless strategist look; bottom: (4) vulnerable weary sigh, (5) tipsy enchanting blush, (6) tearful relieved smile; NO borders, NO text, 8k UHD`
- **登场视频 (`videos/xie_fuguang_intro.mp4`, 8s)**：`Cinematic 8-second photorealistic Xianxia shot, on a lantern-lit sea-market balcony, the vermilion-and-gold robed heiress smoothly snaps open a jade folding fan, revealing an enchanting confident smile as golden lanterns glow softly behind her, 24fps`
- **双修循环视频 (`videos/xie_fuguang_dual.mp4`, 8s)**：`Seamless 8-second loopable romantic Xianxia shot, warm golden lantern light and shimmering aquamarine mirage ripples drift lazily around the scarlet-gold robed heiress seated in serene intimacy, 24fps`

#### 8. 苏晚星（太素观星阁 · 天机器阁首席巧匠）
- **文件清单**：`su_wanxing.webp` / `su_wanxing_combat.webp` / `su_wanxing_dual.webp` / `su_wanxing_expr.webp` / `su_wanxing_expr_extra.webp` / `videos/su_wanxing_intro.mp4` / `videos/su_wanxing_dual.mp4`
- **主立绘**：`Lively 19-year-old Chinese Xianxia artificer girl, bright sprightly beauty, double loop buns with indigo ribbons, indigo-blue and burnished-copper embroidered short-jacket hanfu skirt with tool pouch, holding a glowing floating bronze star-mechanism cube, full-body head-to-toe pose, isolated on #FFFFFF, 8k UHD`
- **战斗立绘 (`su_wanxing_combat.webp`)**：`Same lively artificer girl Su Wanxing summoning a ring of rotating glowing bronze-and-cyan mechanical star-shuttles and lightning rune arrays around her, energetic agile battle stance, full-body head-to-toe pose, isolated on #FFFFFF, 8k UHD`
- **双修立绘 (`su_wanxing_dual.webp`)**：`Same cute artificer girl Su Wanxing seated cross-legged with double buns slightly loosened, wearing soft sky-blue and white silk inner robes, shy bashful smile with bright rosy cheeks, miniature glowing star-gears floating gently around her hands, full-body seated pose, isolated on #FFFFFF, 8k UHD`
- **核心 6 表情 (`su_wanxing_expr.webp`)**：`Exact 3x2 grid sheet of Su Wanxing against soft cyan workshop bokeh, top: (1) bright curious neutral, (2) beaming excited grin, (3) embarrassed blushing cheeks; bottom: (4) puzzled worried pout, (5) feisty indignant anger, (6) amazed wide-eyed surprise; NO borders, NO text, 8k UHD`
- **进阶 6 表情 (`su_wanxing_expr_extra.webp`)**：`Exact 3x2 grid sheet of Su Wanxing against soft cyan bokeh, top: (1) sparkling adoring gaze, (2) proud smug inventor grin, (3) intensely focused crafting look; bottom: (4) soot-smudged tired look, (5) flustered stuttering blush, (6) overjoyed teary-eyed smile; NO borders, NO text, 8k UHD`
- **登场视频 (`videos/su_wanxing_intro.mp4`, 8s)**：`Cinematic 8-second photorealistic Xianxia shot, inside a glowing rune workshop, the indigo-robed artificer girl tosses a bronze star-cube into the air where it unfolds into glowing cyan star-gears as she beams excitedly at camera, 24fps`
- **双修循环视频 (`videos/su_wanxing_dual.mp4`, 8s)**：`Seamless 8-second loopable romantic Xianxia shot, tiny luminous cyan starlight gears and golden sparks orbit slowly around the cute indigo-robed artificer girl meditating with a shy sweet smile, 24fps`

#### 9. 秦漱玉（沧溟蜃楼 · 听潮茶寮主事）
- **文件清单**：`qin_shuyu.webp` / `qin_shuyu_combat.webp` / `qin_shuyu_dual.webp` / `qin_shuyu_expr.webp` / `qin_shuyu_expr_extra.webp` / `videos/qin_shuyu_intro.mp4` / `videos/qin_shuyu_dual.mp4`
- **主立绘**：`Sophisticated 27-year-old Chinese Xianxia teahouse mistress, graceful mature beauty with willow-leaf brows, low chignon with emerald-jade tassel hairpin, deep-slate-cyan and antique-gold silk hanfu with misty-blue shawl, holding an embroidered round silk tuanshan fan, full-body head-to-toe pose, isolated on #FFFFFF, 8k UHD`
- **战斗立绘 (`qin_shuyu_combat.webp`)**：`Same poised mistress Qin Shuyu sweeping her silk round fan to launch shimmering silver frost-needles and swirling misty water ribbons, graceful lethal elegance, full-body pose, isolated on #FFFFFF, 8k UHD`
- **双修立绘 (`qin_shuyu_dual.webp`)**：`Same mature beauty Qin Shuyu seated gracefully in sheer misty-cyan and pearl-white silk robes, emerald hairpin dangling beside loose wavy hair, warm knowing affectionate gaze with soft blush, curling tea-mist and pale-blue spirit wisps around her, full-body seated pose, isolated on #FFFFFF, 8k UHD`
- **核心 6 表情 (`qin_shuyu_expr.webp`)**：`Exact 3x2 grid sheet of Qin Shuyu against warm tea-mist dusk bokeh, top: (1) calm poised neutral, (2) warm knowing smile, (3) delicate shy blush; bottom: (4) discreet worried frown, (5) cold warning displeasure, (6) startled slight gasp; NO borders, NO text, 8k UHD`
- **进阶 6 表情 (`qin_shuyu_expr_extra.webp`)**：`Exact 3x2 grid sheet of Qin Shuyu against warm tea-mist dusk bokeh, top: (1) deeply trusting tender gaze, (2) sly gossipy amused smile, (3) icy sharp negotiation stare; bottom: (4) quiet hidden sorrow, (5) wine-flushed languid charm, (6) softly moved misty eyes; NO borders, NO text, 8k UHD`
- **登场视频 (`videos/qin_shuyu_intro.mp4`, 8s)**：`Cinematic 8-second photorealistic Xianxia shot, on a moonlit sea-cliff teahouse balcony, the deep-cyan robed mistress slowly lowers a round silk fan from her lips, revealing a warm perceptive smile as fragrant tea steam drifts past, 24fps`
- **双修循环视频 (`videos/qin_shuyu_dual.mp4`, 8s)**：`Seamless 8-second loopable romantic Xianxia shot, gentle moonlit sea-mist and pale-gold spirit wisps swirl slowly around the graceful cyan-robed teahouse mistress seated in serene stillness, 24fps`

#### 10. 容昭华（沧溟蜃楼 · 珍宝阁首席拍卖官）
- **文件清单**：`rong_zhaohua.webp` / `rong_zhaohua_combat.webp` / `rong_zhaohua_dual.webp` / `rong_zhaohua_expr.webp` / `rong_zhaohua_expr_extra.webp` / `videos/rong_zhaohua_intro.mp4` / `videos/rong_zhaohua_dual.mp4`
- **主立绘**：`Commanding 26-year-old Chinese Xianxia chief auctioneer lady, haughty aristocratic beauty with upturned eyes, high bun with amethyst-gold ornaments and crystal drop earrings, royal-purple and spun-gold jacquard silk robe with sculpted high collar, holding a purple-jade and gold auction gavel, full-body head-to-toe pose, isolated on #FFFFFF, 8k UHD`
- **战斗立绘 (`rong_zhaohua_combat.webp`)**：`Same commanding lady Rong Zhaohua raising her purple-jade gavel high to summon golden-purple treasure light seals and floating spirit-artifact phantoms around her, regal overpowering stance, full-body pose, isolated on #FFFFFF, 8k UHD`
- **双修立绘 (`rong_zhaohua_dual.webp`)**：`Same aristocratic beauty Rong Zhaohua seated gracefully, high collar loosened into flowing sheer amethyst-violet and gold silk robes, crystal earrings catching warm light, rare softened shy-proud gaze, purple-gold spiritual aura floating gently, full-body seated pose, isolated on #FFFFFF, 8k UHD`
- **核心 6 表情 (`rong_zhaohua_expr.webp`)**：`Exact 3x2 grid sheet of Rong Zhaohua against purple-gold bokeh, top: (1) aloof regal neutral, (2) confident triumphant smirk, (3) caught-off-guard blush; bottom: (4) calculating worried frown, (5) glacial disdainful anger, (6) surprised wide eyes; NO borders, NO text, 8k UHD`
- **进阶 6 表情 (`rong_zhaohua_expr_extra.webp`)**：`Exact 3x2 grid sheet of Rong Zhaohua against purple-gold bokeh, top: (1) admiring rare-treasure tender gaze, (2) dazzling aristocratic laugh, (3) ruthless auction-hammer focus; bottom: (4) fatigued composed sigh, (5) proud tsundere blush, (6) touched softened eyes; NO borders, NO text, 8k UHD`
- **登场视频 (`videos/rong_zhaohua_intro.mp4`, 8s)**：`Cinematic 8-second photorealistic Xianxia shot, inside a grand golden auction hall, the royal-purple robed auctioneer gracefully taps a purple-jade gavel onto a glowing pedestal, sending a ripple of golden light outward as she gives a haughty triumphant smirk, 24fps`
- **双修循环视频 (`videos/rong_zhaohua_dual.mp4`, 8s)**：`Seamless 8-second loopable romantic Xianxia shot, shimmering amethyst-purple and gold spiritual ribbons orbit gracefully around the regal auctioneer lady seated in serene candlelight, 24fps`

---

### 【魔教 / 邪道势力 · 5 位】

#### 11. 慕容绯（绯月魔宫 · 魔宫圣女）
- **文件清单**：`murong_fei.webp` / `murong_fei_combat.webp` / `murong_fei_dual.webp` / `murong_fei_expr.webp` / `murong_fei_expr_extra.webp` / `videos/murong_fei_intro.mp4` / `videos/murong_fei_dual.mp4`
- **主立绘**：`Bewitching 21-year-old Chinese Xianxia demonic saintess, exotic-tinged beauty with fox-like eyes, crimson lips, wavy half-down hair with silver forehead chain and tiny bells, crimson-scarlet and dark-gold translucent gauze dress with silver waist chains, crimson moonfire wisps on fingertips, full-body head-to-toe pose, isolated on #FFFFFF, 8k UHD`
- **战斗立绘 (`murong_fei_combat.webp`)**：`Same bewitching saintess Murong Fei leaping gracefully mid-air unleashing twin crescent blades of blazing crimson blood-moonfire, flowing scarlet gauze and silver chains swirling dramatically, full-body pose, isolated on #FFFFFF, 8k UHD`
- **双修立绘 (`murong_fei_dual.webp`)**：`Same bewitching saintess Murong Fei seated gracefully in flowing sheer crimson-rose and dark-gold silk robes, silver forehead chain glinting softly, tsundere shy-affectionate blush glancing up through long lashes, crimson-pink moonfire petals orbiting her, full-body seated pose, isolated on #FFFFFF, 8k UHD`
- **核心 6 表情 (`murong_fei_expr.webp`)**：`Exact 3x2 grid sheet of Murong Fei against crimson-black moonlight bokeh, top: (1) teasing aloof neutral, (2) mischievous enchanting smile, (3) tsundere flustered deep blush; bottom: (4) vulnerable worried eyes, (5) fierce venomous glare, (6) startled wide eyes; NO borders, NO text, 8k UHD`
- **进阶 6 表情 (`murong_fei_expr_extra.webp`)**：`Exact 3x2 grid sheet of Murong Fei against crimson-black bokeh, top: (1) fierce possessive tender gaze, (2) delighted playful grin, (3) lethal blood-moon battle frenzy; bottom: (4) wounded fragile pained look, (5) tipsy seductive pout, (6) stunned teary-eyed vulnerability; NO borders, NO text, 8k UHD`
- **登场视频 (`videos/murong_fei_intro.mp4`, 8s)**：`Cinematic 8-second photorealistic Xianxia shot, under a giant blood-red moon in a dark palace, the crimson-gauze dressed demonic saintess twirls gracefully as crimson moonfire sparks dance from her fingertips, turning with a mischievous enchanting smirk, 24fps`
- **双修循环视频 (`videos/murong_fei_dual.mp4`, 8s)**：`Seamless 8-second loopable romantic Xianxia shot, glowing crimson-rose moonfire petals and silver starlight wisps spiral softly around the scarlet-robed demonic saintess seated with a tender shy smile, 24fps`

#### 12. 姬玄音（血煞魔教 · 右护法）
- **文件清单**：`ji_xuanyin.webp` / `ji_xuanyin_combat.webp` / `ji_xuanyin_dual.webp` / `ji_xuanyin_expr.webp` / `ji_xuanyin_expr_extra.webp` / `videos/ji_xuanyin_intro.mp4` / `videos/ji_xuanyin_dual.mp4`
- **主立绘**：`Formidable 26-year-old Chinese Xianxia dark demonic protector woman, cold lethal beauty with pale porcelain skin and crimson cinnabar rune between eyebrows, dark-gold crown ornament, pitch-black and blood-crimson embroidered martial robe, holding a dark-crimson cursed blade, full-body head-to-toe pose, isolated on #FFFFFF, 8k UHD`
- **战斗立绘 (`ji_xuanyin_combat.webp`)**：`Same lethal protector Ji Xuanyin sweeping her dark-crimson blade through a swirling vortex of black-red blood-lotus sword aura, icy ruthless gaze, billowing obsidian robe, full-body pose, isolated on #FFFFFF, 8k UHD`
- **双修立绘 (`ji_xuanyin_dual.webp`)**：`Same cold beauty Ji Xuanyin seated upright in meditation, dark-gold crown removed so long straight black hair cascades over obsidian-and-crimson silk inner robes, cinnabar forehead rune glowing softly, rare unguarded calm gaze with faint blush, dark-gold and crimson spiritual rings orbiting her, full-body seated pose, isolated on #FFFFFF, 8k UHD`
- **核心 6 表情 (`ji_xuanyin_expr.webp`)**：`Exact 3x2 grid sheet of Ji Xuanyin against obsidian-crimson bokeh, top: (1) ruthless impassive neutral, (2) faint dangerous smirk, (3) reluctant subtle blush; bottom: (4) brooding worried eyes, (5) terrifying murderous glare, (6) rare startled shock; NO borders, NO text, 8k UHD`
- **进阶 6 表情 (`ji_xuanyin_expr_extra.webp`)**：`Exact 3x2 grid sheet of Ji Xuanyin against obsidian-crimson bokeh, top: (1) fiercely loyal intense gaze toward an equal, (2) cold approving slight nod-smile, (3) unstoppable blood-aura focus; bottom: (4) bleeding stoic endurance, (5) rare softened vulnerability, (6) silent stunned disbelief; NO borders, NO text, 8k UHD`
- **登场视频 (`videos/ji_xuanyin_intro.mp4`, 8s)**：`Cinematic 8-second photorealistic Xianxia shot, beside a freezing dark abyss waterfall with crackling violet lightning, the black-and-crimson robed dark protector slowly raises her crimson blade, her cold eyes locking onto camera as blood-red mist swirls past, 24fps`
- **双修循环视频 (`videos/ji_xuanyin_dual.mp4`, 8s)**：`Seamless 8-second loopable romantic Xianxia shot, deep crimson and pale-gold spiritual energy rings rotate solemnly around the dark-robed demonic protector seated in rare tranquil stillness, 24fps`

#### 13. 曲幽昙（万毒幽谷 · 小妖女）
- **文件清单**：`qu_youtan.webp` / `qu_youtan_combat.webp` / `qu_youtan_dual.webp` / `qu_youtan_expr.webp` / `qu_youtan_expr_extra.webp` / `videos/qu_youtan_intro.mp4` / `videos/qu_youtan_dual.mp4`
- **主立绘**：`Enchanting eerie 18-year-old Chinese Xianxia poison-master girl, petite doll-like beauty with enigmatic sweet smile, double braided rings with silver butterfly hairpins, deep-violet and ink-black silk short-tiered hanfu embroidered with silver moths, luminous purple butterfly on fingertip, full-body head-to-toe pose, isolated on #FFFFFF, 8k UHD`
- **战斗立绘 (`qu_youtan_combat.webp`)**：`Same petite poison-master girl Qu Youtan summoning a dazzling storm of glowing spectral violet poison butterflies and amethyst mist swirling from her wide sleeves, eerie delighted smile, full-body pose, isolated on #FFFFFF, 8k UHD`
- **双修立绘 (`qu_youtan_dual.webp`)**：`Same petite beauty Qu Youtan seated gracefully atop a glowing violet lotus cushion, silver bells twinkling in loosened braids, wearing sheer amethyst-purple and ink-black silk robes, clinging affectionate sweet smile with rosy blush, glowing purple butterflies orbiting gently, full-body seated pose, isolated on #FFFFFF, 8k UHD`
- **核心 6 表情 (`qu_youtan_expr.webp`)**：`Exact 3x2 grid sheet of Qu Youtan against shadowy amethyst mist bokeh, top: (1) enigmatic neutral, (2) sweetly eerie giggling smile, (3) obsessive blushing glance; bottom: (4) sulky worried pout, (5) chilling yandere dark anger, (6) delighted wide-eyed surprise; NO borders, NO text, 8k UHD`
- **进阶 6 表情 (`qu_youtan_expr_extra.webp`)**：`Exact 3x2 grid sheet of Qu Youtan against amethyst mist bokeh, top: (1) intensely infatuated sweet gaze, (2) innocent deceptive head-tilt smile, (3) sinister poison-brewing glee; bottom: (4) pitiful teary pout, (5) flushed breathless shyness, (6) genuinely touched soft smile; NO borders, NO text, 8k UHD`
- **登场视频 (`videos/qu_youtan_intro.mp4`, 8s)**：`Cinematic 8-second photorealistic Xianxia shot, at a crimson-lit altar surrounded by glowing purple lotuses, the violet-dressed girl gently blows a glowing spectral purple butterfly off her fingertip toward camera, smiling sweetly with eerie charm, 24fps`
- **双修循环视频 (`videos/qu_youtan_dual.mp4`, 8s)**：`Seamless 8-second loopable romantic Xianxia shot, dozens of luminous translucent violet spirit butterflies flutter in slow glowing spirals around the violet-robed maiden seated serenely, 24fps`

#### 14. 楚寒衣（幽冥暗阁 · 首席女杀手）
- **文件清单**：`chu_hanyi.webp` / `chu_hanyi_combat.webp` / `chu_hanyi_dual.webp` / `chu_hanyi_expr.webp` / `chu_hanyi_expr_extra.webp` / `videos/chu_hanyi_intro.mp4` / `videos/chu_hanyi_dual.mp4`
- **主立绘**：`Sleek 23-year-old Chinese Xianxia shadow assassin woman, slender razor-sharp beauty, guarded nocturnal eyes, black hair tied back with cold-silver pin, tailored midnight-indigo and charcoal stealth outfit with silver chain accents and high collar, gripping twin silver assassin daggers, full-body head-to-toe pose, isolated on #FFFFFF, 8k UHD`
- **战斗立绘 (`chu_hanyi_combat.webp`)**：`Same shadow assassin Chu Hanyi darting forward in a low agile shadow-strike lunge, twin silver daggers trailing icy indigo shadow-blades and silver chain arcs, lethal precision, full-body pose, isolated on #FFFFFF, 8k UHD`
- **双修立绘 (`chu_hanyi_dual.webp`)**：`Same sleek beauty Chu Hanyi seated quietly in rare unarmored state, high collar open into flowing sheer midnight-indigo and silver-trimmed silk robes, hair down softly, guarded eyes melted into a quiet trusting gaze with faint blush, pale silver-blue moonlight wisps around her, full-body seated pose, isolated on #FFFFFF, 8k UHD`
- **核心 6 表情 (`chu_hanyi_expr.webp`)**：`Exact 3x2 grid sheet of Chu Hanyi against dark moonlit slate bokeh, top: (1) stoic vigilant neutral, (2) barely perceptible soft smile, (3) guarded faint blush; bottom: (4) tense worried eyes, (5) cold lethal murderous glare, (6) alert startled widening of eyes; NO borders, NO text, 8k UHD`
- **进阶 6 表情 (`chu_hanyi_expr_extra.webp`)**：`Exact 3x2 grid sheet of Chu Hanyi against dark moonlit slate bokeh, top: (1) silent unwavering devotion gaze, (2) rare genuine soft smile, (3) cold assassin lock-on; bottom: (4) wounded grimace suppressing pain, (5) shyly averted embarrassed blush, (6) quiet misty-eyed relief; NO borders, NO text, 8k UHD`
- **登场视频 (`videos/chu_hanyi_intro.mp4`, 8s)**：`Cinematic 8-second photorealistic Xianxia shot, on a shadowy moonlit rooftop above a lantern night market, the midnight-indigo clad assassin steps silently out of shadow, twin silver daggers glinting briefly as moonlight illuminates her cold sharp eyes, 24fps`
- **双修循环视频 (`videos/chu_hanyi_dual.mp4`, 8s)**：`Seamless 8-second loopable romantic Xianxia shot, soft silvery-indigo moonlight wisps and floating mist drift tranquilly around the slender indigo-robed assassin seated in rare peaceful meditation, 24fps`

#### 15. 商灼华（绯月魔宫 · 太上魔尊 / 可拜魔师）
- **文件清单**：`shang_zhuohua.webp` / `shang_zhuohua_combat.webp` / `shang_zhuohua_dual.webp` / `shang_zhuohua_expr.webp` / `shang_zhuohua_expr_extra.webp` / `videos/shang_zhuohua_intro.mp4` / `videos/shang_zhuohua_dual.mp4`
- **主立绘**：`Supreme 29-year-old Chinese Xianxia empress demon sovereign woman, devastatingly regal mature beauty with imperious phoenix eyes, ornate black-gold phoenix diadem, extravagant floor-sweeping obsidian-black, deep-crimson, and burnished-gold phoenix-embroidered imperial robe, crimson-gold phoenix flame hovering above her hand, full-body head-to-toe pose, isolated on #FFFFFF, 8k UHD`
- **战斗立绘 (`shang_zhuohua_combat.webp`)**：`Same supreme demon sovereign Shang Zhuohua floating majestically mid-air as a colossal crimson-and-gold primordial phoenix phantom blazes behind her, wide imperial sleeves billowing in swirling infernal starlight, full-body pose, isolated on #FFFFFF, 8k UHD`
- **双修立绘 (`shang_zhuohua_dual.webp`)**：`Same devastatingly regal beauty Shang Zhuohua seated languidly upon an invisible crimson-gold aura lotus, heavy phoenix crown set aside with glossy black hair cascading over flowing sheer crimson-and-black gold-embroidered silk robes, alluring commanding yet deeply affectionate gaze, warm golden phoenix embers orbiting slowly, full-body seated pose, isolated on #FFFFFF, 8k UHD`
- **核心 6 表情 (`shang_zhuohua_expr.webp`)**：`Exact 3x2 grid sheet of Shang Zhuohua against crimson-gold embers bokeh, top: (1) supreme commanding neutral, (2) alluring amused smile, (3) rare softened blush; bottom: (4) deep pensive worried gaze, (5) overwhelming imperial wrath, (6) intrigued surprised eyes; NO borders, NO text, 8k UHD`
- **进阶 6 表情 (`shang_zhuohua_expr_extra.webp`)**：`Exact 3x2 grid sheet of Shang Zhuohua against crimson-gold embers bokeh, top: (1) intoxicating sovereign affection gaze, (2) victorious regal laugh, (3) world-crushing demon-empress dominance; bottom: (4) ancient burdened melancholy, (5) flushed languid allure, (6) deeply moved proud smile; NO borders, NO text, 8k UHD`
- **登场视频 (`videos/shang_zhuohua_intro.mp4`, 8s)**：`Cinematic 8-second photorealistic Xianxia shot, inside a colossal obsidian throne hall bathed in blood-moon light, the black-gold phoenix-crowned empress sovereign raises one slender hand as golden-crimson phoenix fire ignites in her palm, looking down with irresistible majesty, 24fps`
- **双修循环视频 (`videos/shang_zhuohua_dual.mp4`, 8s)**：`Seamless 8-second loopable romantic Xianxia shot, majestic golden-crimson phoenix embers and dark-gold celestial ribbons spiral slowly around the breathtaking crimson-and-black robed demon empress seated in serene power, 24fps`

---

## 四、6 位具名男性 / 长老 NPC 独立定制立绘与表情（告别复用）

存放目录：`public/assets/games/wendao-hongchen/`（每个具名 NPC 均拥有独立 `2:3` 纯白底全身立绘 + `3:2` 6 格表情差分）。

1. **`taisu_zhenren.webp` + `taisu_zhenren_expr.webp`（太素真人 · 太素观星阁阁主）**
   - **全身**：70 岁威严仙风道骨老祖，长须银白、双眸如星辰深邃，玄金紫微道冠，月白鎏金八卦仙袍，执雪白玉柄拂尘。
   - **Prompt**：`Full-body portrait of a venerable 70-year-old Chinese Xianxia Taoist sect grandmaster, long flowing silver beard, deep wise starry eyes, gold-and-white jade crown, opulent ivory-white and gold Bagua-embroidered grandmaster robes, holding a jade-handled horsehair whisk, head-to-toe standing pose, isolated on #FFFFFF, 8k UHD`
   - **表情**：`Exact 3x2 grid sheet of grandmaster Taisu Zhenren: calm sage neutral, benevolent approving smile, slight wry amusement, grave sect-crisis worry, thunderous elder wrath, startled realization; NO borders, NO text, 8k UHD`

2. **`gu_changfeng.webp` + `gu_changfeng_expr.webp`（顾长风 · 司天星台执事长老）**
   - **全身**：48 岁精明干练长老，短须整齐、目光如炬，深青金纹执事道袍，腰悬太素青铜令牌，手持悬赏玉简。
   - **Prompt**：`Full-body portrait of a sharp-eyed 48-year-old Chinese Xianxia sect steward elder, neatly trimmed beard, perceptive gaze, deep-teal and antique-gold embroidered steward robes with bronze sect badge, holding an inscribed jade slip, head-to-toe pose, isolated on #FFFFFF, 8k UHD`

3. **`lu_hanzhou.webp` + `lu_hanzhou_expr.webp`（陆寒舟 · 剑雪峰内门天骄）**
   - **全身**：22 岁高傲冷峻青年剑修，剑眉星目、下颌线条锋利，冷银高冠束发，青白凌厉剑袍，抱剑冷睨。
   - **Prompt**：`Full-body portrait of a proud 22-year-old Chinese Xianxia male inner-sect sword prodigy, chiseled sharp features, cold arrogant gaze, silver hair crown, slate-blue and crisp-white martial sword robes, arms folded holding a sheathed silver sword, head-to-toe pose, isolated on #FFFFFF, 8k UHD`

4. **`pei_lie.webp` + `pei_lie_expr.webp`（裴烈 · 烬火锻庭少庭主 / 裴疏影之兄）**
   - **全身**：26 岁豪迈狂放炼器猛男武痴，小麦色健康肤色、爽朗浓眉、束发赤金额带，赤铜黑甲无袖锻袍露出健硕臂膀，肩扛巨型赤炎锻锤/重剑。
   - **Prompt**：`Full-body portrait of a boisterous heroic 26-year-old Chinese Xianxia male forge-sect warrior, athletic tanned build, bold brows, crimson headband, sleeveless obsidian-and-bronze armor tunic with leather bracers, resting a massive ornate warhammer on his shoulder, head-to-toe pose, isolated on #FFFFFF, 8k UHD`

5. **`xiao_chen.webp` + `xiao_chen_expr.webp`（萧沉 · 沧溟蜃楼大长老首徒 / 宿敌反派）**
   - **全身**：25 岁阴鸷俊美笑面虎反派，狭长丹凤眼带假笑、暗紫鎏金锦袍配苍白玉面，指尖把玩一枚暗藏毒芒的幽蓝蜃珠。
   - **Prompt**：`Full-body portrait of a sinister handsome 25-year-old Chinese Xianxia scheming rival young master, pale refined face with narrow calculating eyes and fake polite smirk, opulent dark-violet and gold brocade robes with silver fur trim, rolling a glowing dark-blue mirage pearl in his fingers, head-to-toe pose, isolated on #FFFFFF, 8k UHD`

6. **`mo_xuanzi.webp` + `mo_xuanzi_expr.webp`（墨玄子 · 幽微斋游方卦师）**
   - **全身**：42 岁神秘莫测游方奇人，微留胡茬、眼角带沧桑笑意，灰褐云纹游道宽袍配斗笠垂纱挂背，手持三枚悬浮铜钱与龟甲卦盘。
   - **Prompt**：`Full-body portrait of an enigmatic 42-year-old Chinese Xianxia wandering diviner, light stubble, knowing mysterious half-smile, weathered charcoal-brown cloud-patterned Taoist cloak with bamboo hat slung on back, floating ancient bronze coins above a tortoise-shell divination plate, head-to-toe pose, isolated on #FFFFFF, 8k UHD`

*(注：另保留 `npc_sect_female.webp` 与 `npc_merchant.webp` 作为路人弟子与普通小贩兜底，提示词沿用标准纯白底全身规范。)*

---

## 五、45 套全员高定换装立绘（15 位女主 × 3 套不同服饰，纯白底 `2:3` 全身）

存放目录：`public/assets/games/wendao-hongchen/`

每位女主在**本体立绘 + 战斗装 + 双修装**之外，额外配置 **3 套独立换装**（均以对应角色主立绘锁定同一张脸，纯白底 `#FFFFFF` 从头到脚完整全身照）：
- `*_outfit_festival.webp`：**盛会华服 / 夜市微服**（灯会、游园、雅集庆典换装）
- `*_outfit_bond.webp`：**仙婚红妆 / 道侣大典嫁衣**（山海誓约结契专属重工礼服）
- `*_outfit_casual.webp`：**洞府常服 / 秘境轻装**（洞府闲居、温泉夜话或私下出行换装）

### 【正道仙门 · 6 位（18 套）】
1. **沈砚秋**
   - `shen_yanqiu_outfit_festival.webp`（星夜华服）：午夜蓝银星纹广袖华服、银纱披肩，手提雕花白玉星灯。
   - `shen_yanqiu_outfit_bond.webp`（红尘仙婚）：雪白正红双色金凤仙婚嫁衣，戴玉凤冠，罕见温柔微红脸颊。
   - `shen_yanqiu_outfit_casual.webp`（洞府常服）：素白浅灰棉麻真丝交领常服，长发仅以一根简单木簪松松挽起，不佩剑。
2. **姜知微**
   - `jiang_zhiwei_outfit_festival.webp`（荷灯盛装）：粉荷玉白渐层礼裙配金莲刺绣，双手轻捧发光粉荷花灯。
   - `jiang_zhiwei_outfit_bond.webp`（药香仙婚）：正红配翠玉金丝百花凤纹婚服，珠翠步摇，笑眼弯弯。
   - `jiang_zhiwei_outfit_casual.webp`（药圃常服）：鹅黄淡绿轻便采药短衫长裙，腰间系可爱碎花布围裙与小草药袋。
3. **裴疏影**
   - `pei_shuying_outfit_festival.webp`（炽焰盛装）：卸去重甲，改穿赤金红纱英气猎装礼裙，配鎏金发冠。
   - `pei_shuying_outfit_bond.webp`（铁血红妆）：暗红鎏金将军婚服配红金凤冠，英气中带着难得柔情。
   - `pei_shuying_outfit_casual.webp`（练功私服）：利落玄红短袖练功劲装，手缠白色布带，高马尾干练清爽。
4. **云清洛**
   - `yun_qingluo_outfit_festival.webp`（星灯祭服）：银蓝渐层透明星纱礼裙，发间点缀细碎星辰发饰，手持玉如意。
   - `yun_qingluo_outfit_bond.webp`（星穹仙婚）：月白银星拖尾神女大婚袍，银月珍珠凤冠，神圣绝美。
   - `yun_qingluo_outfit_casual.webp`（观星便服）：淡紫素净纱裙披薄烟披帛，赤足立于白纱裙摆边。
5. **温清辞**
   - `wen_qingci_outfit_festival.webp`（诗会雅服）：青瓷色刺绣宋制褙子长裙，手持折扇与精致香囊。
   - `wen_qingci_outfit_bond.webp`（书香仙婚）：大红织金兰花纹样古风嫁衣，端庄温婉金步摇。
   - `wen_qingci_outfit_casual.webp`（藏经私服）：素雅月白棉丝居家交领长裙，肩披浅灰羊绒小披肩。
6. **南宫青檀**
   - `nangong_qingtan_outfit_festival.webp`（仙宗大典服）：白金织锦广袖礼服配玉带，仙气飘飘尽显一宗丹圣气度。
   - `nangong_qingtan_outfit_bond.webp`（丹圣红妆）：绛红鎏金仙鹤纹重工凤袍，玉莲金凤冠，雍容绝伦。
   - `nangong_qingtan_outfit_casual.webp`（雪谷常服）：象牙白素面真丝居家袍，长发披肩仅用玉簪轻束。

### 【中立江湖 · 4 位（12 套）】
7. **谢扶光**
   - `xie_fuguang_outfit_festival.webp`（蜃楼夜宴服）：孔雀蓝金丝刺绣露肩华服，更显明艳富贵风情。
   - `xie_fuguang_outfit_bond.webp`（双星仙婚）：正红丝绒重工金线双凤婚服，珍珠流苏凤冠，执红丝团扇。
   - `xie_fuguang_outfit_casual.webp`（阁主便服）：酒红轻纱慵懒丝绸常服，披半透明金边薄纱外套。
8. **苏晚星**
   - `su_wanxing_outfit_festival.webp`（机巧灯会服）：青蓝红撞色俏皮灯会短裙，头戴发光小星灯发饰。
   - `su_wanxing_outfit_bond.webp`（星巧仙婚）：明艳正红配金铜星纹娇俏凤冠霞帔，羞涩甜笑。
   - `su_wanxing_outfit_casual.webp`（工坊常服）：清爽浅蓝短袖工装汉服裙，袖口挽起，鼻尖/手背略带微光灵粉。
9. **秦漱玉**
   - `qin_shuyu_outfit_festival.webp`（听潮夜宴服）：墨绿鎏金孔雀纹样旗袍风改良仙裙，风韵万千。
   - `qin_shuyu_outfit_bond.webp`（红尘仙婚）：枣红配金丝牡丹纹成熟优雅嫁衣，翡翠金步摇。
   - `qin_shuyu_outfit_casual.webp`（茶寮私服）：浅茶色软糯真丝交领长裙，微卷长发半披，温婉居家。
10. **容昭华**
    - `rong_zhaohua_outfit_festival.webp`（黑金盛典服）：黑紫重工亮片刺绣拖尾礼服，女王气场全开。
    - `rong_zhaohua_outfit_bond.webp`（皇室仙婚）：深红紫金御姐凤冠大婚袍，华贵逼人。
    - `rong_zhaohua_outfit_casual.webp`（私邸便服）：香槟金丝绸慵懒长裙，高领改为优雅 V 领披帛。

### 【魔教 / 邪道势力 · 5 位（15 套）】
11. **慕容绯**
    - `murong_fei_outfit_festival.webp`（夜市微服）：绯红俏皮冬裘绒领短裙，手里拿着一串晶莹冰糖葫芦。
    - `murong_fei_outfit_bond.webp`（血月合卺）：暗红黑金魔宫凤冠嫁衣，银铃额饰换作红宝石金步摇，妖冶动人。
    - `murong_fei_outfit_casual.webp`（魔宫私服）：桃红薄纱露肩小裙，赤足戴银铃脚链，慵懒魅惑。
12. **姬玄音**
    - `ji_xuanyin_outfit_festival.webp`（暗夜礼服）：黑金刺绣收腰高开叉长裙，冷艳御姐气场。
    - `ji_xuanyin_outfit_bond.webp`（血煞红妆）：黑底大红血莲金线嫁衣，朱砂魔印映衬冷白红妆，惊艳绝伦。
    - `ji_xuanyin_outfit_casual.webp`（寒潭常服）：深灰极简修身剑道常服，黑发高束，利落冷峻。
13. **曲幽昙**
    - `qu_youtan_outfit_festival.webp`（万毒花灯服）：紫粉渐层苗疆银饰小裙，手提紫色琉璃小宫灯。
    - `qu_youtan_outfit_bond.webp`（幽谷嫁衣）：紫红双色银蝶金凤嫁衣，病娇甜美又带着占有欲笑意。
    - `qu_youtan_outfit_casual.webp`（药谷常服）：淡藕荷紫轻便短袄长裙，双丫髻配紫纱蝴蝶结。
14. **楚寒衣**
    - `chu_hanyi_outfit_festival.webp`（隐市便装）：深蓝带帽斗篷配精致刺绣内裙，神秘冷艳。
    - `chu_hanyi_outfit_bond.webp`（暗阁仙婚）：卸下所有暗器，换上素红银纹清冷嫁衣，罕见柔情。
    - `chu_hanyi_outfit_casual.webp`（夜歇常服）：纯黑暗纹宽松真丝常服，长发自然披散。
15. **商灼华**
    - `shang_zhuohua_outfit_festival.webp`（魔尊夜宴服）：酒红天鹅绒配黑金披风晚礼仙袍，魅惑众生。
    - `shang_zhuohua_outfit_bond.webp`（帝尊合道）：黑金赤凰帝王婚袍，九凤紫金冠，绝世倾城。
    - `shang_zhuohua_outfit_casual.webp`（寝殿常服）：暗绯色丝绸宽大浴袍式仙裙，黑发如瀑，慵懒霸气。

> **Prompt 生成统一写法**：以各角色主立绘作为人脸参考（`--cref` / 图生图），套用通用纯白底全身后缀，仅替换上述服饰关键词即可确保换装不换脸。

---

## 六、22 张横屏场景图 + 22 段 8–10 秒无缝场景动态视频

所有场景**同时配备静态高清图（`bg_<id>.webp`）与 8–10 秒无缝循环视频（`videos/bg_<id>.mp4`）**，画面内**严禁出现人物**，确保无论是在大殿交互还是战斗背景中都能呈现电影级动态世界。

### 1. 太素观星阁（6 殿）
- **`bg_taisu_terrace.webp` + `videos/bg_taisu_terrace.mp4`（太素星台）**：
  - 视频 Prompt（8–10s）：`Seamless 8s loopable cinematic Xianxia environment, colossal golden-bronze armillary sphere slowly rotates above a cloud-sea marble terrace, misty clouds drift past hanging amber lanterns, twinkling starry indigo sky, steady tripod shot, NO people, 24fps`
- **`bg_taisu_main_hall.webp` + `videos/bg_taisu_main_hall.mp4`（太素大殿）**：
  - 视频 Prompt（8–10s）：`Seamless 8s loopable cinematic Xianxia interior, shafts of golden morning sunlight stream across soaring red-and-gold temple pillars, fragrant incense smoke curls gracefully from giant bronze tripods, golden dust motes float slowly, steady camera, NO people, 24fps`
- **`bg_herb_garden.webp` + `videos/bg_herb_garden.mp4`（百草悬圃）**：
  - 视频 Prompt（8–10s）：`Seamless 8s loopable cinematic Xianxia cliffside herb garden, cascading spring waterfall sparkles beside a white-jade pavilion, luminous green spirit herbs sway gently in soft breeze, golden fireflies and morning mist drift slowly, NO people, 24fps`
- **`bg_snow_sword_peak.webp` + `videos/bg_snow_sword_peak.mp4`（剑雪峰）**：
  - 视频 Prompt（8–10s）：`Seamless 8s loopable cinematic Xianxia snowy sword peak, gentle snowflakes drift silently past ancient frost-covered swords planted in snow, icy mountain mist flows slowly across sheer cliffs, steady camera, NO people, 24fps`
- **`bg_tianji_workshop.webp` + `videos/bg_tianji_workshop.mp4`（天机器阁）**：
  - 视频 Prompt（8–10s）：`Seamless 8s loopable cinematic Xianxia artificer workshop, suspended bronze gears and glowing cyan star-rune arrays rotate smoothly above a spirit-crystal workbench, warm sparks float gently, NO people, 24fps`
- **`bg_battle_arena.webp` + `videos/bg_battle_arena.mp4`（演武场）**：
  - 视频 Prompt（8–10s）：`Seamless 8s loopable cinematic Xianxia floating stone dueling arena, four rune-carved stone pillars pulse rhythmically with azure-gold spiritual light, clouds sweep past beneath the dragon-carved platform under a starry sky, NO people, 24fps`

### 2. 沧溟蜃楼（3 处）
- **`bg_mirage_market.webp` + `videos/bg_mirage_market.mp4`（云崖夜市）**：
  - 视频 Prompt（8–10s）：`Seamless 8s loopable cinematic Xianxia cliffside night market, thousands of glowing amber and vermilion paper lanterns sway gently in night breeze, sky lanterns rise slowly into the deep blue night sky above canyon mist, NO people, 24fps`
- **`bg_mirage_treasure_hall.webp` + `videos/bg_mirage_treasure_hall.mp4`（蜃楼珍宝阁）**：
  - 视频 Prompt（8–10s）：`Seamless 8s loopable cinematic Xianxia grand auction hall, glowing jade artifacts float and rotate slowly inside illuminated crystal pedestals, warm golden chandelier light shimmers softly on crimson silk drapes, NO people, 24fps`
- **`bg_tingchao_teahouse.webp` + `videos/bg_tingchao_teahouse.mp4`（听潮茶寮）**：
  - 视频 Prompt（8–10s）：`Seamless 8s loopable cinematic Xianxia cliffside teahouse, soft wisps of hot tea steam rise from a celadon teapot as sheer cyan silk curtains billow gently in moonlit sea mist, distant waves shimmer softly, NO people, 24fps`

### 3. 烬火锻庭（2 殿）
- **`bg_jinhuo_forge_hall.webp` + `videos/bg_jinhuo_forge_hall.mp4`（赤炎锻魂殿）**：
  - 视频 Prompt（8–10s）：`Seamless 8s loopable cinematic Xianxia volcanic forge hall, molten lava flows slowly in stone channels beneath iron bridges, golden earthfire flickers inside a giant bronze furnace as bright ember sparks drift upward, NO people, 24fps`
- **`bg_bailian_sword_stage.webp` + `videos/bg_bailian_sword_stage.mp4`（百炼试剑台）**：
  - 视频 Prompt（8–10s）：`Seamless 8s loopable cinematic Xianxia suspended volcanic sword stage, fiery sunset clouds drift past massive iron chains and red-rock cliffs while warm magma glow shimmers from the abyss below, NO people, 24fps`

### 4. 幽微斋（2 殿）
- **`bg_youwei_star_pavilion.webp` + `videos/bg_youwei_star_pavilion.mp4`（观星秘阁）**：
  - 视频 Prompt（8–10s）：`Seamless 8s loopable cinematic Xianxia stargazing pavilion, the still mirror-water pool ripples gently reflecting the purple-and-silver Milky Way, floating luminous star-orbs hover softly in mist, NO people, 24fps`
- **`bg_moying_library.webp` + `videos/bg_moying_library.mp4`（墨影藏经楼）**：
  - 视频 Prompt（8–10s）：`Seamless 8s loopable cinematic Xianxia ancient scripture library, golden dust motes dance slowly in cool moonlight shafts cutting across towering bookshelves, warm candle flames flicker gently, NO people, 24fps`

### 5. 绯月魔宫（2 殿）
- **`bg_feiyue_main_hall.webp` + `videos/bg_feiyue_main_hall.mp4`（绯月大殿）**：
  - 视频 Prompt（8–10s）：`Seamless 8s loopable cinematic Xianxia demonic palace hall, crimson mist curls slowly across the polished black-jade floor beneath an enormous glowing blood-red full moon framed by dragon pillars, NO people, 24fps`
- **`bg_blood_moon_altar.webp` + `videos/bg_blood_moon_altar.mp4`（血月秘坛）**：
  - 视频 Prompt（8–10s）：`Seamless 8s loopable cinematic Xianxia sacrificial altar, concentric violet and scarlet rune rings pulse ominously on black stone, glowing purple lotuses sway gently beneath swirling dark blood-moon clouds, NO people, 24fps`

### 6. 九霄外域与特殊弹窗（7 处）
- **`bg_wild_cliff_slope.webp` + `videos/bg_wild_cliff_slope.mp4`（云崖荒坡）**：荒草在暮风中起伏，灰白雾气掠过残破界碑。
- **`bg_wild_bamboo_forest.webp` + `videos/bg_wild_bamboo_forest.mp4`（迷雾竹林）**：月光透入翠竹林，青幽狐火磷光在竹影银雾间游走。
- **`bg_wild_cold_abyss.webp` + `videos/bg_wild_cold_abyss.mp4`（寒潭秘境）**：黑玉瀑布倾泻入幽蓝灵潭，深渊上空紫电雷云隐隐闪烁。
- **`bg_wild_star_abyss.webp` + `videos/bg_wild_star_abyss.mp4`（九霄星渊）**：碎裂浮岛环绕金蓝星云漩涡缓缓旋转，天际电弧闪烁。
- **`bg_immortal_cave.webp` + `videos/bg_immortal_cave.mp4`（仙家洞府）**：玉石洞府内灵泉热气袅袅上升，顶部灵晶微光呼吸闪烁，暖灯摇曳。
- **`bg_tribulation_peak.webp` + `videos/bg_tribulation_peak.mp4`（九霄渡劫台）**：绝顶渡劫台上方黑紫劫云疯狂旋转翻涌，远方云层金紫天雷隐现蓄势。
- **`bg_secret_realm_ruin.webp` + `videos/bg_secret_realm_ruin.mp4`（星渊秘境遗迹）**：半倾颓的古殿柱廊间光尘飘浮，远处星阵传送门幽蓝能量旋涡慢转。

---

## 七、5 只灵宠 + 8 只妖兽 Boss（含纯白底立绘与 8–10s 登场/大招视频）

- **5 只灵宠（`1:1` 纯白底静态 `pet_*.webp` + `8s` 萌态循环视频 `videos/pet_*_idle.mp4`）**：
  - `pet_fox`（绒绒 · 青丘九尾火狐幼崽）、`pet_dragon`（玄雷 · 太古紫电幼蛟）、`pet_sparrow`（玄雀 · 星铜天机灵雀）、`pet_toad`（招财 · 鎏金三足金蟾）、`pet_star`（星宝 · 太古星魂幼体）。
  - *视频效果*：每只灵宠单独一条 8s 可爱待机微动视频（摇尾巴、吐小电弧、扇铜翅、吐金元宝光晕、星尘环绕）。
- **8 只妖兽与终极神兽 Boss（`1:1` 暗调电影图 + `8–10s` 霸气吼叫/大招视频 `videos/boss_*.mp4`）**：
  - `boss_star_dragon`（太古星渊苍龙）、`boss_celestial_phoenix`（赤霄涅槃火凰）、`monster_nine_tail_fox`（赤炎九尾狐）、`monster_abyss_beast`（玄冥黑蛟）、`monster_spirit_ape`（云雾灵猿王）、`monster_crimson_lotus`（血莲花妖）、`monster_thunder_roc`（九霄雷鹏）、`monster_bone_general`（玄甲白骨剑将）。
  - **Boss 必配高燃视频 Prompt 示例**：
    - `videos/boss_star_dragon_roar.mp4` (8s)：`Epic 8-second photorealistic Xianxia VFX shot, a colossal azure-gold Eastern dragon bursts through swirling starry storm clouds, scales gleaming, jaws opening in a sky-shaking roar as cyan-gold lightning erupts from its antlers, 24fps`
    - `videos/boss_celestial_phoenix_roar.mp4` (8s)：`Epic 8-second photorealistic Xianxia VFX shot, a colossal crimson-gold Nirvana Phoenix spreads blazing wings of solar fire across a dark sky, showering incandescent golden embers as it shrieks majestically, 24fps`

---

## 八、12 段主线高燃电影级过场视频（严格 `<=10s` 多机位分镜）

由于单段视频生成上限为 **10 秒**，所有核心主线大场面采用 **8–10 秒分镜切片（Shot A + Shot B）**，前端按顺序无缝连播，达到 16–20 秒院线大片级叙事张力：

1. **序章穿越 · 分镜 A (`videos/opening_transmigrate_1.mp4`, 9s)**：
   `Cinematic 9s Xianxia opening shot, camera sweeps rapidly upward through drifting sea of clouds along an ancient cliffside marble staircase toward the glowing golden bronze armillary disk atop Taisu Star Terrace, epic god rays, 24fps`
2. **序章穿越 · 分镜 B (`videos/opening_transmigrate_2.mp4`, 9s)**：
   `Cinematic 9s Xianxia shot, close-up of an ancient cracked jade star-disk suddenly igniting with golden constellation runes in mid-air, sending a shockwave of starlight across the night sky as a young cultivator silhouette gazes up, 24fps`
3. **炼气破筑基 / 结丹天劫 · 分镜 A (`videos/breakthrough_tribulation_1.mp4`, 8s)**：
   `Cinematic 8s Xianxia VFX shot, pitch-black apocalyptic storm clouds swirl violently into a massive vortex directly above a mountain tribulation altar, crackling purple-gold lightning arcs illuminating the stone runes, 24fps`
4. **破境天劫 · 分镜 B (`videos/breakthrough_tribulation_2.mp4`, 9s)**：
   `Cinematic 9s Xianxia VFX shot, a blinding colossal pillar of purple-gold heavenly lightning strikes down onto the summit altar, shattering into a magnificent golden shockwave of starlight petals clearing the storm clouds into dawn, 24fps`
5. **剑雪峰对决 (`videos/duel_snow_peak.mp4`, 10s)**：
   `Cinematic 10s Xianxia sword duel VFX shot, on a frozen mountain cliff amidst falling snow, swirling icy-blue sword-qi collides explosively with a dark crimson blade aura in slow motion, shattering snow and stone into sparkling mist, 24fps`
6. **沧溟夜市灯会大典 (`videos/festival_lanterns.mp4`, 10s)**：
   `Romantic 10s cinematic Xianxia shot, camera glides over a festive cliffside sea-market bathed in thousands of warm glowing lanterns as hundreds of golden sky lanterns ascend gracefully toward the Milky Way, 24fps`
7. **剑雪山海 · 红尘结契 · 分镜 A (`videos/dao_oath_snow_1.mp4`, 9s)**：
   `Romantic 9s cinematic Xianxia shot, slow-motion snow falls gently over a twilight mountain cliff as golden and rose-pink starlight ribbons descend from the heavens and intertwine into a luminous Taoist covenant seal, 24fps`
8. **剑雪山海 · 红尘结契 · 分镜 B (`videos/dao_oath_snow_2.mp4`, 9s)**：
   `Romantic 9s cinematic Xianxia wide shot, from behind, two silhouetted immortal figures in flowing white and crimson ceremonial robes stand side by side on the snowy peak overlooking an endless glowing sea of clouds, 24fps`
9. **血月秘坛激战 (`videos/blood_moon_clash.mp4`, 10s)**：
   `Dramatic 10s cinematic Xianxia shot, under an enormous blood-red moon, crimson magic seals and golden righteous sword-light clash across an obsidian sacrificial altar sending violet-gold sparks cascading into the chasm, 24fps`
10. **太古苍龙苏醒 · 分镜 A (`videos/star_dragon_awakening_1.mp4`, 9s)**：
    `Epic 9s cinematic Xianxia shot, a gigantic cosmic rift tears open across the starry sky of the Nine Heavens, blinding azure-gold nebula light pouring out as shattered stone islands tremble, 24fps`
11. **太古苍龙苏醒 · 分镜 B (`videos/star_dragon_awakening_2.mp4`, 10s)**：
    `Epic 10s cinematic Xianxia boss reveal, an immense azure-gold primordial Eastern dragon emerges coiling out of the cosmic rift amidst crackling cyan lightning and roaring shockwaves, 24fps`
12. **九霄飞升终局 (`videos/ending_ascension.mp4`, 10s)**：
    `Breathtaking 10s cinematic Xianxia finale shot, camera pulls back and upward as a radiant golden celestial star-gate opens high above the nine clouds, countless golden starlight streams ascending into eternal heaven, 24fps`

---

## 九、打包与自动化集成流程

1. **目录结构规范**：
   - 全部静态图片放入：`public/assets/games/wendao-hongchen/`
   - 全部 `.mp4` 视频放入：`public/assets/games/wendao-hongchen/videos/`
2. **图像去底与动态 WebP 合成**：
   ```bash
   python3 scripts/stitch-sprites.py
   bash scripts/optimize-assets.sh public/assets/games/wendao-hongchen
   ```
3. **代码扩展对接**：
   - 当全套新图与视频放齐后，通知我一键升级 `stitch-sprites.py`（批处理全部 15 位女主 + 6 位具名 NPC + 45 套换装），并在引擎中开启全场景视频背景（`bg_*.mp4`）与 15 位女主专属登场/双修视频调度。
4. **最终校验**：
   ```bash
   npm test && npm run build
   ```
