// Link each of the game's shaders with Chromium's own Windows drawing library on Direct3D 11, and time it.
#include <windows.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef void *P; typedef int I; typedef unsigned U; typedef long long A;
static char *rd(const char *f) { FILE *h = fopen(f, "rb"); if (!h) return 0; fseek(h, 0, 2); long n = ftell(h); rewind(h); char *b = malloc(n + 1); fread(b, 1, n, h); b[n] = 0; fclose(h); return b; }
static double now(void) { LARGE_INTEGER c, f; QueryPerformanceCounter(&c); QueryPerformanceFrequency(&f); return (double)c.QuadPart / f.QuadPart; }
int main(int ac, char **av) {
  HMODULE e = LoadLibraryA("libEGL.dll"), g = LoadLibraryA("libGLESv2.dll"); printf("libs %p %p\n", (void *)e, (void *)g); fflush(stdout); if (!e || !g) return 1;
  P (*gpa)(const char *) = (P)GetProcAddress(e, "eglGetProcAddress");
#define E(r, n, a) r (*n) a = (P)GetProcAddress(e, #n); if (!n) n = gpa(#n);
#define G(r, n, a) r (*n) a = (P)GetProcAddress(g, #n); if (!n) n = gpa(#n);
  E(P, eglGetPlatformDisplay, (U, P, const A *)) E(U, eglInitialize, (P, I *, I *)) E(U, eglChooseConfig, (P, const I *, P *, I, I *)) E(P, eglCreateContext, (P, P, P, const I *)) E(P, eglCreatePbufferSurface, (P, P, const I *)) E(U, eglMakeCurrent, (P, P, P, P)) E(I, eglGetError, (void)) E(U, eglBindAPI, (U))
  A at[] = {0x3203, 0x3208, 0x3038}; P d = eglGetPlatformDisplay(0x3202, 0, at); I a = 0, b = 0; printf("display %p\n", d); fflush(stdout); if (!eglInitialize(d, &a, &b)) { printf("init failed %x\n", eglGetError()); return 2; } printf("EGL %d.%d\n", a, b); fflush(stdout); eglBindAPI(0x30A0);
  I ca[] = {0x3040, 0x40, 0x3033, 1, 0x3024, 8, 0x3023, 8, 0x3022, 8, 0x3038}, n = 0; P c = 0; eglChooseConfig(d, ca, &c, 1, &n); I xa[] = {0x3098, 3, 0x33AC, 1, 0x3038}; P x = eglCreateContext(d, c, 0, xa); I sa[] = {0x3057, 16, 0x3056, 16, 0x3038}; P s = eglCreatePbufferSurface(d, c, sa); printf("config %d ctx %p surf %p err %x cur %u\n", n, x, s, eglGetError(), eglMakeCurrent(d, s, s, x)); fflush(stdout);
  G(const char *, glGetString, (U)) G(U, glCreateShader, (U)) G(void, glShaderSource, (U, I, const char **, const I *)) G(void, glCompileShader, (U)) G(void, glGetShaderiv, (U, U, I *)) G(void, glGetShaderInfoLog, (U, I, I *, char *)) G(U, glCreateProgram, (void)) G(void, glAttachShader, (U, U)) G(void, glLinkProgram, (U)) G(void, glGetProgramiv, (U, U, I *)) G(void, glGetProgramInfoLog, (U, I, I *, char *)) G(void, glGetIntegerv, (U, I *))
  printf("%s\n%s\n", glGetString(0x1F01), glGetString(0x1F02)); I u = 0; glGetIntegerv(0x8DFB, &u); printf("vertex uniforms %d ", u); glGetIntegerv(0x8DFD, &u); printf("pixel uniforms %d ", u); glGetIntegerv(0x8872, &u); printf("textures %d\n", u); fflush(stdout);
  for (int i = 1; i < ac; i++) { char f[300]; static char log[20000]; U sh[2]; double t = now(); int bad = 0; for (int k = 0; k < 2; k++) { sprintf(f, "%s.%s", av[i], k ? "fs" : "vs"); const char *q = rd(f); sh[k] = glCreateShader(k ? 0x8B30 : 0x8B31); glShaderSource(sh[k], 1, &q, 0); glCompileShader(sh[k]); I ok = 0; glGetShaderiv(sh[k], 0x8B81, &ok); if (!ok) { glGetShaderInfoLog(sh[k], 19999, 0, log); printf("%s translate FAILED: %s\n", f, log); bad = 1; } } double t1 = now(); U p = glCreateProgram(); glAttachShader(p, sh[0]); glAttachShader(p, sh[1]); glLinkProgram(p); I ok = 0; glGetProgramiv(p, 0x8B82, &ok); log[0] = 0; glGetProgramInfoLog(p, 19999, 0, log); printf("%-10s %s translate %.2f s, build %.2f s %s\n", av[i], ok ? "ok" : "FAILED", t1 - t, now() - t1, log); fflush(stdout); }
  return 0;
}
