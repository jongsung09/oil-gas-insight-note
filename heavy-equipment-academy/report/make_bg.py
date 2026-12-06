"""PPT 배경 이미지 생성: 게임 배경(백데이터 06 결과)에 흰/남색 막을 씌우고 검정·노랑 안전 줄무늬를 더한다."""
import sys, os
from PIL import Image, ImageDraw
SRC = sys.argv[1] if len(sys.argv) > 1 else "backdata/06_영상처리/결과_WebP"
W, H = 1600, 900
Y, K = (255, 201, 51), (28, 28, 28)

def stripes(im, y0, h, step=44):
    d = ImageDraw.Draw(im)
    for i in range(-h, W + h, step * 2):
        d.polygon([(i, y0 + h), (i + step, y0 + h), (i + step + h, y0), (i + h, y0)], fill=Y)
    # 줄무늬 사이를 검정으로: 먼저 검정 바탕을 깔고 노랑을 얹는 편이 간단
def band(im, y0, h):
    d = ImageDraw.Draw(im); d.rectangle([0, y0, W, y0 + h], fill=K); stripes(im, y0, h)
    # 띠 밖으로 삐져나온 부분 정리
    return im

def make(name, bg, overlay, alpha, out, top=22, bottom=22):
    im = Image.open(os.path.join(SRC, bg + ".webp")).convert("RGB").resize((W, H))
    im = Image.blend(im, Image.new("RGB", (W, H), overlay), alpha)
    layer = Image.new("RGB", (W, H), K); band(layer, 0, top)
    top_img = layer.crop((0, 0, W, top)); im.paste(top_img, (0, 0))
    layer = Image.new("RGB", (W, H), K); band(layer, 0, bottom)
    im.paste(layer.crop((0, 0, W, bottom)), (0, H - bottom))
    im.save(out, "JPEG", quality=85); print(out, os.path.getsize(out) // 1024, "KB")

make("content", "road", (255, 255, 255), 0.86, "bg_content.jpg")
make("appendix", "garage", (255, 255, 255), 0.86, "bg_appendix.jpg")
make("cover", "site", (31, 42, 68), 0.80, "bg_cover.jpg", top=34, bottom=34)
