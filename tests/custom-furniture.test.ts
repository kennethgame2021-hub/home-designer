import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  customFurnitureLibraryItem,
  customFurnitureStorageKey,
  customFurnitureTemplates,
  exportCustomFurnitureText,
  normalizeCustomFurniture,
  parseCustomFurnitureImport,
  syncCustomFurnitureLibrary,
  upsertCustomFurniture,
} from '../src/services/customFurniture.ts';
import { LIB } from '../src/data/catalog.ts';
import { describeCatalogItem, placementProperties } from '../src/services/catalogIndex.ts';
import type { CustomFurnitureSpec } from '../src/services/customFurniture.ts';

const spec: CustomFurnitureSpec = {
  id: 'custom-test-1',
  name: 'Wardrobe 2000',
  baseType: 'wardrobe',
  w: 2000,
  d: 600,
  h: 2400,
  color: '#dfcbba',
  createdAt: 1,
  updatedAt: 2,
};

test('custom furniture templates are unique base types', () => {
  const types = customFurnitureTemplates.map((template) => template.type);
  assert.equal(new Set(types).size, types.length);
  assert.ok(types.includes('wardrobe'));
  assert.ok(types.includes('basecabinet'));
});

test('normalizing custom furniture clamps sizes and drops unusable fields', () => {
  const normalized = normalizeCustomFurniture({
    id: 'piece-1',
    name: '  My cabinet  ',
    baseType: 'basecabinet',
    w: 99999,
    d: -50,
    h: 'not-a-number',
    color: 'red',
    drawers: true,
    handles: false,
    topColor: '#112233',
  });
  assert.ok(normalized);
  assert.equal(normalized.name, 'My cabinet');
  assert.equal(normalized.w, 8000);
  assert.equal(normalized.d, 100);
  assert.equal(normalized.h, 860);
  assert.equal(normalized.color, '#f1efe9');
  assert.equal(normalized.drawers, true);
  assert.equal(normalized.topColor, '#112233');
  assert.equal(normalized.handles, undefined);
  assert.equal(normalizeCustomFurniture({ baseType: 'unknown' }), null);
  assert.equal(normalizeCustomFurniture(null), null);
});

test('custom furniture places with its own size, height and options', () => {
  const cabinet = normalizeCustomFurniture({
    ...spec,
    baseType: 'basecabinet',
    h: 900,
    drawers: true,
    topColor: '#abcdef',
  })!;
  const item = customFurnitureLibraryItem(cabinet);
  assert.equal(item[0], 'basecabinet');
  assert.equal(item[1], 'Wardrobe 2000');
  assert.equal(item[2], 2000);
  const described = describeCatalogItem(item, 'My furniture');
  const properties = placementProperties(described);
  assert.equal(properties.h, 900);
  assert.equal(properties.drawers, true);
  assert.equal(properties.topColor, '#abcdef');
  assert.equal(properties.catalogItemId, 'floorcery:custom:custom-test-1');
  assert.equal(properties.representationId, 'floorcery:custom:custom-test-1:procedural-v1');
});

test('custom furniture syncs into the shared library and removes empty categories', () => {
  const before = LIB.length;
  syncCustomFurnitureLibrary([spec]);
  const category = LIB.find((entry) => entry.cat === 'My furniture');
  assert.ok(category);
  assert.equal(category.items.length, 1);
  assert.equal(category.items[0][5]?.id, 'floorcery:custom:custom-test-1');
  syncCustomFurnitureLibrary([]);
  assert.equal(
    LIB.some((entry) => entry.cat === 'My furniture'),
    false,
  );
  assert.equal(LIB.length, before);
});

test('custom furniture list exports and imports as JSON and tolerates bad entries', () => {
  const text = exportCustomFurnitureText([spec]);
  const imported = parseCustomFurnitureImport(text);
  assert.equal(imported.length, 1);
  assert.deepEqual(imported[0], spec);
  const mixed = parseCustomFurnitureImport(JSON.stringify([{ baseType: 'nope' }, spec]));
  assert.equal(mixed.length, 1);
  assert.equal(parseCustomFurnitureImport('{"customFurniture": [null]}').length, 0);
  assert.throws(() => parseCustomFurnitureImport('not json'));
});

test('upserting keeps storage optional when localStorage is unavailable', () => {
  const list = upsertCustomFurniture({ ...spec, updatedAt: 0 });
  assert.ok(Array.isArray(list));
  assert.ok(typeof customFurnitureStorageKey === 'string');
});
