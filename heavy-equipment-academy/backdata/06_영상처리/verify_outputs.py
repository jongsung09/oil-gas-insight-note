"""스텝 6 백데이터: 결과_WebP 폴더에서 크기·모드·용량을 직접 재서 가공결과_표.csv 와 비교한다.
보고서의 '장비 22~36KB, 배경 72~105KB' 의 근거를 재현한다.
사용: python3 verify_outputs.py [결과폴더] [표.csv]
"""
import csv, os, sys
from PIL import Image
EQ = {"excavator", "bulldozer", "wheel_loader", "dump_truck", "mobile_crane"}


def measure(folder):
    out = {}
    for f in sorted(os.listdir(folder)):
        if f.endswith(".webp"):
            p = os.path.join(folder, f); im = Image.open(p)
            out[f] = (f"{im.size[0]}x{im.size[1]}", im.mode, round(os.path.getsize(p) / 1024))
    return out


def main(folder="결과_WebP", table="가공결과_표.csv"):
    m = measure(folder); bad = 0
    with open(table, encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            got = m.get(r["파일"])
            ok = got and got[0] == r["크기"] and got[1] == r["모드"] and abs(got[2] - int(r["용량KB"])) <= 1
            bad += 0 if ok else 1
            print(("OK  " if ok else "차이"), r["파일"], got, "표:", r["크기"], r["모드"], r["용량KB"])
    eq = [v[2] for k, v in m.items() if k[:-5] in EQ]; bg = [v[2] for k, v in m.items() if k[:-5] not in EQ]
    print(f"장비 {len(eq)}개 {min(eq)}~{max(eq)}KB / 배경 {len(bg)}개 {min(bg)}~{max(bg)}KB / 표와 다른 행 {bad}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main(*sys.argv[1:3])
