# Hero slide 2 (קניון המוצרים): the V2 "electric" shot on the left, continued on the right with the V2 "electronics"
# products scaled down to a believable size next to the appliances.
import sys
from PIL import Image, ImageFilter
import numpy as np
from scipy.ndimage import gaussian_filter1d
SRC = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/v4'
L=Image.open(f'{SRC}/electric.png').convert('RGB'); R=Image.open(f'{SRC}/electronics.png').convert('RGB')
def right_panel(S, k):
    # backdrop: the electronics shot blurred into plain wall/floor tones, then the shot itself at scale k, bottom-aligned
    bg = R.resize((S, S), Image.LANCZOS).filter(ImageFilter.GaussianBlur(S * 0.06))
    sm = R.resize((int(S * k), int(S * k)), Image.LANCZOS)
    m = Image.new('L', sm.size, 255); w, h = sm.size
    a = np.ones((h, w), np.float32)
    f = int(w * 0.14)
    ramp = np.linspace(0, 1, f)
    a[:, :f] *= ramp[None, :]; a[:, -f:] *= ramp[::-1][None, :]; a[:f, :] *= ramp[:, None]
    m = Image.fromarray((a * 255).astype('uint8'))
    x = int(S * 0.02); y = S - h - int(S * 0.035)
    bg.paste(sm, (x, y), m)
    return bg
def make(W, H, S, top, ov, k, out):
    a = np.asarray(L.resize((S, S), Image.LANCZOS).crop((0, top, S, top + H))).astype(np.float32)
    b = np.asarray(right_panel(S, k).crop((0, top, S, top + H))).astype(np.float32)
    la = gaussian_filter1d(a[:, -60:, :].mean(axis=1), 40, axis=0); rb = gaussian_filter1d(b[:, :60, :].mean(axis=1), 40, axis=0)
    gain = np.clip(la / np.maximum(rb, 1), 0.85, 1.15)
    ramp = np.clip(1 - np.arange(S) / (S * 0.55), 0, 1)[None, :, None]
    b = b * (1 + (gain[:, None, :] - 1) * ramp)
    w = 2 * S - ov; c = np.zeros((H, max(W, w), 3), np.float32)
    c[:, :S] = a
    t = np.clip(np.arange(S) / ov, 0, 1)[None, :, None]
    c[:, S - ov:S - ov + S] = c[:, S - ov:S - ov + S] * (1 - t) + b * t
    if W > w:
        edge = gaussian_filter1d(b[:, -40:, :].mean(axis=1), 25, axis=0)
        c[:, w:] = edge[:, None, :]
        for i in range(160):
            q = i / 160; x = w - 160 + i; c[:, x] = c[:, x] * (1 - q) + edge * q
    Image.fromarray(c[:, :W].clip(0, 255).astype('uint8')).save(out)
K = 0.62
make(1600, 900, 920, 10, 110, K, '/home/claude/v5/p169.png')
make(2400, 800, 1000, 120, 110, K, '/home/claude/v5/p31.png')
