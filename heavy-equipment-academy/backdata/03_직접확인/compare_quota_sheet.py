"""스텝 3 백데이터: 에이전트가 만든 '수집규칙·쿼터점검' 시트의 숫자를 실제 후보목록 표와 대조한다.
입력: Genspark 후보표 xlsx (시트1 = 후보목록, 시트2 = 수집규칙·쿼터점검)
사용: python3 compare_quota_sheet.py ../02_genspark/유압굴착기_사진후보_18장.xlsx
대조 항목: 확보 장수, 라이선스별 채택 수량, 시점별 장수
해석: 시트2의 '다양성 쿼터' 값(시점 5·5·5·5, 거리 10·10, 확보 장수 40 등)은 프롬프트가 요구한 최소·목표 값과 같아 '결과'가 아니라 '목표'로 본다
(02_genspark/프롬프트_원문.md). 그래서 목표와의 차이는 '참고'로만 출력하고, 실제 수량으로 적힌 '라이선스별 채택 수량'만 표와 대조해 불일치로 센다.
"""
import sys, os
import openpyxl
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "02_genspark"))
from aggregate_candidates import load_rows, aggregate


def num(cells):
    for c in cells[1:]:
        try: return int(str(c).strip())
        except (TypeError, ValueError): pass
    return None


def read_sheet2(path):
    ws = openpyxl.load_workbook(path, read_only=True, data_only=True).worksheets[1]
    out = {"lic": {}, "view": {}, "total": None}
    sec = None
    for r in ws.iter_rows(values_only=True):
        cells = ["" if v is None else str(v).strip() for v in r]
        t = cells[0]
        if t.startswith("2."): sec = "lic"; continue
        if t.startswith("3."): sec = "view"; continue
        if t.startswith("4."): sec = None
        if t.startswith("확보 장수"): out["total"] = num(cells)
        elif sec == "lic" and t and not t.startswith("제외"):
            n = num(cells)
            if n is not None: out["lic"][t] = n
        elif sec == "view" and t.startswith("시점 ·"):
            n = num(cells)
            if n is not None: out["view"][t.split("·", 1)[1].strip()] = n
    return out


def main(path):
    head, rows = load_rows(path); act = aggregate(head, rows); sh = read_sheet2(path); bad = 0
    def cmp(label, a, b):
        nonlocal bad
        ok = a == b; bad += 0 if ok else 1
        print(("일치  " if ok else "불일치"), f"{label}: 시트 {a} / 실제 표 {b}")
    print("[참고] 목표값으로 보이는 항목(프롬프트의 최소 쿼터와 같음) 대 실제 표")
    print(f"  확보 장수: 목표 {sh['total']} / 실제 {act['총 행 수']}")
    for k in sorted(set(sh["view"]) | set(act["시점별"])):
        print(f"  시점 {k}: 목표 {sh['view'].get(k, 0)} / 실제 {act['시점별'].get(k, 0)}")
    print("[대조] 실제 수량으로 적힌 라이선스별 채택 수량 대 실제 표")
    for k in sorted(set(sh["lic"]) | set(act["라이선스별"])):
        cmp("라이선스 " + k, sh["lic"].get(k, 0), act["라이선스별"].get(k, 0))
    print("  (라이선스 시트 합계", sum(sh["lic"].values()), "/ 표 행 수", act["총 행 수"], ")")
    print(f"불일치 {bad}건")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
