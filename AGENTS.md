# Repository Guidelines (ai-small-games)

## Project Overview

- Project name: 星河游坊 (`ai-small-games`), a static React 19 + TypeScript + Vite 6 + Tailwind v4 + Zustand web hub deployed to GitHub Pages.
- Active games:
  - **《相亲模拟器》** under `src/games/xiangqin-simulator/` (modern urban interactive dating & life sim)
  - **《问道红尘》** under `src/games/wendao-hongchen/` (classical xianxia RPG)
  - Plus 3D arcade games (`neon-racing`, `cyber-fps`)

---

## Mandatory Reading Before Any Change

### 1. Working on 《相亲模拟器》 (`src/games/xiangqin-simulator/`)
Before modifying story branches, state stores, AI prompts, UI, or generating art/audio assets, **ALWAYS read both**:
1. `docs/xiangqin-simulator-story-outline-and-gates.md` — authoritative 7-heroine cross-introduced single-timeline story outline and **9 mandatory anti-collapse story gates**.
2. `docs/xiangqin-simulator-master-design.md` — 4 male protagonists, 6+1 heroines, economy/work loop, phone/WeChat dual-mode spec, and visual/mobile rules.

### 2. Working on 《问道红尘》 (`src/games/wendao-hongchen/`)
Before editing code, writing story branches, or generating/proposing any image or video asset, **ALWAYS read both**:
1. `docs/decisions.md` — hard-won product, UX, portrait, and gameplay decisions that MUST NOT be reverted.
2. `docs/wendao-hongchen-art-style.md` — strict photorealistic live-action xianxia drama visual rules.

---

## Non-Negotiable Rules — 《相亲模拟器》

### A. Story Structure & Character Introduction
- **No Menu-Style One-by-One Blind Dates**: Never revert to a single matchmaker menu listing all heroines identically. Follow the 《完蛋！我被美女包围了！》 single-timeline cross-introduction model where all **7 heroines** enter naturally through **7 distinct real-world origins** (including hometown-relative-introduced long-distance heroine **周晚宁** in another city).
- **Rich Multi-Beat Nodes**: Every non-ending story node MUST have at least **2–4 dialogue beats** (probe → reaction/mood shift → escalation → choice), never single-sentence quiz cards.
- **4 Distinct Male Protagonists**: Maintain differentiated starting backgrounds, education, savings, and exclusive story choices/mechanics (`lin_che`, `lu_jingxing`, `xu_jiayang`, `gu_chengze`).
- **Dual-Mode Playability**: Every route and ending MUST be 100% completable **without AI** via fixed choices & attribute checks, while **AI mode** (via `useLLMStore` / `streamChatCompletion`) enables free-text persuasion, dynamic affinity/guard shifts, borrowing money, and whitelisted branch overrides.

### B. 9 Mandatory Story Continuity & Anti-Collapse Gates (`engine/storyGate.ts`)
Any code or story edit MUST preserve and enforce all 9 gates (both at runtime and in `tests/xiangqin-story-flow.test.ts`):
1. **Encounter Fact Gate (`met_<id>`)**: A heroine MUST NOT appear in WeChat contacts, Moments, or city-map encounters before being formally introduced in the timeline.
2. **Online-to-Offline Meet Gate (奔现门禁)**: Chat-first heroines (**周晚宁**, **叶知秋**, **陈岁安**) require reaching WeChat trust thresholds before unlocking offline meetings; early negative choices lock out offline meetings until trust is recovered or snapshots are rewound.
3. **Stage Transition & Guard Circuit Breaker**: Relationship stages progress strictly monotonically (`stranger → met/online_chat → offline_met → dating → cohabiting → meet_parents → married`); no stage skipping is allowed. Any heroine reaching `guard ≥ 85` immediately trips to `blocked` and locks all future romantic/WeChat progression until rewound via Story Tree.
4. **Prerequisite & Forbidden Fact Locks**: Mid/late nodes MUST declare `requiredFlags` and `forbiddenFlags`. Cross-character Shura scenes MUST dynamically summon only valid, non-blocked heroines—never resurrect a blocked heroine in an affectionate scene.
5. **Committed Route Lock (`committedHeroineId`)**: Entering cohabitation locks a single committed partner; all other heroines' cohabitation/parent/marriage lines close immediately. **Never reuse a hardcoded heroine portrait/voice across different routes.**
6. **Reality, Housing & Long-Distance Gates**: Cohabitation requires `housingTier ≥ 2`; **周晚宁** additionally requires passing the cross-city relocation gate (never forcing unilateral resignation) plus HSR travel costs (`¥680`) and distance decay before cohabitation; marriage requires the dual-track economic (`savings ≥ ¥28,000` or `housingTier ≥ 3`) OR high-stat sincerity gate (`eq ≥ 4 && insight ≥ 4 && jobLevel ≥ 2`).
7. **In-Game Phone Multi-App Ecosystem (WeChat + Simulated Meituan Food Delivery App) & Address/Credit Closure Gate**:
   - **Simulated Meituan Food Delivery App (`美团外卖`)**: Dedicated standalone app tab in the phone drawer offering milk tea (¥28), coffee (¥42), and warm meals (¥128), including cross-city delivery to **周晚宁**, with heroine preferences and per-week anti-spam diminishing returns. **Address Closure Gate (`addressUnlocked`)**: Players CANNOT order food for a heroine until they first obtain her delivery address (via WeChat ask-address check, AI chat `unlockAddress`, or story event).
   - **WeChat Red Packets, Balance Transfers & Borrowing**: Provide preset amount options for Red Packets (¥52 / ¥200 / ¥520) and Transfers (¥188 / ¥520 / ¥1,314 / ¥2,000 + one-click debt repayment) that deduct real balance and score affinity differently by amount, stage, and heroine personality (independent heroines refund oversized early gifts with guard penalties). Borrowing (fixed choices or AI-persuaded) happens inside WeChat, awards incoming transfer cards into real balance, and is strictly gated by trust thresholds, per-heroine hard credit caps (`debtByHeroine`), repayment recovery, and unpaid-debt penalties in cohabitation/meeting parents.
8. **AI Continuity Guardrail**: Every AI call MUST inject the canonical state ledger (protagonist stats/housing/debts, heroine stage/met status/memory notes/flags). Limit AI chats to **≤ 3 turns per node**, clamp single-turn deltas (`heartDelta ∈ [-20, +18]`, `guardDelta ∈ [-18, +35]`), and allow branch overrides ONLY for whitelisted `overrideBranchTag`s.
9. **Story Tree Snapshot Isolation**: "Replay Only" (`replay_only`) MUST be strictly read-only; "Rebranch from Node" (`rebranch`) MUST atomically restore the full `NodeSnapshot` (`stats`, `heroines`, `committedHeroineId`, `debtByHeroine`, `flags`, `metHeroines`).

### C. Visual, Audio & Mobile UX Rules
- **Responsive Mobile Portrait & Landscape Support**: Do NOT force landscape orientation or block mobile portrait viewports. Adapt all screens (`XiangqinGamePage`, `VisualNovelStage`, `PhoneDrawer`, `StoryTreeModal`, `CityMapOverlay`, `WeekdayPanel`) cleanly for both mobile portrait and landscape as well as desktop.
- **Frameless Photorealistic Art & Distinct Looks**: All heroines MUST remain high-beauty photorealistic live-action urban photography with distinct faces/styles, transparent RGBA half-body portraits, 3×2 expression sheets, and scene-adaptive outfits (`work`, `casual`, `evening`, `home`, `wedding`).
- **Edge-TTS Voice Pipeline**: All fixed story beats and WeChat voice lines MUST have generated static `.mp3` files via `edge-tts` under `public/assets/games/xiangqin-simulator/audio/`.
- **Clean UI Chrome**: Use framework modals/toasts instead of native browser `alert`/`confirm`. Prefer clean blue/slate/warm-gold accents without heavy purple themes.

---

## Non-Negotiable Rules — 《问道红尘》

- Strict Photorealistic Live-Action Style: All character portraits (3:4), expression sheets (3:2 three-by-two grid), monsters/bosses (film-grade VFX CG in real environments), and video cutscenes in `public/assets/games/wendao-hongchen/` MUST use photorealistic live-action Chinese xianxia drama photography. Never generate 2D digital paintings, thick-paint illustrations, or anime.
- Story Portrait Restraint: Keep story stage avatars compact and static (`preferExpression`, no looping anim), and hide portraits on narration/monologue beats (`hidePortrait: true`).
- Clean Choice Labels: Never show style meta-tags on story choice buttons.
- Placeholder First: Missing images/videos gracefully fall back to text/ink-art placeholders without blocking gameplay or builds.

---

## Verification Gate (Required Before Finishing Any Task)

- Always run `npm test && npm run build` after code, story, or asset changes and verify **zero TypeScript/Vite errors** and **all automated story-gate & asset-existence tests pass** before reporting completion or committing to `main`.
