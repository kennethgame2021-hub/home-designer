import { LIB } from '../data/catalog.ts';
import type { FurniturePatch } from '../types/project.ts';
import type { LibraryItem, LibraryMetadata } from '../types/catalog.ts';

export const customFurnitureTemplates = [
  { type: 'wardrobe', w: 1800, d: 600, h: 2200, color: '#dfcbba' },
  { type: 'tvstand', w: 1600, d: 400, h: 500, color: '#d8bea2' },
  { type: 'bookshelf', w: 900, d: 320, h: 1800, color: '#d8bea2' },
  { type: 'cabinet', w: 1000, d: 450, h: 850, color: '#dfcbba' },
  { type: 'shoecab', w: 900, d: 350, h: 1000, color: '#d8bea2' },
  { type: 'console', w: 1100, d: 350, h: 800, color: '#d8bea2' },
  { type: 'shelfunit', w: 900, d: 350, h: 1800, color: '#d8bea2' },
  { type: 'desk', w: 1200, d: 600, h: 745, color: '#d8bea2' },
  { type: 'table', w: 1400, d: 800, h: 750, color: '#d8bea2' },
  { type: 'bed', w: 1500, d: 2000, h: 1050, color: '#f4efe8' },
  { type: 'sofa', w: 1900, d: 900, h: 850, color: '#d9d2c7' },
  { type: 'basecabinet', w: 800, d: 600, h: 860, color: '#f1efe9' },
  { type: 'counter', w: 1800, d: 600, h: 860, color: '#f1efe9' },
] as const;

export type CustomFurnitureBaseType = (typeof customFurnitureTemplates)[number]['type'];
export type CustomFurnitureSpec = {
  id: string;
  name: string;
  baseType: CustomFurnitureBaseType;
  w: number;
  d: number;
  h: number;
  color: string;
  topColor?: string;
  drawers?: boolean;
  handles?: boolean;
  fixtures?: boolean;
  uppers?: boolean;
  createdAt: number;
  updatedAt: number;
};

export const customFurnitureStorageKey = 'floorplan:custom-furniture:v1';
const customCategory = 'My furniture';
const baseTypes = new Set<string>(customFurnitureTemplates.map((template) => template.type));
const hexColor = /^#[0-9a-f]{6}$/i;
export const customFurnitureChangeEvent = 'floorplan:custom-furniture-changed';
export const customFurniturePlaceEvent = 'floorplan:place-custom-furniture';

const finiteInt = (value: unknown, min: number, max: number, fallback: number): number => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, Math.round(number))) : fallback;
};
const safeColor = (value: unknown, fallback: string): string =>
  typeof value === 'string' && hexColor.test(value) ? value.toLowerCase() : fallback;

export function customTemplate(type: string) {
  return customFurnitureTemplates.find((template) => template.type === type);
}

export function normalizeCustomFurniture(value: unknown): CustomFurnitureSpec | null {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Record<string, unknown>;
  const baseType =
    typeof raw.baseType === 'string' && baseTypes.has(raw.baseType) ? raw.baseType : null;
  if (!baseType) return null;
  const template = customTemplate(baseType)!;
  const name = typeof raw.name === 'string' ? raw.name.trim().slice(0, 60) : '';
  const id =
    typeof raw.id === 'string' && /^[a-zA-Z0-9:_-]{1,80}$/.test(raw.id)
      ? raw.id
      : `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const now = Date.now();
  const spec: CustomFurnitureSpec = {
    id,
    name: name || 'Custom furniture',
    baseType: baseType as CustomFurnitureBaseType,
    w: finiteInt(raw.w, 100, 8000, template.w),
    d: finiteInt(raw.d, 100, 4000, template.d),
    h: finiteInt(raw.h, 100, 5000, template.h),
    color: safeColor(raw.color, template.color),
    createdAt: finiteInt(raw.createdAt, 0, Number.MAX_SAFE_INTEGER, now),
    updatedAt: finiteInt(raw.updatedAt, 0, Number.MAX_SAFE_INTEGER, now),
  };
  if (typeof raw.topColor === 'string' && hexColor.test(raw.topColor))
    spec.topColor = raw.topColor.toLowerCase();
  if (baseType === 'basecabinet' && raw.drawers === true) spec.drawers = true;
  if (baseType === 'counter') {
    if (raw.handles === false) spec.handles = false;
    if (raw.fixtures === false) spec.fixtures = false;
    if (raw.uppers === false) spec.uppers = false;
  }
  return spec;
}

export function readCustomFurniture(): CustomFurnitureSpec[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(customFurnitureStorageKey) || '[]');
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    return parsed
      .map(normalizeCustomFurniture)
      .filter((spec): spec is CustomFurnitureSpec => {
        if (!spec || seen.has(spec.id)) return false;
        seen.add(spec.id);
        return true;
      })
      .slice(0, 200);
  } catch {
    return [];
  }
}

export function writeCustomFurniture(specs: readonly CustomFurnitureSpec[]): void {
  try {
    localStorage.setItem(customFurnitureStorageKey, JSON.stringify(specs));
  } catch {}
}

export function customFurnitureDefaults(spec: CustomFurnitureSpec): FurniturePatch {
  const defaults: FurniturePatch = { h: spec.h };
  if (spec.topColor) defaults.topColor = spec.topColor;
  if (spec.drawers) defaults.drawers = true;
  if (spec.handles === false) defaults.handles = false;
  if (spec.fixtures === false) defaults.fixtures = false;
  if (spec.uppers === false) defaults.uppers = false;
  return defaults;
}

export function customFurnitureLibraryItem(spec: CustomFurnitureSpec): LibraryItem {
  const metadata: LibraryMetadata = {
    id: `floorcery:custom:${spec.id}`,
    assetId: `floorcery:custom:${spec.id}`,
    labelKey: spec.name,
    tags: ['custom', 'custom furniture', spec.baseType],
    defaults: customFurnitureDefaults(spec),
  };
  return [spec.baseType, spec.name, spec.w, spec.d, spec.color, metadata];
}

export function syncCustomFurnitureLibrary(
  specs: readonly CustomFurnitureSpec[] = readCustomFurniture(),
): void {
  for (let index = LIB.length - 1; index >= 0; index--)
    if (LIB[index].cat === customCategory) LIB.splice(index, 1);
  if (specs.length) LIB.push({ cat: customCategory, items: specs.map(customFurnitureLibraryItem) });
}

export function notifyCustomFurnitureChanged(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(customFurnitureChangeEvent));
}

export function saveCustomFurnitureList(specs: readonly CustomFurnitureSpec[]): void {
  writeCustomFurniture(specs);
  syncCustomFurnitureLibrary(specs);
  notifyCustomFurnitureChanged();
}

export function upsertCustomFurniture(spec: CustomFurnitureSpec): CustomFurnitureSpec[] {
  const normalized = normalizeCustomFurniture({ ...spec, updatedAt: Date.now() })!;
  const specs = readCustomFurniture();
  const index = specs.findIndex((item) => item.id === normalized.id);
  if (index >= 0) specs[index] = normalized;
  else specs.push(normalized);
  saveCustomFurnitureList(specs);
  return specs;
}

export function removeCustomFurniture(id: string): CustomFurnitureSpec[] {
  const specs = readCustomFurniture().filter((item) => item.id !== id);
  saveCustomFurnitureList(specs);
  return specs;
}

export function newCustomFurnitureId(): string {
  return `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function exportCustomFurnitureText(specs: readonly CustomFurnitureSpec[]): string {
  return JSON.stringify({ version: 1, customFurniture: specs }, null, 2);
}

export function parseCustomFurnitureImport(text: string): CustomFurnitureSpec[] {
  const parsed: unknown = JSON.parse(text);
  const list = Array.isArray(parsed)
    ? parsed
    : parsed &&
        typeof parsed === 'object' &&
        Array.isArray((parsed as { customFurniture?: unknown }).customFurniture)
      ? (parsed as { customFurniture: unknown[] }).customFurniture
      : [];
  return list
    .map(normalizeCustomFurniture)
    .filter((spec): spec is CustomFurnitureSpec => spec !== null);
}
