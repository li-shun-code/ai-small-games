#!/usr/bin/env python3
"""
将 3x2 角色表情与动作序列图 (*_expr.jpg / *_expr.webp) 自动切分为 6 帧并拼接成柔和循环动图 (*_anim.webp)。
用法：python3 scripts/stitch-sprites.py
"""
import glob
import os
import sys

ASSET_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "assets", "games", "wendao-hongchen")

def main():
    try:
        from PIL import Image
    except ImportError:
        print("未检测到 Pillow，可运行: pip3 install pillow")
        sys.exit(1)

    patterns = [os.path.join(ASSET_DIR, "*_expr.jpg"), os.path.join(ASSET_DIR, "*_expr.png"), os.path.join(ASSET_DIR, "*_expr.webp")]
    files = []
    for p in patterns:
        files.extend(glob.glob(p))

    if not files:
        print(f"未在 {ASSET_DIR} 找到 *_expr 序列图。")
        return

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
        print(f"已拼接动图: {out_path} ({len(frames)} 帧, {size_kb:.1f} KB)")

if __name__ == "__main__":
    main()
