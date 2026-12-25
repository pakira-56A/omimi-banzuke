#!/usr/bin/env python3
"""Mochiy Pop One（笑い部門の書体）を少し細くして、画面用に字の範囲ごとの woff2 へ分ける。

元の src/assets/fonts/MochiyPopOne-Regular.ttf は約5MBあり、太さは1種類しか無い。
画面の小さい字は太いので、輪郭を THIN だけ内側へ削って細くし、unicode-range つきの小分けにして、出ている字の分だけ取りに行かせる。
シェア画像も、細くした丸ごと版（MochiyPopOne-Thin.ttf）で描く。

使い方（書体を作り直したときだけ回す）:
  python3 -m venv /tmp/mochiy-venv && /tmp/mochiy-venv/bin/pip install fonttools brotli skia-pathops
  /tmp/mochiy-venv/bin/python scripts/build-mochiy-thin-subsets.py

作る物:
  src/assets/fonts/MochiyPopOne-Thin.ttf
  src/assets/fonts/mochiy-thin/NN.woff2
  src/lib/mochiy-thin-faces.ts（next/font/local の定義。手で直さない）
"""
from pathlib import Path

import pathops
from fontTools import subset
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "src/assets/fonts/MochiyPopOne-Regular.ttf"
# 細くした書体の丸ごと版。シェア画像を描くときに読む
THIN_TTF = ROOT / "src/assets/fonts/MochiyPopOne-Thin.ttf"
OUT_DIR = ROOT / "src/assets/fonts/mochiy-thin"
OUT_TS = ROOT / "src/lib/mochiy-thin-faces.ts"

KANJI = (0x4E00, 0x9FFF)
# 漢字は、番号の順に約320字ずつに分ける（1ファイル 50KB 前後）
KANJI_PER_FILE = 320
# かな・英数字・よく使う記号。部門名「笑い」のかなはここに入る
BASE_RANGES = [(0x0000, 0x00FF), (0x2000, 0x206F), (0x3000, 0x30FF), (0xFF00, 0xFFEF)]
# 輪郭の片側を削る幅（書体の単位。1000 で1字分）
THIN = 12


def thin_font(out_path):
    """元の書体の全部の字を、THIN だけ細くして out_path に保存する"""
    font = TTFont(SOURCE)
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


def main():
    cps = sorted(TTFont(SOURCE).getBestCmap())
    kanji = [cp for cp in cps if KANJI[0] <= cp <= KANJI[1]]
    base = [cp for cp in cps if in_ranges(cp, BASE_RANGES)]
    rest = [cp for cp in cps if cp not in set(kanji) and cp not in set(base)]
    groups = [base, rest] + [kanji[i : i + KANJI_PER_FILE] for i in range(0, len(kanji), KANJI_PER_FILE)]

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for old in OUT_DIR.glob("*.woff2"):
        old.unlink()

    thin_font(THIN_TTF)

    lines = []
    for index, group in enumerate(groups):
        name = f"{index:02d}"
        options = subset.Options(flavor="woff2", layout_features=["*"], notdef_outline=True)
        font = subset.load_font(str(THIN_TTF), options)
        subsetter = subset.Subsetter(options)
        subsetter.populate(unicodes=group)
        subsetter.subset(font)
        subset.save_font(font, str(OUT_DIR / f"{name}.woff2"), options)
        lines.append(
            f'const mochiyThin{name} = localFont({{ src: "../assets/fonts/mochiy-thin/{name}.woff2", weight: "400", display: "swap", preload: false, adjustFontFallback: false, '
            f'declarations: [{{ prop: "unicode-range", value: "{unicode_range(group)}" }}] }});'
        )

    names = ", ".join(f"mochiyThin{index:02d}" for index in range(len(groups)))
    OUT_TS.write_text(
        "// scripts/build-mochiy-thin-subsets.py が作るファイル。手で直さない。\n"
        "// 少し細くした Mochiy Pop One（笑い部門の書体）を、字の範囲ごとに分けて読む。ブラウザは、画面に出ている字が入ったファイルだけを取りに行く。\n"
        "// next/font は、引数をその場に書いた値でしか受け取らないので、1ファイルに1行ずつ並べている\n"
        'import localFont from "next/font/local";\n\n'
        + "\n".join(lines)
        + "\n\n// font-family に並べる名前（前から順に、その字を持つファイルが使われる）\n"
        + f"export const MOCHIY_THIN_FAMILY = [{names}].map((face) => face.style.fontFamily).join(\", \");\n",
        encoding="utf-8",
    )
    sizes = sorted(path.stat().st_size for path in OUT_DIR.glob("*.woff2"))
    print(f"{len(groups)} files, total {sum(sizes)} bytes, max {sizes[-1]} bytes")


if __name__ == "__main__":
    main()
