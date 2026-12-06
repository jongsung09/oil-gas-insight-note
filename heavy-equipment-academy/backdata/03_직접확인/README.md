# 스텝 3 — 직접 확인 + Claude 검토
- `reconcile_summary.py`: 에이전트 요약 숫자(예: 확보 40장, 위에서 본 사진 5장)와 실제 표를 대조합니다.
  `python3 reconcile_summary.py 후보표.csv --claimed-total 40 --claimed-topdown 5 --view-col 시점 --topdown-value 위`
- 가짜 표 시험: `python3 reconcile_summary.py --selftest`
- **사용자 제공**: 직접 확인한 목록·건수·출처 기록, Claude 검토 대화 기록을 이 폴더에 넣어 주세요.

## 쿼터 점검 시트와 실제 표의 대조 (2026-12-06, 실제 엑셀)
`python3 compare_quota_sheet.py ../02_genspark/유압굴착기_사진후보_18장.xlsx` (불일치가 있으면 종료 코드 1)
- 확보 장수: 시트 40 / 실제 표 18 (같은 파일의 미확보_메모 시트는 "실제 확보 18, 부족 22")
- 라이선스별: 시트 합계 22 / 표 18. 시트 vs 표 = BY-SA 4.0 6 vs 3, BY-SA 3.0 4 vs 3, CC0 5 vs 4, 퍼블릭 도메인 5 vs 6 (BY-SA 2.0 de, BY 3.0 de 는 일치)
- 시점별: 시트는 각 항목 5로 적혀 있음(미확보_메모의 "0/5"로 보아 목표값으로 보이나 시트에 명시되지 않음). 실제 표는 옆모습 10, 정면 비스듬히 6, 뒤쪽 비스듬히 2, 위에서 내려다봄 0
- 결론: 에이전트가 정리한 점검 시트의 숫자는 실제 후보목록과 맞지 않으므로 표를 직접 집계해 보고서에 썼다.
- `reconcile_summary.py`는 숫자 두 개를 손으로 넣어 대조하는 단순 도구이고, 위 스크립트가 엑셀을 직접 읽는다.
