// Equirectangular 360° render of the Hall of the Ambassadors with the four murals on its walls.
// usage: render out.raw W H west.rgb south.rgb north.rgb east.rgb   (each .rgb: int32 w, int32 h, then w*h*3 bytes)
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>

typedef struct { int w, h; unsigned char *p; } Tex;
static Tex load(const char *f) {
  Tex t; FILE *fp = fopen(f, "rb"); if (!fp) { perror(f); exit(1); }
  fread(&t.w, 4, 1, fp); fread(&t.h, 4, 1, fp);
  t.p = malloc((size_t)t.w * t.h * 3); fread(t.p, 1, (size_t)t.w * t.h * 3, fp); fclose(fp); return t;
}
static void samp(const Tex *t, float u, float v, float *c) {
  float x = u * t->w - 0.5f, y = v * t->h - 0.5f;
  int x0 = (int)floorf(x), y0 = (int)floorf(y); float fx = x - x0, fy = y - y0;
  for (int k = 0; k < 3; k++) c[k] = 0;
  for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
    int xx = x0 + i, yy = y0 + j;
    if (xx < 0) xx = 0; if (yy < 0) yy = 0; if (xx >= t->w) xx = t->w - 1; if (yy >= t->h) yy = t->h - 1;
    float wgt = (i ? fx : 1 - fx) * (j ? fy : 1 - fy);
    unsigned char *q = t->p + ((size_t)yy * t->w + xx) * 3;
    for (int k = 0; k < 3; k++) c[k] += wgt * q[k];
  }
}
static float hash(int x, int y) { uint32_t h = (uint32_t)x * 374761393u + (uint32_t)y * 668265263u; h = (h ^ (h >> 13)) * 1274126177u; return (h & 0xffff) / 65535.0f; }
static float vnoise(float x, float y) {
  int xi = (int)floorf(x), yi = (int)floorf(y); float fx = x - xi, fy = y - yi;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  float a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
static float fbm(float x, float y) { return 0.5f * vnoise(x, y) + 0.25f * vnoise(2 * x, 2 * y) + 0.125f * vnoise(4 * x, 4 * y) + 0.0625f * vnoise(8 * x, 8 * y); }

#define L 11.6f   /* room side, m */
#define HC 4.6f   /* ceiling */
#define EYE 1.6f
#define BH 0.45f  /* bench (sufa) height */
#define BD 0.75f  /* bench depth */
#define MW 11.0f  /* mural width */
#define MB 0.62f  /* mural bottom */

static Tex T[4]; // west south north east
static float MH[4];

static void shade(float dx, float dy, float dz, float *col) {
  const float H2 = L / 2, ox = 0, oy = EYE, oz = 0;
  float best = 1e9f; int kind = -1; // 0 wall,1 floor,2 ceiling,3 bench top,4 bench front
  int wall = -1, bfx = 0;
  float t;
  // walls
  if (dx < 0) { t = (-H2 - ox) / dx; if (t < best) { best = t; kind = 0; wall = 0; } }
  if (dz > 0) { t = (H2 - oz) / dz; if (t < best) { best = t; kind = 0; wall = 1; } }
  if (dz < 0) { t = (-H2 - oz) / dz; if (t < best) { best = t; kind = 0; wall = 2; } }
  if (dx > 0) { t = (H2 - ox) / dx; if (t < best) { best = t; kind = 0; wall = 3; } }
  if (dy > 0) { t = (HC - oy) / dy; if (t < best) { best = t; kind = 2; } }
  if (dy < 0) {
    t = (0 - oy) / dy; if (t < best) { best = t; kind = 1; }
    t = (BH - oy) / dy; { float px = ox + dx * t, pz = oz + dz * t;
      if (t < best && (fabsf(px) > H2 - BD || fabsf(pz) > H2 - BD) && fabsf(px) <= H2 && fabsf(pz) <= H2) { best = t; kind = 3; } }
  }
  // bench front faces
  float I = H2 - BD; float cand[4][2] = {{-I, 0}, {I, 0}, {-I, 1}, {I, 1}};
  for (int k = 0; k < 4; k++) {
    float d = cand[k][1] ? dz : dx, o = cand[k][1] ? oz : ox; if (fabsf(d) < 1e-6f) continue;
    t = (cand[k][0] - o) / d; if (t <= 0 || t >= best) continue;
    float py = oy + dy * t, pa = cand[k][1] ? ox + dx * t : oz + dz * t;
    if (py < BH && py > 0 && fabsf(pa) <= H2) { best = t; kind = 4; bfx = k; }
  }
  float px = ox + dx * best, py = oy + dy * best, pz = oz + dz * best;
  float a[3];
  float light = 1;
  if (kind == 0) {
    float u, v; int w = wall;
    if (w == 0) u = (MW / 2 - pz) / MW; else if (w == 1) u = (MW / 2 - px) / MW; else if (w == 2) u = (px + MW / 2) / MW; else u = (pz + MW / 2) / MW;
    float top = MB + MH[w]; v = (top - py) / MH[w];
    float n = fbm(u * 40 + w * 7, py * 6);
    a[0] = 176 + 22 * n; a[1] = 150 + 20 * n; a[2] = 116 + 16 * n; // clay plaster
    if (u >= 0 && u <= 1 && v >= 0 && v <= 1) samp(&T[w], u, v, a);
    // museum lighting: brighter band on the murals, darker toward ceiling and corners
    float along = (w == 0 || w == 3) ? pz : px;
    float band = expf(-powf((py - (MB + MH[w] * 0.5f)) / 1.9f, 2));
    float corner = 1 - 0.25f * powf(fabsf(along) / H2, 6);
    light = (0.55f + 0.5f * band) * corner;
  } else if (kind == 1) {
    // fired-brick floor, 0.36 m squares
    float bx = (px + 50) / 0.36f, bz = (pz + 50) / 0.36f; int ix = (int)floorf(bx), iz = (int)floorf(bz);
    float fx = bx - ix, fz = bz - iz; float grout = (fx < 0.04f || fz < 0.04f) ? 0.55f : 1;
    float h = hash(ix, iz), n = fbm(px * 5, pz * 5);
    a[0] = (120 + 30 * h + 14 * n) * grout; a[1] = (78 + 18 * h + 10 * n) * grout; a[2] = (56 + 12 * h + 8 * n) * grout;
    float r = sqrtf(px * px + pz * pz); light = 0.95f - 0.35f * (r / H2);
  } else if (kind == 2) {
    // dark timber ceiling with beams every 0.9 m
    float b = fmodf(px + 50, 0.9f); float beam = b < 0.22f ? 0.7f : 1;
    float n = fbm(px * 0.6f, pz * 8);
    a[0] = (70 + 20 * n) * beam; a[1] = (48 + 14 * n) * beam; a[2] = (34 + 10 * n) * beam;
    light = 0.8f;
  } else {
    float n = fbm(px * 3 + pz * 3, py * 9);
    a[0] = 150 + 18 * n; a[1] = 118 + 14 * n; a[2] = 86 + 10 * n;
    light = kind == 3 ? 0.85f : 0.6f;
    (void)bfx;
  }
  for (int k = 0; k < 3; k++) col[k] = a[k] * light;
}

int main(int argc, char **argv) {
  if (argc < 8) { fprintf(stderr, "usage\n"); return 1; }
  int W = atoi(argv[2]), H = atoi(argv[3]);
  for (int i = 0; i < 4; i++) { T[i] = load(argv[4 + i]); MH[i] = MW * T[i].h / (float)T[i].w; }
  unsigned char *out = malloc((size_t)W * H * 3);
  const int S = 2; // 2x2 supersampling
  #pragma omp parallel for schedule(dynamic, 8)
  for (int y = 0; y < H; y++) {
    for (int x = 0; x < W; x++) {
      float acc[3] = {0, 0, 0};
      for (int sy = 0; sy < S; sy++) for (int sx = 0; sx < S; sx++) {
        float lon = ((x + (sx + 0.5f) / S) / W - 0.5f) * 2 * (float)M_PI;
        float lat = (0.5f - (y + (sy + 0.5f) / S) / H) * (float)M_PI;
        float cl = cosf(lat);
        // forward = west (-x), right = north (-z), up = +y
        float dx = -cl * cosf(lon), dz = -cl * sinf(lon), dy = sinf(lat);
        float c[3]; shade(dx, dy, dz, c);
        for (int k = 0; k < 3; k++) acc[k] += c[k];
      }
      unsigned char *o = out + ((size_t)y * W + x) * 3;
      for (int k = 0; k < 3; k++) { float v = acc[k] / (S * S); o[k] = v < 0 ? 0 : v > 255 ? 255 : (unsigned char)(v + 0.5f); }
    }
  }
  FILE *fp = fopen(argv[1], "wb"); fwrite(out, 1, (size_t)W * H * 3, fp); fclose(fp);
  return 0;
}
