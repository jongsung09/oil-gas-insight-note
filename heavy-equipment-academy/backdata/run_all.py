"""백데이터 전체 점검 실행기: 각 단계의 파이썬 코드를 순서대로 실행하고 결과 요약을 출력/저장한다.
사용: python3 run_all.py        (필요: Python 3.9+, pillow, numpy, scipy, pandas. 선택: node)
결과: 실행결과_요약.txt
"""
import os, subprocess, sys, shutil, datetime
HERE = os.path.dirname(os.path.abspath(__file__))
P = sys.executable
STEPS = [
    ("2 후보표 집계 코드 (가짜 표 시험)", [P, "02_genspark/aggregate_candidates.py", "--selftest"], "."),
    ("2 후보표 18행 집계 (실제 표)", [P, "aggregate_candidates.py", "유압굴착기_사진후보_18장.xlsx"], "02_genspark"),
    ("3 점검 시트와 실제 표 대조 (불일치 확인: 종료 코드 1이 정상)", [P, "03_직접확인/compare_quota_sheet.py", "02_genspark/유압굴착기_사진후보_18장.xlsx"], "."),
    ("3 요약 대조 코드 (가짜 표 시험)", [P, "03_직접확인/reconcile_summary.py", "--selftest"], "."),
    ("5 Gemini 원본 배경 점검", [P, "check_originals.py", "원본_배경6"], "05_gemini"),
    ("6 가공 결과 실측·표 대조", [P, "verify_outputs.py"], "06_영상처리"),
    ("7 게임 HTML 정적 점검", [P, "check_game_html.py"], "07_게임"),
    ("9 분석 시험 (Python 8)", [P, "-m", "unittest", "discover", "-s", "test", "-p", "test_*.py"], "09_평가분석"),
    ("9 분석 도구 가짜 데이터 실행", [P, "analysis/feedback_analysis.py", "--synthetic"], "09_평가분석"),
]
if shutil.which("node"):
    STEPS.append(("9 기록 모듈 시험 (JS 15)", ["node", "--test", "test/feedback.test.js"], "09_평가분석"))
lines = [f"백데이터 점검 {datetime.date.today()}"]
fail = 0
for name, cmd, cwd in STEPS:
    r = subprocess.run(cmd, cwd=os.path.join(HERE, cwd), capture_output=True, text=True)
    ok = r.returncode == (1 if "불일치 확인" in name else 0); fail += 0 if ok else 1
    tail = (r.stdout + r.stderr).strip().splitlines()[-2:]
    lines.append(f"[{'통과' if ok else '실패'}] {name}\n    " + "\n    ".join(tail))
lines.append(f"\n실패 {fail}건 / {len(STEPS)}개")
out = "\n".join(lines); print(out)
open(os.path.join(HERE, "실행결과_요약.txt"), "w", encoding="utf-8").write(out + "\n")
sys.exit(1 if fail else 0)
