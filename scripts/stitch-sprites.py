#!/usr/bin/env python3
"""
《问道红尘》角色动态立绘拼接脚本：
1. 若存在 3x2 表情序列图 (*_expr.webp/.png/.jpg)，自动切分为 6 帧循环动图 (*_anim.webp)。
2. 若存在单张纯白/透明底全身立绘 (*.png/.webp 且无对应 *_anim.webp)，自动抠除纯白底转为透明 RGBA WebP，
   并生成 8 帧柔和呼吸微摆透明动态立绘 (*_anim.webp)。
用法：python3 scripts/stitch-sprites.py
"""
import glob
import math
import os
import sys

ASSET_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "assets", "games", "wendao-hongchen")

NEW_HEROINES = [
    "wen_qingci",
    "nangong_qingtan",
    "qin_shuyu",
    "rong_zhaohua",
    "ji_xuanyin",
    "qu_youtan",
    "chu_hanyi",
    "shang_zhuohua",
]


def remove_white_bg_floodfill(img):
    """从图像四角连通区域平滑抠除纯白背景，保留主体内部白色衣物。"""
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
    print(f"已生成透明呼吸动图: {out_path} ({len(frames)} 帧, {size_kb:.1f} KB)")


def main():
    try:
        from PIL import Image
    except ImportError:
        print("未检测到 Pillow，可运行: pip3 install pillow")
        sys.exit(1)

    patterns = [
        os.path.join(ASSET_DIR, "*_expr.jpg"),
        os.path.join(ASSET_DIR, "*_expr.png"),
        os.path.join(ASSET_DIR, "*_expr.webp"),
    ]
    files = []
    for p in patterns:
        files.extend(glob.glob(p))

    for path in sorted(files):
        base = os.path.basename(path)
        char_id = base.split("_expr.")[0]
        out_path = os.path.join(ASSET_DIR, f"{char_id}_anim.webp")
        img = Image.open(path).convert("RGB")
        w, h = img.size
        cw, ch = w // 3, h // 2
        frames = []
        for row in range(2):
            for col in range(3):
                crop = img.crop((col * cw, row * ch, (col + 1) * cw, (row + 1) * ch))
                crop.thumbnail((540, 720))
                frames.append(crop)

        frames[0].save(
            out_path,
            format="WEBP",
            save_all=True,
            append_images=frames[1:],
            duration=1200,
            loop=0,
            quality=80,
        )
        size_kb = os.path.getsize(out_path) / 1024
        print(f"已拼接 6 帧动图: {out_path} ({len(frames)} 帧, {size_kb:.1f} KB)")

    for char_id in NEW_HEROINES:
        src = None
        for ext in ("png", "webp", "jpg"):
            cand = os.path.join(ASSET_DIR, f"{char_id}.{ext}")
            if os.path.exists(cand):
                src = cand
                break
        if not src:
            continue
        img = Image.open(src)
        rgba = remove_white_bg_floodfill(img)
        static_out = os.path.join(ASSET_DIR, f"{char_id}.webp")
        rgba.save(static_out, format="WEBP", quality=86)
        anim_out = os.path.join(ASSET_DIR, f"{char_id}_anim.webp")
        build_breathing_anim(rgba, anim_out)


if __name__ == "__main__":
    main()
