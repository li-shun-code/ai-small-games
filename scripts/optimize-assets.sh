#!/usr/bin/env bash
set -euo pipefail

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

# 将原始立绘/场景 (.jpg/.png) 批量压缩为轻量 WebP（保留 PNG 透明通道，保证 GitHub Pages 秒开）
SRC_DIR="${1:-public/assets/games/wendao-hongchen}"

if ! command -v cwebp >/dev/null 2>&1; then
  echo "未检测到 cwebp，请先安装：brew install webp"
  exit 1
fi

count=0
for f in "$SRC_DIR"/*.jpg "$SRC_DIR"/*.jpeg "$SRC_DIR"/*.png; do
  [ -e "$f" ] || continue
  base="${f%.*}"
  name="$(basename "$base")"
  if [[ "$name" == *"_expr" || "$name" == *"_expr_extra" ]]; then
    cwebp -quiet -q 82 -resize 1080 0 "$f" -o "${base}.webp"
  elif [[ "$name" == "cover" || "$name" == map_* || "$name" == bg_* ]]; then
    cwebp -quiet -q 82 -resize 1280 0 "$f" -o "${base}.webp"
  else
    cwebp -quiet -q 84 -resize 640 0 "$f" -o "${base}.webp"
  fi
  count=$((count + 1))
done
echo "已全部压缩完成：共 ${count} 张 -> ${SRC_DIR}/*.webp"
