# 스텝 8 — 평가·기록·분석 도구
| 파일 | 내용 |
|---|---|
| `src/feedback.js` | 기록 모듈(저장·검증·CSV) |
| `analysis/feedback_analysis.py`, `04_feedback_analysis.ipynb` | 분석(Wilson 신뢰구간, Spearman, 세션 지표, 단어 목록 감성) |
| `test/test_analysis.py`, `test/feedback.test.js` | 시험(Python 8, JS 15) |
| `시험플레이_feedback.csv` | 분석 입력 예시(시험 플레이, 실제 아이 데이터 아님) |

실행: `python3 analysis/feedback_analysis.py --synthetic` (가짜 데이터로 시험, 경고문 출력) / `python3 analysis/feedback_analysis.py 시험플레이_feedback.csv`
시험: `python3 -m unittest discover -s test -p "test_*.py"`, `node --test test/*.test.js`
