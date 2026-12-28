"""Pack CC0/MIT photo textures into the game's compact layout.
 *_a.webp  albedo rgb         *_n.webp  normal.xy (rg), roughness (b), height/ao (a is avoided) """
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as N
SRC, OUT = sys.argv[1], sys.argv[2]; A = SRC + '/aframe-enviropacks-0.10.0/package/asset/'; E = SRC + '/dgreenheck-ez-tree-1.1.0/package/src/'
os.makedirs(OUT, exist_ok=True)
def im(p, s, mode='RGB'): return np.asarray(Image.open(p).convert(mode).resize((s, s), Image.LANCZOS), np.float32) / 255
def save(a, n, q=86): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('uint8')).save(f'{OUT}/{n}', quality=q, method=6); print(n, os.path.getsize(f'{OUT}/{n}') // 1024, 'KB')
def flat(a, sig=120, k=.8):   # remove low-frequency blotches so tiling is invisible
    lo = np.stack([N.gaussian_filter(a[..., i], sig, mode='wrap') for i in range(3)], -1); return np.clip(a - k * (lo - lo.mean((0, 1))), 0, 1)
def pack(name, d, col, nor, rough, h=None, s=1024, gain=1., k=.8):
    a = flat(im(d + col, s), s / 8, k); a = a * gain; n = im(d + nor, s); r = im(d + rough, s, 'L')
    save(a, name + '_a.webp'); save(np.stack([n[..., 0], n[..., 1], r], -1), name + '_n.webp', 90)
pack('rock', A + 'rock_05_2k_jpg/', 'rock_05_diff_2k.jpg', 'rock_05_nor_2k.jpg', 'rock_05_rough_2k.jpg')
pack('mossrock', A + 'mossy_rock_2k_jpg/', 'mossy_rock_diff_2k.jpg', 'mossy_rock_nor_2k.jpg', 'mossy_rock_rough_2k.jpg')
pack('forest', A + 'forrest_ground_03_2k_jpg/', 'forrest_ground_03_diff_2k.jpg', 'forrest_ground_03_nor_2k.jpg', 'forrest_ground_03_rough_2k.jpg')
pack('grass', A + 'aerial_grass_rock_2k_jpg/', 'aerial_grass_rock_diff_2k.jpg', 'aerial_grass_rock_nor_2k.jpg', 'aerial_grass_rock_rough_2k.jpg')
pack('snow', A + 'Snow003_2K-JPG/', 'Snow003_2K_Color.jpg', 'Snow003_2K_Normal.jpg', 'Snow003_2K_Roughness.jpg')
pack('planks', A + 'brown_planks_04_2k_jpg/', 'brown_planks_04_diff_2k.jpg', 'brown_planks_04_nor_2k.jpg', 'brown_planks_04_rough_2k.jpg', s=512, k=.3)
for b in ('oak', 'pine', 'birch'): pack('bark_' + b, E + 'lib/assets/bark/', b + '_color_1k.jpg', b + '_normal_1k.jpg', b + '_roughness_1k.jpg', s=512, k=.5)

# ---- synthesised materials (mud with embedded stones, asphalt, concrete tiles) -------------------------------
rng = np.random.default_rng(7)
def noise(s, f, beta, seed):
    r = np.random.default_rng(seed); w = np.fft.fft2(r.normal(size=(s, s))); fx = np.fft.fftfreq(s) * s; q = np.hypot(*np.meshgrid(fx, fx)); q[0, 0] = 1
    a = q ** -beta * (q > f); o = np.real(np.fft.ifft2(w * a)); o -= o.mean(); return o / o.std()
def normal(h, k):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; l = 1 / np.sqrt(dx * dx + dy * dy + 1); return -dx * l * .5 + .5, dy * l * .5 + .5
def stones(s, n, rmin, rmax, seed, p=2.6):
    """wrapping scatter of irregular domed pebbles -> height, id"""
    r = np.random.default_rng(seed); H = np.zeros((s, s), np.float32); ID = np.zeros((s, s), np.float32); rad = np.clip(rmin * (1 - r.random(n)) ** (-1 / p), rmin, rmax); rad.sort()
    for R in rad:
        cx, cy = r.random(2) * s; m = int(R * 1.7) + 2; y, x = np.mgrid[-m:m + 1, -m:m + 1].astype(np.float32); a = r.random() * 6.28; e = .65 + .35 * r.random()
        u = (x * np.cos(a) + y * np.sin(a)) / R; v = (-x * np.sin(a) + y * np.cos(a)) / (R * e); t = np.arctan2(v, u)
        w = 1 + .10 * np.sin(3 * t + r.random() * 6) + .07 * np.sin(5 * t + r.random() * 6); q = np.hypot(u, v) / w
        d = np.sqrt(np.clip(1 - q ** 3, 0, 1)); d = np.minimum(d, .72 + .1 * u + .06 * v) * R * (.55 + .3 * r.random())
        iy = (np.arange(-m, m + 1) + int(cy)) % s; ix = (np.arange(-m, m + 1) + int(cx)) % s; g = np.ix_(iy, ix); k = (d > H[g]) & (q < 1); H[g] = np.where(k, d, H[g]); ID[g] = np.where(k, r.random(), ID[g])
    return H, ID
s = 1024
def ground(name, base, dark, stonecols, n, rmin, rmax, sink, rough_g, rough_s, kn, seed, detail=1.):
    H, ID = stones(s, n, rmin, rmax, seed); g = noise(s, 2, 1.15, seed + 1) * 2.0 * detail + noise(s, 24, .75, seed + 2) * .55 * detail
    lvl = sink + g * .8; top = H > lvl; h = np.maximum(H, lvl); ao = np.clip(1 + (h - N.gaussian_filter(h, 7, mode='wrap')) * .10, .35, 1.25)
    t = np.clip(.5 + .22 * noise(s, 3, 1.1, seed + 3) + .12 * noise(s, 60, .5, seed + 4), 0, 1)[..., None]; col = np.array(dark) * (1 - t) + np.array(base) * t
    sc = np.array(stonecols); idx = (ID * len(sc)).astype(int) % len(sc); st = sc[idx] * (.78 + .44 * ((ID * 37) % 1))[..., None] * (1 + .10 * noise(s, 40, .6, seed + 5))[..., None]
    m = N.gaussian_filter(np.clip((H - lvl) * .8, 0, 1), .7)[..., None] * top[..., None]; col = col * (1 - m) + st * m; col = col * ao[..., None]
    nx, ny = normal(h, kn); rg = rough_g * (1 - m[..., 0]) + rough_s * m[..., 0]; hh = (h - h.min()) / (h.max() - h.min())
    save(col, name + '_a.webp'); save(np.stack([nx, ny, rg], -1), name + '_n.webp', 90); return hh
h1 = ground('mud', (.36, .25, .165), (.20, .135, .09), [(.42, .36, .30), (.30, .27, .24), (.50, .43, .35), (.24, .20, .17)], 2600, 2.2, 26, 5.0, .86, .7, .34, 11, 1.7)
h2 = ground('gravel', (.40, .33, .26), (.26, .21, .165), [(.52, .48, .43), (.40, .38, .36), (.60, .54, .46), (.33, .29, .25)], 9000, 2.6, 24, 2.2, .9, .72, .40, 31)
h3 = ground('asphalt', (.155, .16, .175), (.105, .108, .12), [(.22, .22, .23), (.16, .165, .18), (.27, .265, .26), (.13, .135, .15)], 26000, 1.5, 4.2, 1.6, .9, .78, .22, 51, .35)
# muddy ruts: long streaks along v (driving direction), tiles in both axes
g = noise(s, 1, 1.0, 71); st = np.zeros((s, s)); r = np.random.default_rng(72)
for i in range(150):
    c = r.random() * s; w = 2 + r.random() * 9; a = (r.random() - .35) * 1.0; y = np.arange(s); wob = 9 * np.sin(2 * np.pi * (y / s * r.integers(1, 4) + r.random())) + 4 * np.sin(2 * np.pi * (y / s * r.integers(3, 9) + r.random()))
    fade = np.clip(1.4 * np.sin(2 * np.pi * (y / s + r.random())) + .5, 0, 1); x = (np.arange(s)[None] - c - wob[:, None] + s / 2) % s - s / 2; st += a * fade[:, None] * (np.exp(-(x / w) ** 2) - .5 * np.exp(-(x / (w * 2.2)) ** 2))
lug = np.zeros((s, s)); yy = np.arange(s)[:, None]
h = st * 3.2 + N.gaussian_filter(noise(s, 10, .8, 73), (2.5, .8), mode='wrap') * .9 + noise(s, 40, .6, 74) * .25; nx, ny = normal(h, .30); hh = np.clip((h - h.mean()) / (6 * h.std()) + .5, 0, 1); save(np.stack([nx, ny, hh], -1), 'ruts_n.webp', 90)
# shared noise: 4 independent tiling fields packed rgb
save(np.stack([np.clip(noise(512, 2, 1.0, 81) * .17 + .5, 0, 1), np.clip(noise(512, 6, 1.0, 82) * .17 + .5, 0, 1), np.clip(noise(512, 1, 1.5, 83) * .17 + .5, 0, 1)], -1), 'noise.webp', 95)
# tunnel wall: glazed tile + concrete
y, x = np.mgrid[0:512, 0:512]; row = y // 64; xx = (x + (row % 2) * 64) % 128; gx = np.minimum(xx, 128 - xx); gy = np.minimum(y % 64, 64 - y % 64); g = np.clip(np.minimum(gx, gy) / 3. - .3, 0, 1); idt = np.random.default_rng(5).random((8, 5))[row, ((x + (row % 2) * 64) // 128) % 4]; c = .60 + .08 * idt + .03 * noise(512, 2, 1, 91); col = np.stack([c * 1.0, c * .97, c * .88], -1) * (.45 + .55 * g[..., None]); nx, ny = normal(g * 2.2, .5); save(col, 'tile_a.webp'); save(np.stack([nx, ny, .26 + .5 * (1 - g) + .04 * noise(512, 8, .8, 92)], -1), 'tile_n.webp', 90)
c = .47 + .045 * noise(512, 1, 1.1, 95) + .02 * noise(512, 50, .3, 96); hh = noise(512, 30, .5, 97); nx, ny = normal(hh, .08); save(np.stack([c, c * .985, c * .95], -1), 'concrete_a.webp'); save(np.stack([nx, ny, .82 + 0 * c], -1), 'concrete_n.webp', 90)
