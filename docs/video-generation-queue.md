# 《问道红尘》过场视频 CG 生成提示词队列（4 个高光节点）

> **强制视觉规范**（对齐 `docs/wendao-hongchen-art-style.md` & `docs/decisions.md`）：
> - 全系列视频必须为 **真人古装仙侠电影级实拍 / 3D VFX CG 质感**（16:9 横屏，5~8 秒，24fps，无内置字幕/文字/水印）。
> - 严禁 2D 动漫、国漫厚涂或卡通渲染。
> - 生成后的 `.mp4` 文件直接放入 `public/assets/games/wendao-hongchen/videos/` 对应路径，**无需修改任何代码即可自动全屏播放**。

---

## 通用负面提示词（Negative Prompt，所有视频工具通用）

```text
anime, 2D animation, cartoon, donghua, 3D cel shading, digital painting, subtitles, Chinese text, English text, watermark, logo, UI overlay, distorted face, extra fingers, flickering clothes, low frame rate, blurry
```

---

## 视频 #01 · 太素星台 · 魂穿九霄（序章开场）

- **输出路径**：`public/assets/games/wendao-hongchen/videos/opening_transmigrate.mp4`
- **规格**：`16:9` 横屏 | `6~8 秒` | 推荐工具：Veo 3 / 可灵（图生视频）
- **参考图（重要）**：
  - **场景首帧参考图**：`public/assets/games/wendao-hongchen/bg_taisu_terrace.webp`
  - **人物参考图（可选尾帧出场）**：`public/assets/games/wendao-hongchen/shen_yanqiu.webp`（沈砚秋 · 听雪剑坪代执剑，素白剑袍）
  - *建议*：如果用图生视频，直接以 `bg_taisu_terrace.webp` 作首帧最稳，拍“云海星盘震颤 + 第一人称视角苏醒”；若希望最后 2 秒切到沈砚秋拔剑转头，则把 `shen_yanqiu.webp` 作为人物主体参考图传入。
- **英文提示词（Prompt · 推荐直接粘贴）**：
  > Photorealistic live-action Chinese xianxia epic movie opening shot, 16:9 widescreen cinema. Camera sweeps forward from a swirling sea of clouds toward a towering ancient white-jade stargazing terrace perched on a mountain cliff under a breathtaking Milky Way night sky. In the center, a colossal floating golden brass astrolabe slowly rotates and vibrates with glowing sapphire starlight runes, releasing drifting golden stardust and faint cyan mist. Dramatic volumetric moonlight, wind-blown silk banners, shot on ARRI Alexa 35mm anamorphic lens, 24fps film grain, smooth slow dolly-in camera movement, no text, no subtitles.
- **若加入沈砚秋压轴登场版（需传入 `shen_yanqiu.webp` 作人物参考）**：
  > Continuing smoothly to a medium close-up of the exact young East Asian swordswoman from the reference image (`shen_yanqiu.webp`), wearing the exact same pale ice-blue and white embroidered silk hanfu and silver hairpin, standing on the moonlit celestial terrace as silver snowflakes drift past; she slowly turns her head toward the camera with a calm, sharp gaze, her hand resting steadily on the jade hilt of her sword, cinematic shallow depth of field, 8K live-action drama cinematography.

---

## 视频 #02 · 九霄天劫 · 破境飞跃（筑基/大境界突破）

- **输出路径**：`public/assets/games/wendao-hongchen/videos/breakthrough_tribulation.mp4`
- **规格**：`16:9` 横屏 | `5~6 秒` | 推荐工具：Veo 3 / 可灵
- **参考图（重要）**：
  - **场景参考图**：`public/assets/games/wendao-hongchen/bg_taisu_terrace.webp`
  - **人物参考图**：本段推荐拍**纯震撼天地异象（无人脸特写，适配所有主角形象与任意护法）**；若想加入云清洛在旁护法背影/侧影，可传入 `public/assets/games/wendao-hongchen/yun_qingluo.webp`（云清洛 · 月银淡紫素纱）。
- **英文提示词（Prompt · 纯震撼天劫破境版）**：
  > Photorealistic live-action Chinese xianxia blockbuster VFX shot, 16:9 widescreen. Above an ancient cliffside celestial jade terrace at night, dark swirling storm clouds gather violently as a massive pillar of radiant sapphire-and-gold starlight erupts straight upward into the heavens. Vivid violet celestial lightning bolts strike down from the clouds, shattering cleanly against an expanding translucent golden star-runic barrier into thousands of glowing golden sparks and swirling shockwaves across the cloud sea. Dramatic low-angle crane-up camera motion, realistic lightning physics and atmospheric fog, IMAX cinema quality, no text, no subtitles.

---

## 视频 #03 · 剑雪山海 · 红尘结契（第 10 步决战前夜结契）

- **输出路径**：`public/assets/games/wendao-hongchen/videos/dao_oath_snow.mp4`
- **规格**：`16:9` 横屏 | `6~8 秒` | 推荐工具：Veo 3 / 可灵（图生视频）
- **参考图（重要 · 含明确人物指定）**：
  - **场景参考图**：`public/assets/games/wendao-hongchen/bg_snow_sword_peak.webp`（剑雪峰）
  - **默认核心人物参考图**：优先使用 `public/assets/games/wendao-hongchen/shen_yanqiu_outfit_bond.webp`（**沈砚秋 · 山海结契礼服**）；若希望更贴合日常白衣剑仙气质，则改用 `public/assets/games/wendao-hongchen/shen_yanqiu.webp`。
  - *（备注：若后续想给其他红颜各自制作专属结契视频，可分别替换参考图：`jiang_zhiwei.webp` / `xie_fuguang_outfit_bond.webp` / `pei_shuying.webp` / `yun_qingluo.webp` / `murong_fei.webp` / `su_wanxing.webp`）*
- **英文提示词（Prompt · 基于沈砚秋参考图）**：
  > Photorealistic live-action Chinese xianxia romantic drama climax shot, 16:9 widescreen cinema. On a serene moonlit snowy mountain peak pavilion (`bg_snow_sword_peak.webp`), the exact young East Asian woman from the reference image (`shen_yanqiu_outfit_bond.webp`), keeping her exact face, intricate silver hairpin, and flowing embroidered ceremonial silk robes, stands gracefully as gentle snowflakes and luminous golden-crimson starlight petals drift through the cold night air. A warm glowing lantern shines softly behind her. She slowly turns toward the camera, her eyes softening with deep warmth and a gentle, tender smile as twin golden star rings illuminate softly around her in the snow. Slow orbital push-in camera movement, dreamy cinematic bokeh, shot on 50mm f/1.4 lens, 8K realistic film still motion, no text, no subtitles.

---

## 视频 #04 · 太古星渊 · 苍龙苏醒（第 11 步终局 BOSS 降临）

- **输出路径**：`public/assets/games/wendao-hongchen/videos/star_dragon_awakening.mp4`
- **规格**：`16:9` 横屏 | `6~8 秒` | 推荐工具：Veo 3 / 可灵（双图/图生视频）
- **参考图（重要 · 明确指定 Boss 与场景）**：
  - **场景首帧参考图**：`public/assets/games/wendao-hongchen/bg_wild_star_abyss.webp`（九霄星渊断裂天桥）
  - **Boss 主体参考图**：**必须参考 `public/assets/games/wendao-hongchen/boss_star_dragon.webp`（太古星渊苍龙）**，保证龙头、星河鳞片与气场和战斗内 Boss 立绘完全一致！
- **英文提示词（Prompt · 基于太古星渊苍龙参考图）**：
  > Photorealistic Hollywood-grade live-action Chinese xianxia movie climax VFX shot, 16:9 IMAX widescreen. Above a shattered ancient celestial stone bridge floating in a cosmic starry abyss (`bg_wild_star_abyss.webp`), the golden cloud sea tears violently open as the colossal ancient celestial star dragon from the reference image (`boss_star_dragon.webp`) awakens and surges upward through a blinding golden nebula rift. Hyper-detailed metallic star-forged scales shimmering with cosmic nebula light, radiant golden vertical pupils opening sharply, massive dragon whiskers whipping in astral wind, crackling golden-violet lightning arcs cascading across the sky. Sweeping dramatic low-angle tracking shot pulling back to reveal the dragon's immense scale, realistic volumetric clouds and stardust particles, epic blockbuster cinema lighting, no text, no subtitles.
