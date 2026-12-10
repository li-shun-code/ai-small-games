# 《问道红尘》美术与视觉资产规范

## 核心原则（强制）

**本项目所有视觉资产必须保持“真人影视级写实”风格（Photorealistic Live-Action Xianxia Drama Style），严禁使用二次元、国风厚涂插画、手绘原画、卡通或 2D 动漫渲染。**

在生成或引入任何新角色、新表情图、新妖兽/Boss 或过场视频前，必须先查看 `public/assets/games/wendao-hongchen/` 下的既有参考图（如 `shen_yanqiu.webp`、`shen_yanqiu_expr.webp`、`monster_nine_tail_fox.webp`），确保画风、光影、肤质与服装质感完全一致。

## 1. 角色立绘规范（如 `shen_yanqiu.webp`）

- **风格定位**：古装仙侠影视剧定妆照 / 真人实拍电影剧照质感（Live-action Chinese xianxia drama film still / editorial portrait photography）。
- **人物特征**：真实东亚女性面孔，自然真实皮肤纹理、发丝与眼神光，禁止油画笔触、二次元大眼或插画线条。
- **服装与道具**：真实丝绸、刺绣、织锦汉服与金属/玉石饰品质感，真实物理布料垂坠感。
- **环境与光影**：写实古风仙侠外景或殿宇（雪山、竹林、星台、殿阁），自然电影级打光与景深。
- **尺寸比例**：`3:4` 竖版半身像。

## 2. 角色表情图规范（如 `shen_yanqiu_expr.webp`）

- **风格定位**：必须与对应主立绘保持**同一位真人演员、同一套服装、同一发饰与同款写实背景**。
- **排版结构**：必须为 **3 列 × 2 行（3:2 横图）六宫格**（无边框、无分割线、无文字），前端 `CharacterPortrait.tsx` 按 `backgroundSize: '300% 200%'` 精准裁剪 6 种情绪帧。
- **禁止事项**：禁止使用 2x2 四宫格，禁止出现插画笔触、画风漂移或人物长相变化。

## 3. 妖兽与 Boss 规范（如 `monster_nine_tail_fox.webp`）

- **风格定位**：好莱坞 / 国产高规格仙侠电影级写实 3D CG 生物摄影（Photorealistic film-grade VFX creature in real-world environment）。
- **质感要求**：真实毛发、鳞片、岩石、火焰与闪电粒子物理质感，置于真实自然或废墟环境中（非纯色 2D 游戏卡牌立绘）。
- **尺寸比例**：`4:3` 或 `1:1`。

## 4. 过场视频 CG 规范（`videos/*.mp4`）

- **风格定位**：真人古装仙侠剧实拍片段 / 电影级写实特效镜头（16:9 横屏，5–8 秒，无内置字幕）。
- **禁止事项**：严禁生成 2D 动画、国漫或厚涂动态插画风格视频。
