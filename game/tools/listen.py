"""Loudness of the recordings from listen.cjs. python listen.py <folder>"""
import sys, glob, os, numpy as np
from scipy.signal import lfilter
def k(x, r):   # the ear's weighting (ITU-R BS.1770), worked out for this sample rate
    f, g, q = 1681.974450955533, 3.999843853973347, .7071752369554196; K = np.tan(np.pi * f / r); vh = 10 ** (g / 20); vb = vh ** .4996667741545416; a0 = 1 + K / q + K * K; b = np.array([vh + vb * K / q + K * K, 2 * (K * K - vh), vh - vb * K / q + K * K]) / a0; a = np.array([1, 2 * (K * K - 1) / a0, (1 - K / q + K * K) / a0]); x = lfilter(b, a, x, axis=0)
    f, q = 38.13547087602444, .5003270373238773; K = np.tan(np.pi * f / r); a0 = 1 + K / q + K * K; return lfilter([1, -2, 1], [1, 2 * (K * K - 1) / a0, (1 - K / q + K * K) / a0], x, axis=0)
for p in sorted(glob.glob(sys.argv[1] + '/*.f32')):
    n, r = os.path.basename(p)[:-4].split('@'); r = float(r); x = np.fromfile(p, '<f4').reshape(-1, 2); y = k(x, r); w = int(.4 * r); m = np.array([(y[i:i + w] ** 2).mean(0).sum() for i in range(0, max(1, len(y) - w), w // 4)]); L = lambda v: -.691 + 10 * np.log10(max(v, 1e-12)); print(f'{n:24s} {len(x) / r:4.1f} s  loudness {L(m.mean()):6.1f}  quietest {L(m.min()):6.1f}  loudest {L(m.max()):6.1f}  peak {20 * np.log10(np.abs(x).max() + 1e-9):6.1f} dB  clipped {(np.abs(x) >= .999).sum()}  left/right {20 * np.log10((x[:, 0].std() + 1e-9) / (x[:, 1].std() + 1e-9)):+.1f} dB')
