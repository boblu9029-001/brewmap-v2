#!/usr/bin/env bash
set -euo pipefail

# BrewMap Coffee Myth Lab — 1-Command Vertical Reel Video & Poster Prep Script
# Usage:
#   ./scripts/prep-reel.sh <input_video_path> <ep_slug> [poster_second=5]
# Example:
#   ./scripts/prep-reel.sh ~/Downloads/ep04.mp4 ep04 5

usage() {
  cat <<EOF
用法：
  ./scripts/prep-reel.sh <input_video_path> <ep_slug> [poster_second=5]

範例：
  ./scripts/prep-reel.sh ~/Downloads/ep04.mp4 ep04 5
EOF
}

if [[ $# -lt 2 || $# -gt 3 ]]; then
  usage
  exit 1
fi

INPUT_VIDEO="$1"
EP_SLUG="$2"
POSTER_SECOND="${3:-5}"

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "錯誤：系統未安裝 ffmpeg。請先執行：brew install ffmpeg" >&2
  exit 1
fi

if [[ ! -f "${INPUT_VIDEO}" ]]; then
  echo "錯誤：找不到來源影片檔案：${INPUT_VIDEO}" >&2
  exit 1
fi

if [[ ! "${EP_SLUG}" =~ ^[a-zA-Z0-9_-]+$ ]]; then
  echo "錯誤：ep_slug 只能包含英數字、底線 (_) 或連字號 (-)，例如 ep04" >&2
  exit 1
fi

if [[ ! "${POSTER_SECOND}" =~ ^[0-9]+([.][0-9]+)?$ ]]; then
  echo "錯誤：poster_second 必須為非負數字（秒數），例如 5 或 2.5" >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
OUT_DIR="${ROOT_DIR}/public/reels"
OUT_MP4="${OUT_DIR}/${EP_SLUG}.mp4"
OUT_JPG="${OUT_DIR}/${EP_SLUG}.jpg"

mkdir -p "${OUT_DIR}"

# Detect whether the input contains an audio stream
HAS_AUDIO=0
if command -v ffprobe >/dev/null 2>&1; then
  AUDIO_STREAMS="$(ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "${INPUT_VIDEO}" 2>/dev/null || true)"
  if [[ -n "${AUDIO_STREAMS}" ]]; then
    HAS_AUDIO=1
  fi
fi

echo "▶ 正在轉檔 720p Web 優化直式 MP4：${OUT_MP4}"
if [[ "${HAS_AUDIO}" -eq 1 ]]; then
  ffmpeg -y -hide_banner -loglevel error -stats \
    -i "${INPUT_VIDEO}" \
    -map 0:v:0 -map 0:a:0 \
    -vf "scale=720:-2" \
    -c:v libx264 \
    -pix_fmt yuv420p \
    -profile:v high \
    -crf 24 \
    -preset medium \
    -movflags +faststart \
    -c:a aac \
    -b:a 128k \
    -ac 2 \
    "${OUT_MP4}"
else
  ffmpeg -y -hide_banner -loglevel error -stats \
    -i "${INPUT_VIDEO}" \
    -map 0:v:0 \
    -vf "scale=720:-2" \
    -c:v libx264 \
    -pix_fmt yuv420p \
    -profile:v high \
    -crf 24 \
    -preset medium \
    -movflags +faststart \
    -an \
    "${OUT_MP4}"
fi

echo "▶ 正在擷取第 ${POSTER_SECOND} 秒封面圖（720px 寬）：${OUT_JPG}"
ffmpeg -y -hide_banner -loglevel error \
  -ss "${POSTER_SECOND}" \
  -i "${INPUT_VIDEO}" \
  -frames:v 1 \
  -vf "scale=720:-2" \
  -q:v 3 \
  "${OUT_JPG}" || true

# Fallback to 0s if video is shorter than poster_second
if [[ ! -s "${OUT_JPG}" ]]; then
  echo "⚠ 影片長度短於 ${POSTER_SECOND} 秒，改為擷取第 0 秒封面圖..."
  ffmpeg -y -hide_banner -loglevel error \
    -ss 0 \
    -i "${INPUT_VIDEO}" \
    -frames:v 1 \
    -vf "scale=720:-2" \
    -q:v 3 \
    "${OUT_JPG}"
fi

MP4_SIZE="$(du -h "${OUT_MP4}" | awk '{print $1}')"
JPG_SIZE="$(du -h "${OUT_JPG}" | awk '{print $1}')"

echo ""
echo "✔ 轉檔完成！"
echo "  MP4：public/reels/${EP_SLUG}.mp4 (${MP4_SIZE})"
echo "  JPG：public/reels/${EP_SLUG}.jpg (${JPG_SIZE})"
echo ""
echo "請將以下 3 行貼進 src/data/reels.ts 對應集數物件中："
echo ""
cat <<EOF
  status: "published",
  videoSrc: "/reels/${EP_SLUG}.mp4",
  posterSrc: "/reels/${EP_SLUG}.jpg",
EOF
echo ""
