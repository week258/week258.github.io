# Created by 周隆鑫 · provenance seal: QA-OCEAN-ZLX-20261104-0/1
"""生成社交分享封面（1200x630）。重新生成：python3 tools/make_og.py"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "og-cover.png"

IVORY = (243, 236, 223)
INK = (36, 29, 22)
SOFT = (76, 64, 52)
MUTED = (139, 122, 103)
GOLD = (157, 101, 40)
GOLD_LIGHT = (201, 161, 105)
GOLD_DARK = (108, 68, 30)

SANS = "/System/Library/Fonts/Hiragino Sans GB.ttc"
MONO = "/System/Library/Fonts/Menlo.ttc"

W, H = 1200, 630


def font(path, size, index=0):
    return ImageFont.truetype(path, size, index=index)


def draw_grid(img):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    step = 24
    for x in range(0, W, step):
        draw.line([(x, 0), (x, H)], fill=(105, 74, 42, 26), width=1)
    for y in range(0, H, step):
        draw.line([(0, y), (W, y)], fill=(105, 74, 42, 26), width=1)
    img.alpha_composite(layer)


def draw_glow(img):
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    g.ellipse([W - 520, -260, W + 200, 360], fill=(214, 178, 128, 90))
    g.ellipse([-200, H - 300, 380, H + 160], fill=(255, 252, 245, 120))
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(40)))


def draw_shark(draw, ox, oy, scale):
    body = [
        (0.04, 0.545), (0.15, 0.485), (0.30, 0.455), (0.42, 0.445),
        (0.485, 0.275), (0.545, 0.445), (0.66, 0.455), (0.77, 0.465),
        (0.895, 0.375), (0.855, 0.505), (0.935, 0.63), (0.755, 0.565),
        (0.60, 0.605), (0.44, 0.615), (0.27, 0.605), (0.12, 0.575),
    ]
    fin = [(0.415, 0.60), (0.465, 0.725), (0.535, 0.60)]
    cells, cell = 8, 8
    cols = int(560 * scale / cell)
    rows = int(300 * scale / cell)

    def inside(px, py, poly):
        hit = False
        j = len(poly) - 1
        for i, (xi, yi) in enumerate(poly):
            xj, yj = poly[j]
            if (yi > py) != (yj > py):
                if px < (xj - xi) * (py - yi) / ((yj - yi) or 1e-9) + xi:
                    hit = not hit
            j = i
        return hit

    for r in range(rows):
        for c in range(cols):
            nx = (c + 0.5) / cols
            ny = (r + 0.5) / rows
            if not (inside(nx, ny, body) or inside(nx, ny, fin)):
                continue
            depth = abs(ny - 0.5)
            if depth < 0.06:
                color = GOLD_LIGHT
            elif depth < 0.14:
                color = GOLD
            else:
                color = GOLD_DARK
            x = ox + c * cell
            y = oy + r * cell
            draw.rectangle([x, y, x + cell - 2, y + cell - 2], fill=color)
    # 眼睛
    ex = ox + int(0.085 * cols) * cell
    ey = oy + int(0.53 * rows) * cell
    draw.rectangle([ex, ey, ex + cell - 2, ey + cell - 2], fill=(58, 38, 20))


def main():
    img = Image.new("RGBA", (W, H), IVORY + (255,))
    draw_grid(img)
    draw_glow(img)
    draw = ImageDraw.Draw(img)

    draw_shark(draw, 628, 226, 1.0)

    label = font(MONO, 17)
    draw.text((84, 118), "P O R T F O L I O   ·   2 0 2 6", font=label, fill=GOLD)
    draw.text((520, 118), "· 周隆鑫", font=font(SANS, 19), fill=GOLD)

    big = font(SANS, 104)
    draw.text((78, 160), "山高万仞", font=big, fill=INK)

    accent = font(SANS, 74)
    draw.text((78, 300), "只登一步", font=accent, fill=GOLD)

    sub = font(SANS, 24)
    draw.text((84, 432), "数据质检员 · 工具设计者", font=sub, fill=SOFT)

    meta = font(MONO, 15)
    draw.text((84, 480), "MULTI-AGENT  /  AUTOMATED PIPELINE  /  ORCHESTRATION", font=meta, fill=MUTED)

    draw.line([(84, 548), (1116, 548)], fill=(104, 75, 44, 46), width=1)
    credit = font(MONO, 15)
    draw.text((84, 566), "Created By", font=credit, fill=MUTED)
    draw.text((196, 563), "周隆鑫", font=font(SANS, 17), fill=MUTED)
    draw.text((936, 566), "QA OCEAN", font=credit, fill=(171, 155, 135))

    img.convert("RGB").save(OUT, "PNG", optimize=True)
    print("wrote", OUT, OUT.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
