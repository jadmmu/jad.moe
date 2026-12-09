import sys
from PIL import Image

ink = Image.open(sys.argv[1]).convert('RGBA')
out = sys.argv[2]
size = 180
w, h = ink.size
mask = ink.crop((int(w * 0.30), int(h * 0.04), int(w * 0.96), int(h * 0.70))).split()[3]
side = max(mask.size)
square = Image.new('L', (side, side), 0)
square.paste(mask, ((side - mask.width) // 2, (side - mask.height) // 2))
lines = square.resize((int(size * 0.86), int(size * 0.86)), Image.LANCZOS)
tile = Image.new('RGBA', (size, size), (21, 20, 17, 255))
offset = (size - lines.width) // 2
tile.paste(Image.new('RGBA', lines.size, (238, 229, 210, 255)), (offset, offset), lines)
tile.save(out, optimize=True)
