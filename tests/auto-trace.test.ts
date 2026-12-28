import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detectWallLines, convertDetectedWalls } from '../src/services/autoTraceEngine.ts';
import type { TraceLine } from '../src/services/autoTraceEngine.ts';
import type { Raster } from '../src/services/areaScaleEngine.ts';
function raster(w: number, h: number, lines: [number, number, number, number][]): Raster {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = data[i + 1] = data[i + 2] = 255;
    data[i + 3] = 255;
  }
  for (const [x1, y1, x2, y2] of lines) {
    const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1));
    for (let k = 0; k <= steps; k++) {
      const x = Math.round(x1 + ((x2 - x1) * k) / steps),
        y = Math.round(y1 + ((y2 - y1) * k) / steps);
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const px = x + dx,
            py = y + dy;
          if (px >= 0 && py >= 0 && px < w && py < h) {
            const n = (py * w + px) * 4;
            data[n] = data[n + 1] = data[n + 2] = 0;
          }
        }
    }
  }
  return { width: w, height: h, data };
}
test('detects a horizontal long wall', () => {
  const lines = detectWallLines(raster(240, 180, [[15, 65, 225, 65]]), { minLength: 85 });
  assert.ok(lines.some((l) => Math.abs(l.y1 - l.y2) < 5 && l.length > 150));
});
test('detects vertical walls', () => {
  const lines = detectWallLines(raster(240, 180, [[95, 10, 95, 165]]), { minLength: 85 });
  assert.ok(lines.some((l) => Math.abs(l.x1 - l.x2) < 5 && l.length > 110));
});
test('maps image coordinates to calibrated plan units', () => {
  const out = convertDetectedWalls(
    [{ x1: 0, y1: 0, x2: 200, y2: 0 } as TraceLine],
    { x: 100, y: 200, width: 4000, height: 2000 },
    200,
    100,
  );
  assert.equal(out[0].end.x, 4100);
  assert.equal(out[0].start.y, 200);
});
test('rejects tiny images', () => assert.throws(() => detectWallLines(raster(6, 6, []))));
function coloredRaster(w: number, h: number): Raster {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = data[i + 1] = data[i + 2] = 255;
    data[i + 3] = 255;
  }
  const paint = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    r: number,
    g: number,
    b: number,
  ) => {
    for (let y = Math.max(0, y0); y < Math.min(h, y1); y++)
      for (let x = Math.max(0, x0); x < Math.min(w, x1); x++) {
        const i = (y * w + x) * 4;
        data[i] = r;
        data[i + 1] = g;
        data[i + 2] = b;
      }
  };
  paint(20, 20, 280, 130, 249, 215, 82);
  paint(30, 60, 270, 86, 128, 128, 128);
  paint(20, 150, 280, 153, 220, 40, 40);
  paint(30, 120, 270, 124, 210, 210, 210);
  return { width: w, height: h, data };
}
test('Centaline mode detects grey walls and ignores red lines, yellow fill and watermarks', () => {
  const lines = detectWallLines(coloredRaster(300, 200), { mode: 'centaline', minLength: 80 });
  assert.ok(lines.some((line) => Math.abs(line.y1 - line.y2) < 4 && line.length > 180));
  assert.ok(lines.every((line) => line.y1 < 140 || line.y1 > 190));
  assert.ok(lines.every((line) => line.y1 < 110 || line.y2 < 110 || line.x1 < 290));
});
test('contrast mode still sees the red dimension line as dark', () => {
  const lines = detectWallLines(coloredRaster(300, 200), { minLength: 80 });
  assert.ok(
    lines.some((line) => line.y1 > 140 && line.y2 > 140 && Math.abs(line.y1 - line.y2) < 4),
  );
});
