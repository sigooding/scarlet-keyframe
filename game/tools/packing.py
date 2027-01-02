"""Numbers stored inside PNG pictures: every browser unpacks them exactly, and nobody needs a special program."""
import os, math, struct, zlib
import numpy as np
from bake_common import log
def png(path, parts):
    """parts: [(name, bytes, step)]. step > 0: store the difference from the byte that far back; step < 0: a picture -step wide, store the difference from a guess made from its neighbours."""
    d = {}; blob = []; at = 0
    for name, a, step in parts:
        b = np.frombuffer(a.tobytes(), 'u1')
        if step > 0: b = np.concatenate([b[:step], b[step:] - b[:-step]])
        if step < 0:
            g = b.reshape(-1, -step).astype('i2'); q = np.pad(g, ((1, 0), (1, 0))); l, u, c = q[1:, :-1], q[:-1, 1:], q[:-1, :-1]; lo, hi = np.minimum(l, u), np.maximum(l, u)
            b = (g - np.where(c >= hi, lo, np.where(c <= lo, hi, l + u - c))).astype('u1').ravel()
        d[name] = [at, len(b), step]; blob.append(b); at += len(b)
    w = 4096; raw = np.concatenate(blob); h = math.ceil(len(raw) / w); raw = np.pad(raw, (0, w * h - len(raw))).reshape(h, w); rows = np.hstack([np.zeros((h, 1), 'u1'), raw]).tobytes()
    ch = lambda t, c: struct.pack('>I', len(c)) + t + c + struct.pack('>I', zlib.crc32(t + c)); z = zlib.compress(rows, 9)
    open(path, 'wb').write(b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 0, 0, 0, 0)) + b''.join(ch(b'IDAT', z[i:i + (1 << 20)]) for i in range(0, len(z), 1 << 20)) + ch(b'IEND', b''))
    log(os.path.basename(path), f'{at / 1e6:.1f} MB ->', f'{os.path.getsize(path) / 1e6:.2f} MB'); return dict(w=w, h=h, parts=d)
def planes(a):  # all the first bytes, then all the second bytes...: packs far better
    a = np.ascontiguousarray(a); return a.view('u1').reshape(a.size, a.itemsize).T.copy()
def zig(a): d = np.diff(a.astype('i8'), prepend=0); return ((d << 1) ^ (d >> 63)).astype('u4')
