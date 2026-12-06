"""스텝 3 백데이터: 에이전트가 낸 요약 숫자와 실제 표를 대조한다.
(보고서 사례: 요약 시트는 '확보 40장·위에서 본 사진 5장', 실제 표는 18행·0장)

사용: python3 reconcile_summary.py 후보표.csv --claimed-total 40 --claimed-topdown 5 --view-col 시점 --topdown-value 위
      python3 reconcile_summary.py --selftest
출력: 요약 대비 실제 차이. 차이가 있으면 종료 코드 1.
"""
import argparse, csv, io, sys


def reconcile(rows, view_col, topdown_value, claimed_total, claimed_topdown):
    actual_total = len(rows)
    actual_top = sum(1 for r in rows if topdown_value in (r.get(view_col) or ""))
    diffs = []
    if claimed_total is not None and claimed_total != actual_total:
        diffs.append(f"총 장수: 요약 {claimed_total} / 실제 {actual_total}")
    if claimed_topdown is not None and claimed_topdown != actual_top:
        diffs.append(f"위에서 본 사진: 요약 {claimed_topdown} / 실제 {actual_top}")
    return actual_total, actual_top, diffs


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("path", nargs="?")
    ap.add_argument("--claimed-total", type=int); ap.add_argument("--claimed-topdown", type=int)
    ap.add_argument("--view-col", default="view"); ap.add_argument("--topdown-value", default="top")
    ap.add_argument("--selftest", action="store_true"); a = ap.parse_args()
    if a.selftest:
        rows = list(csv.DictReader(io.StringIO("view\nside\nfront\nside\n")))
        t, top, d = reconcile(rows, "view", "top", 40, 5)
        assert (t, top) == (3, 0) and len(d) == 2, (t, top, d)
        print("selftest 통과 (가짜 표 3행):", d); return
    if not a.path: ap.error("후보표 경로 필요")
    with open(a.path, encoding="utf-8-sig", newline="") as f: rows = list(csv.DictReader(f))
    t, top, d = reconcile(rows, a.view_col, a.topdown_value, a.claimed_total, a.claimed_topdown)
    print(f"실제: 총 {t}행, 위에서 본 사진 {top}장")
    for x in d: print("불일치 ->", x)
    sys.exit(1 if d else 0)


if __name__ == "__main__":
    main()
