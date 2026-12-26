#!/usr/bin/env python3
"""部門の書体（ドーパミン＝Omimi Gothic、微笑み＝Mochiy Pop One）を少し細くして、画面用に字の範囲ごとの woff2 へ分ける。

どちらも太さは1種類しか無く、画面の小さい字は太い。
輪郭を THIN だけ内側へ削って細くし、unicode-range つきの小分けにして、出ている字の分だけ取りに行かせる。
シェア画像も、細くした丸ごと版（*-Thin.ttf）で描く。

使い方（書体を作り直したときだけ回す）:
  python3 -m venv /tmp/font-venv && /tmp/font-venv/bin/pip install fonttools brotli skia-pathops
  /tmp/font-venv/bin/python scripts/build-thin-subsets.py

作る物（書体ごと）:
  src/assets/fonts/<書体>-Thin.ttf
  src/assets/fonts/<slug>-thin/NN.woff2
  src/lib/<slug>-thin-faces.ts（next/font/local の定義。手で直さない）
"""
from pathlib import Path

import pathops
from fontTools import subset
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / "src/assets/fonts"
# (slug, 元の書体, 細くした丸ごと版, 画面に出す名前)
TARGETS = [
    ("omimi", "OmimiGothic-Regular.ttf", "OmimiGothic-Thin.ttf", "Omimi Gothic（ドーパミン部門の書体）"),
    ("mochiy", "MochiyPopOne-Regular.ttf", "MochiyPopOne-Thin.ttf", "Mochiy Pop One（微笑み部門の書体）"),
]

KANJI = (0x4E00, 0x9FFF)
# 漢字は、番号の順に約320字ずつに分ける（1ファイル 50KB 前後）
KANJI_PER_FILE = 320
# かな・英数字・よく使う記号。部門名「微笑み」のかなはここに入る
BASE_RANGES = [(0x0000, 0x00FF), (0x2000, 0x206F), (0x3000, 0x30FF), (0xFF00, 0xFFEF)]
# 輪郭の片側を削る幅（書体の単位。1000 で1字分）
THIN = 12


def thin_font(source, out_path):
    """source の全部の字を、THIN だけ細くして out_path に保存する"""
    font = TTFont(source)
    glyphs = font.getGlyphSet()
    glyf = font["glyf"]
    thinned = {}
    for name in font.getGlyphOrder():
        path = pathops.Path()
        glyphs[name].draw(path.getPen(glyphSet=glyphs))
        if not list(path.segments):
            continue
        edge = pathops.Path(path)
        edge.stroke(THIN * 2, pathops.LineCap.BUTT_CAP, pathops.LineJoin.MITER_JOIN, 4)
        edge.convertConicsToQuads()
        result = pathops.op(path, edge, pathops.PathOp.DIFFERENCE)
        pen = TTGlyphPen(None)
        result.draw(Cu2QuPen(pen, max_err=1.0, reverse_direction=False))
        thinned[name] = pen.glyph()
    for name, glyph in thinned.items():
        glyf[name] = glyph
        glyph.recalcBounds(glyf)
        font["hmtx"][name] = (font["hmtx"][name][0], getattr(glyph, "xMin", 0))
    font.save(out_path)


def in_ranges(cp, ranges):
    return any(lo <= cp <= hi for lo, hi in ranges)


# unicode-range を短く書くため、この数までの飛び番号はつなげて1つの範囲にする。
# 範囲に入っていて書体に無い字は、ファイルを取りに行ったあと本文の書体で出る（見た目は変わらない）
MAX_GAP = 256


def to_ranges(cps):
    """字の番号の並びを、近い番号ごとの (最初, 最後) にまとめる"""
    ranges = []
    for cp in sorted(cps):
        if ranges and cp <= ranges[-1][1] + MAX_GAP:
            ranges[-1][1] = cp
        else:
            ranges.append([cp, cp])
    return ranges


def unicode_range(cps):
    return ", ".join(f"U+{lo:X}" if lo == hi else f"U+{lo:X}-{hi:X}" for lo, hi in to_ranges(cps))


def build(slug, source_name, thin_name, title):
    source = FONTS / source_name
    thin_ttf = FONTS / thin_name
    out_dir = FONTS / f"{slug}-thin"
    out_ts = ROOT / f"src/lib/{slug}-thin-faces.ts"
    cps = sorted(TTFont(source).getBestCmap())
    kanji = [cp for cp in cps if KANJI[0] <= cp <= KANJI[1]]
    base = [cp for cp in cps if in_ranges(cp, BASE_RANGES)]
    rest = [cp for cp in cps if cp not in set(kanji) and cp not in set(base)]
    groups = [base, rest] + [kanji[i : i + KANJI_PER_FILE] for i in range(0, len(kanji), KANJI_PER_FILE)]

    out_dir.mkdir(parents=True, exist_ok=True)
    for old in out_dir.glob("*.woff2"):
        old.unlink()

    thin_font(source, thin_ttf)

    lines = []
    for index, group in enumerate(groups):
        name = f"{index:02d}"
        options = subset.Options(flavor="woff2", layout_features=["*"], notdef_outline=True)
        font = subset.load_font(str(thin_ttf), options)
        subsetter = subset.Subsetter(options)
        subsetter.populate(unicodes=group)
        subsetter.subset(font)
        subset.save_font(font, str(out_dir / f"{name}.woff2"), options)
        lines.append(
            f'const {slug}Thin{name} = localFont({{ src: "../assets/fonts/{slug}-thin/{name}.woff2", weight: "400", display: "swap", preload: false, adjustFontFallback: false, '
            f'declarations: [{{ prop: "unicode-range", value: "{unicode_range(group)}" }}] }});'
        )

    names = ", ".join(f"{slug}Thin{index:02d}" for index in range(len(groups)))
    out_ts.write_text(
        "// scripts/build-thin-subsets.py が作るファイル。手で直さない。\n"
        f"// 少し細くした {title}を、字の範囲ごとに分けて読む。ブラウザは、画面に出ている字が入ったファイルだけを取りに行く。\n"
        "// next/font は、引数をその場に書いた値でしか受け取らないので、1ファイルに1行ずつ並べている\n"
        'import localFont from "next/font/local";\n\n'
        + "\n".join(lines)
        + "\n\n// font-family に並べる名前（前から順に、その字を持つファイルが使われる）\n"
        + f"export const {slug.upper()}_THIN_FAMILY = [{names}].map((face) => face.style.fontFamily).join(\", \");\n",
        encoding="utf-8",
    )
    sizes = sorted(path.stat().st_size for path in out_dir.glob("*.woff2"))
    print(f"{slug}: {len(groups)} files, total {sum(sizes)} bytes, max {sizes[-1]} bytes")


def main():
    for target in TARGETS:
        build(*target)


if __name__ == "__main__":
    main()
