import * as THREE from 'three';
import { heightDefaults } from '../../models/furnitureSpec.ts';
import { fitFurnitureModel } from './fitModel.ts';
import type { Furniture } from '../../types/project.ts';
import type { Pair } from '../../types/project.ts';
import type { PlanSymbol } from './everydaySymbols.ts';

const kidsRoomTypes = new Set(['loftbed', 'stairdrawers']);

export const isKidsRoomType = (type: string): boolean => kidsRoomTypes.has(type);

const surface = (color: string, roughness: number = 0.65, metalness: number = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

export function buildKidsRoomFurniture(f: Furniture): THREE.Group | null {
  if (!isKidsRoomType(f.type)) return null;
  const g = new THREE.Group(),
    w = f.w / 1000,
    d = f.d / 1000,
    h = (f.h || heightDefaults[f.type] || 800) / 1000;
  const frame = surface(f.frameColor || '#c8ab8d'),
    quilt = surface(f.color || '#e8b4b8', 0.95),
    cloth = surface('#fbf7f0', 0.92),
    seam = surface('#efe3d2', 0.95),
    add = (
      a: number,
      b: number,
      c: number,
      x: number,
      y: number,
      z: number,
      material: THREE.Material,
    ): THREE.Mesh => {
      const piece = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), material);
      piece.position.set(x, y, z);
      piece.castShadow = piece.receiveShadow = true;
      g.add(piece);
      return piece;
    },
    ball = (
      a: number,
      b: number,
      c: number,
      x: number,
      y: number,
      z: number,
      material: THREE.Material,
    ): THREE.Mesh => {
      const piece = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), material);
      piece.scale.set(a, b, c);
      piece.position.set(x, y, z);
      piece.castShadow = piece.receiveShadow = true;
      g.add(piece);
      return piece;
    };
  if (f.type === 'loftbed') {
    const glow = surface('#fff1d0', 0.5),
      platform = Math.max(0.9, h - 0.5),
      deck = 0.05,
      mattressTop = platform + 0.13,
      xr = w / 2 - 0.035,
      xl = -xr,
      zf = -d / 2 + 0.035,
      zb = d / 2 - 0.035,
      halfGap = Math.min(0.35, w - 0.8) / 2,
      gapStart = -halfGap,
      gapEnd = halfGap,
      quiltWidth = (w - 0.16) * 0.66,
      railStart = -w / 2 + 0.06,
      railEnd = w / 2 - 0.06,
      slatBottom = platform + 0.06,
      slatTop = h - 0.055;
    glow.emissive = new THREE.Color('#ffd9a0');
    glow.emissiveIntensity = 0.9;
    add(0.06, h, 0.06, xl, h / 2, zb, frame);
    add(0.06, h, 0.06, xr, h / 2, zb, frame);
    add(0.06, h, 0.06, xr, h / 2, zf, frame);
    add(0.06, h, 0.06, xl, h / 2, zf, frame);
    for (const x of [gapStart, gapEnd])
      add(0.055, h - platform + deck, 0.055, x, (h + platform - deck) / 2, zf, frame);
    add(w, deck, d, 0, platform - deck / 2, 0, frame);
    add(w, 0.13, 0.03, 0, platform - 0.115, -d / 2 + 0.015, frame);
    add(0.03, 0.13, d, -w / 2 + 0.015, platform - 0.115, 0, frame);
    add(0.03, 0.13, d, w / 2 - 0.015, platform - 0.115, 0, frame);
    add(w - 0.12, 0.13, d - 0.09, 0, platform + 0.065, 0, cloth);
    add(quiltWidth, 0.06, d - 0.035, -w / 2 + 0.08 + quiltWidth / 2, mattressTop + 0.02, 0, quilt);
    add(0.13, 0.065, d - 0.03, -w / 2 + 0.08 + quiltWidth - 0.03, mattressTop + 0.022, 0, seam);
    add(0.2, 0.062, d - 0.025, -w / 2 + 0.2, mattressTop + 0.021, 0, seam);
    ball(0.26, 0.06, 0.32, w / 2 - 0.38, mattressTop + 0.06, 0.06, cloth);
    ball(0.15, 0.05, 0.2, w / 2 - 0.62, mattressTop + 0.05, -0.12, quilt);
    ball(0.085, 0.08, 0.07, -0.09 * w, mattressTop + 0.07, -0.17 * d, seam);
    add(0.06, h - platform, d - 0.08, w / 2 - 0.03, (platform + h) / 2, 0, frame);
    for (const [a, b] of [
      [railStart, gapStart],
      [gapEnd, railEnd],
    ] as [number, number][]) {
      const len = b - a;
      if (len < 0.06) continue;
      const mid = (a + b) / 2,
        count = Math.max(1, Math.round(len / 0.125));
      add(len, 0.055, 0.055, mid, h - 0.0275, zf, frame);
      add(len, 0.04, 0.04, mid, platform + 0.1, zf, frame);
      for (let i = 0; i < count; i++) {
        const x = a + ((i + 0.5) * len) / count;
        add(0.024, slatTop - slatBottom, 0.024, x, (slatBottom + slatTop) / 2, zf, frame);
      }
    }
    add(
      railEnd - railStart,
      0.018,
      0.018,
      (railStart + railEnd) / 2,
      platform - 0.15,
      zf + 0.004,
      glow,
    );
    add(0.1, 0.026, 0.05, w / 2 - 0.34, h - 0.085, zf + 0.02, glow);
  } else {
    const railRise = 0.45,
      railBase = 0.8,
      platform = Math.max(0.6, h - railRise),
      face = surface(f.color || '#e2c49a', 0.7),
      pull = surface('#8a6a46', 0.45, 0.2),
      steps = 5,
      topLanding = Math.min(0.36, d * 0.35),
      going = (d - topLanding) / (steps - 1),
      rise = platform / (steps + 1),
      xr = w / 2 - 0.035;
    for (let i = 0; i < steps; i++) {
      const z0 = -d / 2 + i * going,
        depth = i === steps - 1 ? topLanding : going,
        top = (i + 1) * rise;
      add(w, top, depth, 0, top / 2, z0 + depth / 2, frame);
      add(w - 0.04, rise - 0.035, 0.014, 0, top - rise / 2, z0 + 0.009, face);
      add(Math.min(0.22, w * 0.35), 0.022, 0.016, 0, top - 0.065, z0 + 0.024, pull);
    }
    add(0.05, railBase, 0.05, xr, railBase / 2, -d / 2 + 0.05, frame);
    add(0.05, railRise, 0.05, xr, platform + railRise / 2, d / 2 - 0.05, frame);
    const start = new THREE.Vector3(xr, railBase, -d / 2 + 0.05),
      end = new THREE.Vector3(xr, platform + railRise, d / 2 - 0.05),
      delta = end.clone().sub(start),
      rail = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, delta.length(), 14), frame);
    rail.position.copy(start.add(end).multiplyScalar(0.5));
    rail.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
    rail.castShadow = rail.receiveShadow = true;
    g.add(rail);
  }
  return fitFurnitureModel(g, {
    w: f.w,
    d: f.d,
    h: f.h || heightDefaults[f.type] || 800,
    elev: f.elev || 0,
  });
}

export function kidsRoomPlanSymbol(
  type: string,
  w: number,
  d: number,
  color: string,
  handDrawn: boolean = false,
): PlanSymbol {
  if (!isKidsRoomType(type)) return null;
  const ink = handDrawn ? '#665b4e' : '#59665c',
    paper = handDrawn ? '#fcf9f2' : '#eeefea',
    line = Math.max(3, Math.min(w, d) * 0.012),
    rect = (x: number, y: number, a: number, b: number, fill: string): string =>
      `<rect x="${x * w}" y="${y * d}" width="${a * w}" height="${b * d}" rx="${line}" fill="${fill}" stroke="${ink}" stroke-width="0.9" vector-effect="non-scaling-stroke"/>`,
    ellipse = (x: number, y: number, a: number, b: number, fill: string): string =>
      `<ellipse cx="${x * w}" cy="${y * d}" rx="${a * w}" ry="${b * d}" fill="${fill}" stroke="${ink}" stroke-width="0.9" vector-effect="non-scaling-stroke"/>`,
    path = (points: Pair[]): string =>
      `<path d="${points.map(([x, y], i) => `${i ? 'L' : 'M'}${x * w} ${y * d}`).join(' ')}" fill="none" stroke="${ink}" stroke-width="0.9" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>`;
  if (type === 'loftbed') {
    const halfGap = Math.min(0.35, w / 1000 - 0.8) / 2 / Math.max(w / 1000, 0.1);
    let symbol =
      rect(-0.5, -0.5, 1, 1, '#d6b78f') +
      rect(-0.465, -0.43, 0.93, 0.88, paper) +
      rect(-0.465, -0.43, 0.58, 0.88, color) +
      rect(0.115, -0.43, 0.035, 0.88, paper) +
      ellipse(0.36, 0, 0.08, 0.25, paper) +
      rect(-0.5, -0.5, 0.5 - halfGap, 0.055, ink) +
      rect(halfGap, -0.5, 0.5 - halfGap, 0.055, ink);
    for (const [a, b] of [
      [-0.47, -halfGap],
      [halfGap, 0.47],
    ] as [number, number][]) {
      for (let i = 0; i < 5; i++) {
        const x = a + ((i + 0.5) * (b - a)) / 5;
        symbol += path([
          [x, -0.445],
          [x, -0.3],
        ]);
      }
    }
    return symbol;
  }
  const steps = 5,
    topFrac = Math.min(0.36, (d / 1000) * 0.35) / Math.max(d / 1000, 0.1),
    goingFrac = (1 - topFrac) / (steps - 1);
  let symbol = rect(-0.5, -0.5, 1, 1, color || '#e2c49a');
  for (let i = 1; i < steps; i++)
    symbol += path([
      [-0.5, -0.5 + i * goingFrac],
      [0.5, -0.5 + i * goingFrac],
    ]);
  for (let i = 0; i < steps; i++) {
    const start = -0.5 + i * goingFrac,
      depth = i === steps - 1 ? topFrac : goingFrac,
      py = start + depth * 0.35;
    symbol += path([
      [-0.3, py],
      [-0.08, py],
    ]);
  }
  return (
    symbol +
    path([
      [0.13, -0.4],
      [0.13, 0.4],
    ]) +
    path([
      [0.06, 0.28],
      [0.13, 0.4],
      [0.2, 0.28],
    ]) +
    `<line x1="${0.44 * w}" y1="${-0.5 * d}" x2="${0.44 * w}" y2="${0.5 * d}" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`
  );
}
