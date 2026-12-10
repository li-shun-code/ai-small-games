# Repository Guidelines (ai-small-games)

## Project Overview

- Project name: 星河游坊 (ai-small-games), a static React + TypeScript + Vite web hub deployed to GitHub Pages.
- Main game: 《问道红尘》 under `src/games/wendao-hongchen/`.

## Mandatory Reading Before Any Change

Before editing code, writing story branches, or generating/proposing any image or video asset for 《问道红尘》, always read both:

1. `docs/decisions.md` — hard-won product, UX, portrait, and gameplay decisions that MUST NOT be reverted.
2. `docs/wendao-hongchen-art-style.md` — strict photorealistic live-action xianxia drama visual rules.

## Key Non-Negotiable Rules

- Strict Photorealistic Live-Action Style: All character portraits (3:4), expression sheets (3:2 three-by-two grid), monsters/bosses (film-grade VFX CG in real environments), and video cutscenes in `public/assets/games/wendao-hongchen/` MUST use photorealistic live-action Chinese xianxia drama photography. Never generate 2D digital paintings, thick-paint illustrations, or anime.
- Story Portrait Restraint: Keep story stage avatars compact and static (`preferExpression`, no looping anim), and hide portraits on narration/monologue beats (`hidePortrait: true`).
- Clean Choice Labels: Never show style meta-tags on story choice buttons.
- Placeholder First: Missing images/videos gracefully fall back to text/ink-art placeholders without blocking gameplay or builds.

## Verification

- Always run unit tests and production build after code or asset changes before committing to `main`.
