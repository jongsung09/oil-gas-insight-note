# 스텝 3 — 직접 확인 + Claude 검토
- `reconcile_summary.py`: 에이전트 요약 숫자(예: 확보 40장, 위에서 본 사진 5장)와 실제 표를 대조합니다.
  `python3 reconcile_summary.py 후보표.csv --claimed-total 40 --claimed-topdown 5 --view-col 시점 --topdown-value 위`
- 가짜 표 시험: `python3 reconcile_summary.py --selftest`
- **사용자 제공**: 직접 확인한 목록·건수·출처 기록, Claude 검토 대화 기록을 이 폴더에 넣어 주세요.
