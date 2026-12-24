"""
Cuts the two typefaces of the site down to the letters it uses: Mona Sans in
its wide and heavy cuts for the headings, Onest for everything else. The
sources are the variable files of @fontsource-variable, or of the folder given
as the first argument; the results are one Latin and one Polish file per face
in src/assets/fonts.

  uv run --with fonttools --with brotli python .tools/fonts/subset.py
"""

import sys

from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

LATIN = [*range(0x20, 0x7F), *range(0xA0, 0xAD), *range(0xAE, 0x100), 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D]
LATIN += [0x201E, 0x2026, 0x20AC, 0x2191, 0x2193, 0x2212]
POLISH = [ord(letter) for letter in "ĄąĆćĘęŁłŃńŚśŹźŻż"]
FACES = {
    "mona-sans": ("standard", {"wght": (600, 900), "wdth": (100, 125)}),
    "onest": ("wght", {"wght": (400, 800)}),
}
FOLDER = sys.argv[1] if len(sys.argv) > 1 else "node_modules/@fontsource-variable"

for face, (axes, limits) in FACES.items():
    for part, letters in {"latin": LATIN, "latin-ext": POLISH}.items():
        source = f"{FOLDER}/{face}/files/{face}-{part}-{axes}-normal.woff2"
        font = instantiateVariableFont(TTFont(source), limits)
        options = Options()
        options.flavor = "woff2"
        options.layout_features = ["ccmp", "kern", "liga", "locl", "mark", "tnum"]
        cut = Subsetter(options)
        cut.populate(unicodes=letters)
        cut.subset(font)
        font.flavor = "woff2"
        name = "latin" if part == "latin" else "polish"
        font.save(f"src/assets/fonts/{face}-{name}.woff2")
