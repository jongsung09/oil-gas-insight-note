"""스텝 2 백데이터: Genspark 후보표를 직접 집계한다 (보고서의 '18건, 라이선스·시점 분포').

입력: 후보표 CSV 또는 XLSX (사용자 제공). 열 이름은 한글/영문 상관없이 아래 키워드로 찾는다.
  라이선스  : 'license' / '라이선스'
  시점      : 'view' / 'angle' / '시점'
  출처 주소 : 'url' / '주소' / '링크'
출력: 총 행 수, 라이선스별·시점별 개수, NC/ND 조건 행 수, 주소 중복 수 (표준 출력 + --out CSV)
사용: python3 aggregate_candidates.py 후보표.xlsx [--out 집계.csv]
      python3 aggregate_candidates.py --selftest      # 가짜 표로 코드만 시험
주의: --selftest 의 표는 코드 시험용 가짜 데이터이며 실제 후보표가 아니다.
"""
import argparse, csv, collections, io, sys

KEYS = {"license": ("license", "라이선스"), "view": ("view", "angle", "시점"), "url": ("url", "주소", "링크")}


def _is_header(cells):
    low = " ".join(c.lower() for c in cells)
    return any(k in low for k in KEYS["license"]) and any(k in low for k in KEYS["url"])


def load_rows(path):
    """CSV 또는 XLSX(첫 시트)에서 머리글 행을 찾아 읽는다. 제목·설명 줄이 위에 있어도 된다."""
    if path.lower().endswith((".xlsx", ".xlsm")):
        import openpyxl
        ws = openpyxl.load_workbook(path, read_only=True, data_only=True).worksheets[0]
        grid = [["" if v is None else str(v).strip() for v in r] for r in ws.iter_rows(values_only=True)]
    else:
        with open(path, encoding="utf-8-sig", newline="") as f:
            grid = [[c.strip() for c in r] for r in csv.reader(f)]
    h = next((i for i, r in enumerate(grid) if _is_header(r)), None)
    if h is None:
        raise SystemExit("머리글 행(라이선스·주소 열)을 찾지 못했다.")
    head = grid[h]
    lic = find_col(head, KEYS["license"])
    rows = [dict(zip(head, r)) for r in grid[h + 1:] if lic and dict(zip(head, r)).get(lic)]  # 번호만 있는 빈 줄 제외
    return head, rows


def find_col(head, names):
    for h in head:
        if any(n in h.lower() for n in names):
            return h
    return None


def aggregate(head, rows):
    cl, cv, cu = (find_col(head, KEYS[k]) for k in ("license", "view", "url"))
    if not cl:
        raise SystemExit("라이선스 열을 찾지 못했다. 열 이름에 license 또는 라이선스를 넣어 주세요.")
    lic = collections.Counter(r[cl] or "(빈칸)" for r in rows)
    view = collections.Counter(r[cv] or "(빈칸)" for r in rows) if cv else {}
    nc_nd = sum(1 for r in rows if any(t in r[cl].upper() for t in ("-NC", "-ND", " NC", " ND")))
    urls = [r[cu] for r in rows if cu and r[cu]]
    dup = len(urls) - len(set(urls))
    return {"총 행 수": len(rows), "라이선스별": dict(lic), "시점별": dict(view), "NC·ND 조건 행": nc_nd, "주소 중복": dup if cu else "(주소 열 없음)"}


SELFTEST = """no,license,view,url
1,CC0,side,u1
2,CC BY-SA 4.0,front,u2
3,Public domain,side,u3
4,CC BY-NC 4.0,rear,u3
"""


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("path", nargs="?"); ap.add_argument("--out"); ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest:
        rd = csv.DictReader(io.StringIO(SELFTEST)); head = rd.fieldnames; rows = list(rd)
        r = aggregate(head, rows)
        assert r["총 행 수"] == 4 and r["NC·ND 조건 행"] == 1 and r["주소 중복"] == 1 and r["시점별"]["side"] == 2, r
        print("selftest 통과 (가짜 표 4행):", r); return
    if not a.path:
        ap.error("후보표 경로가 필요하다 (또는 --selftest)")
    head, rows = load_rows(a.path); r = aggregate(head, rows)
    for k, v in r.items(): print(f"{k}: {v}")
    if a.out:
        with open(a.out, "w", encoding="utf-8-sig", newline="") as f:
            w = csv.writer(f); w.writerow(["항목", "값"])
            for k, v in r.items(): w.writerow([k, v])


if __name__ == "__main__":
    main()
