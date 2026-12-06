# 스텝 2 — Genspark (후보 검색, 설계 문서 3종)
| 파일 | 내용 | 상태 |
|---|---|---|
| `설계문서_3종/*.md` | 마스터 개발 프롬프트, 역할·인수인계, 진행·QA (Genspark 활용 작성은 사용자 진술) | 포함 |
| `aggregate_candidates.py` | 후보표(CSV/XLSX)를 집계: 행 수, 라이선스·시점 분포, NC/ND 행, 주소 중복 | 코드 포함, 가짜 표로 시험 |
| `후보표.xlsx`, `프롬프트_원문.txt`, `응답_캡처` | Genspark 후보표와 프롬프트 | **사용자 제공(넣어 주세요)** |

실행: `python3 aggregate_candidates.py 후보표.xlsx --out 집계.csv` (xlsx는 `pip install openpyxl`)
보고서의 "굴착기 18건, 라이선스 분포, NC·ND 0건"은 후보표를 넣고 이 스크립트를 실행하면 같은 값이 나와야 합니다. 아직 실제 표로 실행하지 못했습니다.
