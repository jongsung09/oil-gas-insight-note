"""스텝 4 백데이터: Gemini 원본 그림 폴더의 구성을 점검한다 (개수·이름·해상도·16:9).
사용: python3 check_originals.py 원본_배경6   (또는 장비 원본 폴더)
기대: 배경은 pit/road/yard/plant/garage/site, 장비는 excavator/bulldozer/wheel_loader/dump_truck/mobile_crane 이름이 파일명에 들어 있을 것.
"""
import os, sys
from PIL import Image
BG = ["pit", "road", "yard", "plant", "garage", "site"]
EQ = ["excavator", "bulldozer", "wheel_loader", "dump_truck", "mobile_crane"]


def main(folder):
    files = sorted(f for f in os.listdir(folder) if f.lower().endswith((".png", ".jpg", ".jpeg", ".webp")))
    names = BG if any(any(k in f for k in BG) for f in files) else EQ
    bad = 0
    for f in files:
        im = Image.open(os.path.join(folder, f)); w, h = im.size
        print(f"{f}: {w}x{h}, 비율 {w/h:.2f}, {os.path.getsize(os.path.join(folder, f))//1024}KB")
    missing = [k for k in names if not any(k in f for f in files)]
    print(f"파일 {len(files)}개, 기대 {len(names)}개, 빠진 이름: {missing or '없음'}")
    sys.exit(1 if missing else 0)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "원본_배경6")
