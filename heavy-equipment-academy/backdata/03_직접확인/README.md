# 스텝 3 — 직접 확인 + Claude 검토
- `reconcile_summary.py`: 에이전트 요약 숫자(예: 확보 40장, 위에서 본 사진 5장)와 실제 표를 대조합니다.
  `python3 reconcile_summary.py 후보표.csv --claimed-total 40 --claimed-topdown 5 --view-col 시점 --topdown-value 위`
- 가짜 표 시험: `python3 reconcile_summary.py --selftest`
- **사용자 제공**: 직접 확인한 목록·건수·출처 기록, Claude 검토 대화 기록을 이 폴더에 넣어 주세요.

## 실제 표로 대조한 결과 (2026-12-06)
`python3 reconcile_summary.py ../02_genspark/후보표_굴착기_18건.csv --claimed-total 40 --claimed-topdown 5 --view-col 시점 --topdown-value 위`
→ 실제 18행, 위에서 본 사진 0장. 요약 시트의 "확보 40장, 위에서 본 사진 5장"과 불일치(종료 코드 1은 불일치 표시). 요약 시트의 숫자(40, 5) 자체는 이전에 확인한 값이며 이 묶음에 원본 시트는 없습니다.
