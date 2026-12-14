# usage: python sheet.py <prefix> <out_prefix> f1,f2,... [cols] [w]
import sys
from PIL import Image, ImageDraw
pre, outp, frames = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3].split(",")]
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 5
w = int(sys.argv[5]) if len(sys.argv) > 5 else 270
h = w * 16 // 9
per = cols * 2
for s in range(0, len(frames), per):
    chunk = frames[s:s + per]
    sheet = Image.new("RGB", (cols * w, 2 * h), "white")
    for i, f in enumerate(chunk):
        im = Image.open(f"{pre}{f}.jpg").resize((w, h))
        d = ImageDraw.Draw(im); d.rectangle([0, 0, 52, 18], fill="black"); d.text((4, 3), str(f), fill="white")
        sheet.paste(im, ((i % cols) * w, (i // cols) * h))
    sheet.save(f"{outp}{s // per}.jpg", quality=88)
    print(f"{outp}{s // per}.jpg")
