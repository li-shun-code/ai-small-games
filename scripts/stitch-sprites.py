#!/usr/bin/env python3
"""
《问道红尘》角色透明呼吸动态立绘生成脚本：
- 遍历全部 15 位女主 + 6 位有名 NPC 的主立绘 (*.png/.webp)
- 若原图已带透明通道（RGBA 且存在透明像素），直接保留透明通道；否则自动抠除四角纯白底
- 生成 8 帧柔和呼吸微动透明动态 WebP (*_anim.webp)，供 CharacterPortrait 全身舞台直接播放
用法：/opt/homebrew/bin/python3 scripts/stitch-sprites.py
"""
import math
import os
import sys

ASSET_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "assets", "games", "wendao-hongchen")

ALL_ANIM_CHARS = [
    # 15 位女主
    "shen_yanqiu", "jiang_zhiwei", "pei_shuying", "yun_qingluo", "wen_qingci", "nangong_qingtan",
    "xie_fuguang", "su_wanxing", "qin_shuyu", "rong_zhaohua",
    "murong_fei", "ji_xuanyin", "qu_youtan", "chu_hanyi", "shang_zhuohua",
    # 6 位有名 NPC
    "taisu_zhenren", "gu_changfeng", "lu_hanzhou", "pei_lie", "xiao_chen", "mo_xuanzi",
]


def has_transparency(img):
    if img.mode != "RGBA":
        return False
    alpha = img.getchannel("A")
    lo, _ = alpha.getextrema()
    return lo < 250


def remove_white_bg_floodfill(img):
    """仅在原图无透明通道时，从四角连通区域平滑抠除纯白背景。"""
    from collections import deque

    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    visited = [[False] * w for _ in range(h)]
    q = deque()

    def is_bg(r, g, b, a):
        return a == 0 or (r >= 242 and g >= 242 and b >= 242)

    for x in range(w):
        for y in (0, h - 1):
            if is_bg(*px[x, y]) and not visited[y][x]:
                visited[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if is_bg(*px[x, y]) and not visited[y][x]:
                visited[y][x] = True
                q.append((x, y))

    while q:
        cx, cy = q.popleft()
        px[cx, cy] = (255, 255, 255, 0)
        for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                r, g, b, a = px[nx, ny]
                if r >= 236 and g >= 236 and b >= 236:
                    visited[ny][nx] = True
                    q.append((nx, ny))
                elif r >= 220 and g >= 220 and b >= 220:
                    visited[ny][nx] = True
                    px[nx, ny] = (r, g, b, int(a * 0.45))
    return rgba


def build_breathing_anim(rgba_img, out_path):
    """由单张透明全身立绘生成 8 帧呼吸微动透明动态 WebP。"""
    from PIL import Image

    base = rgba_img.copy()
    base.thumbnail((540, 810), Image.Resampling.LANCZOS)
    w, h = base.size
    frames = []
    num_frames = 8
    for i in range(num_frames):
        phase = (i / num_frames) * 2 * math.pi
        dy = int(round(math.sin(phase) * 3.5))
        scale_y = 1.0 + math.sin(phase) * 0.008
        nh = max(1, int(round(h * scale_y)))
        resized = base.resize((w, nh), Image.Resampling.LANCZOS)
        canvas = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        paste_y = h - nh + dy
        canvas.paste(resized, (0, paste_y), resized)
        frames.append(canvas)

    frames[0].save(
        out_path,
        format="WEBP",
        save_all=True,
        append_images=frames[1:],
        duration=220,
        loop=0,
        quality=82,
        lossless=False,
    )
    size_kb = os.path.getsize(out_path) / 1024
    print(f"已生成透明呼吸动图: {os.path.basename(out_path)} ({len(frames)} 帧, {size_kb:.1f} KB)")


def main():
    try:
        from PIL import Image
    except ImportError:
        print("未检测到 Pillow，请使用安装有 Pillow 的 Python 运行。")
        sys.exit(1)

    generated = 0
    for char_id in ALL_ANIM_CHARS:
        src = None
        for ext in ("png", "webp", "jpg"):
            cand = os.path.join(ASSET_DIR, f"{char_id}.{ext}")
            if os.path.exists(cand):
                src = cand
                break
        if not src:
            continue
        img = Image.open(src)
        rgba = img.convert("RGBA") if has_transparency(img) else remove_white_bg_floodfill(img)
        anim_out = os.path.join(ASSET_DIR, f"{char_id}_anim.webp")
        build_breathing_anim(rgba, anim_out)
        generated += 1

    print(f"全部完成：共生成 {generated} 个透明呼吸动态立绘 (*_anim.webp)")


if __name__ == "__main__":
    main()
