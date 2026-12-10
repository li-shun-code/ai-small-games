#!/usr/bin/env bash
set -euo pipefail

# 将原始立绘 (.jpg/.png) 批量压缩为轻量 WebP（单张控制在 ~60-110KB，保证 GitHub Pages 秒开）
SRC_DIR="${1:-public/assets/games/wendao-hongchen}"

if ! command -v cwebp >/dev/null 2>&1; then
  echo "未检测到 cwebp，请先安装：brew install webp"
  exit 1
fi

for f in "$SRC_DIR"/*.jpg "$SRC_DIR"/*.jpeg "$SRC_DIR"/*.png; do
  [ -e "$f" ] || continue
  base="${f%.*}"
  name="$(basename "$base")"
  if [[ "$name" == *"_expr" ]]; then
    cwebp -q 80 -resize 1080 0 "$f" -o "${base}.webp"
  elif [[ "$name" == "cover" ]]; then
    cwebp -q 80 -resize 1280 0 "$f" -o "${base}.webp"
  else
    cwebp -q 80 -resize 640 0 "$f" -o "${base}.webp"
  fi
  echo "已压缩 -> ${base}.webp"
done
