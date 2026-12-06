# 03. 게임 그림 가공 재현 + 자동 점검 (코랩에서 실행)
# ------------------------------------------------------------
# 하는 일
#   1) Gemini로 만든 "원본 그림"(흰 배경)을 올리면
#   2) 게임에 쓴 것과 같은 방식으로 배경을 투명하게 만들고(장비) / 줄여서(배경) WebP로 저장하고
#   3) 결과가 게임에 쓸 수 있는 상태인지 자동으로 점검한다.
# 하지 않는 일
#   - 그림을 새로 만들지 않는다(생성은 Gemini).
#   - 어린이 눈에 예쁜지는 판단하지 않는다(사람이 눈으로 확인).
# 사용법
#   - 파일 이름에 장비 id가 들어 있어야 한다:
#     excavator, bulldozer, wheel_loader, dump_truck, mobile_crane  (예: excavator.png)
#   - 배경은 pit, road, yard, plant, garage, site 가 들어 있는 이름 (예: pit.png)
#   - 코랩: 이 파일 전체를 한 셀에 붙여 넣고 실행 -> 업로드 창에서 원본 그림 선택
#   - 로컬: python 03_asset_processing_paste.py <원본폴더> <결과폴더>
# ------------------------------------------------------------
import os, sys, io
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

EQUIPMENT = ["excavator", "bulldozer", "wheel_loader", "dump_truck", "mobile_crane"]
BACKGROUNDS = ["pit", "road", "yard", "plant", "garage", "site"]
SIZE = 560          # 장비 정사각 캔버스
BG_WIDTH = 1600     # 배경 가로 폭


# ---------- 1. 장비: 흰 배경 -> 투명 ----------
def flood(cand):
    """그림 가장자리에서 시작해 이어진 영역(4방향)을 채운다."""
    seed = np.zeros_like(cand)
    seed[0, :] = seed[-1, :] = seed[:, 0] = seed[:, -1] = True
    reach = seed & cand
    while True:
        g = reach.copy()
        g[1:, :] |= reach[:-1, :]; g[:-1, :] |= reach[1:, :]
        g[:, 1:] |= reach[:, :-1]; g[:, :-1] |= reach[:, 1:]
        g &= cand
        if (g == reach).all():
            return reach
        reach = g


def remove_background(im):
    """RGB 원본 -> RGBA 560x560 (배경 투명, 바닥 그림자는 반투명)."""
    im = im.convert("RGB").resize((900, 900), Image.LANCZOS)
    a = np.asarray(im).astype(np.int16)
    mn, mx = a.min(2), a.max(2)
    chroma = mx - mn
    cand = (mn >= 222) & (chroma <= 38)                  # 흰색에 가까운 후보
    lab, n = ndimage.label(cand)                          # 연결 성분 라벨링
    sizes = ndimage.sum(cand, lab, range(1, n + 1))
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])).tolist()) - {0}
    # 가장자리에 닿은 흰색 + 큰 닫힌 흰색(팔 사이 틈)은 배경, 작은 흰색(눈·창문)은 유지
    keep = [i + 1 for i, s in enumerate(sizes) if (i + 1) in border or s >= 14000]
    bg = np.isin(lab, keep)
    soft = flood((mn >= 120) & (chroma <= 50)) & ~bg      # 바닥 그림자
    soft[: int(0.74 * soft.shape[0]), :] = False          # 아래쪽만(크레인 갈고리 보호)
    alpha = np.full(mn.shape, 255, np.uint8)
    alpha[bg] = 0
    shade = np.clip((236 - mn[soft]) / (236 - 120), 0, 1) * 70
    alpha[soft] = shade.astype(np.uint8)
    rgb = np.asarray(im).copy()
    rgb[soft] = 0
    obj = Image.fromarray((alpha > 128).astype(np.uint8) * 255).filter(ImageFilter.MinFilter(3))
    edge = (alpha > 128) & ~(np.asarray(obj) > 0)         # 가장자리 1px 흰 테두리 제거
    alpha[edge] = 0
    alpha_img = Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(0.8))
    out = Image.fromarray(np.dstack([rgb, np.asarray(alpha_img)]), "RGBA")
    ys, xs = np.where(np.asarray(alpha_img) > 128)
    pad = 6
    box = (max(0, xs.min() - pad), max(0, ys.min() - pad),
           min(900, xs.max() + 1 + pad), min(900, ys.max() + 1 + pad + 18))
    out = out.crop(box)
    w, h = out.size
    s = (SIZE * 0.94) / max(w, h)
    out = out.resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS)
    canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    canvas.paste(out, ((SIZE - out.width) // 2, (SIZE - out.height) // 2), out)
    return canvas


# ---------- 2. 배경: 줄이기 ----------
def shrink_background(im):
    im = im.convert("RGB")
    return im.resize((BG_WIDTH, round(im.height * BG_WIDTH / im.width)), Image.LANCZOS)


# ---------- 3. 자동 점검 ----------
def webp_bytes(im, quality):
    b = io.BytesIO(); im.save(b, "WEBP", quality=quality, method=6); return b.getvalue()


def check_equipment(img_rgba, nbytes):
    """게임에 쓸 수 있는 장비 그림인지 점검. (이름, 값, 통과 여부) 목록을 돌려준다."""
    a = np.asarray(img_rgba)
    alpha = a[..., 3]
    h, w = alpha.shape
    solid = alpha > 128
    ratio = solid.mean()
    ys, xs = np.where(solid)
    cx, cy = xs.mean() / w, ys.mean() / h
    c = 6
    corners = [alpha[:c, :c], alpha[:c, -c:], alpha[-c:, :c], alpha[-c:, -c:]]
    corner_max = max(int(x.max()) for x in corners)
    # 가장자리(불투명-투명 경계) 픽셀 중 거의 흰색인 비율 = 흰 테두리 잔여
    obj_a = ndimage.binary_erosion(solid)
    edge = solid & ~obj_a
    near_white = (a[..., :3].min(2) >= 235) & edge
    halo = near_white.sum() / max(1, edge.sum())
    return [
        ("RGBA 560x560", f"{img_rgba.mode} {w}x{h}", img_rgba.mode == "RGBA" and (w, h) == (SIZE, SIZE)),
        ("네 모서리 완전 투명", f"alpha 최대 {corner_max}", corner_max == 0),
        ("장비가 차지하는 비율 10~80%", f"{ratio*100:.1f}%", 0.10 <= ratio <= 0.80),
        ("무게중심이 중앙 근처(±15%)", f"x {cx:.2f}, y {cy:.2f}", abs(cx - .5) <= .15 and abs(cy - .5) <= .15),
        ("가장자리 흰 테두리 5% 미만", f"{halo*100:.1f}%", halo < 0.05),
        ("파일 크기 100KB 이하", f"{nbytes/1024:.0f}KB", nbytes <= 100 * 1024),
    ]


def check_background(img, nbytes):
    w, h = img.size
    return [
        ("가로 1600px", f"{w}x{h}", w == BG_WIDTH),
        ("가로세로 비율 16:9 근처", f"{w/h:.2f}", abs(w / h - 16 / 9) < 0.08),
        ("파일 크기 150KB 이하", f"{nbytes/1024:.0f}KB", nbytes <= 150 * 1024),
    ]


def find_key(filename, keys):
    low = filename.lower()
    for k in keys:
        if k in low:
            return k
    return None


def run(src_dir, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    rows, fails, found = [], 0, set()
    for fn in sorted(os.listdir(src_dir)):
        path = os.path.join(src_dir, fn)
        if not fn.lower().endswith((".png", ".jpg", ".jpeg", ".webp")):
            continue
        orig_kb = os.path.getsize(path) / 1024
        eq, bg = find_key(fn, EQUIPMENT), find_key(fn, BACKGROUNDS)
        if eq:
            res = remove_background(Image.open(path)); data = webp_bytes(res, 86); key = eq
            checks = check_equipment(Image.open(io.BytesIO(data)).convert("RGBA"), len(data))
        elif bg:
            res = shrink_background(Image.open(path)); data = webp_bytes(res, 74); key = bg
            checks = check_background(res, len(data))
        else:
            print(f"- {fn}: 이름에 장비/배경 id가 없어 건너뜀"); continue
        open(os.path.join(out_dir, key + ".webp"), "wb").write(data)
        found.add(key)
        print(f"\n[{key}] 원본 {orig_kb:.0f}KB -> {len(data)/1024:.0f}KB ({100-len(data)/1024/orig_kb*100:.1f}% 감소)")
        for name, val, ok in checks:
            print(f"   {'PASS' if ok else 'FAIL'}  {name}: {val}")
            fails += (not ok)
        rows.append((key, orig_kb, len(data) / 1024))
    missing = [k for k in EQUIPMENT + BACKGROUNDS if k not in found]
    print("\n==== 요약 ====")
    print(f"처리한 그림 {len(rows)}개, 점검 FAIL {fails}건" + (f", 올리지 않은 그림: {missing}" if missing else ""))
    print("※ 이 점검은 '게임에 쓸 수 있는 형식인지'만 본다. 그림이 예쁜지·장비로 알아볼 수 있는지는 사람이 눈으로 확인한다.")
    return rows, fails


def show(out_dir):
    import matplotlib.pyplot as plt
    fs = [f for f in sorted(os.listdir(out_dir)) if f.endswith(".webp")]
    fig, ax = plt.subplots(1, len(fs), figsize=(3 * len(fs), 3))
    ax = np.atleast_1d(ax)
    for a_, f in zip(ax, fs):
        im = Image.open(os.path.join(out_dir, f)).convert("RGBA")
        bgc = Image.new("RGBA", im.size, (70, 90, 140, 255)); bgc.alpha_composite(im)
        a_.imshow(bgc); a_.set_title(f[:-5]); a_.axis("off")
    plt.show()


if __name__ == "__main__":
    if len(sys.argv) >= 3:
        run(sys.argv[1], sys.argv[2])
    else:
        try:
            from google.colab import files
            os.makedirs("originals", exist_ok=True)
            print("원본 그림을 선택하세요 (파일 이름에 excavator, pit 같은 id 포함).")
            for name, data in files.upload().items():
                open(os.path.join("originals", name), "wb").write(data)
            run("originals", "processed")
            show("processed")
        except ImportError:
            print("사용법: python 03_asset_processing_paste.py <원본폴더> <결과폴더>")
