<template>
  <dialog
    ref="dialog"
    class="fixed inset-0 m-auto max-h-[94dvh] w-[min(980px,calc(100%-1rem))] overflow-hidden rounded-2xl border border-line bg-paper text-sm text-ink shadow-float backdrop:bg-ink/40"
    :aria-label="tr('ui.custom.title')"
    @cancel.prevent="close"
    @keydown.stop
  >
    <header class="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
      <h2 class="flex items-center gap-2 text-base font-semibold">
        <AppIcon
          name="hammer"
          :size="18"
        />
        {{ tr('ui.custom.title') }}
      </h2>
      <button
        type="button"
        class="rounded-lg p-2 text-mute hover:bg-sheet hover:text-ink"
        :aria-label="tr('ui.close')"
        @click="close"
      >
        <AppIcon
          name="x"
          :size="18"
        />
      </button>
    </header>

    <div
      v-if="open"
      class="grid max-h-[calc(94dvh-58px)] gap-4 overflow-y-auto p-4 sm:p-5 md:grid-cols-2"
    >
      <section class="grid content-start gap-3">
        <p class="text-xs leading-relaxed text-mute">{{ tr('ui.custom.hint') }}</p>
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-[13px] font-semibold">{{ tr('ui.custom.saved') }}</h3>
          <button
            type="button"
            :class="secondary"
            @click="startNew"
          >
            <AppIcon
              name="plus"
              :size="14"
            />
            {{ tr('ui.custom.new') }}
          </button>
        </div>
        <p
          v-if="!specs.length"
          class="rounded-xl border border-dashed border-rule bg-sheet px-3 py-3 text-xs text-mute"
        >
          {{ tr('ui.custom.empty') }}
        </p>
        <ul
          v-else
          class="grid max-h-40 gap-1.5 overflow-y-auto pr-1"
        >
          <li
            v-for="spec in specs"
            :key="spec.id"
          >
            <button
              type="button"
              class="flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-[13px]"
              :class="
                draft.id === spec.id
                  ? 'border-accent-600 bg-accent-50'
                  : 'border-line bg-sheet hover:border-rule'
              "
              :aria-pressed="draft.id === spec.id"
              @click="edit(spec)"
            >
              <span class="min-w-0 truncate font-medium">{{ spec.name }}</span>
              <span class="shrink-0 font-mono text-[11px] text-faint tabular-nums">
                {{ spec.w }}×{{ spec.d }}×{{ spec.h }}
              </span>
            </button>
          </li>
        </ul>

        <div class="grid gap-3 rounded-xl border border-line bg-sheet p-3">
          <label class="grid gap-1">
            <span class="text-xs text-mute">{{ tr('ui.custom.name') }}</span>
            <input
              v-model.trim="draft.name"
              type="text"
              maxlength="60"
              :placeholder="tr('ui.custom.name.placeholder')"
              :class="inputClass"
            />
          </label>
          <label class="grid gap-1">
            <span class="text-xs text-mute">{{ tr('ui.custom.type') }}</span>
            <select
              :value="draft.baseType"
              :class="inputClass"
              @change="changeTemplate(($event.target as HTMLSelectElement).value)"
            >
              <option
                v-for="template in customFurnitureTemplates"
                :key="template.type"
                :value="template.type"
              >
                {{ tr(templateLabelKey(template.type)) }}
              </option>
            </select>
          </label>
          <div class="grid grid-cols-3 gap-2">
            <label class="grid gap-1">
              <span class="text-xs text-mute">{{ tr('ui.custom.width') }}</span>
              <input
                v-model.number="draft.w"
                type="number"
                min="100"
                max="8000"
                step="10"
                inputmode="numeric"
                :class="inputClass"
              />
            </label>
            <label class="grid gap-1">
              <span class="text-xs text-mute">{{ tr('ui.custom.depth') }}</span>
              <input
                v-model.number="draft.d"
                type="number"
                min="100"
                max="4000"
                step="10"
                inputmode="numeric"
                :class="inputClass"
              />
            </label>
            <label class="grid gap-1">
              <span class="text-xs text-mute">{{ tr('ui.property.height') }}</span>
              <input
                v-model.number="draft.h"
                type="number"
                min="100"
                max="5000"
                step="10"
                inputmode="numeric"
                :class="inputClass"
              />
            </label>
          </div>

          <div class="grid gap-2">
            <span class="text-xs text-mute">{{ tr('ui.custom.color') }}</span>
            <div class="flex flex-wrap items-center gap-1.5">
              <button
                v-for="preset in colorPresets"
                :key="preset"
                type="button"
                class="size-8 rounded-lg border-2"
                :class="
                  draft.color.toLowerCase() === preset
                    ? 'border-accent-600 ring-2 ring-accent-600/25'
                    : 'border-line'
                "
                :style="{ backgroundColor: preset }"
                :aria-label="preset"
                :title="preset"
                @click="draft.color = preset"
              ></button>
              <input
                v-model="draft.color"
                type="color"
                class="h-8 w-11 cursor-pointer rounded-lg border border-line bg-paper p-0.5"
                :aria-label="tr('ui.custom.color')"
              />
            </div>
          </div>

          <label
            v-if="draft.baseType === 'basecabinet' || draft.baseType === 'counter'"
            class="flex items-center gap-2"
          >
            <span class="text-xs text-mute">{{ tr('ui.property.top.color') }}</span>
            <input
              v-model="draft.topColor"
              type="color"
              class="h-8 w-11 cursor-pointer rounded-lg border border-line bg-paper p-0.5"
              :aria-label="tr('ui.property.top.color')"
            />
          </label>
          <div
            v-if="draft.baseType === 'basecabinet' || draft.baseType === 'counter'"
            class="flex flex-wrap gap-x-4 gap-y-2"
          >
            <label
              v-if="draft.baseType === 'basecabinet'"
              class="inline-flex items-center gap-2 text-xs"
            >
              <CheckControl v-model="draft.drawers" />
              {{ tr('ui.property.drawers') }}
            </label>
            <template v-if="draft.baseType === 'counter'">
              <label class="inline-flex items-center gap-2 text-xs">
                <CheckControl v-model="draft.uppers" />
                {{ tr('ui.property.uppers') }}
              </label>
              <label class="inline-flex items-center gap-2 text-xs">
                <CheckControl v-model="draft.fixtures" />
                {{ tr('ui.property.fixtures') }}
              </label>
              <label class="inline-flex items-center gap-2 text-xs">
                <CheckControl v-model="draft.handles" />
                {{ tr('ui.property.handles') }}
              </label>
            </template>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            :class="primary"
            @click="save(false)"
          >
            {{ tr('ui.save') }}
          </button>
          <button
            type="button"
            :class="secondary"
            :disabled="!savedExists"
            @click="save(true)"
          >
            {{ tr('ui.custom.save.as') }}
          </button>
          <button
            type="button"
            :class="secondary"
            @click="place"
          >
            <AppIcon
              name="plus"
              :size="14"
            />
            {{ tr('ui.custom.place') }}
          </button>
          <button
            v-if="savedExists"
            type="button"
            :class="[secondary, 'text-accent-ink']"
            @click="remove"
          >
            <AppIcon
              name="trash"
              :size="14"
            />
            {{ tr('ui.custom.delete') }}
          </button>
        </div>
        <p
          v-if="error"
          class="text-accent-ink text-xs"
          role="alert"
        >
          {{ error }}
        </p>
        <p
          v-if="message"
          class="text-sage-ink text-xs"
          role="status"
        >
          {{ message }}
        </p>
      </section>

      <section class="grid content-start gap-2">
        <div
          ref="previewHost"
          class="h-[min(360px,42dvh)] min-h-[220px] w-full touch-none overflow-hidden rounded-xl border border-line bg-sheet [&_canvas]:block [&_canvas]:size-full"
        ></div>
        <p class="text-[11px] text-mute">{{ tr('ui.custom.preview.hint') }}</p>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            :class="secondary"
            @click="exportList"
          >
            {{ tr('ui.custom.export.list') }}
          </button>
          <button
            type="button"
            :class="secondary"
            @click="fileInput?.click()"
          >
            {{ tr('ui.custom.import.list') }}
          </button>
          <input
            ref="fileInput"
            type="file"
            accept=".json,application/json"
            hidden
            @change="importList"
          />
        </div>
      </section>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import AppIcon from './AppIcon.vue';
import CheckControl from './CheckControl.vue';
import { t as tr } from '../i18n/index.ts';
import {
  customFurnitureDefaults,
  customFurnitureTemplates,
  exportCustomFurnitureText,
  newCustomFurnitureId,
  normalizeCustomFurniture,
  parseCustomFurnitureImport,
  readCustomFurniture,
  removeCustomFurniture,
  upsertCustomFurniture,
  writeCustomFurniture,
  syncCustomFurnitureLibrary,
  notifyCustomFurnitureChanged,
} from '../services/customFurniture.ts';
import type { CustomFurnitureBaseType, CustomFurnitureSpec } from '../services/customFurniture.ts';

const secondary =
  'inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-sm font-medium hover:bg-sheet disabled:cursor-not-allowed disabled:opacity-45';
const primary =
  'inline-flex items-center gap-1.5 rounded-lg border border-ink bg-ink px-3 py-2 text-sm font-medium text-paper hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-45';
const inputClass =
  'min-w-0 rounded-lg border border-line bg-paper px-2 py-1.5 text-sm text-ink outline-none focus:border-accent-600 focus:ring-2 focus:ring-accent-600/15';
const colorPresets = [
  '#f4efe8',
  '#dfcbba',
  '#d8bea2',
  '#b98f6b',
  '#8b6a4d',
  '#d9d2c7',
  '#f1efe9',
  '#b9c2b6',
  '#7f8c8d',
  '#3f4a45',
];
const templateKeys: Record<string, string> = {
  wardrobe: 'ui.wardrobe',
  tvstand: 'ui.tv.stand',
  bookshelf: 'ui.bookshelf',
  cabinet: 'ui.storage.cabinet',
  shoecab: 'ui.shoe.cabinet',
  console: 'ui.catalog.expansion.console.table',
  desk: 'ui.desk',
  table: 'ui.dining.table',
  bed: 'ui.double.bed',
  sofa: 'ui.3.seat.sofa',
  basecabinet: 'ui.catalog.size.base.cabinet',
  counter: 'ui.kitchen.counter',
};
const templateLabelKey = (type: string): string => templateKeys[type] || type;

type Draft = {
  id: string;
  name: string;
  baseType: CustomFurnitureBaseType;
  w: number;
  d: number;
  h: number;
  color: string;
  topColor: string;
  drawers: boolean;
  handles: boolean;
  fixtures: boolean;
  uppers: boolean;
};

const dialog = ref<HTMLDialogElement | null>(null);
const previewHost = ref<HTMLElement | null>(null);
const fileInput = ref<HTMLInputElement | null>(null);
const open = ref(false);
const error = ref('');
const message = ref('');
const specs = ref<CustomFurnitureSpec[]>(readCustomFurniture());
const draft = reactive<Draft>(blankDraft('wardrobe'));
const savedExists = computed(() => specs.value.some((spec) => spec.id === draft.id));

let renderer: THREE.WebGLRenderer | null = null;
let previewScene: THREE.Scene | null = null;
let camera: THREE.PerspectiveCamera | null = null;
let controls: OrbitControls | null = null;
let model: THREE.Object3D | null = null;
let frame = 0;
let observer: ResizeObserver | null = null;
let updateTimer: ReturnType<typeof setTimeout> | null = null;

function templateOf(type: string) {
  return customFurnitureTemplates.find((item) => item.type === type) || customFurnitureTemplates[0];
}
function blankDraft(baseType: CustomFurnitureBaseType): Draft {
  const template = templateOf(baseType);
  return {
    id: newCustomFurnitureId(),
    name: '',
    baseType: template.type,
    w: template.w,
    d: template.d,
    h: template.h,
    color: template.color,
    topColor: '#f1efe9',
    drawers: false,
    handles: true,
    fixtures: true,
    uppers: true,
  };
}
function applyDraft(next: Draft): void {
  Object.assign(draft, next);
}
function specToDraft(spec: CustomFurnitureSpec): Draft {
  return {
    id: spec.id,
    name: spec.name,
    baseType: spec.baseType,
    w: spec.w,
    d: spec.d,
    h: spec.h,
    color: spec.color,
    topColor: spec.topColor || '#f1efe9',
    drawers: spec.drawers === true,
    handles: spec.handles !== false,
    fixtures: spec.fixtures !== false,
    uppers: spec.uppers !== false,
  };
}
function draftToSpec(): CustomFurnitureSpec | null {
  if (!draft.name.trim()) {
    error.value = tr('ui.custom.invalid');
    return null;
  }
  const spec = normalizeCustomFurniture(normalizedDraft());
  if (!spec) {
    error.value = tr('ui.custom.invalid');
    return null;
  }
  return spec;
}
function normalizedDraft(): Record<string, unknown> {
  const cabinet = draft.baseType === 'basecabinet' || draft.baseType === 'counter';
  return {
    ...draft,
    name: draft.name.trim(),
    w: Math.min(8000, Math.max(100, Math.round(Number(draft.w) || 100))),
    d: Math.min(4000, Math.max(100, Math.round(Number(draft.d) || 100))),
    h: Math.min(5000, Math.max(100, Math.round(Number(draft.h) || 100))),
    color: /^#[0-9a-f]{6}$/i.test(draft.color) ? draft.color : '#dfcbba',
    topColor: cabinet ? draft.topColor || '#f1efe9' : undefined,
    drawers: draft.baseType === 'basecabinet' && draft.drawers,
    handles: draft.baseType === 'counter' ? draft.handles : undefined,
    fixtures: draft.baseType === 'counter' ? draft.fixtures : undefined,
    uppers: draft.baseType === 'counter' ? draft.uppers : undefined,
    updatedAt: Date.now(),
  };
}
function startNew(): void {
  error.value = '';
  message.value = '';
  applyDraft({ ...blankDraft(draft.baseType), name: '' });
}
function edit(spec: CustomFurnitureSpec): void {
  error.value = '';
  message.value = '';
  applyDraft(specToDraft(spec));
}
function changeTemplate(type: string): void {
  const template = templateOf(type);
  draft.baseType = template.type;
  draft.w = template.w;
  draft.d = template.d;
  draft.h = template.h;
  draft.color = template.color;
  draft.drawers = false;
  draft.handles = true;
  draft.fixtures = true;
  draft.uppers = true;
  error.value = '';
}
function save(asCopy: boolean): void {
  error.value = '';
  message.value = '';
  if (asCopy) draft.id = newCustomFurnitureId();
  const spec = draftToSpec();
  if (!spec) return;
  specs.value = upsertCustomFurniture(spec);
  message.value = tr('ui.custom.saved.toast', { value1: spec.name });
}
function remove(): void {
  error.value = '';
  message.value = '';
  const name = draft.name;
  specs.value = removeCustomFurniture(draft.id);
  applyDraft({ ...blankDraft(draft.baseType), name: '' });
  message.value = tr('ui.custom.deleted.toast', { value1: name });
}
function place(): void {
  error.value = '';
  message.value = '';
  const spec = draftToSpec();
  if (!spec) return;
  specs.value = upsertCustomFurniture(spec);
  window.dispatchEvent(
    new CustomEvent('floorplan:place-custom-furniture', {
      detail: { id: `floorcery:custom:${spec.id}` },
    }),
  );
  close();
}
function exportList(): void {
  const blob = new Blob([exportCustomFurnitureText(specs.value)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'my-furniture.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
async function importList(event: Event): Promise<void> {
  const file = (event.target as HTMLInputElement).files?.[0];
  (event.target as HTMLInputElement).value = '';
  if (!file) return;
  error.value = '';
  message.value = '';
  try {
    const imported = parseCustomFurnitureImport(await file.text());
    if (!imported.length) {
      error.value = tr('ui.custom.import.error');
      return;
    }
    const merged = [...specs.value];
    for (const spec of imported) {
      const index = merged.findIndex((item) => item.id === spec.id);
      if (index >= 0) merged[index] = spec;
      else merged.push(spec);
    }
    specs.value = merged;
    writeCustomFurniture(merged);
    syncCustomFurnitureLibrary(merged);
    notifyCustomFurnitureChanged();
    message.value = tr('ui.custom.imported', { value1: imported.length });
  } catch {
    error.value = tr('ui.custom.import.error');
  }
}

function removeModel(): void {
  if (model && previewScene) previewScene.remove(model);
  model = null;
}
function resizePreview(): void {
  if (!renderer || !camera || !previewHost.value) return;
  const width = previewHost.value.clientWidth;
  const height = previewHost.value.clientHeight;
  if (width < 1 || height < 1) return;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
function initPreview(): void {
  if (renderer || !previewHost.value) return;
  previewScene = new THREE.Scene();
  previewScene.background = new THREE.Color('#f2efe9');
  camera = new THREE.PerspectiveCamera(42, 1, 0.01, 100);
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  } catch {
    renderer = null;
    previewHost.value.textContent = tr(
      'ui.editor.webgl.3d.preview.is.not.supported.in.this.browser',
    );
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  try {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
  } catch {}
  previewHost.value.appendChild(renderer.domElement);
  previewScene.add(new THREE.HemisphereLight('#ffffff', '#bdb1a3', 2.1));
  const sun = new THREE.DirectionalLight('#ffffff', 2);
  sun.position.set(4, 7, 6);
  previewScene.add(sun);
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = true;
  observer = new ResizeObserver(resizePreview);
  observer.observe(previewHost.value);
  resizePreview();
  const loop = (): void => {
    if (!renderer || !previewScene || !camera) return;
    frame = requestAnimationFrame(loop);
    controls?.update();
    renderer.render(previewScene, camera);
  };
  loop();
}
function teardownPreview(): void {
  if (updateTimer) clearTimeout(updateTimer);
  updateTimer = null;
  cancelAnimationFrame(frame);
  observer?.disconnect();
  observer = null;
  removeModel();
  controls?.dispose();
  controls = null;
  if (renderer) {
    renderer.forceContextLoss();
    renderer.dispose();
    renderer.domElement.remove();
  }
  renderer = null;
  previewScene = null;
  camera = null;
}
async function updatePreview(): Promise<void> {
  if (!renderer || !previewScene || !camera || !controls) return;
  const spec = normalizeCustomFurniture({
    ...normalizedDraft(),
    id: draft.id,
    name: draft.name.trim() || 'preview',
  });
  if (!spec) return;
  const item = [
    spec.baseType,
    spec.name,
    spec.w,
    spec.d,
    spec.color,
    { defaults: customFurnitureDefaults(spec) },
  ] as Parameters<(typeof import('../scenes/threeScene.ts'))['createFurniturePreviewModel']>[0];
  try {
    const { createFurniturePreviewModel } = await import('../scenes/threeScene.ts');
    if (!open.value || !renderer || !previewScene || !camera || !controls) return;
    removeModel();
    const group = createFurniturePreviewModel(item);
    model = group;
    const box = new THREE.Box3().setFromObject(group);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    if (!Number.isFinite(size.x) || !Number.isFinite(size.y) || !Number.isFinite(size.z)) return;
    group.position.set(-center.x, -box.min.y, -center.z);
    previewScene.add(group);
    const radius = Math.max(size.length() / 2, 0.35);
    const distance = (radius / Math.sin(THREE.MathUtils.degToRad(21))) * 1.1;
    controls.target.set(0, size.y * 0.45, 0);
    camera.position.set(distance * 0.75, distance * 0.65 + size.y * 0.45, distance);
    camera.lookAt(controls.target);
    controls.minDistance = Math.max(0.25, radius * 0.5);
    controls.maxDistance = distance * 4;
    controls.update();
  } catch (e) {
    console.error('Custom furniture preview failed', e);
  }
}
function schedulePreview(): void {
  if (!open.value) return;
  if (updateTimer) clearTimeout(updateTimer);
  updateTimer = setTimeout(() => void updatePreview(), 120);
}

function close(): void {
  open.value = false;
  teardownPreview();
  dialog.value?.close();
}
async function start(): Promise<void> {
  if (open.value) return;
  error.value = '';
  message.value = '';
  specs.value = readCustomFurniture();
  if (!specs.value.some((spec) => spec.id === draft.id) && !draft.name) startNew();
  open.value = true;
  if (dialog.value && !dialog.value.open) dialog.value.showModal();
  await nextTick();
  initPreview();
  await updatePreview();
}

const openEvent = 'floorplan:custom-furniture-open';
const onOpen = (): void => {
  void start();
};
watch(
  () => [
    draft.baseType,
    draft.w,
    draft.d,
    draft.h,
    draft.color,
    draft.topColor,
    draft.drawers,
    draft.handles,
    draft.fixtures,
    draft.uppers,
    draft.name,
  ],
  schedulePreview,
);
onMounted(() => window.addEventListener(openEvent, onOpen));
onUnmounted(() => {
  window.removeEventListener(openEvent, onOpen);
  teardownPreview();
});
</script>
