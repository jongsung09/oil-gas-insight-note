#!/usr/bin/env bash
# 원본 게임 HTML 에 평가·행동 기록·연출·음성 패치를 다시 입혀 새 게임 파일을 만든다.
# 사용: ./make_game.sh [원본.html] [결과.html]
set -e
cd "$(dirname "$0")"
IN="${1:-game/kkoma_game_original.html}"
OUT="${2:-game/kkoma_game_with_feedback.html}"
node patch/build_patch.mjs "$IN" "$OUT"
