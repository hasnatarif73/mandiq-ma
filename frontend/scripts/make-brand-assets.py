"""Creates the favicon set and the social-share image from the official logo file.

Nothing is recoloured or stretched: the favicon is an unaltered square crop of
the "M" mark, and the share image is the whole logo scaled proportionally.
"""
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
LOGO = ROOT / "src" / "assets" / "logos" / "logo-on-dark.png"
OUT = ROOT / "public"
OUT.mkdir(exist_ok=True)

logo = Image.open(LOGO).convert("RGB")
if logo.size != (910, 752):
    sys.exit(f"Unexpected logo size {logo.size}. The crop box below was made for 864x711. Tell your developer.")

background = logo.getpixel((5, 5))  # the logo file's own background colour
print("Logo background colour:", background)

# Square crop around the M mark (text starts below y=480)
mark = logo.crop((200, 5, 670, 475))


def save_png(image, size, name):
    image.resize((size, size), Image.LANCZOS).save(OUT / name, optimize=True)


save_png(mark, 32, "favicon-32.png")
save_png(mark, 180, "apple-touch-icon.png")
save_png(mark, 192, "icon-192.png")
save_png(mark, 512, "icon-512.png")
mark.resize((256, 256), Image.LANCZOS).save(OUT / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])

# Share image: whole logo, same proportions, centred on a canvas of the same colour
canvas = Image.new("RGB", (1200, 630), background)
height = 520
width = round(logo.width * height / logo.height)
scaled = logo.resize((width, height), Image.LANCZOS)
canvas.paste(scaled, ((1200 - width) // 2, (630 - height) // 2))
canvas.save(OUT / "og-image.png", optimize=True)

print("Created files in", OUT)