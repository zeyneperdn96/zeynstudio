#!/usr/bin/env python3
"""
Slice the Wrapped '26 reference sheets into reusable transparent assets.

    python3 wrapped/tools/slice_kit.py \
        --objects     wrapped/source/<3d objects sheet>.png \
        --stickers    wrapped/source/<holographic stickers sheet>.png \
        --sprites     wrapped/source/<pixel sprite sheet>.png \
        --badges      wrapped/source/<achievement badges>.png \
        --backgrounds wrapped/source/<6 backgrounds grid>.png

Any flag can be left out. Writes WebP files to wrapped/assets/kit/ and
rewrites wrapped/assets/kit/manifest.js, which art.js reads: every name found
there replaces the code-drawn SVG stand-in automatically.

How the cut-out works (pure Pillow, no numpy):
  * each object has a crop box in FRACTIONS of the sheet (so any resolution works)
  * background removal = "magic wand from the crop border": a pixel becomes
    background if it is reached from the border AND it is close to its
    neighbour (smooth gradient) AND close to the local background colour.
    Object outlines/shading stop the fill, so white objects on a light
    background survive. Then the alpha is feathered by 1px.
  * badges with a real alpha channel just keep it.
  * backgrounds: the white gutters of the 3x2 grid are detected and cut out.
The VHS concept sheet is deliberately NOT sliced (its covers are not real work).
"""
import argparse, os, sys
from collections import deque
from PIL import Image, ImageFilter, ImageChops

HERE = os.path.dirname(os.path.abspath(__file__))
KIT = os.environ.get('WRAPPED_KIT_DIR') or os.path.normpath(os.path.join(HERE, '..', 'assets', 'kit'))

# (name, x0, y0, x1, y1) as fractions of the sheet — measured on the sheets sent 2026-12-03
BOXES = {
    'objects': [
        ('obj-crt', .000, .000, .378, .612), ('obj-floppy', .443, .148, .697, .558), ('obj-cd', .703, .088, .937, .447),
        ('obj-mouse', .000, .618, .172, .988), ('obj-keyboard', .173, .628, .548, .988), ('obj-folder', .578, .548, .812, .992),
        ('obj-hourglass', .813, .578, .972, .997),
    ],
    'stickers': [
        ('st-star-chrome', .000, .000, .200, .300), ('st-star-blue', .294, .000, .452, .215), ('st-cd', .455, .000, .612, .202),
        ('st-orbit', .608, .018, .787, .218), ('st-heart', .843, .033, 1.00, .247), ('st-folder', .371, .198, .502, .347),
        ('st-globe', .538, .208, .657, .382), ('st-flower', .678, .183, .832, .402), ('st-arrow', .018, .398, .192, .602),
        ('st-atom', .278, .362, .567, .592), ('st-chevron', .578, .408, .692, .502), ('st-burst', .698, .383, .932, .632),
        ('st-torus', .004, .583, .187, .777), ('st-flag', .223, .553, .402, .747), ('st-atom-small', .413, .573, .552, .747),
        ('st-sparkle-lime', .573, .538, .692, .712), ('st-ball', .713, .628, .772, .712), ('st-ring-pink', .783, .543, .992, .747),
        ('st-wave', .000, .768, .202, .982), ('st-flower-pink', .288, .748, .407, .932), ('st-cube', .418, .788, .547, .982),
        ('st-rays', .563, .798, .692, .982), ('st-star-outline', .698, .738, .817, .922), ('st-rings', .843, .768, .952, .972),
    ],
    'sprites': [
        ('px-cursor', .040, .030, .095, .135), ('px-hourglass', .025, .165, .085, .275), ('px-crt', .015, .295, .130, .460),
        ('px-folder', .148, .315, .232, .435), ('px-folder-open', .250, .315, .338, .435), ('px-folder-photo', .350, .315, .435, .440),
        ('px-doc', .455, .320, .518, .435), ('px-cd', .530, .320, .610, .440), ('px-floppy', .625, .320, .705, .440),
        ('px-recycle', .720, .315, .795, .440), ('px-globe', .810, .315, .890, .440), ('px-star', .900, .315, .985, .440),
        ('px-dlg-error', .012, .485, .208, .668), ('px-dlg-warn', .218, .485, .402, .668), ('px-dlg-info', .413, .485, .590, .668),
        ('px-dlg-ok', .602, .485, .773, .668), ('px-windows', .785, .468, .985, .695), ('px-progress', .597, .700, .772, .750),
        ('px-heart', .330, .775, .385, .850), ('px-star-small', .400, .780, .452, .850), ('px-planet', .370, .870, .450, .975),
    ],
    'badges': [
        ('badge-career', .050, .000, .335, .505), ('badge-bug', .345, .000, .632, .530), ('badge-world', .660, .000, .952, .530),
        ('badge-explorer', .180, .470, .492, 1.00), ('badge-futurist', .508, .470, .812, 1.00),
    ],
}
BG_NAMES = ['bg-blue', 'bg-pink', 'bg-green', 'bg-yellow', 'bg-landscape', 'bg-purple']  # grid order, left→right, top→bottom


def dist(a, b):
    return ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2) ** .5


def cutout(img, step_tol=14, bg_tol=58, pad=6):
    """Magic-wand background removal from the crop border. Returns RGBA trimmed to content."""
    im = img.convert('RGB')
    w, h = im.size
    px = im.load()
    # local background estimate: average of each border side, interpolated bilinearly
    def avg(pts):
        r = g = b = 0
        for p in pts: c = px[p]; r += c[0]; g += c[1]; b += c[2]
        n = max(1, len(pts)); return (r / n, g / n, b / n)
    tl = avg([(x, y) for x in range(min(8, w)) for y in range(min(8, h))])
    tr = avg([(w - 1 - x, y) for x in range(min(8, w)) for y in range(min(8, h))])
    bl = avg([(x, h - 1 - y) for x in range(min(8, w)) for y in range(min(8, h))])
    br = avg([(w - 1 - x, h - 1 - y) for x in range(min(8, w)) for y in range(min(8, h))])
    def bgc(x, y):
        u, v = x / max(1, w - 1), y / max(1, h - 1)
        return tuple(tl[i] * (1 - u) * (1 - v) + tr[i] * u * (1 - v) + bl[i] * (1 - u) * v + br[i] * u * v for i in range(3))
    bg = bytearray(w * h)
    q = deque()
    for x in range(w):
        for y in (0, h - 1): q.append((x, y))
    for y in range(h):
        for x in (0, w - 1): q.append((x, y))
    for (x, y) in list(q): bg[y * w + x] = 1
    while q:
        x, y = q.popleft(); c = px[x, y]
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not bg[ny * w + nx]:
                n = px[nx, ny]
                if dist(n, c) <= step_tol and dist(n, bgc(nx, ny)) <= bg_tol:
                    bg[ny * w + nx] = 1; q.append((nx, ny))
    alpha = Image.frombytes('L', (w, h), bytes(0 if v else 255 for v in bg))
    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))
    out = im.convert('RGBA'); out.putalpha(alpha)
    box = alpha.point(lambda a: 255 if a > 24 else 0).getbbox()
    if box:
        x0, y0, x1, y1 = box
        out = out.crop((max(0, x0 - pad), max(0, y0 - pad), min(w, x1 + pad), min(h, y1 + pad)))
    return out


_labels = {}
def components(sheet, scale=4, thr=60):
    """Label map of alpha islands on a downscaled mask (cached per sheet)."""
    key = id(sheet)
    if key in _labels: return _labels[key]
    a = sheet.convert('RGBA').getchannel('A')
    w, h = a.width // scale, a.height // scale
    m = a.resize((w, h), Image.BOX).load()
    lab = [[0] * w for _ in range(h)]; boxes = {}; n = 0
    for y in range(h):
        for x in range(w):
            if m[x, y] > thr and not lab[y][x]:
                n += 1; lab[y][x] = n; q = deque([(x, y)]); x0 = x1 = x; y0 = y1 = y
                while q:
                    cx, cy = q.popleft()
                    x0, x1, y0, y1 = min(x0, cx), max(x1, cx), min(y0, cy), max(y1, cy)
                    for nx, ny in ((cx+1,cy),(cx-1,cy),(cx,cy+1),(cx,cy-1)):
                        if 0 <= nx < w and 0 <= ny < h and not lab[ny][nx] and m[nx, ny] > thr:
                            lab[ny][nx] = n; q.append((nx, ny))
                boxes[n] = (x0 * scale, y0 * scale, (x1 + 1) * scale, (y1 + 1) * scale)
    _labels[key] = (lab, boxes, scale)
    return _labels[key]


def alpha_part(sheet, b):
    """Cut one object from a transparent sheet: union of alpha islands whose centre is inside the box;
    other islands that overlap the crop are erased."""
    lab, boxes, sc = components(sheet)
    W, H = sheet.size
    X0, Y0, X1, Y1 = b[0] * W, b[1] * H, b[2] * W, b[3] * H
    keep = [k for k, (x0, y0, x1, y1) in boxes.items() if X0 <= (x0 + x1) / 2 <= X1 and Y0 <= (y0 + y1) / 2 <= Y1 and (x1 - x0) * (y1 - y0) > 64]
    if not keep: return crop_frac(sheet, b).convert('RGBA')
    ux0 = min(boxes[k][0] for k in keep); uy0 = min(boxes[k][1] for k in keep)
    ux1 = max(boxes[k][2] for k in keep); uy1 = max(boxes[k][3] for k in keep)
    ux0, uy0, ux1, uy1 = max(0, ux0 - 4), max(0, uy0 - 4), min(W, ux1 + 4), min(H, uy1 + 4)
    part = sheet.convert('RGBA').crop((ux0, uy0, ux1, uy1))
    keepset = set(keep); pa = part.getchannel('A'); pp = pa.load()
    for y in range(part.height):
        ly = min(len(lab) - 1, (uy0 + y) // sc); row = lab[ly]
        for x in range(part.width):
            l = row[min(len(row) - 1, (ux0 + x) // sc)]
            if l and l not in keepset: pp[x, y] = 0
    part.putalpha(pa)
    bb = pa.point(lambda v: 255 if v > 24 else 0).getbbox()
    return part.crop(bb) if bb else part


def crop_frac(sheet, b):
    W, H = sheet.size
    return sheet.crop((round(b[0] * W), round(b[1] * H), round(b[2] * W), round(b[3] * H)))


def save(img, name, manifest, max_side=900):
    if max(img.size) > max_side:
        img.thumbnail((max_side, max_side), Image.LANCZOS)
    fn = name + '.webp'
    img.save(os.path.join(KIT, fn), 'WEBP', quality=90, method=6)
    manifest[name] = fn
    print(f'  {fn:28s} {img.size[0]}x{img.size[1]}')


def has_real_alpha(im):
    return im.mode in ('RGBA', 'LA') and im.getchannel('A').getextrema()[0] < 250


def slice_backgrounds(path, manifest):
    im = Image.open(path).convert('RGB'); W, H = im.size; px = im.load()
    def white_col(x): return sum(1 for y in range(0, H, 4) if min(px[x, y]) > 238) > (H / 4) * .92
    def white_row(y): return sum(1 for x in range(0, W, 4) if min(px[x, y]) > 238) > (W / 4) * .92
    def spans(n, test):
        out, start = [], None
        for i in range(n):
            if not test(i):
                if start is None: start = i
            elif start is not None:
                out.append((start, i)); start = None
        if start is not None: out.append((start, n))
        return [s for s in out if s[1] - s[0] > n * .15]
    cols, rows = spans(W, white_col), spans(H, white_row)
    if len(cols) != 3 or len(rows) != 2:   # no clean gutters: fall back to an even 3x2 split with a small inset
        cols = [(round(W * i / 3) + 6, round(W * (i + 1) / 3) - 6) for i in range(3)]
        rows = [(round(H * i / 2) + 6, round(H * (i + 1) / 2) - 6) for i in range(2)]
    k = 0
    for (y0, y1) in rows:
        for (x0, x1) in cols:
            tile = im.crop((x0 + 2, y0 + 2, x1 - 2, y1 - 2))
            save(tile, BG_NAMES[k], manifest, max_side=1400); k += 1


def main():
    ap = argparse.ArgumentParser()
    for k in ('objects', 'stickers', 'sprites', 'badges', 'backgrounds'): ap.add_argument('--' + k)
    a = ap.parse_args()
    os.makedirs(KIT, exist_ok=True)
    mf = os.path.join(KIT, 'manifest.js')
    manifest = {}
    if os.path.exists(mf):   # keep earlier entries
        import re, json
        m = re.search(r'WRAPPED_KIT\s*=\s*(\{.*?\});', open(mf).read(), re.S)
        if m:
            try: manifest = json.loads(m.group(1))
            except Exception: manifest = {}
    for kind in ('objects', 'stickers', 'sprites', 'badges'):
        path = getattr(a, kind)
        if not path: continue
        sheet = Image.open(path); print(f'{kind}: {path} {sheet.size}')
        alpha = has_real_alpha(sheet)
        for (name, *b) in BOXES[kind]:
            part = crop_frac(sheet, b)
            if alpha:
                part = alpha_part(sheet, b)
            elif kind == 'sprites':
                part = cutout(part, step_tol=10, bg_tol=70)
            elif kind == 'badges':
                part = cutout(part, step_tol=18, bg_tol=40)
            else:
                part = cutout(part)
            if kind == 'sprites':   # keep pixels crisp
                part = part.resize((part.width, part.height), Image.NEAREST)
            save(part, name, manifest)
    if a.backgrounds:
        print('backgrounds:', a.backgrounds); slice_backgrounds(a.backgrounds, manifest)
    import json
    with open(mf, 'w') as f:
        f.write('/* Generated by tools/slice_kit.py — lists sliced PNG/WebP assets.\n   Empty = the page uses the code-drawn SVG stand-ins from art.js. */\n')
        f.write('window.WRAPPED_KIT = ' + json.dumps(manifest, indent=1, sort_keys=True) + ';\n')
    print(f'manifest: {len(manifest)} assets → {mf}')


if __name__ == '__main__':
    sys.exit(main())
