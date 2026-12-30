import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { buildKidsRoomFurniture } from '../src/furniture/models/kidsRoomFurniture.ts';
import { kidsRoomPlanSymbol } from '../src/furniture/models/kidsRoomFurniture.ts';
import { furnitureHeight, furniturePropertyFields } from '../src/models/furnitureSpec.ts';
import {
  furnitureSharesHeight,
  furnitureVerticalRange,
} from '../src/furniture/core/collisionEngine.ts';
import type { Furniture, Project } from '../src/types/project.ts';

const project = JSON.parse(
  readFileSync(new URL('../src/data/my-home.json', import.meta.url), 'utf8'),
) as Project;
const furniture = project.furniture as Furniture[];
const item = (id: string): Furniture => {
  const found = furniture.find((entry) => entry.id === id);
  assert.ok(found, `missing furniture ${id}`);
  return found;
};
const boundsOf = (model: THREE.Group): THREE.Vector3 =>
  new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
const close = (actual: number, expected: number): void =>
  assert.ok(Math.abs(actual - expected) < 0.03, `${actual} should be near ${expected}`);

test('loft bed model fits its footprint and height and has 2D symbols', () => {
  const loft = item('br2-loft-bed');
  const model = buildKidsRoomFurniture(loft);
  assert.ok(model);
  const size = boundsOf(model);
  close(size.x, 1.9);
  close(size.y, 1.9);
  close(size.z, 0.95);
  assert.equal(furnitureHeight(loft), 1900);
  assert.ok(furniturePropertyFields(loft).some((field) => field.key === 'h'));
  assert.deepEqual(furnitureVerticalRange(loft), [1350, 1900]);
  assert.ok(kidsRoomPlanSymbol('loftbed', loft.w, loft.d, loft.color || '#f2c4c4'));
});

test('stair drawer cabinet model fits its footprint and handrail height', () => {
  const stair = item('br3-stair-drawers');
  const model = buildKidsRoomFurniture(stair);
  assert.ok(model);
  const size = boundsOf(model);
  close(size.x, 0.7);
  close(size.y, 1.85);
  close(size.z, 1.15);
  assert.equal(furnitureHeight(stair), 1850);
  assert.ok(furniturePropertyFields(stair).some((field) => field.key === 'h'));
  assert.ok(kidsRoomPlanSymbol('stairdrawers', stair.w, stair.d, stair.color || '#e2c49a'));
});

test('default plan furnishes BR2 and BR3 inside their clear room footprints', () => {
  const rooms = project.architecture?.rooms || [];
  for (const roomId of ['br2', 'br3']) {
    const room = rooms.find((entry) => entry.id === roomId);
    assert.ok(room);
    const xs = room.poly.map((point) => point[0]);
    const ys = room.poly.map((point) => point[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const items = furniture.filter(
      (entry) =>
        entry.id.startsWith(`${roomId}-`) &&
        !entry.type.startsWith('door') &&
        !entry.type.startsWith('window'),
    );
    assert.deepEqual([...new Set(items.map((entry) => entry.type))].sort(), [
      'chair',
      'desk',
      'loftbed',
      'ottoman',
      'rug',
      'stairdrawers',
      'wardrobe',
    ]);
    for (const entry of items) {
      const quarterTurn = Math.abs(entry.rot || 0) % 180 === 90;
      const halfX = (quarterTurn ? entry.d : entry.w) / 2;
      const halfY = (quarterTurn ? entry.w : entry.d) / 2;
      assert.ok(entry.cx - halfX >= x0 - 1 && entry.cx + halfX <= x1 + 1, `${entry.id} x`);
      assert.ok(entry.cy - halfY >= y0 - 1 && entry.cy + halfY <= y1 + 1, `${entry.id} y`);
    }
    const loft = items.find((entry) => entry.type === 'loftbed');
    assert.ok(loft);
    for (const other of items.filter((entry) =>
      ['chair', 'desk', 'wardrobe'].includes(entry.type),
    )) {
      assert.ok(!furnitureSharesHeight(loft, other), `${other.id} fits under the loft`);
    }
  }
});
