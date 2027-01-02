// Mark every cell of a floor grid that a triangle touches between two heights. gcc -O3 -shared -fPIC -o raster.so raster.c
#include <math.h>
static int clip(double (*p)[3], int n, double y, int above, double (*o)[3]) {
  int m = 0;
  for (int i = 0; i < n; i++) { double *a = p[i], *b = p[(i + 1) % n]; int ia = above ? a[1] >= y : a[1] <= y, ib = above ? b[1] >= y : b[1] <= y;
    if (ia) { o[m][0] = a[0]; o[m][1] = a[1]; o[m][2] = a[2]; m++; }
    if (ia != ib) { double t = (y - a[1]) / (b[1] - a[1]); o[m][0] = a[0] + t * (b[0] - a[0]); o[m][1] = y; o[m][2] = a[2] + t * (b[2] - a[2]); m++; } }
  return m;
}
void raster(const float *tri, long n, double ylo, double yhi, double x0, double z0, double c, int w, int h, unsigned char *g) {
  double p[12][3], q[12][3];
  for (long t = 0; t < n; t++) {
    for (int k = 0; k < 3; k++) for (int j = 0; j < 3; j++) p[k][j] = tri[t * 9 + k * 3 + j];
    int m = clip(p, 3, ylo, 1, q); if (!m) continue; m = clip(q, m, yhi, 0, p); if (!m) continue;
    for (int i = 0; i < m; i++) { double *a = p[i], *b = p[(i + 1) % m], d = hypot(b[0] - a[0], b[2] - a[2]); int s = (int)ceil(d / (c * .5)); if (s < 1) s = 1;
      for (int k = 0; k <= s; k++) { int x = (int)floor((a[0] + (b[0] - a[0]) * k / s - x0) / c), z = (int)floor((a[2] + (b[2] - a[2]) * k / s - z0) / c); if (x >= 0 && z >= 0 && x < w && z < h) g[(long)z * w + x] = 1; } }
    double zl = 1e9, zh = -1e9; for (int i = 0; i < m; i++) { if (p[i][2] < zl) zl = p[i][2]; if (p[i][2] > zh) zh = p[i][2]; }
    int j0 = (int)floor((zl - z0) / c), j1 = (int)floor((zh - z0) / c); if (j0 < 0) j0 = 0; if (j1 >= h) j1 = h - 1;
    for (int j = j0; j <= j1; j++) { double z = z0 + (j + .5) * c, lo = 1e9, hi = -1e9;
      for (int i = 0; i < m; i++) { double *a = p[i], *b = p[(i + 1) % m]; if ((a[2] <= z) != (b[2] <= z)) { double x = a[0] + (z - a[2]) / (b[2] - a[2]) * (b[0] - a[0]); if (x < lo) lo = x; if (x > hi) hi = x; } }
      if (hi < lo) continue; int i0 = (int)floor((lo - x0) / c), i1 = (int)floor((hi - x0) / c); if (i0 < 0) i0 = 0; if (i1 >= w) i1 = w - 1;
      for (int i = i0; i <= i1; i++) g[(long)j * w + i] = 1; }
  }
}
