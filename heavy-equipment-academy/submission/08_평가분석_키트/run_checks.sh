#!/usr/bin/env bash
# 모든 자동 시험을 한 번에 실행한다. (JS 단위 · 분석 Python · 선택: 브라우저 시험)
set -e
cd "$(dirname "$0")"
echo "== JS 단위 시험 ==";    node --test test/*.test.js
echo "== 분석 도구 시험 ==";  python3 -m unittest discover -s test -p "test_*.py"
echo "== 패치 재생성 확인 =="; ./make_game.sh game/kkoma_game_original.html /tmp/_rebuilt.html
cmp /tmp/_rebuilt.html game/kkoma_game_with_feedback.html && echo "배포 파일과 동일"
export NODE_PATH="${NODE_PATH:-$(npm root -g 2>/dev/null)}"
if node -e "require('playwright')" 2>/dev/null; then
  echo "== 브라우저 시험 (화면 캡처는 임시 폴더에 저장) =="
  F="$PWD/game/kkoma_game_with_feedback.html"; T="$PWD/test/browser"; W="$(mktemp -d)"
  (cd "$W" && for t in play_flow react_check voice_check retry_check speech_order tts_check fanfare_check next_question_check voice_choice_check; do echo "-- $t"; node "$T/$t.cjs" "$F"; done)
else
  echo "(playwright 가 없어 브라우저 시험은 건너뜀: npm i -g playwright 후 다시 실행)"
fi
