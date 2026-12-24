"""Builds the letters that the site's fonts lack (ō, ū, ā, ṅ and so on) from the fonts' own letters and marks.

Neither Shippori Mincho nor Zen Kaku Gothic New contains them, even in the full versions.
Run from the project root, only when a letter has to be added:

    pip install fonttools brotli
    python tools/add-marks.py
"""
from pathlib import Path
from fontTools.fontBuilder import FontBuilder
from fontTools.misc.transform import Offset
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

FONTS = Path("src/assets/fonts")
LETTERS = {
    "macron": "āa ēe īı ōo ūu ĀA ĒE ĪI ŌO ŪU",
    "acute": "śs ńn ŚS ŃN",
    "dot above": "ṅn ṄN ṁm ṀM",
    "dot below": "ṇn ṭt ḍd ṃm ṣs ḥh ṛr ḷl ṆN ṬT ḌD ṂM ṢS ḤH ṚR ḶL",
}
MARKS = {"macron": "¯", "acute": "´", "dot above": ".", "dot below": "."}
SOURCES = {
    "shippori-mincho-latin-500-normal": ("Seeker Marks Mincho", 500),
    "shippori-mincho-latin-700-normal": ("Seeker Marks Mincho", 700),
    "zen-kaku-gothic-new-latin-400-normal": ("Seeker Marks Gothic", 400),
    "zen-kaku-gothic-new-latin-700-normal": ("Seeker Marks Gothic", 700),
}


def build(source: str, family: str, weight: int) -> None:
    font = TTFont(FONTS / f"{source}.woff2")
    cmap, glyphs = font.getBestCmap(), font.getGlyphSet()

    def box(char):
        pen = BoundsPen(glyphs)
        glyphs[cmap[ord(char)]].draw(pen)
        return pen.bounds

    # the space the designers left between o and its two dots
    gap = accent_gap(glyphs, cmap, box)
    drawn, widths, chars = {".notdef": TTGlyphPen(None).glyph()}, {".notdef": (500, 0)}, {}
    for kind, pairs in LETTERS.items():
        for new, base in pairs.split():
            left, bottom, right, top = box(base)
            mark_left, mark_bottom, mark_right, mark_top = box(MARKS[kind])
            # marks sit on the x-height, or on the capitals' height, so that they line up along a word
            line = box("O")[3] if base.isupper() else box("o")[3]
            if kind == "dot below":
                y = min(bottom, 0) - gap * 0.8 - mark_top
            else:
                y = line + gap - mark_bottom
            x = (left + right) / 2 - (mark_left + mark_right) / 2
            pen = TTGlyphPen(None)
            glyphs[cmap[ord(base)]].draw(pen)
            glyphs[cmap[ord(MARKS[kind])]].draw(TransformPen(pen, Offset(round(x), round(y))))
            name = f"uni{ord(new):04X}"
            drawn[name] = pen.glyph()
            widths[name] = (glyphs[cmap[ord(base)]].width, round(left))
            chars[ord(new)] = name

    out = FontBuilder(font["head"].unitsPerEm, isTTF=True)
    out.setupGlyphOrder(list(drawn))
    out.setupCharacterMap(chars)
    out.setupGlyf(drawn)
    out.setupHorizontalMetrics(widths)
    hhea, os2 = font["hhea"], font["OS/2"]
    out.setupHorizontalHeader(ascent=hhea.ascent, descent=hhea.descent, lineGap=hhea.lineGap)
    copyright = font["name"].getDebugName(0) or ""
    out.setupNameTable({
        "copyright": f"{copyright} Accented letters assembled from the original glyphs for Seeker.",
        "familyName": family,
        "styleName": "Bold" if weight == 700 else "Regular",
        "licenseDescription": "This Font Software is licensed under the SIL Open Font License, Version 1.1.",
        "licenseInfoURL": "https://scripts.sil.org/OFL",
    })
    out.setupOS2(
        usWeightClass=weight, sTypoAscender=os2.sTypoAscender, sTypoDescender=os2.sTypoDescender,
        sTypoLineGap=os2.sTypoLineGap, usWinAscent=os2.usWinAscent, usWinDescent=os2.usWinDescent,
    )
    out.setupPost()
    out.font.flavor = "woff2"
    target = FONTS / f"{source.replace('latin', 'marks')}.woff2"
    out.save(target)
    print(target, target.stat().st_size, "bytes,", len(chars), "letters, gap", gap)


def accent_gap(glyphs, cmap, box):
    """Distance from the top of o to the underside of its umlaut."""
    pen = DecomposingRecordingPen(glyphs)
    glyphs[cmap[ord("ö")]].draw(pen)
    lows, points = [], []
    for operator, args in pen.value:
        points += [p[1] for p in args if p]
        if operator in ("closePath", "endPath"):
            lows.append(min(points))
            points = []
    top = box("o")[3]
    return round(min(low for low in lows if low > top) - top)


for source, (family, weight) in SOURCES.items():
    build(source, family, weight)
