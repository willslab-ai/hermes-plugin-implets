// src/index.tsx
import * as sdk3 from "@hermes/plugin-sdk";

// src/appearance-settings.tsx
import * as sdk from "@hermes/plugin-sdk";

// src/motion.ts
import { useSyncExternalStore } from "react";
var GLOBAL_KEY = "motion.global";
var DISABLED_AGENTS_KEY = "motion.disabledAgents";
var REMEMBERED_BOTLING_PREFIX = "remembered.botling.";
var REMEMBERED_ORB_PREFIX = "remembered.orb.";
var storage;
var snapshot = { globalAnimated: true, disabledAgents: /* @__PURE__ */ new Set() };
var listeners = /* @__PURE__ */ new Set();
function normalizeAgentKey(name) {
  const key = name.trim().toLowerCase();
  return key === "hermes" ? "default" : key;
}
function ownerStorageKey(owner) {
  return `${owner.connectionId?.trim() || "local"}::${normalizeAgentKey(owner.profile)}`;
}
function getRememberedBotling(owner) {
  const value = storage?.get(REMEMBERED_BOTLING_PREFIX + ownerStorageKey(owner), null);
  return typeof value === "string" && value.trim() ? value.trim() : null;
}
function setRememberedBotling(owner, dna) {
  if (dna.trim()) storage?.set(REMEMBERED_BOTLING_PREFIX + ownerStorageKey(owner), dna.trim());
}
function getRememberedOrb(owner) {
  const value = storage?.get(REMEMBERED_ORB_PREFIX + ownerStorageKey(owner), null);
  return typeof value === "string" && value.trim().toLowerCase().startsWith("orb:") ? value.trim() : null;
}
function setRememberedOrb(owner, orbShape) {
  if (orbShape.trim().toLowerCase().startsWith("orb:")) {
    storage?.set(REMEMBERED_ORB_PREFIX + ownerStorageKey(owner), orbShape.trim());
  }
}
function emit(next) {
  snapshot = next;
  for (const listener of listeners) listener();
}
function initMotionPrefs(ctx) {
  storage = ctx.storage;
  const globalAnimated = storage?.get(GLOBAL_KEY, true) !== false;
  const rawList = storage?.get(DISABLED_AGENTS_KEY, []);
  const disabled = new Set(
    Array.isArray(rawList) ? rawList.filter((v) => typeof v === "string" && Boolean(v.trim())).map(normalizeAgentKey) : []
  );
  emit({ globalAnimated, disabledAgents: disabled });
  ctx.onDispose(() => {
    storage = void 0;
    emit({ globalAnimated: true, disabledAgents: /* @__PURE__ */ new Set() });
  });
}
function setGlobalAnimated(enabled) {
  storage?.set(GLOBAL_KEY, enabled);
  emit({ ...snapshot, globalAnimated: enabled });
}
function setAgentAnimated(name, enabled) {
  const key = normalizeAgentKey(name);
  if (!key) return;
  const next = new Set(snapshot.disabledAgents);
  if (enabled) next.delete(key);
  else next.add(key);
  storage?.set(DISABLED_AGENTS_KEY, [...next]);
  emit({ ...snapshot, disabledAgents: next });
}
function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function getSnapshot() {
  return snapshot;
}
function useMotionPrefs() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return {
    globalAnimated: state.globalAnimated,
    isAgentPreferenceEnabled: (name) => {
      const key = normalizeAgentKey(name);
      return !key || !state.disabledAgents.has(key);
    },
    isBotlingAnimated: (name) => {
      const key = normalizeAgentKey(name);
      return state.globalAnimated && (!key || !state.disabledAgents.has(key));
    },
    setGlobalAnimated,
    setAgentAnimated
  };
}

// src/appearance-settings.tsx
import { jsx, jsxs } from "react/jsx-runtime";
function AppearanceMotionSetting() {
  const { globalAnimated, setGlobalAnimated: setGlobalAnimated2 } = useMotionPrefs();
  const ToggleRow2 = sdk.ToggleRow;
  if (ToggleRow2) {
    return /* @__PURE__ */ jsx(
      ToggleRow2,
      {
        checked: globalAnimated,
        description: "Let Botling avatars follow your cursor, blink, and react to moods across Hermes. Turn off for still 3D portraits everywhere.",
        label: "Animate Botlings",
        onChange: setGlobalAnimated2
      }
    );
  }
  return /* @__PURE__ */ jsxs("label", { className: "bs-motion-toggle", children: [
    /* @__PURE__ */ jsx(
      "input",
      {
        type: "checkbox",
        checked: globalAnimated,
        onChange: (e) => setGlobalAnimated2(e.target.checked)
      }
    ),
    /* @__PURE__ */ jsx("span", { children: "Animate Botlings" })
  ] });
}

// node_modules/@botlings/core/dist/index.unminified.js
function itemLabels(items, overrides = {}) {
  return { ...Object.fromEntries(items.map((id) => [id, id[0].toUpperCase() + id.slice(1)])), ...overrides };
}
var BOTLING_VARIANTS = ["pebble", "orb", "squircle", "pill", "cloud", "clover", "star", "gem", "drop", "hex", "dome", "wedge"];
var BOTLING_VARIANT_LABELS = itemLabels(BOTLING_VARIANTS);
var BOTLING_FINISHES = ["clay", "gloss"];
var BOTLING_EYE_SIZE_STEPS = [0.78, 1, 1.24, 1.48, 1.72, 1.98, 2.22];
var BOTLING_EYE_SIZE_TAGS = ["XS", "S", "M", "L", "XL", "2XL", "Max"];
var BOTLING_EYE_SIZE_MIN = BOTLING_EYE_SIZE_STEPS[0];
var BOTLING_EYE_SIZE_DEFAULT_IDX = 3;
var BOTLING_EYE_SIZE_DEFAULT = BOTLING_EYE_SIZE_STEPS[BOTLING_EYE_SIZE_DEFAULT_IDX];
var BOTLING_EYE_SIZE_MAX = BOTLING_EYE_SIZE_STEPS[BOTLING_EYE_SIZE_STEPS.length - 1];
var BOTLING_ITEM_SCALE_STEPS = [0.6, 0.8, 1, 1.2, 1.4, 1.6, 1.8];
var BOTLING_ITEM_SCALE_MIN = BOTLING_ITEM_SCALE_STEPS[0];
var BOTLING_ITEM_SCALE_DEFAULT_IDX = 2;
var BOTLING_ITEM_SCALE_DEFAULT = BOTLING_ITEM_SCALE_STEPS[BOTLING_ITEM_SCALE_DEFAULT_IDX];
var BOTLING_ITEM_SCALE_MAX = BOTLING_ITEM_SCALE_STEPS[BOTLING_ITEM_SCALE_STEPS.length - 1];
var BOTLING_EYE_SHAPES = ["pill", "round", "almond", "happy", "anime", "star"];
var BOTLING_EYE_SHAPE_LABELS = itemLabels(BOTLING_EYE_SHAPES, { almond: "Cool" });
var BOTLING_EYE_SHAPE_ASPECT = {
  pill: { w: 1, h: 1, rxRatio: 0.5 },
  round: { w: 1.18, h: 0.84, rxRatio: 0.5 },
  almond: { w: 1.22, h: 0.68, rxRatio: 0.46 },
  happy: { w: 1.12, h: 0.92, rxRatio: 0.5 },
  anime: { w: 1.24, h: 1.12, rxRatio: 0.48 },
  star: { w: 1.24, h: 1.08, rxRatio: 0.5 }
};
var BOTLING_EMOTION_MODES = ["auto", "none", "happy", "wink", "curious", "sleepy"];
var BOTLING_MOODS = ["idle", "think", "work", "happy", "alert", "wink", "curious", "sleepy", "none"];
var BOTLING_HAIR_TOPPERS = ["tuft", "quiff", "curly", "mohawk", "bob", "pigtails", "ponytail", "bow-hair", "updo", "side-part"];
var BOTLING_HAT_TOPPERS = ["beanie", "beret", "cowboy", "cap", "crown", "tophat", "wizard", "cat-ears", "sprout", "halo"];
var BOTLING_TOPPERS = [...BOTLING_HAIR_TOPPERS, ...BOTLING_HAT_TOPPERS];
var BOTLING_TOPPER_LABELS = itemLabels(BOTLING_TOPPERS, {
  "": "None",
  "bow-hair": "Hair Bow",
  "side-part": "Side Part",
  tophat: "Top Hat",
  "cat-ears": "Cat Ears"
});
var BOTLING_GLASSES = ["round", "shades", "cat", "visor", "monocle"];
var BOTLING_GLASSES_TINTS = ["auto", "clear", "sun"];
var BOTLING_GLASSES_LABELS = itemLabels(BOTLING_GLASSES, { "": "None", shades: "Wayfarer", cat: "Cat-Eye" });
var BOTLING_NECKS = ["bowtie", "scarf", "tie", "headphones", "bandana", "pearls", "star-necklace"];
var BOTLING_NECK_LABELS = itemLabels(BOTLING_NECKS, { "": "None", "star-necklace": "Star Charm" });
var BOTLING_FLAIRS = ["freckles", "blush", "earrings", "sparkle", "mustache", "beard", "goatee", "long-beard", "sideburns"];
var BOTLING_FLAIR_LABELS = itemLabels(BOTLING_FLAIRS, { "": "None", "long-beard": "Long Beard" });
var CUTE_BOTLING_NAMES = "Mochi,Pip,Bloop,Noodle,Kip,Waffle,Sprout,Gizmo,Cosmo,Biscuit,Tofu,Pixel,Luma,Fig,Ollie,Puff,Zuzu,Clover,Milo,Poppy,Nibbles,Bean,Pebble,Bramble,Tango,Juniper,Sable,Ziggy,Puddles,Vesper".split(",");
var DEFAULT_BOTLING_CONFIG = {
  variant: "pebble",
  finish: "clay",
  color: "#8b5cf6",
  eyeSize: BOTLING_EYE_SIZE_DEFAULT,
  eyeShape: "pill",
  feeling: "auto",
  topper: "",
  topperColor: "auto",
  topperWisdom: false,
  topperScale: BOTLING_ITEM_SCALE_DEFAULT,
  glasses: "",
  glassesColor: "auto",
  glassesScale: BOTLING_ITEM_SCALE_DEFAULT,
  glassesTint: "auto",
  neck: "",
  neckColor: "auto",
  neckScale: BOTLING_ITEM_SCALE_DEFAULT,
  flair: "",
  flairColor: "auto",
  flairWisdom: false,
  flairScale: BOTLING_ITEM_SCALE_DEFAULT
};
var BOTLING_CX = 22;
var BOTLING_CY = 21;
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
function smoothstep(t) {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}
function nearestStepIndex(value, steps) {
  let best = 0;
  for (let i = 1; i < steps.length; i++) if (Math.abs(steps[i] - value) < Math.abs(steps[best] - value)) best = i;
  return best;
}
function botlingEyeScale(eyeSize = BOTLING_EYE_SIZE_DEFAULT) {
  const s = clamp(Number.isFinite(eyeSize) ? eyeSize : BOTLING_EYE_SIZE_DEFAULT, BOTLING_EYE_SIZE_MIN, BOTLING_EYE_SIZE_MAX);
  if (s > 1) return { w: s, h: 1 + (s - 1) * 0.94, sep: 1 + (s - 1) * 0.24 };
  const t = (s - BOTLING_EYE_SIZE_MIN) / (1 - BOTLING_EYE_SIZE_MIN);
  return { w: s, h: 0.75 + 0.25 * t, sep: 0.96 + 0.04 * t };
}
var METRIC_KEYS = "eyeSep eyeY eyeW eyeH faceRx faceRy crownY crownScale chinY sideRx earY".split(" ");
var RAW_METRICS = {
  pebble: [4.9, 19.6, 3.3, 5.5, 12.2, 11.4, 5.4, 1, 36.2, 16.8, 20.4],
  orb: [5, 19.8, 3.3, 5.6, 12.6, 12.4, 4.8, 1, 36.8, 16.8, 20.6],
  squircle: [5.2, 19.8, 3.3, 5.5, 13, 12.6, 4.8, 1.1, 36.8, 16.9, 20.5],
  pill: [5.6, 20.6, 3.2, 5.1, 13.6, 9.8, 8.6, 1.12, 33.4, 17.6, 21],
  cloud: [4.8, 22.8, 3.1, 4.9, 12.2, 9.2, 10.6, 0.94, 32.6, 16, 23],
  clover: [4.6, 20.4, 3.2, 5.2, 11.4, 11.2, 5.6, 0.88, 36.4, 16.6, 21],
  star: [4.4, 20.6, 3.1, 5, 10.8, 10.6, 6.4, 0.84, 34.4, 15.6, 21],
  gem: [4.6, 20.6, 3.1, 5, 11.2, 11.2, 6.6, 0.86, 36, 16.2, 21],
  drop: [4.4, 23.6, 3.1, 5, 10.8, 10.2, 9.2, 0.8, 37.2, 14.8, 24.8],
  hex: [4.9, 20.2, 3.2, 5.3, 12, 11.8, 5.6, 0.96, 36.4, 16, 20.8],
  dome: [4.8, 21.4, 3.2, 5.3, 11.8, 11.4, 6.2, 0.96, 35.8, 15.6, 22],
  wedge: [4.4, 23.4, 3, 4.8, 10.4, 9.6, 9, 0.82, 35, 15.2, 24.4]
};
var VARIANT_METRICS = Object.fromEntries(
  Object.entries(RAW_METRICS).map(([variant, row]) => [variant, Object.fromEntries(row.map((n, i) => [METRIC_KEYS[i], n]))])
);
function variantMetrics(variant) {
  return VARIANT_METRICS[variant];
}
function cubicPoint([p0, p1, p2, p3], t) {
  const u = 1 - t;
  const at = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k];
  return [at(0), at(1)];
}
function span(n, f, from = 0, to = n - 1) {
  return Array.from({ length: to - from + 1 }, (_, i) => f((from + i) / n));
}
var bezier = (segs, per) => segs.flatMap((seg) => span(per, (t) => cubicPoint(seg, t)));
var superellipse = (r, n, squash = 1) => (_a, c, s) => r / ((Math.abs(c) ** n + Math.abs(s / squash) ** n) ** (1 / n) || 1);
var RADIAL = {
  orb: () => 16.9,
  pebble: (a) => [17.1 * (1 + 0.065 * Math.sin(2 * a + 0.45) + 0.042 * Math.cos(3 * a - 0.35)), 16.1 * (1 - 0.03 * Math.cos(2 * a) + 0.025 * Math.sin(a))],
  squircle: superellipse(16.8, 4.4),
  pill: superellipse(17.8, 7.5, 0.72),
  clover: (a) => 14.8 + 2.75 * Math.cos(4 * a),
  star: (a) => 14.3 + 3.35 * Math.cos(5 * a),
  gem: superellipse(16.6, 1.68),
  hex: (a) => {
    const seg = Math.PI / 3;
    return 16.2 * (0.35 + 0.65 * (Math.cos(seg / 2) / Math.cos(a - seg * Math.round(a / seg))));
  },
  wedge: (a) => {
    const sector = (a + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2) / (Math.PI * 2 / 3) % 1;
    const r = 0.28 * 15.5 + 0.72 * (13.8 / Math.max(0.47, Math.cos((sector - 0.5) * 1.82)));
    return [r, r, 23];
  }
};
var ringCache = /* @__PURE__ */ new Map();
function sampleBotlingRing(variant, steps = 60) {
  const cacheKey = `${variant}:${steps}`;
  let pts = ringCache.get(cacheKey);
  if (pts) return pts;
  if (variant === "cloud") {
    pts = bezier([
      [[11.5, 32.5], [4.8, 32.5], [3.6, 23.2], [9.2, 19.6]],
      [[9.2, 19.6], [8.8, 11.4], [19.4, 7.6], [25.6, 12.6]],
      [[25.6, 12.6], [33.2, 10.8], [39.6, 17.6], [37.4, 24.8]],
      [[37.4, 24.8], [39, 29.8], [35.6, 32.5], [31.5, 32.5]],
      [[31.5, 32.5], [25.5, 32.9], [17.5, 32.9], [11.5, 32.5]]
    ], Math.max(8, Math.round(steps / 5)));
  } else if (variant === "drop") {
    const third = Math.max(10, Math.floor(steps / 3));
    pts = [
      ...span(third, (t) => cubicPoint([[22, 4.2], [22, 4.2], [7.2, 19.5], [7.2, 26.5]], t)),
      ...span(third, (t) => [22 - 14.8 * Math.cos(t * Math.PI), 26.5 + 11.8 * Math.sin(t * Math.PI)], 0, third),
      ...span(third, (t) => cubicPoint([[36.8, 26.5], [36.8, 19.5], [22, 4.2], [22, 4.2]], t), 1, third)
    ];
  } else if (variant === "dome") {
    const arch = Math.max(24, Math.floor(steps * 0.65));
    pts = [
      ...span(arch, (t) => [BOTLING_CX + 15.6 * Math.cos(Math.PI + t * Math.PI), 24.5 + 18.8 * Math.sin(Math.PI + t * Math.PI)]),
      ...bezier([
        [[37.6, 24.5], [37.6, 33.8], [34.4, 36.4], [28, 36.4]],
        [[28, 36.4], [24, 36.6], [20, 36.6], [16, 36.4]],
        [[16, 36.4], [9.6, 36.4], [6.4, 33.8], [6.4, 24.5]]
      ], Math.max(4, Math.floor(Math.max(12, steps - arch) / 3)))
    ];
  } else {
    pts = span(steps, (t) => {
      const a = t * Math.PI * 2 - Math.PI / 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const r = RADIAL[variant]?.(a, c, s) ?? 16.8;
      const [rx, ry, cy = BOTLING_CY] = typeof r === "number" ? [r, r] : r;
      return [BOTLING_CX + rx * c, cy + ry * s];
    });
  }
  ringCache.set(cacheKey, pts);
  return pts;
}
function projectBotlingRing(pts, turn, tilt, roll) {
  const deg = Math.PI / 180;
  const cr = Math.cos(roll * deg);
  const sr = Math.sin(roll * deg);
  const sx = 0.86 + 0.14 * Math.abs(Math.cos(turn * deg));
  const sy = 0.9 + 0.1 * Math.abs(Math.cos(tilt * deg));
  const shiftX = Math.sin(turn * deg) * 0.9;
  const shiftY = Math.sin(tilt * deg) * 0.7;
  return pts.map(([x, y]) => {
    const dx = x - BOTLING_CX;
    const dy = y - BOTLING_CY;
    return [BOTLING_CX + (dx * cr - dy * sr) * sx + shiftX, BOTLING_CY + (dx * sr + dy * cr) * sy + shiftY];
  });
}
var xy = (x, y) => `${x.toFixed(2)} ${y.toFixed(2)}`;
function pointsToSvgPath(pts) {
  return pts.length ? `M${pts.map((p) => xy(p[0], p[1])).join("L")}Z` : "";
}
var MAX_YAW_RAD = 0.56;
var MAX_PITCH_RAD = 0.44;
var LIMB_LIMIT = 0.92;
function projectBotlingEye(side, variant, aimX, aimY, eyeSize = BOTLING_EYE_SIZE_DEFAULT) {
  const m = variantMetrics(variant);
  const nx = clamp(side * m.eyeSep * botlingEyeScale(eyeSize).sep / m.faceRx, -0.82, 0.82);
  const ny = clamp((m.eyeY - BOTLING_CY) / m.faceRy, -0.82, 0.82);
  const nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny));
  const yaw = clamp(aimX, -1, 1) * MAX_YAW_RAD;
  const pitch = clamp(aimY, -1, 1) * MAX_PITCH_RAD;
  const x1 = nx * Math.cos(yaw) + nz * Math.sin(yaw);
  const z1 = nz * Math.cos(yaw) - nx * Math.sin(yaw);
  const y2 = ny * Math.cos(pitch) + z1 * Math.sin(pitch);
  const z2 = z1 * Math.cos(pitch) - ny * Math.sin(pitch);
  const rho = Math.hypot(x1, y2);
  const overLimb = z2 <= 0 || rho > LIMB_LIMIT;
  const clampFactor = overLimb ? LIMB_LIMIT / Math.max(rho, 1e-4) : 1;
  const px = x1 * clampFactor;
  const py = y2 * clampFactor;
  const pz = overLimb ? Math.sqrt(1 - LIMB_LIMIT * LIMB_LIMIT) : z2;
  return {
    cx: BOTLING_CX + px * m.faceRx,
    cy: BOTLING_CY + py * m.faceRy,
    sx: clamp(Math.sqrt(Math.max(0.12, 1 - px * px)) / Math.sqrt(Math.max(0.15, 1 - nx * nx)), 0.48, 1),
    sy: clamp(Math.sqrt(Math.max(0.18, 1 - py * py)) / Math.sqrt(Math.max(0.2, 1 - ny * ny)), 0.62, 1),
    tiltDeg: clamp((pz - 1) * px * py * 18, -7, 7)
  };
}
function scaleAround(cx, cy, scale) {
  return Math.abs(scale - 1) < 5e-3 ? "" : `translate(${xy(cx, cy)}) scale(${scale.toFixed(2)}) translate(${xy(-cx, -cy)})`;
}
function starEyePath(cx, cy, rx, ry) {
  const pts = Array.from({ length: 8 }, (_, i) => {
    const a = i * Math.PI / 4 - Math.PI / 2;
    const r = i % 2 === 0 ? 1 : 0.38;
    return xy(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r);
  });
  return `M${pts.join("L")}Z`;
}
function happyArcPath(cx, cy, w, h) {
  const hw = w * 0.56;
  const lift = h * 0.44;
  return `M${xy(cx - hw, cy + lift * 0.35)} Q${xy(cx, cy - lift * 1.15)} ${xy(cx + hw, cy + lift * 0.35)}`;
}
var presets = (spec) => spec.split(" ").map((s) => s.split(":"));
var BODY_PRESETS = presets(
  "Violet:8b5cf6 Indigo:6366f1 Sky:38bdf8 Cyan:06b6d4 Teal:14b8a6 Emerald:10b981 Lime:84cc16 Amber:f59e0b Orange:f97316 Coral:fb7185 Rose:f43f5e Fuchsia:d946ef Cobalt:3b82f6 Gold:eab308 Terracotta:c26546 Slate:475569 Obsidian:1f2430 Pearl:e7ecf3"
).map(([name, hex]) => ({ name, hex: `#${hex}` }));
var ITEM_PRESETS = presets(
  "raven:1f2330 espresso:543322 auburn:b84621 crimson:e11d48 gold:eab308 emerald:10b981 cyan:0ea5e9 violet:8b5cf6 rose:ec4899 silver:cbd5e1"
).map(([id, hex]) => ({ id, name: id[0].toUpperCase() + id.slice(1), hex: `#${hex}` }));
var ITEM_BY_ID = new Map(ITEM_PRESETS.map((p) => [p.id, p]));
var ITEM_BY_HEX = new Map(ITEM_PRESETS.map((p) => [p.hex, p]));
var BODY_NAME_BY_HEX = new Map(BODY_PRESETS.map((p) => [p.hex, p.name]));
function normalizeHex(raw) {
  if (!raw || typeof raw !== "string") return null;
  let s = raw.trim().toLowerCase().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/.test(s)) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  return /^[0-9a-f]{6}$/.test(s) ? `#${s}` : null;
}
function rgbToHex({ r, g, b }) {
  return `#${[r, g, b].map((n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0")).join("")}`;
}
function hslToRgb({ h, s, l }) {
  const hue = (h % 360 + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(hue / 60 % 2 - 1));
  const m = l - c / 2;
  const [r, g, b] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c]][Math.floor(hue / 60)] ?? [c, 0, x];
  return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255) };
}
function rgbToHsl({ r, g, b }) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const d = max - min, l = (max + min) / 2;
  if (d < 1e-6) return { h: 0, s: 0, l };
  const h = max === rn ? 60 * ((gn - bn) / d % 6) : max === gn ? 60 * ((bn - rn) / d + 2) : 60 * ((rn - gn) / d + 4);
  return { h: (h + 360) % 360, s: d / (1 - Math.abs(2 * l - 1)), l };
}
function parseCssColor(input) {
  const hex = normalizeHex(input);
  if (hex) return { r: parseInt(hex.slice(1, 3), 16), g: parseInt(hex.slice(3, 5), 16), b: parseInt(hex.slice(5, 7), 16) };
  const trimmed = (input || "").trim();
  const hsl = trimmed.match(/^hsla?\(\s*([-\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/i);
  if (hsl) return hslToRgb({ h: parseFloat(hsl[1]), s: clamp(parseFloat(hsl[2]) / 100, 0, 1), l: clamp(parseFloat(hsl[3]) / 100, 0, 1) });
  const rgb = trimmed.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  if (rgb) return { r: clamp(parseFloat(rgb[1]), 0, 255), g: clamp(parseFloat(rgb[2]), 0, 255), b: clamp(parseFloat(rgb[3]), 0, 255) };
  return { r: 139, g: 92, b: 246 };
}
function relativeLuminance({ r, g, b }) {
  const lin = (c) => c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4;
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function contrastRatio(lumA, lumB) {
  return (Math.max(lumA, lumB) + 0.05) / (Math.min(lumA, lumB) + 0.05);
}
var DARK_EYE_LUM = relativeLuminance({ r: 20, g: 23, b: 32 });
var LIGHT_EYE_LUM = relativeLuminance({ r: 244, g: 247, b: 251 });
function needsLightEyes(color) {
  const lum = relativeLuminance(parseCssColor(color));
  return lum < 0.11 || contrastRatio(lum, LIGHT_EYE_LUM) > contrastRatio(lum, DARK_EYE_LUM) * 1.45;
}
var isAuto = (token) => !token || token === "auto";
function itemColorHex(token) {
  return isAuto(token) ? void 0 : ITEM_BY_ID.get(token)?.hex ?? normalizeHex(token) ?? void 0;
}
function canonicalItemColor(token) {
  if (isAuto(token)) return "auto";
  if (ITEM_BY_ID.has(token)) return token;
  const hex = normalizeHex(token);
  return hex ? ITEM_BY_HEX.get(hex)?.id ?? hex.slice(1) : "auto";
}
function labelForBodyColor(hex) {
  const h = normalizeHex(hex);
  return h && BODY_NAME_BY_HEX.get(h) || (h ? h.toUpperCase() : "Violet");
}
function labelForItemColor(token) {
  if (isAuto(token)) return "Auto";
  const hex = normalizeHex(token);
  return ITEM_BY_ID.get(token)?.name ?? (hex ? ITEM_BY_HEX.get(hex)?.name ?? hex.toUpperCase() : "Auto");
}
function tone(h, s, sMul, l, lMin, lMax) {
  return rgbToHex(hslToRgb({ h, s: clamp(s * sMul, 0, 1), l: clamp(l, lMin, lMax) }));
}
function buildShadeRamp(baseHex) {
  const { h, s, l } = rgbToHsl(parseCssColor(baseHex));
  return {
    lit: tone(h, s, 0.9, l + 0.18, 0.22, 0.95),
    mid: baseHex,
    shadow: tone(h, s, 1.05, l - 0.18, 0.04, 0.62),
    stripe: rgbToHex(hslToRgb({ h: (h + 34) % 360, s: clamp(Math.max(s, 0.35), 0, 0.85), l: clamp(l + 0.26, 0.52, 0.92) }))
  };
}
function buildBotlingPalette(color, finish = "clay") {
  const rgb = parseCssColor(color);
  const { h, s, l } = rgbToHsl(rgb);
  const isDarkBody = needsLightEyes(color);
  const isG = finish === "gloss";
  const shiftHueToward = (target, amount) => s > 0.08 ? (h + ((target - h + 540) % 360 - 180) * amount + 360) % 360 : h;
  const litH = shiftHueToward(52, 0.08);
  const shH = shiftHueToward(242, 0.14);
  return {
    highlight: tone(litH, s, 0.75, l + (isG ? 0.36 : 0.26), 0.48, 0.97),
    lit: tone(litH, s, 0.96, l + (isG ? 0.18 : 0.14), 0.28, 0.92),
    mid: tone(h, s, 1.04, l, 0.14, 0.86),
    shadow: tone(shH, s, 1.08, l - (isG ? 0.24 : 0.2), 0.06, 0.62),
    deepShadow: tone(shH, s, 0.95, l - 0.3, 0.04, 0.48),
    rim: tone((h + 18) % 360, s, 0.65, l + 0.22, 0.42, 0.94),
    eyeFill: isDarkBody ? "#f4f7fb" : "#141720",
    eyeRecess: isDarkBody ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.28)",
    eyeSheen: isDarkBody ? "rgba(20,23,32,0.34)" : "rgba(255,255,255,0.88)",
    edgeStroke: isDarkBody ? "rgba(255,255,255,0.18)" : "rgba(15,18,28,0.15)",
    groundShadow: `rgba(${Math.round(rgb.r * 0.22)},${Math.round(rgb.g * 0.22)},${Math.round(rgb.b * 0.28)},0.26)`,
    specularOpacity: isG ? 0.68 : 0.34,
    rimOpacity: isG ? 0.42 : 0.28,
    isDarkBody
  };
}
function isFacialHair(flair) {
  return ["mustache", "beard", "long-beard", "sideburns", "goatee"].includes(flair);
}
function isHairTopper(topper) {
  return BOTLING_HAIR_TOPPERS.includes(topper);
}
function autoBase(bodyColor) {
  const { h, s } = rgbToHsl(parseCssColor(bodyColor));
  const isDark = needsLightEyes(bodyColor);
  return {
    isDark,
    autoAccent: rgbToHex(hslToRgb({ h: s < 0.12 ? 350 : (h + 155) % 360, s: 0.78, l: 0.5 })),
    autoHair: isDark ? "#e6c370" : "#3d271c"
  };
}
var AUTO_SLOT_HEX = {
  crown: "#f59e0b",
  halo: "#f59e0b",
  cowboy: "#8b4f24",
  tophat: "#232938",
  wizard: "#3b2d75",
  sprout: "#22c55e",
  round: "#1e2432",
  shades: "#0e1118",
  visor: "#38bdf8",
  monocle: "#f59e0b",
  headphones: "#1f2430",
  pearls: "#f4f6fa",
  "star-necklace": "#f59e0b",
  sparkle: "#fde047",
  earrings: "#f59e0b",
  blush: "#fb7185"
};
function autoColorForSlot(slot, bodyColor, cfg) {
  const { isDark, autoAccent, autoHair } = autoBase(bodyColor);
  const item = cfg[slot];
  if (slot === "topper" && isHairTopper(item)) return autoHair;
  if (slot === "topper" && item === "cat-ears") return bodyColor;
  if (slot === "flair" && item === "freckles") return isDark ? "#f5d7af" : "#8a4424";
  const fallback = slot === "flair" ? (isHairTopper(cfg.topper) ? itemColorHex(cfg.topperColor) : void 0) ?? autoHair : autoAccent;
  return AUTO_SLOT_HEX[item] ?? fallback;
}
function buildAccessoryPalette(bodyColor, cfg) {
  const { isDark, autoAccent, autoHair } = autoBase(bodyColor);
  const tc = itemColorHex(cfg.topperColor);
  const gc = itemColorHex(cfg.glassesColor);
  const nc = itemColorHex(cfg.neckColor);
  const fc = itemColorHex(cfg.flairColor);
  const hair = buildShadeRamp(tc ?? autoHair);
  const hat = buildShadeRamp(tc ?? autoAccent);
  const glasses = buildShadeRamp(gc ?? autoAccent);
  const neck = buildShadeRamp(nc ?? autoAccent);
  const flair = buildShadeRamp(fc ?? (isHairTopper(cfg.topper) ? tc : void 0) ?? autoHair);
  return {
    hairLit: hair.lit,
    hairMid: hair.mid,
    hairShadow: hair.shadow,
    hatLit: hat.lit,
    hatMid: hat.mid,
    hatShadow: hat.shadow,
    hatStripe: hat.stripe,
    hasCustomTopperColor: Boolean(tc),
    glassesLit: glasses.lit,
    glassesMid: glasses.mid,
    glassesShadow: glasses.shadow,
    hasCustomGlassesColor: Boolean(gc),
    neckLit: neck.lit,
    neckMid: neck.mid,
    neckShadow: neck.shadow,
    neckStripe: neck.stripe,
    hasCustomNeckColor: Boolean(nc),
    flairLit: flair.lit,
    flairMid: flair.mid,
    flairShadow: flair.shadow,
    hasCustomFlairColor: Boolean(fc),
    innerEar: "rgba(255,138,174,0.56)",
    freckle: fc ? flair.mid : isDark ? "rgba(245,215,175,0.68)" : "rgba(138,68,36,0.65)",
    goldLit: "#fde047",
    goldShadow: "#ca8a04"
  };
}
var PURSUIT_SETTLE_MS = 85;
var SACCADE_SNAP = 1.55;
var NEAR_DEADZONE_RATIO = 0.55;
function hashSeed(name) {
  let h = 2166136261;
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619);
  return h >>> 0;
}
function botPhaseOffset(seed) {
  return hashSeed(seed || "botling") % 1e3 / 100;
}
function aimVector(dx, dy, radius, gain = 1) {
  const d = Math.hypot(dx, dy);
  if (d <= 1e-4) return { x: 0, y: 0 };
  const r = Math.max(8, radius);
  const amp = clamp(gain, 0, 1) * smoothstep(d / (r * NEAR_DEADZONE_RATIO)) * (0.35 + 0.65 * smoothstep(d / Math.max(r * 3.2, 64)));
  return { x: dx / d * amp, y: dy / d * amp };
}
function stepPointerGaze(input) {
  const { x: tx, y: ty } = aimVector(input.dx, input.dy, input.radius, input.gain);
  const snapped = Math.hypot(tx - input.prevX, ty - input.prevY) > SACCADE_SNAP;
  const k = snapped ? 1 : 1 - Math.exp(-Math.max(1, input.dtMs) / PURSUIT_SETTLE_MS);
  return { x: input.prevX + (tx - input.prevX) * k, y: input.prevY + (ty - input.prevY) * k, tx, ty, snapped };
}
function computeLookAtAim(from, target) {
  return aimVector(target.x - from.cx, target.y - from.cy, from.radius);
}
var wrap = (t, period) => (t % period + period) % period;
function blinkOpenness(t, phaseOffset, period = 4.3) {
  const u = wrap(t + phaseOffset * 1.7, period) / 0.16;
  return u >= 1 ? 1 : 0.08 + 0.92 * (0.5 + 0.5 * Math.cos(u * Math.PI * 2));
}
function idleAmbientAim(t, phaseOffset) {
  const u = t + phaseOffset * 2.3;
  const cycle = Math.sin(u * 0.42) * 0.5 + Math.sin(u * 0.19 + 1.4) * 0.5;
  const vertical = Math.sin(u * 0.31 + 0.8) * 0.35;
  return { x: clamp(cycle * 0.48, -0.55, 0.55), y: clamp(vertical * 0.38, -0.35, 0.35) };
}
var MICRO_SEQUENCE = ["wink", "curious", "happy", "sleepy"];
function idleMicroEmotion(t, phaseOffset) {
  const cycle = 9.8 + phaseOffset % 3.5;
  const shifted = t + phaseOffset * 2.1;
  const local = wrap(shifted, cycle);
  if (local >= 1.65) return null;
  const env = Math.sin(local / 1.65 * Math.PI);
  return { kind: MICRO_SEQUENCE[Math.abs(Math.floor(shifted / cycle)) % 4], strength: env * env };
}
var PACK_TOKEN_RE = /^@([a-z0-9][a-z0-9-]{0,31})\/([a-z0-9][a-z0-9-]{0,31})$/;
var registry = /* @__PURE__ */ new Map();
function isPackToken(value) {
  return PACK_TOKEN_RE.test(value);
}
function parsePackToken(token) {
  const m = PACK_TOKEN_RE.exec(token);
  return m ? { packId: m[1], itemId: m[2] } : null;
}
function formatPackToken(packId, itemId) {
  return `@${packId}/${itemId}`;
}
function listPacks() {
  return [...registry.values()];
}
function resolvePackItem(slot, token) {
  const parsed = parsePackToken(token);
  return parsed ? registry.get(parsed.packId)?.items.find((item) => item.slot === slot && item.id === parsed.itemId) : void 0;
}
function getPackItemsForSlot(slot) {
  return listPacks().flatMap((pack) => pack.items.filter((item) => item.slot === slot).map((item) => ({ token: formatPackToken(pack.id, item.id), pack, item })));
}
var VARIANTS = new Set(BOTLING_VARIANTS);
var FINISHES = new Set(BOTLING_FINISHES);
var EYE_SHAPES = new Set(BOTLING_EYE_SHAPES);
var EMOTIONS = new Set(BOTLING_EMOTION_MODES);
var TINTS = new Set(BOTLING_GLASSES_TINTS);
var SLOTS = {
  t: ["topper", new Set(BOTLING_TOPPERS)],
  g: ["glasses", new Set(BOTLING_GLASSES)],
  n: ["neck", new Set(BOTLING_NECKS)],
  f: ["flair", new Set(BOTLING_FLAIRS)]
};
var SLOT_ENTRIES = Object.entries(SLOTS);
function oneOf(set, val, fallback) {
  return typeof val === "string" && set.has(val) ? val : fallback;
}
function slotToken(key, val) {
  if (key === "f" && val === "stubble") return "beard";
  return typeof val === "string" && (SLOTS[key][1].has(val) || isPackToken(val)) ? val : "";
}
function snapStep(val, steps, fallback) {
  const n = typeof val === "number" ? val : Number(val);
  return Number.isFinite(n) ? steps[nearestStepIndex(n, steps)] : fallback;
}
function sanitizeBotlingConfig(input) {
  const raw = input && typeof input === "object" ? input : {};
  const out = {
    variant: oneOf(VARIANTS, raw.variant, DEFAULT_BOTLING_CONFIG.variant),
    finish: raw.finish === "gloss" ? "gloss" : "clay",
    color: (typeof raw.color === "string" ? normalizeHex(raw.color) : null) ?? DEFAULT_BOTLING_CONFIG.color,
    eyeSize: snapStep(raw.eyeSize, BOTLING_EYE_SIZE_STEPS, BOTLING_EYE_SIZE_DEFAULT),
    eyeShape: oneOf(EYE_SHAPES, raw.eyeShape, DEFAULT_BOTLING_CONFIG.eyeShape),
    feeling: oneOf(EMOTIONS, raw.feeling, DEFAULT_BOTLING_CONFIG.feeling)
  };
  for (const [key, [slot]] of SLOT_ENTRIES) {
    const color = raw[`${slot}Color`];
    out[slot] = slotToken(key, raw[slot]);
    if (slot === "topper" || slot === "flair") out[`${slot}Wisdom`] = raw[`${slot}Wisdom`] === true;
    out[`${slot}Color`] = typeof color === "string" ? canonicalItemColor(color) : "auto";
    out[`${slot}Scale`] = snapStep(raw[`${slot}Scale`], BOTLING_ITEM_SCALE_STEPS, BOTLING_ITEM_SCALE_DEFAULT);
    if (slot === "glasses") out.glassesTint = oneOf(TINTS, raw.glassesTint, "auto");
  }
  return out;
}
function encodeBotlingDna(cfg, opts = {}) {
  const full = sanitizeBotlingConfig(cfg);
  const parts = [];
  if (full.eyeSize !== BOTLING_EYE_SIZE_DEFAULT) parts.push(`e=${full.eyeSize}`);
  if (full.eyeShape !== "pill") parts.push(`es=${full.eyeShape}`);
  if (full.feeling !== "auto") parts.push(`em=${full.feeling}`);
  if (full.topperWisdom) parts.push("hw=1");
  if (full.flairWisdom) parts.push("fw=1");
  for (const [key, [slot]] of SLOT_ENTRIES) {
    if (!full[slot]) continue;
    parts.push(`${key}=${full[slot]}`);
    if (full[`${slot}Color`] !== "auto") parts.push(`${key}c=${full[`${slot}Color`]}`);
    if (full[`${slot}Scale`] !== BOTLING_ITEM_SCALE_DEFAULT) parts.push(`${key}s=${full[`${slot}Scale`]}`);
    if (slot === "glasses" && full.glassesTint !== "auto") parts.push(`gt=${full.glassesTint}`);
  }
  parts.push(`c=${full.color.slice(1)}`);
  return `${opts.versionPrefix !== false ? "v1:" : ""}${full.variant}:${full.finish}:${parts.join(",")}`;
}
function parseBotlingDna(raw) {
  if (!raw || typeof raw !== "string") return null;
  const segs = raw.trim().replace(/^(?:v1:|botling:)/, "").split(":");
  if (segs.length === 1 && raw.trim().startsWith("botling:")) segs.push("clay");
  if (segs.length < 2 || !VARIANTS.has(segs[0]) || !FINISHES.has(segs[1])) return null;
  const out = { ...DEFAULT_BOTLING_CONFIG, variant: segs[0], finish: segs[1] };
  for (const kv of (segs[2] ?? "").split(",")) {
    const eq = kv.indexOf("=");
    const k = kv.slice(0, eq);
    const val = kv.slice(eq + 1);
    if (eq <= 0 || !val) continue;
    const [, key, field] = /^([tgnf])([cs]?)$/.exec(k) ?? [];
    if (key) {
      const slot = SLOTS[key][0];
      if (field === "c") out[`${slot}Color`] = canonicalItemColor(val);
      else if (field === "s") out[`${slot}Scale`] = snapStep(val, BOTLING_ITEM_SCALE_STEPS, out[`${slot}Scale`]);
      else out[slot] = slotToken(key, val) || out[slot];
    } else if (k === "e") out.eyeSize = snapStep(val, BOTLING_EYE_SIZE_STEPS, out.eyeSize);
    else if (k === "es") out.eyeShape = oneOf(EYE_SHAPES, val, out.eyeShape);
    else if (k === "em") out.feeling = oneOf(EMOTIONS, val, out.feeling);
    else if (k === "c") out.color = normalizeHex(val) ?? out.color;
    else if (k === "hw") out.topperWisdom = val === "1";
    else if (k === "fw") out.flairWisdom = val === "1";
    else if (k === "gt") out.glassesTint = oneOf(TINTS, val, out.glassesTint);
  }
  return out;
}
function botlingFromSeed(seed) {
  const key = (seed || "botling").trim().toLowerCase();
  const h1 = hashSeed(key);
  const h2 = hashSeed(`${key}:style`);
  const h3 = hashSeed(`${key}:gear`);
  return {
    ...DEFAULT_BOTLING_CONFIG,
    variant: BOTLING_VARIANTS[h1 % BOTLING_VARIANTS.length],
    finish: (h2 & 3) === 0 ? "gloss" : "clay",
    color: BODY_PRESETS[(h1 >>> 4) % (BODY_PRESETS.length - 1)].hex,
    eyeShape: BOTLING_EYE_SHAPES[(h2 >>> 2) % BOTLING_EYE_SHAPES.length],
    topper: (h3 & 7) < 5 ? BOTLING_TOPPERS[(h3 >>> 3) % BOTLING_TOPPERS.length] : "",
    glasses: (h3 >>> 8) % 3 === 0 ? BOTLING_GLASSES[(h3 >>> 10) % BOTLING_GLASSES.length] : "",
    neck: (h3 >>> 14) % 3 === 0 ? BOTLING_NECKS[(h3 >>> 16) % BOTLING_NECKS.length] : "",
    flair: (h3 >>> 20) % 4 === 0 ? BOTLING_FLAIRS[(h3 >>> 22) % BOTLING_FLAIRS.length] : ""
  };
}
var RANDOM_FEELINGS = ["auto", "none", "wink", "curious", "sleepy"];
function randomBotlingConfig(rng = Math.random) {
  const pick = (arr) => arr[clamp(Math.floor(rng() * arr.length), 0, arr.length - 1)];
  const topper = rng() < 0.85 ? pick(BOTLING_TOPPERS) : "";
  const glasses = rng() < 0.55 ? pick(BOTLING_GLASSES) : "";
  const flair = rng() < 0.55 ? pick(BOTLING_FLAIRS) : "";
  const neck = rng() < 0.6 ? pick(BOTLING_NECKS) : "";
  const col = (on, p) => on && rng() >= p ? pick(ITEM_PRESETS).id : "auto";
  return {
    ...DEFAULT_BOTLING_CONFIG,
    variant: pick(BOTLING_VARIANTS),
    finish: rng() < 0.35 ? "gloss" : "clay",
    color: pick(BODY_PRESETS).hex,
    eyeSize: pick(BOTLING_EYE_SIZE_STEPS.slice(1, 6)),
    eyeShape: pick(BOTLING_EYE_SHAPES),
    feeling: rng() < 0.65 ? "auto" : pick(RANDOM_FEELINGS),
    topper,
    topperColor: col(topper, 0.45),
    glasses,
    glassesColor: col(glasses, 0.5),
    glassesTint: glasses ? rng() < 0.4 ? "sun" : "clear" : "auto",
    flair,
    flairColor: col(flair, 0.5),
    neck,
    neckColor: col(neck, 0.45)
  };
}
function resolveBotlingInput(input) {
  return typeof input === "string" ? parseBotlingDna(input) ?? botlingFromSeed(input) : sanitizeBotlingConfig(input);
}
var f2 = (n) => n.toFixed(2);
var f1 = (n) => n.toFixed(1);
var wrap2 = (inner, xf) => inner && xf ? `<g transform="${xf}">${inner}</g>` : inner;
function renderAccessoryParts(cfg, uid, p, acc) {
  const m = variantMetrics(cfg.variant), { crownScale: s, crownY: cy, sideRx: side, chinY: chin, eyeY } = m;
  const es = botlingEyeScale(cfg.eyeSize), sep = m.eyeSep * es.sep;
  const lensR = Math.min(sep * 0.92, Math.max(3.6, Math.min(6.4, m.eyeH * es.h * 0.58)));
  const lx = 22 - sep, rx = 22 + sep, cheekY = Math.min(chin - 2.4, eyeY + m.eyeH * es.h * 0.56 + 1.8);
  const anchors = { metrics: m, eyeSep: sep, eyeY, lensR, cheekY, uid };
  const topXf = scaleAround(22, cy + 2, cfg.topperScale || 1), glXf = scaleAround(22, eyeY, cfg.glassesScale || 1);
  const nkXf = scaleAround(22, cfg.neck === "headphones" ? m.earY : chin, cfg.neckScale || 1);
  const flY = ["beard", "goatee", "long-beard"].includes(cfg.flair) ? chin - 1.5 : cheekY + 1;
  const flairXf = cfg.flair === "sparkle" ? scaleAround(22 + side + 1.2, cy + 5.3, cfg.flairScale || 1) : scaleAround(22, flY, cfg.flairScale || 1);
  const u = (k) => `url(#${k}-${uid})`;
  const hF = u(cfg.topperWisdom && isHairTopper(cfg.topper) ? "hw" : "hr"), flF = u(cfg.flairWisdom && isFacialHair(cfg.flair) ? "fw" : "fl");
  const hatF = u("ht"), glF = u("gl"), nkF = u("nk"), gF = u("gd"), lF = u("lt"), lnF = u("ln"), prF = u("pr");
  const px = (dx) => f2(22 + dx * s), py = (dy) => f2(cy + dy);
  const crownXf = `translate(22 ${cy}) scale(${s} 1)`, cg = (inner) => `<g transform="${crownXf}">${inner}</g>`;
  const pack = (slot, tok) => resolvePackItem(slot, tok)?.draw(anchors, p, acc);
  let backHp = "", backTop = "", backFlair = "", backGl = "";
  if (cfg.neck === "headphones") {
    backHp = `<path d="M${f1(22 - side - 1.2)} ${f1(m.earY - 1)} C${f1(22 - side - 2)} ${f1(cy - 7.4)} ${f1(22 + side + 2)} ${f1(cy - 7.4)} ${f1(22 + side + 1.2)} ${f1(m.earY - 1)}" fill="none" stroke="${acc.hasCustomNeckColor ? acc.neckShadow : "#242936"}" stroke-linecap="round" stroke-width="3.5"/><path d="M${f1(22 - side * 0.55)} ${f1(cy - 4.1)} Q22 ${f1(cy - 6.8)} ${f1(22 + side * 0.55)} ${f1(cy - 4.1)}" fill="none" opacity=".7" stroke="${acc.hasCustomNeckColor ? acc.neckLit : "#94a3b8"}" stroke-linecap="round" stroke-width="1.15"/>`;
  }
  const backToppers = {
    bob: () => `<path d="M22 ${f1(cy - 4.2)} C${f1(22 - side * 0.86)} ${f1(cy - 4.2)} ${f1(22 - side - 2.6)} ${f1(cy + 4.4)} ${f1(22 - side - 2.5)} ${f1(m.earY + 3)} C${f1(22 - side - 2.3)} ${f1(chin - 3.2)} ${f1(22 - side + 0.8)} ${f1(chin + 0.4)} ${f1(22 - side + 4.4)} ${f1(chin - 0.8)} L${f1(22 + side - 4.4)} ${f1(chin - 0.8)} C${f1(22 + side - 0.8)} ${f1(chin + 0.4)} ${f1(22 + side + 2.3)} ${f1(chin - 3.2)} ${f1(22 + side + 2.5)} ${f1(m.earY + 3)} C${f1(22 + side + 2.6)} ${f1(cy + 4.4)} ${f1(22 + side * 0.86)} ${f1(cy - 4.2)} 22 ${f1(cy - 4.2)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-linejoin="round" stroke-width=".6"/>`,
    pigtails: () => [-1, 1].map((d) => {
      const ex = f1(22 + d * side * 0.84), ey = f1(cy + 3.6);
      return `<path d="M${f1(22 + d * side * 0.72)} ${f1(cy + 2.6)} C${f1(22 + d * (side + 5.4))} ${f1(cy + 0.8)} ${f1(22 + d * (side + 7.6))} ${f1(m.earY + 3.6)} ${f1(22 + d * (side + 4.4))} ${f1(m.earY + 8.6)} C${f1(22 + d * (side + 2.4))} ${f1(m.earY + 10.2)} ${f1(22 + d * (side - 0.6))} ${f1(m.earY + 7.2)} ${f1(22 + d * (side + 0.2))} ${f1(m.earY + 3.6)} C${f1(22 + d * side * 0.7)} ${f1(cy + 6.4)} ${f1(22 + d * side * 0.62)} ${f1(cy + 5)} ${f1(22 + d * side * 0.72)} ${f1(cy + 2.6)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><ellipse cx="${ex}" cy="${ey}" rx="2.3" ry="1.5" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width=".4" transform="rotate(${d * 25} ${ex} ${ey})"/>`;
    }).join(""),
    ponytail: () => {
      const ex = f1(22 + 7.8 * s), ey = f1(cy + 1);
      return `<path d="M${f1(22 + 6.4 * s)} ${f1(cy + 0.4)} C${f1(22 + 15.6 * s)} ${f1(cy - 5.2)} ${f1(22 + side + 7.6)} ${f1(cy + 5.6)} ${f1(22 + side + 3.8)} ${f1(m.earY + 8.6)} C${f1(22 + side + 1.2)} ${f1(m.earY + 9.4)} ${f1(22 + side + 0.2)} ${f1(m.earY + 4.8)} ${f1(22 + side + 1.4)} ${f1(m.earY + 0.2)} C${f1(22 + 10.6 * s)} ${f1(cy + 1.6)} ${f1(22 + 8.4 * s)} ${f1(cy + 2.6)} ${f1(22 + 6.4 * s)} ${f1(cy + 2.8)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><ellipse cx="${ex}" cy="${ey}" rx="2.5" ry="1.6" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width=".4" transform="rotate(30 ${ex} ${ey})"/>`;
    },
    "bow-hair": () => `<path d="M22 ${f1(cy - 3.6)} C${f1(22 - side * 0.92)} ${f1(cy - 3.6)} ${f1(22 - side - 2.2)} ${f1(cy + 4.2)} ${f1(22 - side - 1.8)} ${f1(m.earY + 4.4)} C${f1(22 - side - 1)} ${f1(m.earY + 8.2)} ${f1(22 - side + 3.2)} ${f1(m.earY + 7.6)} ${f1(22 - side + 5)} ${f1(m.earY + 4.8)} L${f1(22 + side - 5)} ${f1(m.earY + 4.8)} C${f1(22 + side - 3.2)} ${f1(m.earY + 7.6)} ${f1(22 + side + 1)} ${f1(m.earY + 8.2)} ${f1(22 + side + 1.8)} ${f1(m.earY + 4.4)} C${f1(22 + side + 2.2)} ${f1(cy + 4.2)} ${f1(22 + side * 0.92)} ${f1(cy - 3.6)} 22 ${f1(cy - 3.6)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-linejoin="round" stroke-width=".58"/>`,
    updo: () => `<path d="M22 ${f1(cy - 3.2)} C${f1(22 - side * 0.84)} ${f1(cy - 3)} ${f1(22 - side - 0.9)} ${f1(cy + 3.8)} ${f1(22 - side + 0.6)} ${f1(cy + 8.4)} L${f1(22 + side - 0.6)} ${f1(cy + 8.4)} C${f1(22 + side + 0.9)} ${f1(cy + 3.8)} ${f1(22 + side * 0.84)} ${f1(cy - 3)} 22 ${f1(cy - 3.2)} Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/>`,
    "cat-ears": () => [-1, 1].map((d) => {
      const fill = d < 0 ? acc.hasCustomTopperColor ? acc.hatMid : p.mid : acc.hasCustomTopperColor ? acc.hatShadow : p.shadow;
      return `<path d="M${f1(22 + d * 10.8 * s)} ${f1(cy + 5.8)} L${f1(22 + d * 12 * s)} ${f1(cy - 5.2)} Q${f1(22 + d * 11.8 * s)} ${f1(cy - 6.8)} ${f1(22 + d * 10.2 * s)} ${f1(cy - 5.8)} L${f1(22 + d * 2.8 * s)} ${f1(cy + 0.8)} Z" fill="${fill}" stroke="${p.edgeStroke}" stroke-width=".75"/><path d="M${f1(22 + d * 9.8 * s)} ${f1(cy + 3.4)} L${f1(22 + d * 10.5 * s)} ${f1(cy - 3.2)} L${f1(22 + d * 5 * s)} ${f1(cy + 1)} Z" fill="${acc.innerEar}"/>`;
    }).join(""),
    "side-part": () => wrap2(`<path d="M-14.6 10 Q-15 -2 0 -3 Q15 -4 14.5 10 Q0 17 -14.6 10Z" fill="${hF}"/>`, crownXf)
  };
  if (backToppers[cfg.topper]) backTop = backToppers[cfg.topper]();
  const beardSmile = (y) => `<path d="M18.6 ${f2(y)} Q22 ${f2(y + 1.8)} 25.4 ${f2(y)}" fill="none" opacity=".45" stroke="${acc.flairShadow}" stroke-linecap="round" stroke-width="1"/>`;
  const fs = cfg.flairScale || 1;
  let flairCustomScaled = false;
  const flairs = {
    freckles: () => `<g transform="translate(0 ${f2(cheekY)})" fill="${acc.freckle}" opacity="${acc.hasCustomFlairColor ? 0.78 : 1}">${[-1, 1].map((d) => `<circle cx="${f2(22 + d * (sep + 3.2))}" cy="-.3" r=".95"/><circle cx="${f2(22 + d * (sep + 1.1))}" cy=".7" r=".85"/><circle cx="${f2(22 + d * (sep + 4.1))}" cy="1.4" r=".78"/>`).join("")}</g>`,
    blush: () => [-1, 1].map((d) => `<g transform="translate(${f2(22 + d * (sep + 2.6))} ${f2(cheekY + 0.2)})"><ellipse rx="3" ry="1.65" fill="${acc.hasCustomFlairColor ? acc.flairMid : "#fb7185"}" opacity=".62"/><path d="M-1 .4 L-.2 -.5 M.4 .5 L1.2 -.4" stroke="${acc.hasCustomFlairColor ? acc.flairLit : "#ffe4e6"}" stroke-linecap="round" stroke-width=".65" opacity=".55"/></g>`).join(""),
    earrings: () => {
      flairCustomScaled = true;
      const ey = m.earY + 1.6, rc = acc.hasCustomFlairColor ? acc.flairMid : "#f59e0b", rs = acc.hasCustomFlairColor ? acc.flairShadow : "#b45309", df = acc.hasCustomFlairColor ? flF : prF;
      return [22 - side - 0.4, 22 + side + 0.4].map((ex) => wrap2(`<g transform="translate(${f2(ex)} ${f2(ey)})"><circle cy="-.8" r="1.15" fill="${rc}" stroke="${rs}" stroke-width=".45"/><circle cy="1.2" r="1.45" fill="none" stroke="${rc}" stroke-width=".85"/><path d="M0 1.8 C-1.8 3.6 -1.6 5.8 0 6 C1.6 5.8 1.8 3.6 0 1.8 Z" fill="${df}" stroke="${rs}" stroke-width=".45"/><circle cx="-.45" cy="3.8" r=".45" fill="#fff" opacity=".85"/></g>`, scaleAround(ex, ey, fs))).join("");
    },
    mustache: () => {
      const curl = `<path d="M0 .6 C-1.8 -2 -6 -1.4 -8 1 C-9.2 2.2 -10.6 1.2 -10.2 -.4 C-11.2 1.6 -9.8 4 -7.2 3.4 C-4.2 2.8 -1.4 2.6 0 1.8 Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-width=".5"/><path d="M-6.2 .6 Q-3.6 -.6 -1.4 .6" fill="none" opacity=".45" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width=".75"/>`;
      return `<g transform="translate(22 ${f2(cheekY)})">${curl}<g transform="scale(-1 1)">${curl}</g></g>`;
    },
    beard: () => {
      const bw = side * 0.78, topY = Math.min(chin - 5.1, Math.max(cheekY - 0.1, eyeY + 4.1)), botY = chin + 0.65;
      return `<path d="M${f2(22 - bw)} ${f2(topY + 0.5)} C${f2(22 - bw * 1.02)} ${f2(topY + 4.8)} ${f2(22 - bw * 0.62)} ${f2(botY + 0.2)} 22 ${f2(botY + 0.45)} C${f2(22 + bw * 0.62)} ${f2(botY + 0.2)} ${f2(22 + bw * 1.02)} ${f2(topY + 4.8)} ${f2(22 + bw)} ${f2(topY + 0.5)} C${f2(22 + bw * 0.72)} ${f2(topY + 3)} ${f2(22 + bw * 0.38)} ${f2(topY + 3)} ${f2(22 + bw * 0.16)} ${f2(topY + 1.4)} Q22 ${f2(topY + 0.8)} ${f2(22 - bw * 0.16)} ${f2(topY + 1.4)} C${f2(22 - bw * 0.38)} ${f2(topY + 3)} ${f2(22 - bw * 0.72)} ${f2(topY + 3)} ${f2(22 - bw)} ${f2(topY + 0.5)} Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round" stroke-width=".45"/>${beardSmile(topY + 3.1)}`;
    },
    goatee: () => `<g fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round"><path transform="translate(0 ${f2(Math.min(chin - 4.4, Math.max(cheekY + 0.6, eyeY + 4.2)))})" d="M22 .2 C20.1 -1.1 17.6 -.4 16.9 1.1 C18.3 1.7 20.5 1.3 22 .9 C23.5 1.3 25.7 1.7 27.1 1.1 C26.4 -.4 23.9 -1.1 22 .2 Z" stroke-width=".48"/><g transform="translate(0 ${f2(chin)})"><path d="M17.5 -2.2 Q22 -.3 26.5 -2.2 C26.8 1.1 24.7 3.2 22 3.6 C19.3 3.2 17.2 1.1 17.5 -2.2 Z" stroke-width=".52"/><path d="M19.6 -.3 Q21.6 1.8 22.8 1.6" fill="none" opacity=".46" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width=".85"/></g></g>`,
    "long-beard": () => {
      const bw = side * 0.74, topY = Math.min(chin - 5, Math.max(cheekY - 0.2, eyeY + 3.8)), tipY = chin + 8.2;
      return `<path d="M${f2(22 - bw)} ${f2(topY)} C${f2(22 - bw * 1.08)} ${f2(chin - 0.6)} ${f2(22 - bw * 0.74)} ${f2(chin + 4.8)} 19.6 ${f2(chin + 7)} Q21.5 ${f2(tipY + 0.5)} 22.9 ${f2(tipY)} C25.2 ${f2(chin + 6.8)} ${f2(22 + bw * 0.76)} ${f2(chin + 4.6)} ${f2(22 + bw * 1.06)} ${f2(chin - 0.6)} C${f2(22 + bw * 1.04)} ${f2(topY + 2.4)} ${f2(22 + bw)} ${f2(topY + 0.5)} ${f2(22 + bw)} ${f2(topY)} C${f2(22 + bw * 0.68)} ${f2(topY + 2.9)} ${f2(22 + bw * 0.32)} ${f2(topY + 2.8)} 22 ${f2(topY + 1.2)} C${f2(22 - bw * 0.32)} ${f2(topY + 2.8)} ${f2(22 - bw * 0.68)} ${f2(topY + 2.9)} ${f2(22 - bw)} ${f2(topY)} Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round" stroke-width=".55"/><path d="M${f2(22 - bw * 0.44)} ${f2(topY + 3.8)} Q${f2(22 - bw * 0.36)} ${f2(chin + 2.4)} 20.6 ${f2(chin + 5.6)} M${f2(22 + bw * 0.36)} ${f2(topY + 4.2)} Q${f2(22 + bw * 0.26)} ${f2(chin + 2.6)} 23.4 ${f2(chin + 5.4)}" fill="none" opacity=".42" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width=".9"/>${beardSmile(topY + 3.4)}`;
    },
    sideburns: () => {
      flairCustomScaled = true;
      const ty = Math.max(cy + 4.2, m.earY - 5.2), by = Math.min(chin - 1, m.earY + 7.6);
      return [[22 - side * 0.96, 1], [22 + side * 0.96, -1]].map(([x, inward]) => {
        const e = (o) => f2(x + inward * o);
        return wrap2(`<path d="M${e(-0.8)} ${f2(ty)} C${e(-1.9)} ${f2(m.earY + 1)} ${e(-1.4)} ${f2(by - 1.4)} ${e(0.2)} ${f2(by + 0.3)} Q${e(3.2)} ${f2(by + 2.1)} ${e(7)} ${f2(by - 1)} C${e(5.4)} ${f2(by - 3.8)} ${e(3.8)} ${f2(m.earY - 0.8)} ${e(4)} ${f2(ty - 0.8)} Q${e(1.4)} ${f2(ty - 1.9)} ${e(-0.8)} ${f2(ty)} Z" fill="${flF}" stroke="${acc.flairShadow}" stroke-linejoin="round" stroke-width=".55"/><path d="M${e(1.1)} ${f2(ty + 1.2)} Q${e(1)} ${f2(m.earY + 2.4)} ${e(4)} ${f2(by - 1.2)}" fill="none" opacity=".55" stroke="${acc.flairLit}" stroke-linecap="round" stroke-width=".95"/>`, scaleAround(x + inward * 2.2, m.earY + 1, fs));
      }).join("");
    },
    sparkle: () => `<g transform="translate(${f1(22 + side + 1.2)} ${f1(cy + 5.3)})" fill="${acc.hasCustomFlairColor ? acc.flairLit : acc.goldLit}" stroke="${acc.hasCustomFlairColor ? acc.flairShadow : acc.goldShadow}" stroke-width=".35"><path d="M0 -3.3 L.9 -.9 L3.3 0 L.9 .9 L0 3.3 L-.9 .9 L-3.3 0 L-.9 -.9 Z"/><circle cx="-3" cy="-3.7" r=".95" stroke="none"/></g>`
  };
  const isSun = cfg.glassesTint === "sun" || cfg.glassesTint !== "clear" && cfg.glasses === "shades", lensFill = isSun ? lnF : "rgba(255,255,255,0.16)";
  const glint = (cx) => isSun ? `<line x1="${f2(cx - lensR * 0.48)}" y1="${f2(-lensR * 0.42)}" x2="${f2(cx - lensR * 0.08)}" y2="${f2(-lensR * 0.02)}" stroke="#fff" stroke-linecap="round" stroke-width=".9" opacity=".32"/>` : "";
  const glWrap = (inner) => `<g transform="translate(0 ${f2(eyeY)})">${inner}</g>`;
  const rFrame = acc.hasCustomGlassesColor ? acc.glassesMid : "#1e2432", sFrame = acc.hasCustomGlassesColor ? acc.glassesMid : "#0e1118", sRivet = acc.hasCustomGlassesColor ? acc.glassesLit : "#cbd5e1";
  const glassesMap = {
    round: () => glWrap(`${[lx, rx].map((cx) => `<circle cx="${f2(cx)}" r="${f2(lensR)}" fill="${lensFill}" stroke="${rFrame}" stroke-width="1.25"/>`).join("")}${glint(lx)}${glint(rx)}<path d="M${f2(lx + lensR - 0.2)} 0 Q22 -1.3 ${f2(rx - lensR + 0.2)} 0" fill="none" stroke="${rFrame}" stroke-width="1.15"/>`),
    shades: () => {
      const outW = lensR * 1.24, inW = Math.min(lensR * 0.94, Math.max(2.1, sep - 1.55)), topY = -lensR * 0.82, inTopY = -lensR * 0.72, botY = lensR * 0.9;
      const rivX = outW * 0.97, rivY = topY + lensR * 0.04, rivRx = Math.max(0.45, lensR * 0.115), rivRy = Math.max(0.24, lensR * 0.058);
      const sw = (cx, d) => `<path d="M${f2(cx + d * outW)} ${f2(topY)} Q${f2(cx)} ${f2(-lensR * 0.94)} ${f2(cx - d * inW)} ${f2(inTopY)} C${f2(cx - d * inW * 0.96)} ${f2(lensR * 0.7)} ${f2(cx - d * inW * 0.48)} ${f2(botY + lensR * 0.04)} ${f2(cx + d * lensR * 0.08)} ${f2(botY)} C${f2(cx + d * outW * 0.62)} ${f2(lensR * 0.84)} ${f2(cx + d * outW * 0.92)} ${f2(lensR * 0.4)} ${f2(cx + d * outW)} ${f2(topY)} Z" fill="${lensFill}" stroke="${sFrame}" stroke-linejoin="round" stroke-width="1.45"/><rect x="${f2(cx + d * rivX - rivRx * 1.45)}" y="${f2(rivY - rivRy * 1.9)}" width="${f2(rivRx * 2.9)}" height="${f2(rivRy * 3.8)}" rx="${f2(rivRy * 1.2)}" fill="${sFrame}"/><ellipse cx="${f2(cx + d * rivX)}" cy="${f2(rivY)}" rx="${f2(rivRx)}" ry="${f2(rivRy)}" fill="${sRivet}"/>`;
      return glWrap(`${sw(lx, -1)}${sw(rx, 1)}${glint(lx)}${glint(rx)}<path d="M${f2(lx + inW - 0.15)} ${f2(inTopY + 0.1)} Q22 ${f2(inTopY - lensR * 0.22)} ${f2(rx - inW + 0.15)} ${f2(inTopY + 0.1)}" fill="none" stroke="${sFrame}" stroke-linecap="round" stroke-width="1.75"/>`);
    },
    cat: () => {
      const catL = (cx, d) => `<path d="M${f2(cx + d * lensR * 1.35)} ${f2(-lensR * 0.85)} Q${f2(cx + d * lensR * 0.1)} ${f2(-lensR * 0.92)} ${f2(cx - d * lensR * 0.95)} ${f2(-lensR * 0.15)} Q${f2(cx - d * lensR * 0.72)} ${f2(lensR * 0.98)} ${f2(cx + d * lensR * 0.25)} ${f2(lensR * 0.9)} Q${f2(cx + d * lensR * 1.15)} ${f2(lensR * 0.5)} ${f2(cx + d * lensR * 1.35)} ${f2(-lensR * 0.85)} Z" fill="${lensFill}" stroke="${glF}" stroke-width="1.35"/>`;
      return glWrap(`${catL(lx, -1)}${catL(rx, 1)}${glint(lx)}${glint(rx)}<path d="M${f2(lx + lensR * 0.9)} ${f2(-lensR * 0.15)} Q22 ${f2(-lensR * 0.45)} ${f2(rx - lensR * 0.9)} ${f2(-lensR * 0.15)}" fill="none" stroke="${glF}" stroke-width="1.2"/>`);
    },
    visor: () => {
      const vw = sep + lensR * 1.15;
      return glWrap(`<rect x="${f2(22 - vw)}" y="${f2(-lensR * 0.82)}" width="${f2(vw * 2)}" height="${f2(lensR * 1.65)}" rx="${f2(lensR * 0.82)}" fill="${isSun ? lnF : acc.hasCustomGlassesColor ? acc.glassesMid : "rgba(14,165,233,0.28)"}" fill-opacity="${isSun ? 0.96 : acc.hasCustomGlassesColor ? 0.3 : 1}" stroke="${acc.hasCustomGlassesColor ? acc.glassesMid : isSun ? "#1e293b" : "#38bdf8"}" stroke-width="1.15"/><line x1="${f2(22 - sep * 0.9)}" x2="${f2(22 + sep * 0.65)}" y1="${f2(-lensR * 0.34)}" y2="${f2(-lensR * 0.34)}" stroke="${acc.hasCustomGlassesColor ? acc.glassesLit : "#e0f2fe"}" opacity="${isSun ? ".45" : ".72"}" stroke-linecap="round" stroke-width="1.1"/>`);
    },
    monocle: () => glWrap(`<circle cx="${f2(rx)}" r="${f2(lensR * 1.02)}" fill="${lensFill}" stroke="${acc.hasCustomGlassesColor ? glF : gF}" stroke-width="1.35"/>${glint(rx)}<path d="M${f2(rx + lensR * 0.92)} ${f2(lensR * 0.38)} Q${f2(rx + lensR * 1.45)} 4.8 ${f2(rx + lensR * 0.65)} 8.6" fill="none" stroke="${acc.hasCustomGlassesColor ? acc.glassesShadow : acc.goldShadow}" stroke-dasharray="1.1 1.1" stroke-linecap="round" stroke-width=".95"/>`)
  };
  const toppers = {
    "side-part": () => cg(`<path d="M-14.6 10 C-15 4 -13 -1 -8 -2.6 Q-7 -3.2 -6 -2.6 C-2 -7 6 -6.3 11 -2.3 Q15 1.2 14.5 10 L12.4 7 Q12.1 2.3 9 .9 C4 -1.3 -.3 -.7 -4.2 1.2 Q-6.3 2.1 -7 1.1 Q-10 2.8 -12.2 6.8 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-8 2.3 Q-6.7 .2 -6 -2.4" fill="none" stroke="${acc.hairLit}" stroke-width=".7"/><path d="M-4.8 -.5 Q1.6 -5 8.8 -2.2" fill="none" opacity=".45" stroke="${acc.hairLit}" stroke-width=".65" stroke-linecap="round"/>`),
    tuft: () => cg(`<path d="M-11.8 6.8 Q0 2.6 11.8 6.6" fill="none" opacity=".2" stroke="#000" stroke-linecap="round" stroke-width="1.8"/><path d="M-13.4 7.6 C-14.2 .4 -8.4 -5.6 -1.6 -4.8 C-2.2 -7.6 2.4 -8.6 4.4 -5.2 C7.6 -7.4 11.6 -4.2 10.6 -.8 C13.8 1 14.4 4.8 12.8 7.6 C10.4 4.2 8.2 3.6 6.6 6.2 C4.8 3.2 2.4 2.8 .6 6 C-1.4 3 -4.2 3.2 -5.8 6 C-7.8 3.4 -10.8 4.6 -13.4 7.6 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-7.8 .2 Q-1.2 -4.2 6.2 -1.8" fill="none" opacity=".5" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.35"/>`),
    quiff: () => cg(`<path d="M-12.2 7.4 Q-1 2.4 11.6 6.2" fill="none" opacity=".2" stroke="#000" stroke-linecap="round" stroke-width="1.8"/><path d="M-13.2 8 C-14.6 1.6 -11.4 -5.6 -3.6 -7.4 C4.2 -9.2 12.8 -6.8 14.4 -1.2 C15.2 1.8 13.6 5 10.8 5.8 C8.4 2 1.6 1.4 -4.6 3.8 C-8.4 5.2 -11.2 7.8 -13.2 8 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-8.8 .6 C-3.2 -5.6 5.2 -6.4 11.2 -2.4" fill="none" opacity=".55" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.55"/><path d="M-4.2 2.2 Q4.4 -1.4 11.6 2.4" fill="none" opacity=".35" stroke="${acc.hairShadow}" stroke-linecap="round" stroke-width="1.1"/>`),
    curly: () => {
      const r = Math.min(1.06, s), c = (x, y, rad) => `<circle cx="${px(x)}" cy="${py(y)}" r="${f2(rad * r)}"/>`, pair = (x, y, rad) => c(-x, y, rad) + c(x, y, rad);
      return `<g fill="${acc.hairShadow}">${pair(11.6, 4.6, 4.2)}${pair(8.2, -2.4, 4.6)}</g><g fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".45">${pair(10.2, 2.2, 4.4)}${pair(5.4, -0.2, 4.9)}${pair(4.8, -4, 4.5)}${c(0, -4.8, 5)}${c(0, 0.2, 4.6)}</g><g fill="none" opacity=".5" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.1"><path d="M${px(-7.4)} ${py(-4.8)} A2.6 2.6 0 0 1 ${px(-3.6)} ${py(-5.4)}"/><path d="M${px(-1.4)} ${py(-6.4)} A2.8 2.8 0 0 1 ${px(2.4)} ${py(-6.2)}"/><path d="M${px(4.2)} ${py(-1.6)} A2.4 2.4 0 0 1 ${px(7.2)} ${py(-1)}"/></g>`;
    },
    mohawk: () => cg(`<path d="M-4.6 3.8 C-5.2 -1.4 -7.2 -5.2 -4.8 -7.4 C-2.8 -6.2 -2.2 -5.6 -1.2 -4.8 C-1.8 -8.6 .6 -10.2 2.4 -9.4 C1.8 -6.8 2.6 -5.8 3.8 -5 C5.2 -7.6 8 -7.2 7.4 -3.6 C6.6 -.2 5.6 2 4.6 3.8 Q0 1.6 -4.6 3.8 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M1.2 -8 Q.2 -3 .4 1.4" fill="none" opacity=".55" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.3"/>`),
    bob: () => cg(`<path d="M-12.6 7.4 Q0 2.4 12.6 7.4" fill="none" opacity=".22" stroke="#000" stroke-linecap="round" stroke-width="1.7"/><path d="M-14 8.8 C-14.6 -.6 -8.4 -4.8 0 -4.6 C8.4 -4.8 14.6 -.6 14 8.8 C10.8 4.6 6.2 2.2 2 4.2 C1 2 -.8 1.8 -1.8 4.4 C-6.2 2.2 -10.8 4.6 -14 8.8 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-8.8 -.4 Q-2.4 -3.2 5.2 -1.2" fill="none" opacity=".55" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.45"/>`),
    pigtails: () => cg(`<path d="M-11.4 6.6 Q0 2.6 11.4 6.6" fill="none" opacity=".2" stroke="#000" stroke-linecap="round" stroke-width="1.6"/><path d="M-12.6 7.4 C-13.2 -.8 -7.2 -4.6 0 -4.2 C7.2 -4.6 13.2 -.8 12.6 7.4 C9.2 3.6 4.2 2 .6 4.8 C0 3 -.6 3 -1.2 4.8 C-4.4 2 -9.2 3.6 -12.6 7.4 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-6.8 -.8 Q0 -3 6.8 -.8" fill="none" opacity=".5" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.3"/>`),
    ponytail: () => cg(`<path d="M-11.4 6.8 Q0 2.2 11.6 6.2" fill="none" opacity=".2" stroke="#000" stroke-linecap="round" stroke-width="1.6"/><path d="M-12.4 7.6 C-13.2 -.6 -6.6 -4.8 2.4 -4.2 C9.2 -3.6 13.4 .4 12.6 7 C8.8 3 2.2 1.4 -3.8 4.8 C-7.4 6.8 -10.6 7.6 -12.4 7.6 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-6 -.8 Q1.6 -3.2 8 -.4" fill="none" opacity=".52" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.35"/>`),
    "bow-hair": () => {
      const bf = acc.hasCustomTopperColor ? "#f43f5e" : hatF, bs = acc.hasCustomTopperColor ? "#9f1239" : acc.hatShadow;
      return `${cg(`<path d="M-13.4 8 C-14.2 .8 -8.8 -4.4 0 -4.4 C8.8 -4.4 14.2 .8 13.4 8 C9.4 4 4.8 2.2 -1.2 4.2 C-5.8 5.8 -10.2 5.6 -13.4 8 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-8.4 .6 Q-1.4 -2.8 6.8 -.4" fill="none" opacity=".48" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.25"/>`)}<g transform="translate(${px(4.8)} ${py(-2.6)}) rotate(16)"><path d="M-1 .8 L-4.4 5.2 L-1.8 4.6 Z M1 .8 L4.4 5.2 L1.8 4.6 Z" fill="${bf}" stroke="${bs}" stroke-linejoin="round" stroke-width=".45"/><path d="M0 0 C-2.8 -4.2 -8.6 -3 -7.8 .8 C-7.2 3.6 -2.2 2.8 0 .8 Z M0 0 C2.8 -4.2 8.6 -3 7.8 .8 C7.2 3.6 2.2 2.8 0 .8 Z" fill="${bf}" stroke="${bs}" stroke-width=".55"/><circle cx="0" cy=".3" r="1.95" fill="${bf}" stroke="${bs}" stroke-width=".55"/><path d="M-5.4 -.9 Q-3.2 -1.6 -1.8 -.4 M1.8 -.4 Q3.2 -1.6 5.4 -.9" fill="none" opacity=".55" stroke="#fff" stroke-linecap="round" stroke-width=".75"/></g>`;
    },
    updo: () => {
      const tf = acc.hasCustomTopperColor ? "#f43f5e" : hatF, ts = acc.hasCustomTopperColor ? "#9f1239" : acc.hatShadow, td = "M-5.4 -2.4 Q0 -.8 5.4 -2.4";
      return `${cg(`<ellipse cx="0" cy="-6.8" rx="6.5" ry="5.4" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".58"/><path d="M-3.4 -8.6 Q0 -10.8 3.6 -8" fill="none" opacity=".52" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.25"/><path d="${td}" fill="none" stroke="${tf}" stroke-linecap="round" stroke-width="2.1"/><path d="${td}" fill="none" opacity=".35" stroke="${ts}" stroke-linecap="round" stroke-width=".65"/><path d="M-13.2 7.8 C-13.8 .8 -8.4 -3.6 0 -3 C8.4 -3.6 13.8 .8 13.2 7.8 C9.4 3.8 4.4 2.2 0 1.4 C-4.4 2.2 -9.4 3.8 -13.2 7.8 Z" fill="${hF}" stroke="${acc.hairShadow}" stroke-width=".55"/><path d="M-8.8 1.2 Q-4.2 -1.8 -.8 -.6 M.8 -.6 Q4.2 -1.8 8.8 1.2" fill="none" opacity=".48" stroke="${acc.hairLit}" stroke-linecap="round" stroke-width="1.1"/>`)}<circle cx="${px(4.8)}" cy="${py(-2.8)}" r="1.15" fill="${gF}" stroke="#92400e" stroke-width=".35"/>`;
    },
    beanie: () => `<circle cx="22" cy="${py(-7.4)}" r="2.8" fill="${acc.hatStripe}" stroke="${acc.hatShadow}" stroke-width=".5"/>${cg(`<path d="M-12.2 4.2 C-11.8 -4.6 -5.2 -7.4 0 -7.4 C5.2 -7.4 11.8 -4.6 12.2 4.2 Z" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width=".55"/><rect x="-12.9" y="1.8" width="25.8" height="3.6" rx="1.7" fill="${acc.hatShadow}"/>`)}`,
    beret: () => `<g transform="rotate(-9 22 ${py(1)}) ${crownXf}"><path d="M-1.2 -6.8 Q-2 -9.2 -.2 -9.4" fill="none" stroke="${acc.hatShadow}" stroke-linecap="round" stroke-width="1.6"/><path d="M-13.8 2.2 C-16.2 -4.2 -7.4 -8.2 2.2 -7.6 C11.4 -7 16.6 -2.4 13.8 3.2 Q0 4.4 -13.8 2.2 Z" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width=".6"/><path d="M-11.4 2.4 Q0 4.6 11.4 2.8" fill="none" stroke="${acc.hatShadow}" stroke-linecap="round" stroke-width="2"/><path d="M-8.4 -3.4 Q-.6 -6.2 7.4 -3.8" fill="none" opacity=".42" stroke="${acc.hatLit}" stroke-linecap="round" stroke-width="1.45"/></g>`,
    cowboy: () => {
      const cf = acc.hasCustomTopperColor ? hatF : lF, cs = acc.hasCustomTopperColor ? acc.hatShadow : "#3b200d";
      return `${cg(`<path d="M-18.2 -.8 C-16.4 4.6 -7.6 5.4 0 4.8 C7.6 5.4 16.4 4.6 18.2 -.8 C15.2 2 8.2 2.6 0 2.2 C-8.2 2.6 -15.2 2 -18.2 -.8 Z" fill="${cf}" stroke="${cs}" stroke-width=".6"/><path d="M-10.2 2.4 C-10.4 -3.2 -8.4 -8.6 -4.4 -8.8 C-1.8 -8.8 -1.2 -6.8 0 -6.8 C1.2 -6.8 1.8 -8.8 4.4 -8.8 C8.4 -8.6 10.4 -3.2 10.2 2.4 Q0 3.8 -10.2 2.4 Z" fill="${cf}" stroke="${cs}" stroke-width=".6"/><path d="M-10.1 .4 Q0 2.2 10.1 .4 L10.2 2.4 Q0 4 -10.2 2.4 Z" fill="#2b190d"/>`)}<rect x="20.6" y="${f2(cy + 0.9)}" width="2.8" height="2.1" rx=".45" fill="${gF}"/>`;
    },
    cap: () => `<circle cx="22" cy="${py(-7.4)}" r="1.3" fill="${acc.hatShadow}"/>${cg(`<path d="M-12.6 3.4 C-12.4 -4.8 -5.8 -7.4 0 -7.4 C5.8 -7.4 12.4 -4.8 12.6 3.4 Z" fill="${hatF}" stroke="${acc.hatShadow}" stroke-width=".55"/><path d="M-12.4 2.6 Q0 .6 14.8 3.6 C16.6 4.4 15.6 6.4 11.6 6.2 Q-1 4.2 -12.4 4.2 Z" fill="${acc.hatShadow}" stroke="${acc.hatLit}" stroke-width=".35"/>`)}`,
    crown: () => {
      const cf = acc.hasCustomTopperColor ? hatF : gF, cs = acc.hasCustomTopperColor ? acc.hatShadow : "#92400e", cb = acc.hasCustomTopperColor ? acc.hatShadow : "#d97706";
      return `${cg(`<path d="M-10.2 2.8 L-11.4 -6.8 L-5 -1.8 L0 -9.2 L5 -1.8 L11.4 -6.8 L10.2 2.8 Q0 4.6 -10.2 2.8 Z" fill="${cf}" stroke="${cs}" stroke-width=".65"/><path d="M-10.2 1 Q0 2.8 10.2 1 L10.2 2.8 Q0 4.6 -10.2 2.8 Z" fill="${cb}" opacity=".55"/>`)}<circle cx="22" cy="${py(-9.4)}" r="1.25" fill="#fef08a" stroke="${cs}" stroke-width=".4"/><circle cx="${px(-11.4)}" cy="${py(-7)}" r="1.1" fill="#fef08a" stroke="${cs}" stroke-width=".4"/><circle cx="${px(11.4)}" cy="${py(-7)}" r="1.1" fill="#fef08a" stroke="${cs}" stroke-width=".4"/><circle cx="22" cy="${py(-0.2)}" r="1.45" fill="#ef4444"/><circle cx="${px(-5.8)}" cy="${py(0.6)}" r="1.15" fill="#38bdf8"/><circle cx="${px(5.8)}" cy="${py(0.6)}" r="1.15" fill="#38bdf8"/>`;
    },
    tophat: () => `<g transform="rotate(-6 22 ${py(1.2)})">${cg(`<ellipse cx="0" cy="2.2" rx="13.8" ry="2.8" fill="${acc.hasCustomTopperColor ? acc.hatShadow : "#171b24"}" stroke="rgba(255,255,255,0.22)" stroke-width=".55"/><path d="M-8.4 1.8 L-9.8 -10.6 Q0 -12.2 9.8 -10.6 L8.4 1.8 Q0 3.4 -8.4 1.8 Z" fill="${acc.hasCustomTopperColor ? hatF : "#232938"}" stroke="rgba(255,255,255,0.18)" stroke-width=".55"/><path d="M-8.7 -1.2 Q0 .6 8.7 -1.2 L8.4 1.6 Q0 3.2 -8.4 1.6 Z" fill="${acc.hasCustomTopperColor ? acc.hatStripe : hatF}"/><path d="M-5.2 -9.8 L-4.6 -1.8" opacity=".34" stroke="#fff" stroke-linecap="round" stroke-width="1.45"/>`)}<rect x="20.6" y="${f2(cy - 0.1)}" width="2.8" height="2.2" rx=".45" fill="${gF}"/></g>`,
    wizard: () => {
      const ws = acc.hasCustomTopperColor ? acc.hatLit : "#5b4ba3";
      return `${cg(`<ellipse cx="0" cy="2.2" rx="16.2" ry="3.1" fill="${acc.hasCustomTopperColor ? acc.hatShadow : "#2e235c"}" stroke="${ws}" stroke-width=".6"/><path d="M-10.2 1.8 C-9 -5 -3.6 -10.8 4.8 -12.2 C9.4 -12.8 11.6 -9.4 8.6 -8.6 C5.4 -8.4 7.4 -3.2 10.2 1.8 Q0 3.8 -10.2 1.8 Z" fill="${acc.hasCustomTopperColor ? hatF : "#3b2d75"}" stroke="${ws}" stroke-width=".6"/><path d="M-9.8 -.2 Q0 1.8 9.8 -.2 L10.2 1.8 Q0 3.6 -10.2 1.8 Z" fill="${acc.hasCustomTopperColor ? acc.hatStripe : hatF}"/>`)}<path transform="translate(22 ${cy})" d="M0 -6.2 L.8 -4.2 L2.8 -3.4 L.8 -2.6 L0 -.6 L-.8 -2.6 L-2.8 -3.4 L-.8 -4.2 Z" fill="${gF}"/>`;
    },
    sprout: () => `<g transform="translate(0 ${cy})" stroke="${acc.hasCustomTopperColor ? acc.hatShadow : "#15803d"}"><path d="M22 1.8 Q21.8 -3.4 23 -6" fill="none" stroke-linecap="round" stroke-width="1.6"/><path d="M22.2 -4 C17.8 -8.8 13 -6.2 16 -2.8 C18 -1.6 20.6 -2.4 22.2 -4 Z" fill="${acc.hasCustomTopperColor ? acc.hatLit : "#4ade80"}" stroke-width=".55"/><path d="M22.8 -4.8 C27.2 -9.4 31.8 -6.2 28.4 -3 C26.4 -2 24 -3 22.8 -4.8 Z" fill="${acc.hasCustomTopperColor ? acc.hatMid : "#22c55e"}" stroke-width=".55"/></g>`,
    halo: () => {
      const hl = `cx="22" cy="${py(-5.2)}" rx="${f2(10.2 * s)}" ry="2.8" fill="none"`;
      return `<ellipse ${hl} opacity=".35" stroke="${acc.hasCustomTopperColor ? acc.hatLit : "#fde047"}" stroke-width="3.6"/><ellipse ${hl} stroke="${acc.hasCustomTopperColor ? hatF : gF}" stroke-width="1.7"/>`;
    }
  };
  const necks = {
    bowtie: () => `<g transform="translate(0 ${chin})"><path d="M22 0 L14 -3.5 Q13 0 14 3.5 Z M22 0 L30 -3.5 Q31 0 30 3.5 Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width=".55"/><rect x="20.3" y="-1.8" width="3.4" height="3.6" rx="1.3" fill="${acc.neckShadow}"/></g>`,
    scarf: () => `<g transform="translate(0 ${chin})"><path d="M${f1(22 - side * 0.68)} -3.4 Q22 0.8 ${f1(22 + side * 0.68)} -3.4 Q${f1(22 + side * 0.72)} 0.6 ${f1(22 + side * 0.56)} 2 Q22 4.4 ${f1(22 - side * 0.56)} 2 Q${f1(22 - side * 0.72)} 0.6 ${f1(22 - side * 0.68)} -3.4 Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width=".55"/><path d="M25 0.8 L29.8 0.2 L31.2 7.2 Q28.2 7.8 25.8 6.8 Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width=".55"/><line x1="26.2" x2="30.3" y1="4.6" y2="4.4" stroke="${acc.neckStripe}" stroke-linecap="round" stroke-width="1.15"/></g>`,
    tie: () => `<g transform="translate(0 ${chin})"><path d="M16 -2.6 L21.6 -.6 L18.2 1.6 Z M28 -2.6 L22.4 -.6 L25.8 1.6 Z" fill="#f1f5f9" stroke="#94a3b8" stroke-width=".45"/><path d="M20.4 .4 L23.6 .4 L25.4 9.2 L22 12.2 L18.6 9.2 Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width=".55"/><path d="M20.2 4.2 L24.1 3 M19.5 7.4 L24.6 6" opacity=".62" stroke="${acc.neckStripe}" stroke-linecap="round" stroke-width=".95"/><path d="M19.8 -1.4 L24.2 -1.4 L23.3 1.4 L20.7 1.4 Z" fill="${acc.neckShadow}"/></g>`,
    headphones: () => {
      const cf = acc.hasCustomNeckColor ? nkF : "#1f2430", cr = acc.hasCustomNeckColor ? acc.neckLit : "#94a3b8", ci = acc.hasCustomNeckColor ? acc.neckShadow : "#475569";
      const cup = (o1, o2, o3) => `<rect x="${f1(22 + o1)}" y="-5.7" width="5.2" height="11.4" rx="3.1" fill="${cf}" stroke="${cr}" stroke-width="1.1"/><rect x="${f1(22 + o2)}" y="-2.8" width="2" height="5.6" rx="1.4" fill="${ci}"/><rect x="${f1(22 + o3)}" y="-4.3" width="2" height="8.6" rx="1.6" fill="#334155"/>`;
      return `<g transform="translate(0 ${m.earY})">${cup(-side - 3.8, -side - 2.6, -side - 0.4)}${cup(side - 1.4, side + 0.6, side - 1.6)}</g>`;
    },
    bandana: () => `<g transform="translate(0 ${chin})"><path d="M${f1(22 - side * 0.62)} -2.8 Q22 .4 ${f1(22 + side * 0.62)} -2.8 L22 6.4 Z" fill="${nkF}" stroke="${acc.neckShadow}" stroke-width=".55"/><g fill="${acc.neckStripe}" opacity=".82"><circle cx="22" cy="1.6" r=".85"/><circle cx="19.3" cy=".6" r=".65"/><circle cx="24.7" cy=".6" r=".65"/></g></g>`,
    pearls: () => {
      const pf = acc.hasCustomNeckColor ? nkF : prF, ps = acc.hasCustomNeckColor ? acc.neckShadow : "#94a3b8", span2 = side * 0.62;
      const beads = [[-1, 1.42], [-0.68, 1.62], [-0.35, 1.82], [0, 2.02], [0.35, 1.82], [0.68, 1.62], [1, 1.42]].map(([u2, r]) => {
        const cx = 22 + u2 * span2, cyP = -2.2 + (1 - u2 * u2) * 3.5;
        return `<circle cx="${f2(cx)}" cy="${f2(cyP)}" r="${f2(r)}" fill="${pf}" stroke="${ps}" stroke-width=".45"/><circle cx="${f2(cx - r * 0.32)}" cy="${f2(cyP - r * 0.34)}" r="${f2(r * 0.28)}" fill="#fff" opacity=".9"/>`;
      }).join("");
      return `<g transform="translate(0 ${chin})"><path d="M${f2(22 - span2)} -2.2 Q22 4.6 ${f2(22 + span2)} -2.2" fill="none" stroke="${ps}" stroke-width=".6" opacity=".55"/>${beads}</g>`;
    },
    "star-necklace": () => {
      const ch = acc.hasCustomNeckColor ? acc.neckMid : "#f59e0b", sf = acc.hasCustomNeckColor ? nkF : gF, ss = acc.hasCustomNeckColor ? acc.neckShadow : "#92400e", span2 = side * 0.58;
      return `<path d="M${f2(22 - span2)} ${f2(chin - 2.4)} Q22 ${f2(chin + 4.8)} ${f2(22 + span2)} ${f2(chin - 2.4)}" fill="none" stroke="${ch}" stroke-linecap="round" stroke-width="1.15"/><circle cx="22" cy="${f2(chin + 1.3)}" r=".85" fill="none" stroke="${ch}" stroke-width=".7"/><g transform="translate(22 ${f2(chin + 4.3)})"><path d="M0 -3.65L.97 -1.33L3.47 -1.13L1.57 .51L2.15 2.95L0 1.65L-2.15 2.95L-1.57 .51L-3.47 -1.13L-.97 -1.33Z" fill="${sf}" stroke="${ss}" stroke-linejoin="round" stroke-width=".5"/><circle cx="-.9" cy="-.9" r=".62" fill="#fff" opacity=".88"/></g>`;
    }
  };
  const drawSlot = (slot, map, onBack) => {
    const tok = cfg[slot];
    if (!tok || slot === "topper" && tok === "cat-ears") return "";
    if (map[tok]) return map[tok]();
    const res = pack(slot, tok);
    if (res?.back) onBack(res.back);
    return res?.front ?? "";
  };
  const flair = drawSlot("flair", flairs, (b) => {
    backFlair += b;
  });
  const gl = drawSlot("glasses", glassesMap, (b) => {
    backGl += b;
  });
  const top = drawSlot("topper", toppers, (b) => {
    backTop += b;
  });
  const nk = drawSlot("neck", necks, (b) => {
    backHp += b;
  });
  return {
    back: wrap2(backHp, nkXf) + wrap2(backTop, topXf) + wrap2(backGl, glXf) + wrap2(backFlair, flairXf),
    flair: flairCustomScaled ? flair : wrap2(flair, flairXf),
    glasses: wrap2(gl, glXf),
    topper: wrap2(top, topXf),
    neck: wrap2(nk, nkXf)
  };
}
var f22 = (n) => n.toFixed(2);
var finite = (v, fallback) => typeof v === "number" && Number.isFinite(v) ? v : fallback;
function linearPaint(id, uid, lit, mid, shade, x1 = 14, y1 = 8, x2 = 86, y2 = 92, middle = 54) {
  return `<linearGradient id="${id}-${uid}" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%"><stop offset="0%" stop-color="${lit}"/><stop offset="${middle}%" stop-color="${mid}"/><stop offset="100%" stop-color="${shade}"/></linearGradient>`;
}
function radialPaint(id, uid, lit, mid, shade, cx = 36, cy = 24, r = 76) {
  return `<radialGradient id="${id}-${uid}" cx="${cx}%" cy="${cy}%" r="${r}%"><stop offset="0%" stop-color="${lit}"/><stop offset="52%" stop-color="${mid}"/><stop offset="100%" stop-color="${shade}"/></radialGradient>`;
}
function wisdomPaint(uid, hair, emitFade) {
  const strands = hair ? "M19 58 Q36 7 66 13 M30 49 Q53 6 79 24 M65 33 Q82 29 94 62" : "M14 42 Q32 82 54 88 M36 74 Q52 90 74 74 M72 68 Q84 56 90 36";
  const stop = (offset, opacity) => `<stop offset="${offset}" stop-color="#bac2cc" stop-opacity="${opacity}"/>`;
  const fade = `<linearGradient id="temple-${uid}">${stop(0, 0.8)}${stop(0.28, 0)}${stop(0.72, 0)}${stop(1, 0.8)}</linearGradient>`;
  const rect = (fill) => `<rect width="100" height="100" fill="url(#${fill}-${uid})"/>`;
  return `${emitFade ? fade : ""}<pattern id="${hair ? "hw" : "fw"}-${uid}" width="1" height="1" viewBox="0 0 100 100" preserveAspectRatio="none">${rect(hair ? "hr" : "fl")}${rect("temple")}<g fill="none" stroke-linecap="round"><path d="${strands}" stroke="#66707c" stroke-width="2.6"/><path d="${strands}" stroke="#dee1df" stroke-width="1.4"/></g></pattern>`;
}
var MOOD_SET = new Set(BOTLING_MOODS);
var SAFE_ID_RE = /^[A-Za-z][A-Za-z0-9_-]{0,47}$/;
var SAFE_VIEWBOX_RE = /^-?\d+(?:\.\d+)?(?:\s+-?\d+(?:\.\d+)?){3}$/;
var DEFAULT_VIEWBOX = "-8 -16 60 68";
function sanitizeIdPrefix(raw, fallbackKey) {
  const cleaned = typeof raw === "string" ? raw.trim().replace(/[^A-Za-z0-9_-]/g, "") : "";
  if (SAFE_ID_RE.test(cleaned)) return cleaned;
  return cleaned ? `b${cleaned.slice(0, 46)}` : `b${hashSeed(fallbackKey).toString(36)}`;
}
function sanitizeViewBox(raw, fallback = DEFAULT_VIEWBOX) {
  const trimmed = typeof raw === "string" ? raw.trim().replace(/\s+/g, " ") : "";
  return SAFE_VIEWBOX_RE.test(trimmed) ? trimmed : fallback;
}
var ESC = { "&": "&amp;", '"': "&quot;", "'": "&#39;", "<": "&lt;", ">": "&gt;" };
var escapeAttr = (raw) => raw.replace(/[&"'<>]/g, (ch) => ESC[ch]);
function renderBotlingSvg(input, opts = {}) {
  const cfg = resolveBotlingInput(input);
  const rawSize = typeof opts.size === "number" ? opts.size : Number(opts.size);
  const size = Number.isFinite(rawSize) ? Math.round(clamp(rawSize, 8, 2048)) : 128;
  const viewBox = sanitizeViewBox(opts.viewBox);
  const isReadme = opts.mode === "readme";
  const animated = opts.animated !== false && !isReadme;
  const mutedBody = opts.mutedBody === true;
  const hideEyes = opts.hideEyes === true;
  const lx = clamp(finite(opts.lightX, -0.35), -1, 1);
  const ly = clamp(finite(opts.lightY, -0.45), -1, 1);
  const moodAttr = typeof opts.mood === "string" && MOOD_SET.has(opts.mood) ? opts.mood : cfg.feeling === "auto" ? "idle" : cfg.feeling;
  const mood = mutedBody || hideEyes ? "" : moodAttr;
  const useHappyArcs = cfg.eyeShape === "happy" || mood === "happy";
  const winkRight = mood === "wink";
  const useStars = cfg.eyeShape === "star" && !useHappyArcs;
  const isAnime = cfg.eyeShape === "anime";
  const sleepySq = mood === "sleepy" ? 0.56 : 1;
  const alertScale = mood === "alert" ? 1.15 : 1;
  const curiousScale = mood === "curious" ? 1.12 : 1;
  const curiousRoll = mood === "curious" ? 7.2 : 0;
  const fallbackUidKey = `${encodeBotlingDna(cfg)}|${viewBox}|${f22(lx)}|${f22(ly)}|${mutedBody ? 1 : 0}|${isReadme ? 1 : 0}${curiousRoll ? "|c" : ""}`;
  const uid = sanitizeIdPrefix(opts.idPrefix, fallbackUidKey);
  const p = buildBotlingPalette(cfg.color, cfg.finish);
  const acc = buildAccessoryPalette(cfg.color, cfg);
  const m = variantMetrics(cfg.variant);
  const es = botlingEyeScale(cfg.eyeSize);
  const ea = BOTLING_EYE_SHAPE_ASPECT[cfg.eyeShape] ?? BOTLING_EYE_SHAPE_ASPECT.pill;
  const ring = sampleBotlingRing(cfg.variant);
  const path = pointsToSvgPath(curiousRoll ? projectBotlingRing(ring, 0, 0, curiousRoll) : ring);
  const eL = projectBotlingEye(-1, cfg.variant, 0, 0, cfg.eyeSize);
  const eR = projectBotlingEye(1, cfg.variant, 0, 0, cfg.eyeSize);
  const baseW = m.eyeW * es.w * ea.w * alertScale;
  const baseH = m.eyeH * es.h * ea.h * alertScale;
  const lw = baseW;
  const rw = baseW * curiousScale;
  const lh = Math.max(0.75, baseH * sleepySq);
  const rh = Math.max(0.75, baseH * sleepySq * curiousScale);
  const parts = renderAccessoryParts(cfg, uid, p, acc);
  const hasHairW = cfg.topperWisdom && isHairTopper(cfg.topper);
  const hasFlairW = cfg.flairWisdom && isFacialHair(cfg.flair);
  const wisdom = (hasHairW ? wisdomPaint(uid, true, true) : "") + (hasFlairW ? wisdomPaint(uid, false, !hasHairW) : "");
  const pct = (offset) => (50 + offset).toFixed(1);
  const specCx = f22(22 + lx * 14);
  const specCy = f22(21 + ly * 16);
  const label = typeof opts.ariaLabel === "string" && opts.ariaLabel.trim() ? opts.ariaLabel.trim() : "Botling avatar";
  const a11yAttrs = mutedBody ? 'aria-hidden="true"' : `role="img" aria-label="${escapeAttr(label)}"`;
  const dataAttrs = animated ? ` data-bot="1" data-v="${cfg.variant}" data-es="${cfg.eyeSize}" data-esh="${cfg.eyeShape}" data-mood="${moodAttr}" data-phase="${f22(finite(opts.phase, 0.4))}" data-spx="${specCx}" data-spy="${specCy}"` : "";
  const readmeStyle = isReadme ? `<style>.bf-${uid}{animation:bf-f-${uid} 3.2s ease-in-out infinite}.be-${uid}{transform-origin:22px ${m.eyeY.toFixed(1)}px;animation:bf-b-${uid} 4.4s ease-in-out infinite}@keyframes bf-f-${uid}{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.2px)}}@keyframes bf-b-${uid}{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(0.1)}}</style>` : "";
  const bodyMarkup = mutedBody ? `<path d="${path}" fill="rgba(148,155,176,0.16)" stroke="rgba(148,155,176,0.34)" stroke-width=".9"/>` : `<g data-layer="body"><path data-b="1" d="${path}" fill="url(#bf-${uid})" stroke="${p.edgeStroke}" stroke-width=".65"/><g clip-path="url(#cp-${uid})" pointer-events="none"><ellipse data-sp="1" cx="${specCx}" cy="${specCy}" rx="10.2" ry="6.2" fill="url(#bs-${uid})" transform="rotate(-16 ${specCx} ${specCy})"/><path data-rm="1" d="${path}" fill="none" stroke="url(#br-${uid})" stroke-width="2.1"/></g></g>`;
  function eye(side, pos, ew, eh, hidden = false) {
    const op = hidden ? ' opacity="0"' : "";
    const box = (dy) => `x="${f22(pos.cx - ew / 2)}" y="${f22(pos.cy - eh / 2 + dy)}" width="${f22(ew)}" height="${f22(eh)}" rx="${f22(Math.min(ew, eh) * ea.rxRatio)}"`;
    return `<rect data-r${side}="1" ${box(0.4)} fill="${p.eyeRecess}"${op}/><rect data-e${side}="1" ${box(0)} fill="${p.eyeFill}"${op}/><circle data-h${side}="1" cx="${f22(pos.cx - ew * 0.2)}" cy="${f22(pos.cy - eh * 0.24)}" r="${f22(Math.max(0.65, ew * (isAnime ? 0.24 : 0.18)))}" fill="${p.eyeSheen}"${op}/><circle data-h${side}2="1" cx="${f22(pos.cx + ew * 0.22)}" cy="${f22(pos.cy + eh * 0.2)}" r="${f22(Math.max(0.42, ew * 0.12))}" fill="${p.eyeSheen}" opacity="${!hidden && isAnime ? 0.82 : 0}"/>`;
  }
  const eyesMarkup = hideEyes ? "" : `<g data-layer="eyes"${isReadme ? ` class="be-${uid}"` : ""}><g data-eye="1" opacity="${useHappyArcs || useStars ? 0 : 1}">${eye("l", eL, lw, lh)}${eye("r", eR, rw, rh, winkRight)}</g><g data-arc="1" fill="none" stroke="${p.eyeFill}" stroke-linecap="round" stroke-width="${f22(Math.max(1.5, baseW * 0.34))}"><path data-arcl="1" d="${happyArcPath(eL.cx, eL.cy, lw, baseH)}" opacity="${useHappyArcs ? 1 : 0}"/><path data-arcr="1" d="${happyArcPath(eR.cx, eR.cy, rw, baseH)}" opacity="${useHappyArcs || winkRight ? 1 : 0}"/></g><g data-star="1" fill="${p.eyeFill}" opacity="${useStars ? 1 : 0}"><path data-starl="1" d="${starEyePath(eL.cx, eL.cy, lw * 0.66, lh * 0.62)}"/><path data-starr="1" d="${starEyePath(eR.cx, eR.cy, rw * 0.66, rh * 0.62)}"${winkRight ? ' opacity="0"' : ""}/></g></g>`;
  const defs = `<defs><radialGradient id="bf-${uid}" cx="${pct(lx * 32)}%" cy="${pct(ly * 32)}%" fx="${pct(lx * 42)}%" fy="${pct(ly * 42)}%" r="74%"><stop offset="0%" stop-color="${p.highlight}"/><stop offset="24%" stop-color="${p.lit}"/><stop offset="62%" stop-color="${p.mid}"/><stop offset="89%" stop-color="${p.shadow}"/><stop offset="100%" stop-color="${p.deepShadow}"/></radialGradient><radialGradient id="bs-${uid}" cx="34%" cy="23%" r="48%"><stop offset="0%" stop-color="#fff" stop-opacity="${p.specularOpacity}"/><stop offset="46%" stop-color="#fff" stop-opacity="${(p.specularOpacity * 0.24).toFixed(3)}"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></radialGradient><linearGradient id="br-${uid}" x1="16%" y1="10%" x2="84%" y2="94%"><stop offset="0%" stop-color="#fff" stop-opacity=".34"/><stop offset="48%" stop-color="#fff" stop-opacity="0"/><stop offset="100%" stop-color="${p.rim}" stop-opacity="${p.rimOpacity}"/></linearGradient>${radialPaint("hr", uid, acc.hairLit, acc.hairMid, acc.hairShadow)}${linearPaint("ht", uid, acc.hatLit, acc.hatMid, acc.hatShadow)}${linearPaint("gl", uid, acc.glassesLit, acc.glassesMid, acc.glassesShadow)}${linearPaint("nk", uid, acc.neckLit, acc.neckMid, acc.neckShadow)}${radialPaint("fl", uid, acc.flairLit, acc.flairMid, acc.flairShadow)}${linearPaint("gd", uid, "#fef08a", "#f59e0b", "#b45309", 15, 5, 85, 95, 55)}${radialPaint("pr", uid, "#fff", "#f1f5f9", "#cbd5e1", 32, 28, 72)}${linearPaint("lt", uid, "#c98448", "#8b4f24", "#522b10", 15, 5, 85, 95, 55)}${linearPaint("ln", uid, "#334155", "#141821", "#090c12", 0, 0, 100, 100, 52)}${wisdom}<clipPath id="cp-${uid}"><path data-clip="1" d="${path}"/></clipPath></defs>`;
  const groundShadow = mutedBody ? "" : `<ellipse data-layer="shadow" data-sh="1" cx="22" cy="40.6" rx="13" ry="2.2" fill="${p.groundShadow}"/>`;
  const headAttrs = `${isReadme ? ` class="bf-${uid}"` : ""}${mood === "sleepy" ? ' transform="translate(0 0.80)"' : ""}`;
  const busyDots = animated ? `<g data-dots="1" fill="${cfg.color}">${[18.4, 22, 25.6].map((cx, i) => `<circle data-dot="${i}" cx="${cx}" cy="43.8" r="1.15" opacity="0"/>`).join("")}</g>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${viewBox}" ${a11yAttrs}${dataAttrs}>${readmeStyle}${defs}${groundShadow}<g data-h="1"${headAttrs}><g data-layer="back">${parts.back}</g>${bodyMarkup}<g data-face="1"><g data-layer="flair">${parts.flair}</g>${eyesMarkup}<g data-layer="glasses">${parts.glasses}</g></g><g data-layer="topper">${parts.topper}</g><g data-layer="neck">${parts.neck}</g></g>${busyDots}</svg>`;
}
function renderEyeGlyphSvg(shape) {
  const ea = BOTLING_EYE_SHAPE_ASPECT[shape] ?? BOTLING_EYE_SHAPE_ASPECT.pill;
  const w = 4.6 * ea.w;
  const h = 7.4 * ea.h;
  const isAnime = shape === "anime";
  const pair = (draw) => draw(11) + draw(25);
  const glint = (cx, cy, r, opacity) => `<circle cx="${f22(cx)}" cy="${f22(cy)}" r="${f22(r)}" fill="var(--popover, #181b24)" opacity="${opacity}"/>`;
  const inner = shape === "happy" ? `<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2.1">${pair((x) => `<path d="${happyArcPath(x, 14.5, w * 1.05, h * 0.95)}"/>`)}</g>` : shape === "star" ? `<g fill="currentColor">${pair((x) => `<path d="${starEyePath(x, 14, w * 0.65, h * 0.62)}"/>`)}</g>` : `<g fill="currentColor">${pair((x) => `<rect x="${f22(x - w / 2)}" y="${f22(14 - h / 2)}" width="${f22(w)}" height="${f22(h)}" rx="${f22(Math.min(w, h) * ea.rxRatio)}"/>${glint(x - w * 0.2, 14 - h * 0.24, w * (isAnime ? 0.23 : 0.17), ".88")}${isAnime ? glint(x + w * 0.22, 14 + h * 0.22, w * 0.12, ".78") : ""}`)}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="34" height="26" viewBox="0 0 36 28">${inner}</svg>`;
}
var WIDE_HAIR_VB = "-3 -10 50 48";
var THUMB_VB = {
  bob: WIDE_HAIR_VB,
  pigtails: WIDE_HAIR_VB,
  ponytail: WIDE_HAIR_VB,
  "bow-hair": WIDE_HAIR_VB,
  headphones: "-2 -6 48 44",
  sparkle: "14 -2 32 28",
  "long-beard": "2 16 40 32",
  sideburns: "-2 10 48 30",
  earrings: "-2 10 48 30",
  beard: "4 16 36 27",
  goatee: "4 16 36 27"
};
var SLOT_VB = { topper: "2 -13 40 32", glasses: "5 8 34 24", neck: "2 22 40 30", flair: "4 14 36 26" };
function renderAccessoryThumbSvg(slot, itemId, cfg = {}, size = 32, idPrefix) {
  const { color, topper, topperColor, topperWisdom, flairWisdom, glassesColor, glassesTint, neckColor, flairColor } = sanitizeBotlingConfig(cfg);
  const matchHair = slot === "flair" && isFacialHair(itemId) && isHairTopper(topper) && flairColor === "auto";
  const base = sanitizeBotlingConfig({
    ...DEFAULT_BOTLING_CONFIG,
    variant: "orb",
    eyeSize: 1,
    feeling: "none",
    color,
    topperColor,
    topperWisdom,
    flairWisdom,
    glassesColor,
    glassesTint,
    neckColor,
    flairColor: matchHair ? topperColor : flairColor,
    [slot]: itemId
  });
  const packViewBox = resolvePackItem(slot, itemId)?.thumbViewBox;
  const viewBox = packViewBox ? sanitizeViewBox(packViewBox, "0 0 44 44") : THUMB_VB[itemId] ?? SLOT_VB[slot] ?? "0 0 44 44";
  return renderBotlingSvg(base, { size, viewBox, animated: false, mutedBody: true, hideEyes: true, idPrefix: idPrefix ?? `th-${slot}-${itemId}` });
}
var VARIANT_SET = new Set(BOTLING_VARIANTS);
var MOOD_SET2 = new Set(BOTLING_MOODS);
var SHY_AIM = { x: -0.78, y: -0.32 };
var f23 = (n) => n.toFixed(2);
var num = (raw, fallback) => Number.isFinite(Number(raw)) ? Number(raw) : fallback;
function applyBotlingPose(svg, st, t) {
  const data = svg.dataset;
  const v = VARIANT_SET.has(data.v ?? "") ? data.v : "pebble";
  const es = num(data.es, 0) > 0 ? Number(data.es) : 1.48;
  const esh = data.esh && data.esh in BOTLING_EYE_SHAPE_ASPECT ? data.esh : "pill";
  const mood = MOOD_SET2.has(data.mood ?? "") ? data.mood : "idle";
  const phase = num(data.phase, 0.4);
  const m = variantMetrics(v);
  const esc = botlingEyeScale(es);
  const ea = BOTLING_EYE_SHAPE_ASPECT[esh];
  const forced = st.asleep ? "sleepy" : st.startled ? "alert" : null;
  const micro = !forced && mood === "idle" ? idleMicroEmotion(t, phase) : null;
  const activeMood = forced ?? micro?.kind ?? mood;
  const moodStr = forced ? 1 : mood === "none" ? 0 : micro?.strength ?? 1;
  const mixed = typeof st.shyMix === "number";
  const shyMix = mixed ? clamp(st.shyMix, 0, 1) : st.shy ? 1 : 0;
  const ax = mixed || !st.shy ? st.ax : SHY_AIM.x;
  const ay = mixed || !st.shy ? st.ay : SHY_AIM.y;
  const blink = st.asleep ? 0.12 : st.blink * (1 - shyMix) + 0.1 * shyMix;
  const alertJitter = activeMood === "alert" ? Math.sin(t * 13.5) * 0.45 : 0;
  const curiousRoll = activeMood === "curious" ? 7.2 * moodStr : 0;
  const sleepyDrop = activeMood === "sleepy" ? 0.8 * moodStr : 0;
  const bob = Math.sin(t * 1.9 + phase) * 0.48 + sleepyDrop;
  const turn = clamp(ax * 14, -14, 14);
  const tilt = clamp(ay * 11, -11, 11);
  const roll = clamp(ax * -3.2 + curiousRoll - 6 * shyMix, -9.5, 9.5);
  const set = (sel, attrs) => {
    const el = svg.querySelector(sel);
    if (el) for (const name in attrs) el.setAttribute(name, attrs[name]);
  };
  const d = pointsToSvgPath(projectBotlingRing(sampleBotlingRing(v), turn, tilt, roll));
  for (const sel of ["[data-b]", "[data-clip]", "[data-rm]"]) set(sel, { d });
  set("[data-h]", { transform: `translate(${f23(ax * 1.2 + alertJitter)} ${f23(ay * 0.9 + bob)})` });
  set("[data-face]", { transform: `translate(${f23(ax * 1.45)} ${f23(ay * 1.05)})` });
  const spx = f23(num(data.spx, 17.1) - ax * 1.9);
  const spy = f23(num(data.spy, 13.8) - ay * 1.4);
  set("[data-sp]", { cx: spx, cy: spy, transform: `rotate(-16 ${spx} ${spy})` });
  set("[data-sh]", { rx: f23(13 - bob * 0.45) });
  const expressive = shyMix <= 0.35 && !st.asleep;
  const useHappyArcs = expressive && (esh === "happy" || activeMood === "happy" && moodStr > 0.42);
  const winkRight = expressive && activeMood === "wink" && moodStr > 0.38;
  const useStars = expressive && esh === "star" && !useHappyArcs;
  const sleepySq = activeMood === "sleepy" ? 1 - 0.44 * moodStr : 1;
  const alertScale = activeMood === "alert" ? 1.15 : 1;
  const curiousScale = activeMood === "curious" ? 1 + 0.12 * moodStr : 1;
  const baseW = m.eyeW * esc.w * ea.w * alertScale;
  const baseH = m.eyeH * esc.h * ea.h * alertScale;
  const hideEyes = useHappyArcs || useStars;
  set("[data-eye]", { opacity: hideEyes ? "0" : "1" });
  set("[data-star]", { opacity: useStars ? "1" : "0" });
  function updateEye(side, pos, scale) {
    const w = baseW * pos.sx * scale;
    const h = Math.max(0.75, baseH * pos.sy * blink * sleepySq * scale);
    const wink = side === "r" && winkRight;
    const opacity = hideEyes || wink ? "0" : "1";
    const box = (dy) => ({
      x: f23(pos.cx - w / 2),
      y: f23(pos.cy + dy - h / 2),
      width: f23(w),
      height: f23(h),
      rx: f23(Math.min(w, h) * ea.rxRatio),
      opacity
    });
    set(`[data-r${side}]`, box(0.35));
    set(`[data-e${side}]`, box(0));
    const shine = opacity === "1" && blink > 0.45;
    set(`[data-h${side}]`, { cx: f23(pos.cx - w * 0.2), cy: f23(pos.cy - h * 0.24), opacity: shine ? "1" : "0" });
    set(`[data-h${side}2]`, { cx: f23(pos.cx + w * 0.22), cy: f23(pos.cy + h * 0.2), opacity: esh === "anime" && shine ? "0.82" : "0" });
    set(`[data-arc${side}]`, { d: happyArcPath(pos.cx, pos.cy, w, baseH * pos.sy), opacity: useHappyArcs || wink ? "1" : "0" });
    if (useStars) set(`[data-star${side}]`, { d: starEyePath(pos.cx, pos.cy, w * 0.66, Math.max(1.2, h * 0.62)) });
  }
  updateEye("l", projectBotlingEye(-1, v, ax, ay, es), 1);
  updateEye("r", projectBotlingEye(1, v, ax, ay, es), curiousScale);
  const busy = mood === "think" || mood === "work";
  const spd = mood === "work" ? 5.6 : 3.6;
  svg.querySelectorAll("[data-dot]").forEach((dot, i) => {
    dot.setAttribute("opacity", busy ? f23(0.26 + 0.74 * (0.5 + 0.5 * Math.sin(t * spd - i * 1.1))) : "0");
  });
}
var entries = /* @__PURE__ */ new Set();
var visible = /* @__PURE__ */ new Set();
var pointerTrail = [];
var pointerActive = false;
var pointerLastMove = 0;
var rafId = 0;
var lastTickMs = 0;
var motion;
var observer;
var listenersBound = false;
var docHidden = false;
var wakeUntilMs = 0;
function unbindGlobalListeners() {
  if (!listenersBound || typeof window === "undefined") return;
  window.removeEventListener("pointermove", onPointerMove);
  window.removeEventListener("pointerdown", onPointerMove);
  document.removeEventListener("visibilitychange", onVisibilityChange);
  motion?.removeEventListener("change", syncClock);
  observer?.disconnect();
  observer = motion = void 0;
  visible.clear();
  listenersBound = pointerActive = false;
  pointerTrail.length = 0;
}
function onPointerMove(e) {
  const now = performance.now();
  pointerActive = true;
  pointerLastMove = now;
  pointerTrail.push({ t: now, x: e.clientX, y: e.clientY });
  while (pointerTrail.length > 48 && now - pointerTrail[0].t > 1200) pointerTrail.shift();
}
function onVisibilityChange() {
  const wasHidden = docHidden;
  docHidden = document.hidden;
  if (wasHidden && !docHidden) wakeUntilMs = performance.now() + 550;
  for (const { svg, opts, state } of entries) {
    if (!opts.sleepOnTabBlur) continue;
    state.asleep = docHidden;
    state.startled = !docHidden;
    applyBotlingPose(svg, state, performance.now() / 1e3);
  }
  syncClock();
}
function samplePointerAt(targetTime) {
  for (let i = pointerTrail.length - 1; i >= 0; i--) if (pointerTrail[i].t <= targetTime) return pointerTrail[i];
  return pointerTrail[0] ?? null;
}
function forget(entry) {
  observer?.unobserve(entry.svg);
  visible.delete(entry.svg);
  entries.delete(entry);
}
function stepAll(now) {
  rafId = 0;
  const dtMs = lastTickMs ? Math.min(60, Math.max(1, now - lastTickMs)) : 16;
  lastTickMs = now;
  const t = now / 1e3;
  const blend = pointerActive ? 1 - smoothstep((now - pointerLastMove - 2400) / 1600) : 0;
  for (const entry of entries) {
    const { svg, state, opts } = entry;
    if (!svg.isConnected) {
      forget(entry);
      continue;
    }
    if (observer && !visible.has(svg)) continue;
    const mood = svg.dataset.mood || "idle";
    const phase = Number(svg.dataset.phase) || 0.4;
    const rect = svg.getBoundingClientRect();
    const center = { cx: rect.left + rect.width / 2, cy: rect.top + rect.height / 2, radius: rect.width / 2 };
    const ambient = idleAmbientAim(t, phase);
    const explicitTarget = opts.getLookTarget?.() ?? null;
    const shyNow = opts.getShy?.() ?? false;
    let aim = ambient;
    if (shyNow) aim = SHY_AIM;
    else if (explicitTarget && rect.width > 0) aim = computeLookAtAim(center, explicitTarget);
    else if (mood === "think") aim = { x: Math.sin(t * 1.25 + phase) * 0.34, y: -0.32 + Math.sin(t * 0.8) * 0.08 };
    else if (mood === "work") aim = { x: Math.sin(t * 2.4 + phase) * 0.36, y: 0.14 + Math.sin(t * 1.6) * 0.08 };
    else if (mood === "sleepy") aim = { x: Math.sin(t * 0.35 + phase) * 0.12, y: 0.22 };
    else if (opts.interactive !== false && blend > 0.01 && rect.width > 0) {
      const sample = samplePointerAt(now - (opts.waveDelayMs ?? 0));
      if (sample) {
        const stepped = stepPointerGaze({
          dx: sample.x - center.cx,
          dy: sample.y - center.cy,
          radius: center.radius,
          prevX: state.ax,
          prevY: state.ay,
          dtMs,
          gain: blend
        });
        aim = { x: ambient.x * (1 - blend) + stepped.tx, y: ambient.y * (1 - blend) + stepped.ty };
      }
    }
    const k = 1 - Math.exp(-dtMs / 85);
    state.ax += (aim.x - state.ax) * k;
    state.ay += (aim.y - state.ay) * k;
    state.blink = blinkOpenness(t, phase);
    state.shy = shyNow;
    const curShy = typeof state.shyMix === "number" ? state.shyMix : shyNow ? 1 : 0;
    state.shyMix = curShy + ((shyNow ? 1 : 0) - curShy) * (1 - Math.exp(-dtMs / 75));
    state.asleep = Boolean(opts.sleepOnTabBlur && docHidden);
    state.startled = Boolean(opts.sleepOnTabBlur && !docHidden && now < wakeUntilMs);
    applyBotlingPose(svg, state, t);
  }
  syncClock();
}
function syncClock() {
  const awake = entries.size > 0 && !docHidden && !motion?.matches && (!observer || visible.size > 0);
  if (awake) {
    rafId ||= requestAnimationFrame(stepAll);
    return;
  }
  if (rafId) cancelAnimationFrame(rafId);
  rafId = lastTickMs = 0;
  if (!entries.size) unbindGlobalListeners();
}
function mountBotlingSvg(svg, opts = {}) {
  if (typeof window === "undefined") return () => {
  };
  if (!listenersBound) {
    docHidden = typeof document !== "undefined" ? document.hidden : false;
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    motion?.addEventListener("change", syncClock);
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver((records) => {
        for (const { target, isIntersecting } of records) {
          if (isIntersecting && target.isConnected) visible.add(target);
          else visible.delete(target);
        }
        syncClock();
      });
    }
    listenersBound = true;
  }
  const state = opts.poseState ?? { ax: 0, ay: 0, blink: 1 };
  state.shy = opts.getShy?.() ?? false;
  if (typeof state.shyMix !== "number") state.shyMix = state.shy ? 1 : 0;
  if (state.shy && state.ax === 0 && state.ay === 0) {
    state.ax = SHY_AIM.x;
    state.ay = SHY_AIM.y;
  }
  const entry = { svg, state, opts };
  entries.add(entry);
  applyBotlingPose(svg, state, performance.now() / 1e3);
  observer?.observe(svg);
  syncClock();
  return () => {
    forget(entry);
    syncClock();
  };
}

// src/dna.ts
var legacyEyes = { sm: 0.78, md: 1, lg: 1.24, xl: 1.48 };
function seeded(name) {
  return ["default", "hermes"].includes(name.trim().toLowerCase()) ? { ...DEFAULT_BOTLING_CONFIG, variant: "squircle" } : botlingFromSeed(name);
}
function readShape(shape, name = "agent", color) {
  if (!shape) return null;
  if (shape.startsWith("botlings:")) {
    const dna2 = shape.slice("botlings:".length);
    return dna2.startsWith("v1:") ? parseBotlingDna(dna2) : null;
  }
  if (shape.startsWith("v1:")) return parseBotlingDna(shape);
  if (shape === "botling" || shape === "grokbot") return seeded(name);
  if (!/^(botling|grokbot):/.test(shape)) return null;
  const fallback = seeded(name);
  const [prefix, variant, finish, options = ""] = shape.split(":");
  if (prefix === "botling" && shape.startsWith("botling:v1:")) return parseBotlingDna(shape.slice(8));
  const finishColor = normalizeHex(finish) ?? (finish && /^hsla?\(/i.test(finish) ? finish : null);
  const legacyColor = finishColor ?? color;
  if (!variant) return null;
  const bodyColor = legacyColor ? rgbToHex(parseCssColor(legacyColor)) : fallback.color;
  const tokens = ["c=" + bodyColor.slice(1)];
  if (prefix === "grokbot") {
    tokens.push("e=1");
  }
  for (const token of options.split(/,(?=[a-z]+=)/)) {
    const [key, value] = token.split("=");
    if (!value || !key) {
      continue;
    }
    if (key === "e" && Object.hasOwn(legacyEyes, value)) {
      tokens.push("e=" + legacyEyes[value]);
    } else if (key === "hc") {
      tokens.push("tc=" + (value === "blonde" ? "gold" : value));
    } else if (key === "c" && !normalizeHex(value)) {
      tokens.push("c=" + rgbToHex(parseCssColor(value)).slice(1));
    } else {
      tokens.push(token);
    }
  }
  const dna = [
    "v1",
    variant || fallback.variant,
    finish === "chrome" ? "gloss" : finishColor ? "clay" : finish || "clay",
    tokens.join(",")
  ].join(":");
  return parseBotlingDna(dna);
}
function matchesShape(shape) {
  return readShape(shape) !== null;
}
function editorDna(shape, name, color) {
  return encodeBotlingDna(readShape(shape, name, color) ?? seeded(name));
}
function writeShape(dna) {
  const config = parseBotlingDna(dna);
  if (!config) throw new Error("Invalid Botling DNA.");
  return "botlings:" + encodeBotlingDna(config);
}
async function renderBotlingPng(shape, name = "agent", color) {
  const dna = readShape(shape, name, color);
  if (!dna) throw new Error("Invalid Botling shape.");
  const size = 160;
  const svg = renderBotlingSvg(dna, { size, animated: false });
  const image = new Image();
  image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Portrait canvas is unavailable.");
  }
  context.drawImage(image, 0, 0, size, size);
  return canvas.toDataURL("image/png");
}

// node_modules/@botlings/react/dist/index.js
import { useEffect, useId, useLayoutEffect, useMemo, useRef } from "react";
import { jsx as jsx2 } from "react/jsx-runtime";
import { useCallback, useEffect as useEffect2, useMemo as useMemo2, useRef as useRef2, useState } from "react";

// node_modules/@botlings/react/node_modules/lucide-react/dist/esm/createLucideIcon.js
import { forwardRef as forwardRef2, createElement as createElement2 } from "react";

// node_modules/@botlings/react/node_modules/lucide-react/dist/esm/shared/src/utils.js
var toKebabCase = (string) => string.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
var mergeClasses = (...classes) => classes.filter((className, index, array) => {
  return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
}).join(" ").trim();

// node_modules/@botlings/react/node_modules/lucide-react/dist/esm/Icon.js
import { forwardRef, createElement } from "react";

// node_modules/@botlings/react/node_modules/lucide-react/dist/esm/defaultAttributes.js
var defaultAttributes = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};

// node_modules/@botlings/react/node_modules/lucide-react/dist/esm/Icon.js
var Icon = forwardRef(
  ({
    color = "currentColor",
    size = 24,
    strokeWidth = 2,
    absoluteStrokeWidth,
    className = "",
    children,
    iconNode,
    ...rest
  }, ref) => {
    return createElement(
      "svg",
      {
        ref,
        ...defaultAttributes,
        width: size,
        height: size,
        stroke: color,
        strokeWidth: absoluteStrokeWidth ? Number(strokeWidth) * 24 / Number(size) : strokeWidth,
        className: mergeClasses("lucide", className),
        ...rest
      },
      [
        ...iconNode.map(([tag, attrs]) => createElement(tag, attrs)),
        ...Array.isArray(children) ? children : [children]
      ]
    );
  }
);

// node_modules/@botlings/react/node_modules/lucide-react/dist/esm/createLucideIcon.js
var createLucideIcon = (iconName, iconNode) => {
  const Component = forwardRef2(
    ({ className, ...props }, ref) => createElement2(Icon, {
      ref,
      iconNode,
      className: mergeClasses(`lucide-${toKebabCase(iconName)}`, className),
      ...props
    })
  );
  Component.displayName = `${iconName}`;
  return Component;
};

// node_modules/@botlings/react/node_modules/lucide-react/dist/esm/icons/dices.js
var __iconNode = [
  ["rect", { width: "12", height: "12", x: "2", y: "10", rx: "2", ry: "2", key: "6agr2n" }],
  [
    "path",
    { d: "m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6", key: "1o487t" }
  ],
  ["path", { d: "M6 18h.01", key: "uhywen" }],
  ["path", { d: "M10 14h.01", key: "ssrbsk" }],
  ["path", { d: "M15 6h.01", key: "cblpky" }],
  ["path", { d: "M18 9h.01", key: "2061c0" }]
];
var Dices = createLucideIcon("Dices", __iconNode);

// node_modules/@botlings/react/node_modules/lucide-react/dist/esm/icons/ellipsis.js
var __iconNode2 = [
  ["circle", { cx: "12", cy: "12", r: "1", key: "41hilf" }],
  ["circle", { cx: "19", cy: "12", r: "1", key: "1wjl8i" }],
  ["circle", { cx: "5", cy: "12", r: "1", key: "1pcz8c" }]
];
var Ellipsis = createLucideIcon("Ellipsis", __iconNode2);

// node_modules/@botlings/react/node_modules/lucide-react/dist/esm/icons/lock-open.js
var __iconNode3 = [
  ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
  ["path", { d: "M7 11V7a5 5 0 0 1 9.9-1", key: "1mm8w8" }]
];
var LockOpen = createLucideIcon("LockOpen", __iconNode3);

// node_modules/@botlings/react/node_modules/lucide-react/dist/esm/icons/lock.js
var __iconNode4 = [
  ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
  ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4", key: "fwvmzm" }]
];
var Lock = createLucideIcon("Lock", __iconNode4);

// node_modules/@botlings/react/node_modules/lucide-react/dist/esm/icons/undo-2.js
var __iconNode5 = [
  ["path", { d: "M9 14 4 9l5-5", key: "102s5s" }],
  ["path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11", key: "f3b9sd" }]
];
var Undo2 = createLucideIcon("Undo2", __iconNode5);

// node_modules/@botlings/react/dist/index.js
import { Fragment, jsx as jsx22, jsxs as jsxs2 } from "react/jsx-runtime";
var useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
function useSvgId(prefix) {
  const id = useId();
  return useMemo(() => prefix + id.replace(/[^A-Za-z0-9_-]/g, ""), [prefix, id]);
}
function lookPoint(target) {
  if (!target) return null;
  const isElement = typeof Element !== "undefined" && target instanceof Element;
  if (!isElement && "x" in target && "y" in target && typeof target.x === "number" && typeof target.y === "number") return target;
  const el = "current" in target ? target.current : isElement ? target : null;
  const r = el?.getBoundingClientRect();
  return r && (r.width > 0 || r.height > 0) ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
}
function Botling({
  dna,
  seed = "botling",
  config,
  size = 64,
  mood,
  animated = true,
  lookAt = null,
  shy = false,
  sleepOnTabBlur = false,
  waveDelayMs = 0,
  lightX,
  lightY,
  exploded = false,
  className,
  style,
  title
}) {
  const hostRef = useRef(null);
  const poseRef = useRef({ ax: 0, ay: 0, blink: 1 });
  const idPrefix = useSvgId("br");
  const lookAtRef = useRef(lookAt);
  const shyRef = useRef(shy);
  lookAtRef.current = lookAt;
  shyRef.current = shy;
  const input = config ?? dna ?? seed;
  const canonicalKey = useMemo(() => encodeBotlingDna(resolveBotlingInput(input)), [input]);
  const phase = useRef(null);
  phase.current ??= botPhaseOffset(typeof input === "string" ? input : canonicalKey);
  const svgMarkup = useMemo(
    () => renderBotlingSvg(canonicalKey, { size, mood, animated, phase: phase.current, lightX, lightY, idPrefix, ariaLabel: title }),
    [canonicalKey, size, mood, animated, lightX, lightY, idPrefix, title]
  );
  const innerHtml = useMemo(() => ({ __html: svgMarkup }), [svgMarkup]);
  useIsomorphicLayoutEffect(() => {
    const svg = hostRef.current?.querySelector("svg[data-bot]");
    if (!svg || !animated) return;
    return mountBotlingSvg(svg, {
      waveDelayMs,
      sleepOnTabBlur,
      poseState: poseRef.current,
      getShy: () => shyRef.current,
      getLookTarget: () => lookPoint(lookAtRef.current)
    });
  }, [svgMarkup, animated, waveDelayMs, sleepOnTabBlur]);
  return /* @__PURE__ */ jsx2(
    "span",
    {
      ref: hostRef,
      title,
      className: ["botling-host", exploded ? "botling-exploded" : "", className].filter(Boolean).join(" "),
      style: { display: "inline-flex", alignItems: "center", justifyContent: "center", lineHeight: 0, verticalAlign: "middle", ...style },
      dangerouslySetInnerHTML: innerHtml
    }
  );
}
var TABS = [
  ["body", "Body"],
  ["eyes", "Eyes"],
  ["head", "Head"],
  ["face", "Face"],
  ["neck", "Neck"]
];
var BACKDROPS = [
  ["soft", "Soft studio"],
  ["light", "Light"],
  ["dark", "Dark"],
  ["checker", "Transparent grid"]
];
var FEELING_OPTIONS = [
  { id: "auto", label: "Lively", tip: "Subtle blinks & occasional idle moods" },
  { id: "none", label: "Calm", tip: "Pointer tracking & blinks only" },
  { id: "wink", label: "Wink", tip: "Playful wink" },
  { id: "curious", label: "Curious", tip: "Head tilt & widened eye" },
  { id: "sleepy", label: "Sleepy", tip: "Half-lidded relaxed gaze" }
];
var SLOT_POP_TITLES = {
  body: "Body color",
  topper: "Hair & hat color",
  glasses: "Glasses color",
  neck: "Neck & gear color",
  flair: "Flair color"
};
var LOCK_FIELDS = {
  body: ["variant", "finish", "color"],
  eyes: ["eyeSize", "eyeShape", "feeling"],
  head: ["topper", "topperColor", "topperWisdom", "topperScale"],
  face: ["glasses", "glassesColor", "glassesScale", "glassesTint", "flair", "flairColor", "flairWisdom", "flairScale"],
  neck: ["neck", "neckColor", "neckScale"]
};
var STUDIO_DEFAULT = {
  ...DEFAULT_BOTLING_CONFIG,
  eyeShape: "round",
  topper: "bow-hair",
  topperColor: "espresso",
  glasses: "cat",
  glassesColor: "rose",
  neck: "pearls",
  flair: "earrings"
};
var checkColor = (hex) => relativeLuminance(parseCssColor(hex)) < 0.32 ? "#ffffff" : "#141720";
var pickCuteName = (cur) => {
  const pool = CUTE_BOTLING_NAMES.filter((n) => n.toLowerCase() !== cur.trim().toLowerCase());
  return pool[Math.floor(Math.random() * pool.length)] ?? "Mochi";
};
function useToast() {
  const [toast, setToast] = useState("");
  const flash = useCallback((msg) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => prev === msg ? "" : prev), 1600);
  }, []);
  return [toast, flash, setToast];
}
function SegControl({
  options,
  value,
  onSelect,
  disabled,
  ariaLabel,
  style
}) {
  return /* @__PURE__ */ jsx22("div", { className: "bs-seg", role: ariaLabel ? "group" : void 0, "aria-label": ariaLabel, style, children: options.map(([id, lbl]) => /* @__PURE__ */ jsx22(
    "button",
    {
      type: "button",
      disabled,
      className: `bs-seg-btn${value === id ? " active" : ""}`,
      onClick: () => onSelect(id),
      children: lbl
    },
    id
  )) });
}
function TileGrid({
  cols,
  items,
  activeId,
  onSelect
}) {
  return /* @__PURE__ */ jsx22("div", { className: `bs-tiles cols-${cols}`, children: items.map((item) => /* @__PURE__ */ jsxs2(
    "button",
    {
      type: "button",
      className: `bs-tile${activeId === item.id ? " active" : ""}`,
      onClick: () => onSelect(item.id),
      children: [
        item.svg ? /* @__PURE__ */ jsx22("span", { dangerouslySetInnerHTML: { __html: item.svg } }) : /* @__PURE__ */ jsx22("span", { className: "bs-none-glyph", children: "\u2205" }),
        /* @__PURE__ */ jsx22("span", { className: "bs-tile-lbl", children: item.label })
      ]
    },
    item.id || "none"
  )) });
}
function BotlingDnaBar({
  dna,
  config,
  name = "",
  onDnaChange,
  extraExportActions,
  toast: externalToast = "",
  className
}) {
  const [dnaDraft, setDnaDraft] = useState("");
  const [dnaFocused, setDnaFocused] = useState(false);
  const [localToast, flashToast, setLocalToast] = useToast();
  const barUid = useSvgId("db");
  const resolvedConfig = useMemo2(() => config ?? resolveBotlingInput(dna), [config, dna]);
  const displayDna = dna || encodeBotlingDna(resolvedConfig);
  const staticExportSvg = useMemo2(
    () => renderBotlingSvg(resolvedConfig, { size: 256, animated: false, idPrefix: `${barUid}-exp` }),
    [resolvedConfig, barUid]
  );
  useEffect2(() => {
    if (externalToast) setLocalToast("");
  }, [externalToast, setLocalToast]);
  const copyText = useCallback(
    async (text, okMsg) => {
      try {
        if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(text);
        flashToast(okMsg);
      } catch {
        flashToast("Copy failed \u2014 copy manually");
      }
    },
    [flashToast]
  );
  const shownToast = localToast || externalToast;
  return /* @__PURE__ */ jsxs2("div", { className: ["bs-dna-bar", className].filter(Boolean).join(" "), children: [
    /* @__PURE__ */ jsx22("span", { className: "bs-dna-tag", children: "DNA" }),
    /* @__PURE__ */ jsx22(
      "input",
      {
        className: "bs-dna-input",
        "aria-label": "Botling DNA string",
        value: dnaFocused ? dnaDraft : displayDna,
        onFocus: () => {
          setDnaFocused(true);
          setDnaDraft(displayDna);
        },
        onChange: (e) => setDnaDraft(e.target.value),
        onBlur: () => {
          setDnaFocused(false);
          if (dnaDraft.trim() === displayDna) return;
          const parsed = parseBotlingDna(dnaDraft);
          if (parsed) {
            onDnaChange?.(encodeBotlingDna(parsed), parsed);
            flashToast("Loaded Botling DNA");
          }
        },
        onKeyDown: (e) => {
          if (e.key === "Enter") e.target.blur();
        }
      }
    ),
    /* @__PURE__ */ jsx22("button", { type: "button", className: "bs-btn", onClick: () => void copyText(displayDna, "Copied Botling DNA!"), children: "Copy DNA" }),
    /* @__PURE__ */ jsx22("button", { type: "button", className: "bs-btn primary", onClick: () => void copyText(staticExportSvg, "Copied standalone SVG!"), children: "Copy SVG" }),
    extraExportActions?.({ dna: displayDna, config: resolvedConfig, name, svg: staticExportSvg }),
    shownToast && /* @__PURE__ */ jsx22("span", { role: "status", "aria-live": "polite", style: { fontSize: 11, color: "#60a5fa", fontWeight: 600 }, children: shownToast })
  ] });
}
function SizeSlider({
  steps,
  value,
  defaultIdx,
  tags,
  disabled,
  ariaLabel,
  onCommitStart,
  onChange
}) {
  const idx = nearestStepIndex(value, steps);
  const fmt = (i) => tags ? tags[i] : `${Math.round(steps[i] * 100)}%`;
  const pushedRef = useRef2(false);
  return /* @__PURE__ */ jsxs2("div", { className: "bs-slider", children: [
    /* @__PURE__ */ jsx22("span", { className: "bs-slider-end", children: fmt(0) }),
    /* @__PURE__ */ jsxs2("div", { className: "bs-slider-track-wrap", children: [
      /* @__PURE__ */ jsx22("div", { className: "bs-slider-track", children: /* @__PURE__ */ jsx22("div", { className: "bs-slider-fill", style: { width: `${idx / Math.max(1, steps.length - 1) * 100}%` } }) }),
      /* @__PURE__ */ jsx22(
        "input",
        {
          type: "range",
          className: "bs-slider-range",
          min: 0,
          max: steps.length - 1,
          step: 1,
          value: idx,
          disabled,
          "aria-label": ariaLabel,
          onPointerDown: () => {
            pushedRef.current = false;
          },
          onChange: (e) => {
            if (!pushedRef.current) {
              onCommitStart();
              pushedRef.current = true;
            }
            onChange(steps[Number(e.target.value)] ?? steps[defaultIdx]);
          }
        }
      )
    ] }),
    /* @__PURE__ */ jsx22("span", { className: "bs-slider-end", children: fmt(steps.length - 1) }),
    /* @__PURE__ */ jsx22(
      "button",
      {
        type: "button",
        className: `bs-slider-badge${idx !== defaultIdx ? " modified" : ""}`,
        disabled,
        title: `Chosen size (click to reset to ${fmt(defaultIdx)})`,
        onClick: () => {
          if (idx !== defaultIdx) {
            onCommitStart();
            onChange(steps[defaultIdx]);
          }
        },
        children: fmt(idx)
      }
    )
  ] });
}
function BotlingStudio({
  value,
  defaultValue,
  name: controlledName,
  defaultName = "Poppy",
  onChange,
  onNameChange,
  showDnaBar = true,
  stageSize = 436,
  showNameInput = true,
  extraExportActions,
  footerSlot,
  exploded = false,
  lightX,
  lightY,
  className
}) {
  const initialConfig = useMemo2(() => parseBotlingDna(value ?? defaultValue) ?? STUDIO_DEFAULT, []);
  const [config, setConfig] = useState(initialConfig);
  const [internalName, setInternalName] = useState(defaultName);
  const name = controlledName !== void 0 ? controlledName : internalName;
  const setName = (next) => {
    if (controlledName === void 0) setInternalName(next);
    onNameChange?.(next);
  };
  const [tab, setTab] = useState("body");
  const [headFilter, setHeadFilter] = useState("all");
  const [backdrop, setBackdrop] = useState("soft");
  const [locks, setLocks] = useState({ body: false, eyes: false, head: false, face: false, neck: false });
  const [openMenu, setOpenMenu] = useState(false);
  const [openColorSlot, setOpenColorSlot] = useState(null);
  const [undoStack, setUndoStack] = useState([]);
  const [toast, flashToast] = useToast();
  const [hexDraft, setHexDraft] = useState("");
  const [hexFocused, setHexFocused] = useState(false);
  const studioUid = useSvgId("st");
  const rootRef = useRef2(null);
  const configRef = useRef2(config);
  const undoStackRef = useRef2(undoStack);
  configRef.current = config;
  undoStackRef.current = undoStack;
  const rememberedRef = useRef2({
    topper: { color: initialConfig.topperColor, scale: initialConfig.topperScale },
    glasses: { color: initialConfig.glassesColor, scale: initialConfig.glassesScale },
    neck: { color: initialConfig.neckColor, scale: initialConfig.neckScale },
    flair: { color: initialConfig.flairColor, scale: initialConfig.flairScale }
  });
  useEffect2(() => {
    const parsed = value ? parseBotlingDna(value) : null;
    if (parsed) {
      configRef.current = parsed;
      setConfig(parsed);
    }
  }, [value]);
  const dna = useMemo2(() => encodeBotlingDna(config), [config]);
  const pushUndo = useCallback(() => {
    const next = [...undoStackRef.current.slice(-29), configRef.current];
    undoStackRef.current = next;
    setUndoStack(next);
  }, []);
  const updateConfig = useCallback(
    (updater) => {
      const next = updater(configRef.current);
      configRef.current = next;
      setConfig(next);
      onChange?.(encodeBotlingDna(next), next);
    },
    [onChange]
  );
  const commit = useCallback(
    (updater) => {
      pushUndo();
      updateConfig(updater);
    },
    [pushUndo, updateConfig]
  );
  const handleUndo = useCallback(() => {
    const cur = undoStackRef.current;
    if (!cur.length) return;
    const last = cur[cur.length - 1];
    undoStackRef.current = cur.slice(0, -1);
    setUndoStack(undoStackRef.current);
    configRef.current = last;
    setConfig(last);
    onChange?.(encodeBotlingDna(last), last);
    flashToast("Undid last change");
  }, [onChange, flashToast]);
  useEffect2(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        if (openColorSlot) setOpenColorSlot(null);
        else if (openMenu) setOpenMenu(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        const active = document.activeElement;
        if (["INPUT", "TEXTAREA", "SELECT"].includes(active?.tagName ?? "") || active?.isContentEditable) return;
        if (active && active !== document.body && rootRef.current && !rootRef.current.contains(active)) return;
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openColorSlot, openMenu, handleUndo]);
  const colorsOnBot = useMemo2(() => {
    const out = [];
    const push = (hex, label) => {
      const h = normalizeHex(hex);
      if (h && !out.some((x) => x.hex === h)) out.push({ hex: h, label });
    };
    push(config.color, "Body");
    for (const [slot, lbl] of [["topper", "Head"], ["glasses", "Glasses"], ["neck", "Neck"], ["flair", "Flair"]]) {
      if (config[slot]) push(itemColorHex(config[`${slot}Color`]) ?? autoColorForSlot(slot, config.color, config), lbl);
    }
    return out;
  }, [config]);
  const selectSlotItem = (slot, itemId) => {
    if (config[slot] === itemId) return;
    commit((prev) => {
      const ck = `${slot}Color`;
      const sk = `${slot}Scale`;
      if (!itemId) {
        rememberedRef.current[slot] = { color: prev[ck], scale: prev[sk] };
        return { ...prev, [slot]: "" };
      }
      const restored = !prev[slot] ? rememberedRef.current[slot] : null;
      return { ...prev, [slot]: itemId, ...restored ? { [ck]: restored.color, [sk]: restored.scale } : {} };
    });
  };
  const randomize = () => {
    const rand = randomBotlingConfig();
    commit((prev) => {
      const next = { ...prev };
      for (const [tabId] of TABS) {
        if (!locks[tabId]) {
          for (const k of LOCK_FIELDS[tabId]) next[k] = rand[k];
        }
      }
      return next;
    });
  };
  const renderColorControl = (slot, disabled = false, compact = false) => {
    const isBody = slot === "body";
    const rawColor = isBody ? config.color : config[`${slot}Color`];
    const isAuto2 = !isBody && (!rawColor || rawColor === "auto");
    const autoHex = isBody ? config.color : autoColorForSlot(slot, config.color, config);
    const resolvedHex = isBody ? config.color : itemColorHex(rawColor) ?? autoHex;
    const isOpen = openColorSlot === slot;
    const setSlotColor = (nextVal) => commit((prev) => {
      if (isBody) return { ...prev, color: nextVal };
      rememberedRef.current[slot].color = nextVal;
      return { ...prev, [`${slot}Color`]: nextVal };
    });
    const swatch = (hex, title, val) => {
      const active = !isAuto2 && normalizeHex(resolvedHex) === hex.toLowerCase();
      return /* @__PURE__ */ jsx22(
        "button",
        {
          type: "button",
          className: `bs-swatch${active ? " active" : ""}`,
          style: { background: hex, color: checkColor(hex) },
          title,
          onClick: () => setSlotColor(val),
          children: active ? "\u2713" : ""
        },
        hex
      );
    };
    return /* @__PURE__ */ jsxs2("div", { className: "bs-color-wrap", onClick: (e) => e.stopPropagation(), children: [
      /* @__PURE__ */ jsxs2(
        "button",
        {
          type: "button",
          className: "bs-color-chip",
          disabled,
          onClick: () => {
            setOpenMenu(false);
            setOpenColorSlot(isOpen ? null : slot);
          },
          children: [
            /* @__PURE__ */ jsx22("span", { className: `bs-chip-dot${isAuto2 ? " is-auto" : ""}`, style: { background: resolvedHex } }),
            !compact && /* @__PURE__ */ jsx22("span", { children: isBody ? labelForBodyColor(config.color) : labelForItemColor(rawColor) }),
            /* @__PURE__ */ jsx22("span", { style: { fontSize: 9, opacity: 0.65 }, children: "\u25BE" })
          ]
        }
      ),
      isOpen && /* @__PURE__ */ jsxs2("div", { className: "bs-popover", children: [
        /* @__PURE__ */ jsxs2("div", { className: "bs-pop-head", children: [
          /* @__PURE__ */ jsx22("span", { children: SLOT_POP_TITLES[slot] }),
          /* @__PURE__ */ jsx22("button", { type: "button", className: "bs-btn", style: { padding: "2px 7px", fontSize: 11 }, onClick: () => setOpenColorSlot(null), children: "Done" })
        ] }),
        !isBody && /* @__PURE__ */ jsxs2("button", { type: "button", className: `bs-pop-auto${isAuto2 ? " active" : ""}`, onClick: () => setSlotColor("auto"), children: [
          /* @__PURE__ */ jsx22("span", { className: "bs-chip-dot is-auto", style: { background: autoHex } }),
          /* @__PURE__ */ jsx22("span", { style: { flex: 1, fontSize: 11.5, fontWeight: 600 }, children: "Auto" }),
          isAuto2 && /* @__PURE__ */ jsx22("span", { children: "\u2713" })
        ] }),
        colorsOnBot.length > 0 && /* @__PURE__ */ jsxs2("div", { children: [
          /* @__PURE__ */ jsx22("div", { className: "bs-pop-sec-lbl", children: "On this bot" }),
          /* @__PURE__ */ jsx22("div", { className: "bs-swatches-inline", children: colorsOnBot.map((e) => swatch(e.hex, `${e.label} (${e.hex.toUpperCase()})`, isBody ? e.hex : canonicalItemColor(e.hex))) })
        ] }),
        /* @__PURE__ */ jsxs2("div", { children: [
          /* @__PURE__ */ jsx22("div", { className: "bs-pop-sec-lbl", children: "Presets" }),
          /* @__PURE__ */ jsx22("div", { className: `bs-swatches ${isBody ? "cols-6" : "cols-5"}`, children: (isBody ? BODY_PRESETS : ITEM_PRESETS).map(
            (pr) => swatch(pr.hex, pr.name, isBody ? pr.hex : pr.id ?? pr.hex)
          ) })
        ] }),
        /* @__PURE__ */ jsxs2("div", { children: [
          /* @__PURE__ */ jsx22("div", { className: "bs-pop-sec-lbl", children: "Custom color" }),
          /* @__PURE__ */ jsxs2("div", { className: "bs-hex-row", children: [
            /* @__PURE__ */ jsx22(
              "input",
              {
                type: "color",
                className: "bs-color-well",
                "aria-label": "Custom color picker",
                value: resolvedHex,
                onChange: (e) => setSlotColor(isBody ? e.target.value : canonicalItemColor(e.target.value))
              }
            ),
            /* @__PURE__ */ jsx22(
              "input",
              {
                type: "text",
                className: "bs-hex-input",
                "aria-label": "Custom hex color",
                value: hexFocused ? hexDraft : resolvedHex.toUpperCase(),
                maxLength: 7,
                onFocus: () => {
                  setHexFocused(true);
                  setHexDraft(resolvedHex.toUpperCase());
                },
                onBlur: () => setHexFocused(false),
                onChange: (e) => {
                  setHexDraft(e.target.value);
                  if (/^#?[0-9a-fA-F]{6}$/.test(e.target.value.trim())) {
                    const p = normalizeHex(e.target.value);
                    if (p) setSlotColor(isBody ? p : canonicalItemColor(p));
                  }
                }
              }
            )
          ] })
        ] })
      ] })
    ] });
  };
  const slotThumbCfg = useMemo2(
    () => ({
      color: config.color,
      topper: config.topper,
      topperColor: config.topperColor,
      topperWisdom: config.topperWisdom,
      flairWisdom: config.flairWisdom,
      glassesColor: config.glassesColor,
      glassesTint: config.glassesTint,
      neckColor: config.neckColor,
      flairColor: config.flairColor
    }),
    [
      config.color,
      config.topper,
      config.topperWisdom,
      config.flairWisdom,
      config.topperColor,
      config.glassesColor,
      config.glassesTint,
      config.neckColor,
      config.flairColor
    ]
  );
  const bodyItems = useMemo2(
    () => BOTLING_VARIANTS.map((v) => ({
      id: v,
      label: BOTLING_VARIANT_LABELS[v],
      svg: renderBotlingSvg(
        { variant: v, finish: config.finish, color: config.color, eyeSize: BOTLING_EYE_SIZE_DEFAULT, eyeShape: "pill", feeling: "none" },
        { size: 32, viewBox: "0 0 44 44", animated: false, idPrefix: `${studioUid}-body-${v}` }
      )
    })),
    [config.finish, config.color, studioUid]
  );
  const renderSlotSection = (slot, title, baseIds, labels, cols, prefix, filterBar, extraControl, overrideItems) => {
    const packItems = getPackItemsForSlot(slot);
    const activeLabel = labels[config[slot]] ?? packItems.find((p) => p.token === config[slot])?.item.label ?? "None";
    const equipped = Boolean(config[slot]);
    const scaleKey = `${slot}Scale`;
    const wisdomKey = slot === "topper" ? "topperWisdom" : slot === "flair" ? "flairWisdom" : null;
    const hasHair = slot === "topper" ? isHairTopper(config.topper) : isFacialHair(config.flair);
    const list = overrideItems ?? [
      { id: "", label: "None" },
      ...baseIds.map((id) => ({ id, label: labels[id] })),
      ...packItems.map((p) => ({ id: p.token, label: p.item.label }))
    ];
    return /* @__PURE__ */ jsxs2(Fragment, { children: [
      /* @__PURE__ */ jsxs2("div", { className: "bs-slot-hdr", children: [
        /* @__PURE__ */ jsxs2("div", { className: "bs-slot-title-wrap", children: [
          /* @__PURE__ */ jsx22("span", { className: "bs-slot-title", children: title }),
          /* @__PURE__ */ jsxs2("span", { className: "bs-slot-active", children: [
            "\xB7 ",
            activeLabel
          ] })
        ] }),
        /* @__PURE__ */ jsxs2("div", { className: `bs-slot-controls${equipped ? "" : " disabled"}`, children: [
          extraControl,
          renderColorControl(slot, !equipped, true),
          wisdomKey && /* @__PURE__ */ jsx22(
            "button",
            {
              type: "button",
              className: "bs-wisdom",
              disabled: !hasHair,
              "aria-pressed": hasHair && config[wisdomKey],
              onClick: () => commit((p) => ({ ...p, [wisdomKey]: !p[wisdomKey] })),
              children: "Wisdom"
            }
          ),
          /* @__PURE__ */ jsx22(
            SizeSlider,
            {
              steps: BOTLING_ITEM_SCALE_STEPS,
              value: config[scaleKey],
              defaultIdx: BOTLING_ITEM_SCALE_DEFAULT_IDX,
              disabled: !equipped,
              ariaLabel: `${title} size`,
              onCommitStart: pushUndo,
              onChange: (v) => {
                rememberedRef.current[slot].scale = v;
                updateConfig((p) => ({ ...p, [scaleKey]: v }));
              }
            }
          )
        ] })
      ] }),
      filterBar,
      /* @__PURE__ */ jsx22(
        TileGrid,
        {
          cols,
          activeId: config[slot],
          onSelect: (id) => selectSlotItem(slot, id),
          items: list.map((i) => ({
            ...i,
            svg: i.id ? renderAccessoryThumbSvg(slot, i.id, slotThumbCfg, 32, `${studioUid}-${prefix}-${i.id}`) : void 0
          }))
        }
      )
    ] });
  };
  const packToppers = getPackItemsForSlot("topper");
  const headBase = headFilter === "hair" ? BOTLING_HAIR_TOPPERS : headFilter === "hats" ? BOTLING_HAT_TOPPERS : BOTLING_TOPPERS;
  const headPack = headFilter === "all" ? packToppers : packToppers.filter((p) => headFilter === "hair" === (p.item.category === "hair"));
  const headItems = [
    { id: "", label: "None" },
    ...headBase.map((id) => ({ id, label: BOTLING_TOPPER_LABELS[id] })),
    ...headPack.map((p) => ({ id: p.token, label: p.item.label }))
  ];
  const effectiveTint = config.glassesTint === "auto" ? config.glasses === "shades" ? "sun" : "clear" : config.glassesTint;
  return /* @__PURE__ */ jsxs2(
    "div",
    {
      ref: rootRef,
      className: ["botling-studio", className].filter(Boolean).join(" "),
      onClick: () => {
        if (openColorSlot) setOpenColorSlot(null);
        if (openMenu) setOpenMenu(false);
      },
      children: [
        /* @__PURE__ */ jsxs2("div", { className: "bs-grid", children: [
          /* @__PURE__ */ jsx22("div", { className: "bs-rail", children: TABS.map(([id, lbl]) => /* @__PURE__ */ jsxs2("div", { className: "bs-rail-row", children: [
            /* @__PURE__ */ jsx22(
              "button",
              {
                type: "button",
                className: `bs-rail-btn${tab === id ? " active" : ""}`,
                onClick: () => {
                  setOpenColorSlot(null);
                  setTab(id);
                },
                children: lbl
              }
            ),
            /* @__PURE__ */ jsx22(
              "button",
              {
                type: "button",
                className: `bs-lock-btn${locks[id] ? " locked" : ""}`,
                "aria-pressed": locks[id],
                "aria-label": locks[id] ? `Unlock ${lbl}` : `Lock ${lbl} during Randomize`,
                title: locks[id] ? `Unlock ${lbl}` : `Lock ${lbl} during Randomize`,
                onClick: () => setLocks((p) => ({ ...p, [id]: !p[id] })),
                children: locks[id] ? /* @__PURE__ */ jsx22(Lock, { size: 13 }) : /* @__PURE__ */ jsx22(LockOpen, { size: 13 })
              }
            )
          ] }, id)) }),
          /* @__PURE__ */ jsx22("div", { className: "bs-stage-col", children: /* @__PURE__ */ jsxs2("div", { style: { minHeight: `min(100cqi, ${stageSize + 8}px)` }, className: `bs-stage${backdrop !== "soft" ? ` bg-${backdrop}` : ""}`, children: [
            /* @__PURE__ */ jsx22("div", { className: "bs-tl", children: /* @__PURE__ */ jsx22("div", { className: "bs-bg-dots", title: "Stage backdrop", children: BACKDROPS.map(([id, tip]) => /* @__PURE__ */ jsx22(
              "button",
              {
                type: "button",
                className: `bs-bg-dot d-${id}${backdrop === id ? " active" : ""}`,
                title: `Backdrop: ${tip}`,
                onClick: () => setBackdrop(id)
              },
              id
            )) }) }),
            /* @__PURE__ */ jsxs2("div", { className: "bs-tr", children: [
              /* @__PURE__ */ jsx22("button", { type: "button", className: "bs-btn icon", title: `Undo (${undoStack.length})`, disabled: !undoStack.length, onClick: handleUndo, children: /* @__PURE__ */ jsx22(Undo2, { size: 16 }) }),
              /* @__PURE__ */ jsx22("button", { type: "button", className: "bs-btn icon", title: "Randomize unlocked slots", onClick: randomize, children: /* @__PURE__ */ jsx22(Dices, { size: 16 }) }),
              /* @__PURE__ */ jsxs2("div", { className: "bs-menu-anchor", onClick: (e) => e.stopPropagation(), children: [
                /* @__PURE__ */ jsx22(
                  "button",
                  {
                    type: "button",
                    className: "bs-btn icon",
                    title: "More actions",
                    onClick: () => {
                      setOpenColorSlot(null);
                      setOpenMenu((v) => !v);
                    },
                    children: /* @__PURE__ */ jsx22(Ellipsis, { size: 16 })
                  }
                ),
                openMenu && /* @__PURE__ */ jsxs2("div", { className: "bs-menu", children: [
                  /* @__PURE__ */ jsx22(
                    "button",
                    {
                      type: "button",
                      className: "bs-menu-item",
                      onClick: () => {
                        setOpenMenu(false);
                        commit((p) => ({ ...p, topper: "", glasses: "", neck: "", flair: "" }));
                        flashToast("Cleared accessories");
                      },
                      children: "Clear accessories"
                    }
                  ),
                  /* @__PURE__ */ jsx22(
                    "button",
                    {
                      type: "button",
                      className: "bs-menu-item danger",
                      onClick: () => {
                        setOpenMenu(false);
                        commit(() => ({ ...DEFAULT_BOTLING_CONFIG }));
                        flashToast("Reset to default");
                      },
                      children: "Reset Botling"
                    }
                  )
                ] })
              ] })
            ] }),
            !showDnaBar && toast && /* @__PURE__ */ jsx22("span", { role: "status", "aria-live": "polite", className: "bs-preview-badge", children: toast }),
            /* @__PURE__ */ jsx22("div", { className: "bs-stage-bot", children: /* @__PURE__ */ jsx22(Botling, { config, size: stageSize, exploded, lightX, lightY }) }),
            /* @__PURE__ */ jsx22("div", { className: "bs-bl", children: /* @__PURE__ */ jsxs2("div", { className: "bs-roster-inset", title: "Actual avatar size (34px)", children: [
              /* @__PURE__ */ jsx22(Botling, { config, size: 34, animated: false }),
              /* @__PURE__ */ jsx22("span", { children: "34px" })
            ] }) }),
            showNameInput && /* @__PURE__ */ jsxs2("div", { className: "bs-br", children: [
              /* @__PURE__ */ jsx22(
                "input",
                {
                  type: "text",
                  className: "bs-name-input",
                  value: name,
                  placeholder: "Name\u2026",
                  "aria-label": "Botling name",
                  onChange: (e) => setName(e.target.value)
                }
              ),
              /* @__PURE__ */ jsx22(
                "button",
                {
                  type: "button",
                  className: "bs-name-dice",
                  title: "Suggest a cute Botling name",
                  onClick: () => {
                    const next = pickCuteName(name);
                    setName(next);
                    flashToast(`Meet ${next}!`);
                  },
                  children: /* @__PURE__ */ jsx22(Dices, { size: 14 })
                }
              )
            ] })
          ] }) }),
          /* @__PURE__ */ jsxs2("div", { className: "bs-editor", children: [
            tab === "body" && /* @__PURE__ */ jsxs2(Fragment, { children: [
              /* @__PURE__ */ jsx22("div", { className: "bs-slot-hdr", children: /* @__PURE__ */ jsxs2("div", { className: "bs-slot-title-wrap", children: [
                /* @__PURE__ */ jsx22("span", { className: "bs-slot-title", children: "Body" }),
                /* @__PURE__ */ jsxs2("span", { className: "bs-slot-active", children: [
                  "\xB7 ",
                  BOTLING_VARIANT_LABELS[config.variant]
                ] })
              ] }) }),
              /* @__PURE__ */ jsx22(
                TileGrid,
                {
                  cols: 6,
                  items: bodyItems,
                  activeId: config.variant,
                  onSelect: (v) => {
                    if (config.variant !== v) commit((p) => ({ ...p, variant: v }));
                  }
                }
              ),
              /* @__PURE__ */ jsxs2("div", { className: "bs-body-foot", children: [
                /* @__PURE__ */ jsx22(
                  SegControl,
                  {
                    options: [["clay", "Matte"], ["gloss", "Gloss"]],
                    value: config.finish,
                    onSelect: (id) => {
                      if (config.finish !== id) commit((p) => ({ ...p, finish: id }));
                    }
                  }
                ),
                renderColorControl("body", false, false)
              ] })
            ] }),
            tab === "eyes" && /* @__PURE__ */ jsxs2(Fragment, { children: [
              /* @__PURE__ */ jsxs2("div", { className: "bs-slot-hdr", children: [
                /* @__PURE__ */ jsxs2("div", { className: "bs-slot-title-wrap", children: [
                  /* @__PURE__ */ jsx22("span", { className: "bs-slot-title", children: "Eyes" }),
                  /* @__PURE__ */ jsxs2("span", { className: "bs-slot-active", children: [
                    "\xB7 ",
                    BOTLING_EYE_SHAPE_LABELS[config.eyeShape]
                  ] })
                ] }),
                /* @__PURE__ */ jsx22(
                  SizeSlider,
                  {
                    steps: BOTLING_EYE_SIZE_STEPS,
                    value: config.eyeSize,
                    defaultIdx: BOTLING_EYE_SIZE_DEFAULT_IDX,
                    tags: BOTLING_EYE_SIZE_TAGS,
                    ariaLabel: "Eye size",
                    onCommitStart: pushUndo,
                    onChange: (v) => updateConfig((p) => ({ ...p, eyeSize: v }))
                  }
                )
              ] }),
              /* @__PURE__ */ jsx22(
                TileGrid,
                {
                  cols: 6,
                  activeId: config.eyeShape,
                  onSelect: (sh) => {
                    if (config.eyeShape !== sh) commit((p) => ({ ...p, eyeShape: sh }));
                  },
                  items: BOTLING_EYE_SHAPES.map((sh) => ({
                    id: sh,
                    label: BOTLING_EYE_SHAPE_LABELS[sh],
                    svg: renderEyeGlyphSvg(sh)
                  }))
                }
              ),
              /* @__PURE__ */ jsx22("div", { className: "bs-divider" }),
              /* @__PURE__ */ jsx22("div", { className: "bs-slot-hdr", children: /* @__PURE__ */ jsxs2("div", { className: "bs-slot-title-wrap", children: [
                /* @__PURE__ */ jsx22("span", { className: "bs-slot-title", children: "Feeling" }),
                /* @__PURE__ */ jsxs2("span", { className: "bs-slot-active", children: [
                  "\xB7 ",
                  FEELING_OPTIONS.find((f) => f.id === config.feeling)?.tip ?? (config.feeling === "happy" ? "Calm smiling eyes" : "")
                ] })
              ] }) }),
              /* @__PURE__ */ jsx22("div", { className: "bs-pills", children: FEELING_OPTIONS.map((opt) => /* @__PURE__ */ jsx22(
                "button",
                {
                  type: "button",
                  className: `bs-pill${config.feeling === opt.id ? " active" : ""}`,
                  style: { padding: "5px 10px" },
                  onClick: () => {
                    if (config.feeling !== opt.id) commit((p) => ({ ...p, feeling: opt.id }));
                  },
                  children: opt.label
                },
                opt.id
              )) })
            ] }),
            tab === "head" && renderSlotSection(
              "topper",
              "Head",
              BOTLING_TOPPERS,
              BOTLING_TOPPER_LABELS,
              6,
              "t",
              /* @__PURE__ */ jsx22(
                SegControl,
                {
                  style: { alignSelf: "flex-start" },
                  value: headFilter,
                  onSelect: setHeadFilter,
                  options: [
                    ["all", `All (${BOTLING_TOPPERS.length + packToppers.length})`],
                    ["hair", `Hair (${BOTLING_HAIR_TOPPERS.length + packToppers.filter((p) => p.item.category === "hair").length})`],
                    ["hats", `Hats (${BOTLING_HAT_TOPPERS.length + packToppers.filter((p) => p.item.category !== "hair").length})`]
                  ]
                }
              ),
              void 0,
              headItems
            ),
            tab === "face" && /* @__PURE__ */ jsxs2(Fragment, { children: [
              renderSlotSection(
                "glasses",
                "Glasses",
                BOTLING_GLASSES,
                BOTLING_GLASSES_LABELS,
                6,
                "g",
                void 0,
                /* @__PURE__ */ jsx22(
                  SegControl,
                  {
                    ariaLabel: "Lens style",
                    disabled: !config.glasses,
                    value: effectiveTint,
                    options: [["clear", "Clear"], ["sun", "Sun"]],
                    onSelect: (id) => {
                      if (effectiveTint !== id) commit((p) => ({ ...p, glassesTint: id }));
                    }
                  }
                )
              ),
              /* @__PURE__ */ jsx22("div", { className: "bs-divider" }),
              renderSlotSection("flair", "Flair", BOTLING_FLAIRS, BOTLING_FLAIR_LABELS, 5, "f")
            ] }),
            tab === "neck" && renderSlotSection("neck", "Neck", BOTLING_NECKS, BOTLING_NECK_LABELS, 4, "n")
          ] })
        ] }),
        showDnaBar && /* @__PURE__ */ jsx22(
          BotlingDnaBar,
          {
            dna,
            config,
            name,
            onDnaChange: (_d, nextCfg) => commit(() => nextCfg),
            extraExportActions,
            toast
          }
        ),
        footerSlot && /* @__PURE__ */ jsx22("div", { className: "bs-footer-slot", children: footerSlot })
      ]
    }
  );
}

// src/face.tsx
import { jsx as jsx3 } from "react/jsx-runtime";
function opticalScale(size) {
  if (size <= 20) return 1.2;
  if (size <= 32) return 1.38;
  return 1.26;
}
function BotlingAvatar({ shape, name, color, animated, size, ...props }) {
  const { isBotlingAnimated } = useMotionPrefs();
  const config = readShape(shape, name, color);
  return config ? /* @__PURE__ */ jsx3(
    Botling,
    {
      ...props,
      animated: Boolean(animated && isBotlingAnimated(name)),
      config,
      size,
      style: { transform: `scale(${opticalScale(size)})`, transformOrigin: "center" },
      title: name
    }
  ) : null;
}

// src/settings-editor.tsx
import { useEffect as useEffect3, useId as useId2, useState as useState2 } from "react";
import * as sdk2 from "@hermes/plugin-sdk";
import {
  persistPortalAgentAppearance,
  syncAgentPortraitAsset,
  useAgentIdentity
} from "@hermes/plugin-sdk";
import { jsx as jsx4, jsxs as jsxs3 } from "react/jsx-runtime";
function RenderSwitch({
  checked,
  disabled,
  id,
  label,
  onChange
}) {
  const NativeSwitch = sdk2.Switch;
  if (NativeSwitch) {
    return /* @__PURE__ */ jsx4(
      NativeSwitch,
      {
        "aria-label": label,
        checked,
        disabled,
        id,
        onCheckedChange: onChange
      }
    );
  }
  return /* @__PURE__ */ jsx4(
    "button",
    {
      "aria-checked": checked,
      "aria-label": label,
      className: `bs-switch${checked ? " checked" : ""}`,
      disabled,
      id,
      onClick: () => onChange(!checked),
      role: "switch",
      type: "button",
      children: /* @__PURE__ */ jsx4("span", { className: "bs-switch-thumb" })
    }
  );
}
function Editor({ info }) {
  const { owner, name, shape, color, hasPhoto } = info;
  const { globalAnimated, isAgentPreferenceEnabled, setAgentAnimated: setAgentAnimated2 } = useMotionPrefs();
  const agentAnimated = isAgentPreferenceEnabled(owner.profile);
  const useSwitchId = useId2();
  const motionSwitchId = useId2();
  const isBotlingShape = matchesShape(shape ?? "");
  const isBotlingActive = !hasPhoto && isBotlingShape;
  const rememberedBotling = getRememberedBotling(owner);
  const baseDna = isBotlingShape ? editorDna(shape, name, color) : rememberedBotling ? editorDna(rememberedBotling, name, color) : editorDna(null, name, color);
  const [draft, setDraft] = useState2(null);
  const [pending, setPending] = useState2(null);
  const [busy, setBusy] = useState2(false);
  const [status, setStatus] = useState2("");
  useEffect3(() => {
    if (isBotlingShape) {
      setRememberedBotling(owner, editorDna(shape, name, color));
    } else if (shape && shape.trim().toLowerCase().startsWith("orb:")) {
      setRememberedOrb(owner, shape);
    }
  }, [owner, shape, name, color, isBotlingShape]);
  const dna = draft ?? baseDna;
  const hasDraft = draft !== null && draft !== baseDna;
  async function run(action) {
    setBusy(true);
    try {
      setStatus(await action());
    } catch (error) {
      setStatus(String(error));
    } finally {
      setBusy(false);
    }
  }
  async function save(targetDna = dna) {
    const next = writeShape(targetDna);
    setRememberedBotling(owner, targetDna);
    const png = await renderBotlingPng(next);
    const result = await persistPortalAgentAppearance(owner, { shape: next, image: null, portraitPng: png });
    if (result.metadataSaved) {
      setDraft((current) => current === draft ? null : current);
      setPending(result.assetSynced ? null : { shape: next, png });
    }
    return result.error || "Botling saved.";
  }
  async function toggleUseBotling(nextEnabled) {
    if (nextEnabled) {
      return save(dna);
    }
    setRememberedBotling(owner, dna);
    const fallbackOrb = getRememberedOrb(owner) ?? (sdk2.formatOrbShape && sdk2.defaultAvatarIndexFor ? sdk2.formatOrbShape(sdk2.defaultAvatarIndexFor(owner.profile || name), false) : "orb:0");
    const result = await persistPortalAgentAppearance(owner, { shape: fallbackOrb, image: null });
    if (result.metadataSaved) {
      setDraft(null);
      setPending(null);
    }
    return result.error || "Switched back to artwork.";
  }
  async function retry() {
    if (!pending) return "";
    const result = await syncAgentPortraitAsset(owner, pending.shape, pending.png);
    if (result.assetSynced) setPending(null);
    return result.error || "Portrait saved.";
  }
  const motionDisabled = !globalAnimated || !isBotlingActive;
  const motionHint = !globalAnimated ? " (off globally)" : !isBotlingActive ? " (Botling off)" : null;
  const modeLabel = isBotlingActive ? "Active" : hasPhoto ? "Using photo" : "Using artwork";
  return /* @__PURE__ */ jsxs3("section", { "aria-label": "Botling identity", className: "bs-identity-section", children: [
    /* @__PURE__ */ jsxs3("div", { className: "bs-identity-header", children: [
      /* @__PURE__ */ jsxs3("div", { className: "bs-identity-heading", children: [
        /* @__PURE__ */ jsxs3("div", { className: "bs-identity-title-row", children: [
          /* @__PURE__ */ jsx4("span", { className: "bs-identity-title", children: "Botling" }),
          /* @__PURE__ */ jsx4("span", { className: `bs-mode-badge${isBotlingActive ? " active" : ""}`, children: modeLabel })
        ] }),
        /* @__PURE__ */ jsx4("span", { className: "bs-identity-desc", children: isBotlingActive ? "Live 3D Botling active. Turn off to return to artwork." : "Turn on to use this Botling instead of Hermes artwork." })
      ] }),
      /* @__PURE__ */ jsxs3("div", { className: "bs-identity-switch", children: [
        /* @__PURE__ */ jsx4("label", { className: "bs-motion-label", htmlFor: useSwitchId, children: "Use Botling" }),
        /* @__PURE__ */ jsx4(
          RenderSwitch,
          {
            checked: isBotlingActive,
            disabled: busy,
            id: useSwitchId,
            label: "Use Botling",
            onChange: (checked) => void run(() => toggleUseBotling(checked))
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsx4(
      BotlingStudio,
      {
        value: dna,
        name,
        onChange: setDraft,
        showNameInput: false,
        stageSize: 260,
        footerSlot: /* @__PURE__ */ jsxs3("div", { className: "bs-actions", children: [
          isBotlingActive ? /* @__PURE__ */ jsx4(
            "button",
            {
              className: "bs-btn primary",
              type: "button",
              disabled: busy || !hasDraft,
              onClick: () => void run(() => save()),
              children: "Save Botling"
            }
          ) : hasDraft ? /* @__PURE__ */ jsx4(
            "button",
            {
              className: "bs-btn primary",
              type: "button",
              disabled: busy,
              onClick: () => void run(() => save()),
              children: "Use & Save Botling"
            }
          ) : null,
          hasDraft && /* @__PURE__ */ jsx4("button", { className: "bs-btn", type: "button", disabled: busy, onClick: () => setDraft(null), children: "Cancel" }),
          pending && /* @__PURE__ */ jsx4("button", { className: "bs-btn", type: "button", disabled: busy, onClick: () => void run(retry), children: "Retry portrait" }),
          status && /* @__PURE__ */ jsx4("span", { className: "bs-status", role: "status", children: status }),
          /* @__PURE__ */ jsxs3(
            "div",
            {
              className: `bs-motion-toggle${motionDisabled ? " disabled" : ""}`,
              title: !globalAnimated ? "Disabled globally in Settings \u2192 Appearance" : !isBotlingActive ? "Turn on Use Botling to animate this agent" : void 0,
              children: [
                /* @__PURE__ */ jsx4(
                  RenderSwitch,
                  {
                    checked: !motionDisabled && agentAnimated,
                    disabled: motionDisabled,
                    id: motionSwitchId,
                    label: "Animate this Botling",
                    onChange: (checked) => setAgentAnimated2(owner.profile, checked)
                  }
                ),
                /* @__PURE__ */ jsxs3("label", { className: "bs-motion-label", htmlFor: motionSwitchId, children: [
                  "Animate this Botling",
                  motionHint && /* @__PURE__ */ jsx4("span", { className: "bs-motion-hint", children: motionHint })
                ] })
              ]
            }
          )
        ] })
      }
    )
  ] });
}
function SettingsEditor() {
  const info = useAgentIdentity();
  return info ? /* @__PURE__ */ jsx4(Editor, { info }, JSON.stringify([info.owner.connectionId, info.owner.profile])) : null;
}

// src/picker-editor.tsx
import { jsx as jsx5 } from "react/jsx-runtime";
function PickerEditor({ name, color, shape, hasPhoto, onSelect }) {
  const dna = editorDna(shape, name, color);
  const select = (value) => onSelect(writeShape(value));
  return /* @__PURE__ */ jsx5(
    BotlingStudio,
    {
      name,
      value: dna,
      onChange: select,
      stageSize: 260,
      showNameInput: false,
      footerSlot: (hasPhoto || !matchesShape(shape)) && /* @__PURE__ */ jsx5("button", { className: "bs-btn primary", type: "button", onClick: () => select(dna), children: "Use this Botling" })
    }
  );
}

// node_modules/@botlings/react/src/botling-studio.css
var botling_studio_default = `.botling-exploded svg { overflow: visible; }\r
.botling-exploded [data-layer] { transition: transform 360ms cubic-bezier(0.22, 1, 0.36, 1); }\r
.botling-exploded [data-layer='shadow'] { transform: translate(0px, 9px); }\r
.botling-exploded [data-layer='back'] { transform: translate(-12px, -3px); }\r
.botling-exploded [data-layer='body'] { transform: translate(-3px, 1px); }\r
.botling-exploded [data-layer='flair'] { transform: translate(8px, 6px); }\r
.botling-exploded [data-layer='eyes'] { transform: translate(9px, -1px); }\r
.botling-exploded [data-layer='glasses'] { transform: translate(16px, -2px); }\r
.botling-exploded [data-layer='topper'] { transform: translate(5px, -12px); }\r
.botling-exploded [data-layer='neck'] { transform: translate(-5px, 11px); }\r
\r
.botling-studio, .bs-dna-bar {\r
  --bs-card: var(--card, rgba(14, 20, 32, 0.94)); --bs-popover: var(--popover, #151b28); --bs-secondary: var(--secondary, rgba(148, 163, 184, 0.12));\r
  --bs-border: var(--border, rgba(148, 163, 184, 0.22)); --bs-fg: var(--foreground, #eef2ff); --bs-muted: var(--muted-foreground, #94a3b8);\r
  --bs-ring: var(--ring, #3b82f6); --bs-primary: var(--primary, #2563eb); --bs-code-bg: var(--code-background, rgba(8, 11, 18, 0.65));\r
  color: var(--bs-fg);\r
  font-family: var(--font-sans, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif);\r
  font-size: 13px;\r
  line-height: 1.35;\r
  box-sizing: border-box;\r
}\r
.botling-studio {\r
  container: studio / inline-size;\r
  display: flex;\r
  flex-direction: column;\r
  gap: 12px;\r
  width: 100%;\r
  background: var(--bs-card);\r
  border: 1px solid var(--bs-border);\r
  border-radius: 14px;\r
  padding: 14px;\r
}\r
:where(.botling-studio, .bs-dna-bar) *, :where(.botling-studio, .bs-dna-bar) *::before, :where(.botling-studio, .bs-dna-bar) *::after {\r
  box-sizing: border-box;\r
}\r
:where(.botling-studio, .bs-dna-bar) :is(button, input) { font: inherit; color: inherit; }\r
\r
.bs-grid {\r
  display: grid;\r
  grid-template-columns: 104px 440px minmax(0, 1fr);\r
  gap: 16px;\r
  align-items: start;\r
}\r
@container studio (max-width: 980px) {\r
  .bs-grid { grid-template-columns: minmax(0, 0.9fr) minmax(0, 1fr); }\r
  .bs-grid > .bs-rail { grid-column: 1 / -1; flex-flow: row wrap; }\r
}\r
@container studio (max-width: 640px) { .bs-grid { grid-template-columns: minmax(0, 1fr); } }\r
\r
.bs-rail, .bs-stage-col, .bs-editor, .bs-menu, .bs-popover { display: flex; flex-direction: column; }\r
.bs-rail { gap: 4px; }\r
.bs-rail-row {\r
  display: flex;\r
  align-items: center;\r
  gap: 3px;\r
}\r
.bs-rail-btn {\r
  flex: 1;\r
  border: 1px solid transparent;\r
  background: transparent;\r
  color: var(--bs-muted);\r
  text-align: left;\r
  padding: 8px 9px;\r
  border-radius: 9px;\r
  font-size: 12.5px;\r
  font-weight: 500;\r
  cursor: pointer;\r
}\r
.bs-rail-btn:hover { background: var(--bs-secondary); color: var(--bs-fg); }\r
.bs-rail-btn.active {\r
  background: color-mix(in srgb, var(--bs-ring) 18%, transparent);\r
  border-color: var(--bs-ring);\r
  color: var(--bs-fg);\r
  font-weight: 600;\r
}\r
.bs-lock-btn {\r
  width: 26px;\r
  height: 30px;\r
  border: 0;\r
  background: transparent;\r
  border-radius: 7px;\r
  cursor: pointer;\r
  color: var(--bs-muted);\r
  opacity: 0.45;\r
  display: inline-flex;\r
  align-items: center;\r
  justify-content: center;\r
  padding: 0;\r
}\r
.bs-lock-btn:hover { opacity: 0.92; background: var(--bs-secondary); }\r
.bs-lock-btn.locked {\r
  opacity: 1;\r
  color: var(--bs-ring);\r
  background: color-mix(in srgb, var(--bs-ring) 15%, transparent);\r
}\r
\r
.bs-stage-col { gap: 8px; }\r
.bs-stage {\r
  position: relative;\r
  border-radius: 13px;\r
  border: 1px solid var(--bs-border);\r
  color: #f4f6fb;\r
  padding: 18px 4px 20px;\r
  background: radial-gradient(ellipse 76% 68% at 50% 48%, #858d9e 0%, #687082 68%, #545b6c 100%);\r
  display: flex;\r
  flex-direction: column;\r
  align-items: center;\r
  justify-content: center;\r
}\r
.bs-stage-bot {\r
  display: flex;\r
  align-items: center;\r
  justify-content: center;\r
  max-width: 100%;\r
}\r
.bs-stage-bot svg { max-width: 100%; height: auto; }\r
.bs-stage.bg-light { background: #f3f5f9; color: #161822; }\r
.bs-stage.bg-dark { background: #10131a; color: #eef0f6; }\r
.bs-stage.bg-checker {\r
  background-color: #262b38; background-size: 16px 16px; background-position: 0 0, 0 8px, 8px -8px, -8px 0;\r
  background-image: linear-gradient(45deg, rgba(255, 255, 255, 0.07) 25%, transparent 25%), linear-gradient(-45deg, rgba(255, 255, 255, 0.07) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(255, 255, 255, 0.07) 75%), linear-gradient(-45deg, transparent 75%, rgba(255, 255, 255, 0.07) 75%);\r
}\r
\r
.bs-tl, .bs-tr, .bs-bl, .bs-br {\r
  position: absolute;\r
  z-index: 2;\r
  display: flex;\r
  align-items: center;\r
  gap: 4px;\r
}\r
.bs-tl { top: 8px; left: 8px; }\r
.bs-tr { top: 8px; right: 8px; }\r
.bs-bl { bottom: 8px; left: 8px; }\r
.bs-br {\r
  bottom: 8px;\r
  right: 8px;\r
  padding: 2px 3px 2px 8px;\r
  border-radius: 8px;\r
  background: rgba(18, 21, 30, 0.5);\r
  border: 1px solid rgba(255, 255, 255, 0.2);\r
  backdrop-filter: blur(6px);\r
}\r
.bs-bg-dots {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 4px;\r
  padding: 4px 5px;\r
  border-radius: 999px;\r
  background: rgba(18, 21, 30, 0.45);\r
  border: 1px solid rgba(255, 255, 255, 0.2);\r
}\r
.bs-bg-dot {\r
  width: 14px;\r
  height: 14px;\r
  border-radius: 999px;\r
  border: 1.5px solid rgba(255, 255, 255, 0.45);\r
  cursor: pointer;\r
  padding: 0;\r
}\r
.bs-stage.bg-light .bs-bg-dot { border-color: rgba(22, 24, 34, 0.28); }\r
.bs-bg-dot.active { outline: 2px solid var(--bs-ring); outline-offset: 1px; }\r
.bs-bg-dot.d-soft { background: #747c8f; }\r
.bs-bg-dot.d-light { background: #f3f5f9; }\r
.bs-bg-dot.d-dark { background: #10131a; }\r
.bs-bg-dot.d-checker {\r
  background-color: #2c3140;\r
  background-size: 6px 6px;\r
  background-position: 0 0, 3px 3px;\r
  background-image: linear-gradient(45deg, rgba(255, 255, 255, 0.38) 25%, transparent 25%, transparent 75%, rgba(255, 255, 255, 0.38) 75%), linear-gradient(45deg, rgba(255, 255, 255, 0.38) 25%, transparent 25%, transparent 75%, rgba(255, 255, 255, 0.38) 75%);\r
}\r
\r
.bs-name-input {\r
  width: 78px;\r
  border: 0;\r
  background: transparent;\r
  color: #f4f6fb;\r
  font-size: 11.5px;\r
  font-weight: 600;\r
  outline: none;\r
}\r
.bs-stage.bg-light .bs-name-input { color: #161822; }\r
.bs-name-dice {\r
  width: 24px;\r
  height: 24px;\r
  border: 0;\r
  border-radius: 6px;\r
  background: rgba(255, 255, 255, 0.14);\r
  color: #f4f6fb;\r
  cursor: pointer;\r
  display: inline-flex;\r
  align-items: center;\r
  justify-content: center;\r
  padding: 0;\r
}\r
.bs-name-dice:hover { background: rgba(255, 255, 255, 0.26); }\r
.bs-stage.bg-light .bs-name-dice { background: rgba(22, 24, 34, 0.08); color: #161822; }\r
\r
.bs-roster-inset {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 5px;\r
  padding: 3px 7px 3px 4px;\r
  border-radius: 8px;\r
  background: rgba(18, 21, 30, 0.48);\r
  border: 1px solid rgba(255, 255, 255, 0.2);\r
  font-size: 10px;\r
  color: rgba(244, 246, 251, 0.88);\r
}\r
.bs-stage.bg-light :is(.bs-br, .bs-bg-dots, .bs-roster-inset, .bs-btn.icon) {\r
  background: rgba(255, 255, 255, 0.85);\r
  border-color: rgba(22, 24, 34, 0.16);\r
}\r
.bs-stage.bg-light .bs-br { background: rgba(255, 255, 255, 0.84); }\r
.bs-stage.bg-light .bs-roster-inset { color: rgba(22, 24, 34, 0.72); }\r
.bs-stage.bg-light .bs-btn.icon { color: #161822; }\r
.bs-preview-badge {\r
  position: absolute;\r
  top: 42px;\r
  left: 50%;\r
  transform: translateX(-50%);\r
  font-size: 10px;\r
  font-weight: 500;\r
  padding: 2px 8px;\r
  border-radius: 999px;\r
  background: rgba(18, 21, 30, 0.75);\r
  border: 1px solid rgba(255, 255, 255, 0.18);\r
  color: #f4f6fb;\r
  pointer-events: none;\r
  white-space: nowrap;\r
}\r
\r
.bs-btn, .bs-pill, .bs-slider-badge, .bs-color-chip, .bs-pop-auto, .bs-seg, .bs-tile {\r
  border: 1px solid var(--bs-border);\r
  background: var(--bs-secondary);\r
}\r
.bs-btn {\r
  color: var(--bs-fg);\r
  padding: 5px 10px;\r
  border-radius: 8px;\r
  font-size: 12px;\r
  font-weight: 500;\r
  cursor: pointer;\r
  display: inline-flex;\r
  align-items: center;\r
  justify-content: center;\r
  gap: 5px;\r
}\r
.bs-btn:hover:not(:disabled), .bs-color-chip:hover:not(:disabled), .bs-tile:hover {\r
  border-color: var(--bs-ring);\r
}\r
.bs-btn.primary {\r
  background: var(--bs-primary);\r
  border-color: transparent;\r
  color: #ffffff;\r
}\r
.bs-btn.primary:hover:not(:disabled) { opacity: 0.92; }\r
.bs-btn.icon {\r
  width: 30px;\r
  height: 30px;\r
  padding: 0;\r
}\r
.bs-btn:disabled { opacity: 0.36; cursor: not-allowed; }\r
.bs-stage .bs-btn.icon {\r
  background: rgba(18, 21, 30, 0.45);\r
  border-color: rgba(255, 255, 255, 0.22);\r
  color: #f4f6fb;\r
}\r
\r
.bs-pill {\r
  color: var(--bs-muted);\r
  padding: 5px 4px;\r
  border-radius: 7px;\r
  font-size: 11px;\r
  font-weight: 500;\r
  cursor: pointer;\r
  text-align: center;\r
}\r
.bs-pill:hover { color: var(--bs-fg); border-color: var(--bs-ring); }\r
.bs-pill.active {\r
  background: color-mix(in srgb, var(--bs-ring) 20%, transparent);\r
  border-color: var(--bs-ring);\r
  color: var(--bs-fg);\r
  font-weight: 600;\r
}\r
\r
.bs-menu-anchor, .bs-color-wrap { position: relative; display: inline-flex; }\r
.bs-menu, .bs-popover {\r
  position: absolute;\r
  right: 0;\r
  background: var(--bs-popover);\r
  border: 1px solid var(--bs-border);\r
}\r
.bs-menu {\r
  top: calc(100% + 4px);\r
  min-width: 158px;\r
  border-radius: 10px;\r
  padding: 4px;\r
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.38);\r
  z-index: 40;\r
  gap: 2px;\r
}\r
.bs-menu-item {\r
  border: 0;\r
  background: transparent;\r
  color: var(--bs-fg);\r
  text-align: left;\r
  padding: 6px 8px;\r
  border-radius: 6px;\r
  font-size: 12px;\r
  cursor: pointer;\r
}\r
.bs-menu-item:hover { background: var(--bs-secondary); }\r
.bs-menu-item.danger { color: #f87171; }\r
\r
.bs-editor { min-height: 268px; gap: 10px; }\r
.bs-slot-hdr {\r
  display: flex;\r
  align-items: center;\r
  justify-content: space-between;\r
  gap: 6px;\r
  min-height: 28px;\r
  flex-wrap: wrap;\r
}\r
.bs-slot-title-wrap {\r
  display: flex;\r
  align-items: center;\r
  gap: 5px;\r
}\r
.bs-slot-title { font-size: 12.5px; font-weight: 600; }\r
.bs-slot-active { font-size: 11px; color: var(--bs-muted); }\r
.bs-slot-controls {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 7px;\r
}\r
.bs-slot-controls.disabled { opacity: 0.36; }\r
\r
.bs-slider {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 6px;\r
}\r
.bs-slider-end {\r
  font-size: 9.5px;\r
  font-weight: 600;\r
  color: var(--bs-muted);\r
  user-select: none;\r
  white-space: nowrap;\r
}\r
.bs-slider-track-wrap {\r
  position: relative;\r
  width: 82px;\r
  height: 22px;\r
  display: flex;\r
  align-items: center;\r
}\r
.bs-slider-track {\r
  position: absolute;\r
  left: 0;\r
  right: 0;\r
  top: 50%;\r
  height: 5px;\r
  transform: translateY(-50%);\r
  border-radius: 999px;\r
  background: color-mix(in srgb, var(--bs-fg) 28%, transparent);\r
  pointer-events: none;\r
  overflow: hidden;\r
}\r
.bs-slider-fill {\r
  position: absolute;\r
  left: 0;\r
  top: 0;\r
  bottom: 0;\r
  border-radius: 999px;\r
  background: var(--bs-ring);\r
  opacity: 0.88;\r
}\r
.bs-slider-range {\r
  position: relative;\r
  width: 100%;\r
  margin: 0;\r
  height: 20px;\r
  background: transparent;\r
  -webkit-appearance: none;\r
  appearance: none;\r
  cursor: pointer;\r
  z-index: 2;\r
}\r
.bs-slider-range:disabled { cursor: not-allowed; }\r
.bs-slider-range::-webkit-slider-runnable-track { height: 5px; background: transparent; }\r
.bs-slider-range::-moz-range-track { height: 5px; background: transparent; }\r
.bs-slider-range::-webkit-slider-thumb {\r
  -webkit-appearance: none;\r
  width: 13px;\r
  height: 13px;\r
  border-radius: 999px;\r
  background: #ffffff;\r
  border: 2px solid var(--bs-ring);\r
  margin-top: -4px;\r
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.42);\r
}\r
.bs-slider-range::-moz-range-thumb {\r
  width: 13px;\r
  height: 13px;\r
  border-radius: 999px;\r
  background: #ffffff;\r
  border: 2px solid var(--bs-ring);\r
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.42);\r
}\r
.bs-slider-badge {\r
  padding: 2px 5px;\r
  border-radius: 6px;\r
  font-size: 10.5px;\r
  font-weight: 600;\r
  font-variant-numeric: tabular-nums;\r
  min-width: 36px;\r
  text-align: center;\r
  cursor: pointer;\r
}\r
.bs-slider-badge.modified {\r
  background: color-mix(in srgb, var(--bs-ring) 22%, transparent);\r
  border-color: var(--bs-ring);\r
}\r
\r
.bs-color-chip {\r
  display: inline-flex;\r
  align-items: center;\r
  gap: 5px;\r
  height: 26px;\r
  padding: 0 7px 0 5px;\r
  border-radius: 999px;\r
  cursor: pointer;\r
  font-size: 11.5px;\r
  font-weight: 500;\r
}\r
.bs-chip-dot {\r
  width: 15px;\r
  height: 15px;\r
  border-radius: 999px;\r
  border: 1px solid rgba(148, 163, 184, 0.45);\r
  position: relative;\r
  display: inline-flex;\r
  flex-shrink: 0;\r
}\r
.bs-chip-dot.is-auto::after {\r
  content: '\u2726';\r
  position: absolute;\r
  right: -4px;\r
  bottom: -4px;\r
  font-size: 8px;\r
  width: 11px;\r
  height: 11px;\r
  border-radius: 999px;\r
  background: var(--bs-popover);\r
  color: var(--bs-fg);\r
  border: 1px solid var(--bs-border);\r
  display: flex;\r
  align-items: center;\r
  justify-content: center;\r
}\r
\r
.bs-popover {\r
  top: calc(100% + 6px);\r
  width: 236px;\r
  border-radius: 12px;\r
  padding: 10px;\r
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.48);\r
  z-index: 60;\r
  gap: 9px;\r
}\r
.bs-pop-head {\r
  display: flex;\r
  align-items: center;\r
  justify-content: space-between;\r
  font-size: 11.5px;\r
  font-weight: 600;\r
}\r
.bs-pop-auto {\r
  width: 100%;\r
  border-radius: 8px;\r
  padding: 6px 8px;\r
  cursor: pointer;\r
  display: flex;\r
  align-items: center;\r
  gap: 8px;\r
  text-align: left;\r
}\r
.bs-pop-auto.active {\r
  background: color-mix(in srgb, var(--bs-ring) 18%, transparent);\r
  border-color: var(--bs-ring);\r
}\r
.bs-pop-sec-lbl {\r
  font-size: 10px;\r
  font-weight: 600;\r
  text-transform: uppercase;\r
  letter-spacing: 0.04em;\r
  color: var(--bs-muted);\r
  margin-bottom: 4px;\r
}\r
.bs-swatches { display: grid; gap: 6px; }\r
.bs-swatches.cols-6 { grid-template-columns: repeat(6, 1fr); }\r
.bs-swatches.cols-5 { grid-template-columns: repeat(5, 1fr); }\r
.bs-swatches-inline {\r
  display: flex;\r
  flex-wrap: wrap;\r
  gap: 6px;\r
}\r
.bs-swatch {\r
  width: 26px;\r
  height: 26px;\r
  border-radius: 999px;\r
  border: 1px solid rgba(148, 163, 184, 0.45);\r
  cursor: pointer;\r
  padding: 0;\r
  display: inline-flex;\r
  align-items: center;\r
  justify-content: center;\r
  font-size: 11px;\r
  font-weight: 700;\r
}\r
.bs-swatch.active { outline: 2px solid var(--bs-ring); outline-offset: 2px; }\r
.bs-hex-row {\r
  display: flex;\r
  align-items: center;\r
  gap: 6px;\r
}\r
.bs-color-well {\r
  width: 28px;\r
  height: 28px;\r
  border-radius: 7px;\r
  border: 1px solid var(--bs-border);\r
  padding: 0;\r
  background: transparent;\r
  cursor: pointer;\r
}\r
.bs-hex-input {\r
  flex: 1;\r
  min-width: 0;\r
  height: 28px;\r
  padding: 0 8px;\r
  border-radius: 7px;\r
  border: 1px solid var(--bs-border);\r
  background: var(--bs-code-bg);\r
  font-family: ui-monospace, SFMono-Regular, monospace;\r
  font-size: 12px;\r
  outline: none;\r
}\r
\r
.bs-seg {\r
  display: inline-flex;\r
  align-items: center;\r
  padding: 3px;\r
  border-radius: 9px;\r
  gap: 2px;\r
}\r
.bs-seg-btn {\r
  border: 0;\r
  background: transparent;\r
  color: var(--bs-muted);\r
  padding: 4px 9px;\r
  border-radius: 6px;\r
  font-size: 11.5px;\r
  font-weight: 500;\r
  cursor: pointer;\r
}\r
.bs-seg-btn.active { background: rgba(255, 255, 255, 0.1); color: var(--bs-fg); }\r
\r
.bs-tiles { display: grid; gap: 6px; }\r
.bs-tiles.cols-6 { grid-template-columns: repeat(6, minmax(0, 1fr)); }\r
.bs-tiles.cols-5 { grid-template-columns: repeat(5, minmax(0, 1fr)); }\r
.bs-tiles.cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }\r
.bs-tile {\r
  border-radius: 9px;\r
  padding: 5px 2px 4px;\r
  cursor: pointer;\r
  display: flex;\r
  flex-direction: column;\r
  align-items: center;\r
  justify-content: center;\r
  gap: 2px;\r
  min-height: 54px;\r
}\r
.bs-tile.active {\r
  background: color-mix(in srgb, var(--bs-ring) 18%, transparent);\r
  border-color: var(--bs-ring);\r
  box-shadow: inset 0 0 0 1px var(--bs-ring);\r
}\r
.bs-tile-lbl {\r
  font-size: 10px;\r
  color: var(--bs-muted);\r
  white-space: nowrap;\r
  overflow: hidden;\r
  text-overflow: ellipsis;\r
  max-width: 100%;\r
  padding: 0 2px;\r
}\r
.bs-tile.active .bs-tile-lbl { color: var(--bs-fg); font-weight: 600; }\r
.bs-none-glyph {\r
  width: 28px;\r
  height: 28px;\r
  border-radius: 999px;\r
  border: 1.5px dashed var(--bs-border);\r
  display: flex;\r
  align-items: center;\r
  justify-content: center;\r
  font-size: 13px;\r
  color: var(--bs-muted);\r
}\r
\r
.bs-body-foot {\r
  display: flex;\r
  align-items: center;\r
  justify-content: space-between;\r
  gap: 8px;\r
  flex-wrap: wrap;\r
  padding-top: 4px;\r
}\r
.bs-pills {\r
  display: flex;\r
  flex-wrap: wrap;\r
  gap: 5px;\r
}\r
.bs-divider { height: 1px; background: var(--bs-border); }\r
\r
.bs-dna-bar {\r
  display: flex;\r
  align-items: center;\r
  gap: 8px;\r
  padding-top: 10px;\r
  border-top: 1px solid var(--bs-border);\r
  flex-wrap: wrap;\r
}\r
.bs-dna-tag {\r
  font-size: 10.5px;\r
  font-weight: 700;\r
  letter-spacing: 0.05em;\r
  color: var(--bs-muted);\r
}\r
.bs-dna-input {\r
  flex: 1;\r
  min-width: 180px;\r
  font-family: ui-monospace, SFMono-Regular, monospace;\r
  font-size: 11.5px;\r
  padding: 6px 9px;\r
  border-radius: 8px;\r
  border: 1px solid var(--bs-border);\r
  background: var(--bs-code-bg);\r
  outline: none;\r
}\r
.bs-dna-input:focus { border-color: var(--bs-ring); }\r
.bs-footer-slot { padding-top: 10px; border-top: 1px solid var(--bs-border); }\r
\r
.bs-wisdom {\r
  border: 1px solid currentColor;\r
  border-radius: 999px;\r
  padding: 4px 8px;\r
  background: transparent;\r
  color: inherit;\r
  font: inherit;\r
  font-size: 11px;\r
  cursor: pointer;\r
}\r
.bs-wisdom[aria-pressed="true"] { background: #d4dae1; color: #26303b; }\r
.bs-wisdom:disabled { opacity: .4; cursor: default; }\r
`;

// src/theme.css
var theme_default = ".bs-identity-section {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n}\n.bs-identity-header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  flex-wrap: nowrap;\n  padding: 2px 2px 0;\n}\n.bs-identity-heading {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  flex: 1 1 0;\n  min-width: 0;\n}\n.bs-identity-title-row {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n}\n.bs-identity-title {\n  font-size: 13px;\n  font-weight: 600;\n  color: var(--ui-text-primary);\n}\n.bs-identity-desc {\n  font-size: 12px;\n  color: var(--ui-text-secondary);\n}\n.bs-mode-badge {\n  font-size: 10.5px;\n  font-weight: 600;\n  padding: 1px 7px;\n  border-radius: 999px;\n  border: 1px solid var(--ui-stroke-secondary);\n  background: var(--ui-bg-secondary);\n  color: var(--ui-text-secondary);\n}\n.bs-mode-badge.active {\n  border-color: color-mix(in srgb, var(--ui-accent) 45%, transparent);\n  background: color-mix(in srgb, var(--ui-accent) 16%, transparent);\n  color: var(--ui-text-primary);\n}\n.bs-identity-switch {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  flex-shrink: 0;\n  white-space: nowrap;\n  font-size: 12.5px;\n  font-weight: 500;\n  color: var(--ui-text-primary);\n  user-select: none;\n}\n.botling-studio,\n.botling-studio .bs-dna-bar {\n  --bs-card: var(--dt-card);\n  --bs-popover: var(--dt-popover);\n  --bs-secondary: var(--ui-bg-secondary);\n  --bs-border: var(--ui-stroke-secondary);\n  --bs-fg: var(--ui-text-primary);\n  --bs-muted: var(--ui-text-secondary);\n  --bs-ring: var(--ui-accent);\n  --bs-primary: var(--ui-accent);\n  --bs-code-bg: var(--dt-muted);\n  min-width: 0;\n}\n.botling-studio .bs-actions {\n  display: flex;\n  flex-wrap: nowrap;\n  align-items: center;\n  gap: 8px;\n  min-height: 30px;\n}\n.botling-studio .bs-actions .bs-btn {\n  height: 30px;\n  flex-shrink: 0;\n  white-space: nowrap;\n}\n.botling-studio .bs-status {\n  flex: 1 1 0;\n  min-width: 0;\n  font-size: 11.5px;\n  color: var(--bs-muted);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.botling-studio .bs-motion-toggle {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  margin-left: auto;\n  flex-shrink: 0;\n  white-space: nowrap;\n  font-size: 12px;\n  color: var(--bs-fg);\n  user-select: none;\n}\n.botling-studio .bs-motion-label {\n  cursor: pointer;\n}\n.botling-studio .bs-motion-toggle.disabled,\n.botling-studio .bs-motion-toggle.disabled .bs-motion-label {\n  opacity: 0.45;\n  cursor: not-allowed;\n}\n.botling-studio .bs-motion-hint {\n  font-size: 11px;\n  color: var(--bs-muted);\n}\n.botling-studio .bs-switch {\n  position: relative;\n  display: inline-flex;\n  align-items: center;\n  width: 36px;\n  height: 20px;\n  padding: 2px;\n  border-radius: 999px;\n  border: 1px solid var(--bs-border);\n  background: var(--bs-secondary);\n  cursor: pointer;\n  transition: background-color 140ms ease;\n}\n.botling-studio .bs-switch.checked {\n  border-color: transparent;\n  background: var(--bs-primary);\n}\n.botling-studio .bs-switch:disabled {\n  cursor: not-allowed;\n}\n.botling-studio .bs-switch-thumb {\n  width: 14px;\n  height: 14px;\n  border-radius: 999px;\n  background: #ffffff;\n  transition: transform 140ms ease;\n}\n.botling-studio .bs-switch.checked .bs-switch-thumb {\n  transform: translateX(16px);\n}\n";

// src/styles.ts
function mountStyles(ctx) {
  const style = document.createElement("style");
  style.dataset.hermesPlugin = "botlings";
  style.textContent = botling_studio_default.replaceAll(".botling-exploded", ".botling-studio .botling-exploded") + "\n" + theme_default;
  document.head.append(style);
  ctx.onDispose(() => style.remove());
}

// src/index.tsx
import { jsx as jsx6 } from "react/jsx-runtime";
var plugin = {
  id: "botlings",
  name: "Botlings",
  register(ctx) {
    if (!sdk3.AGENT_AVATAR_PROVIDER_AREA) return;
    initMotionPrefs(ctx);
    mountStyles(ctx);
    ctx.register({
      area: sdk3.AGENT_AVATAR_PROVIDER_AREA,
      id: "face",
      data: {
        label: "Botling",
        schemes: ["botlings:", "v1:", "botling", "grokbot"],
        match: matchesShape,
        render: BotlingAvatar
      }
    });
    if (sdk3.AGENT_IDENTITY_AREA)
      ctx.register({ area: sdk3.AGENT_IDENTITY_AREA, id: "identity", render: () => /* @__PURE__ */ jsx6(SettingsEditor, {}) });
    if (sdk3.APPEARANCE_AREAS?.extra)
      ctx.register({ area: sdk3.APPEARANCE_AREAS.extra, id: "motion", render: () => /* @__PURE__ */ jsx6(AppearanceMotionSetting, {}) });
    if (sdk3.AGENT_AVATAR_PICKER_AREA)
      ctx.register({
        area: sdk3.AGENT_AVATAR_PICKER_AREA,
        id: "studio",
        data: {
          label: "Botling",
          wideEditor: true,
          match: matchesShape,
          portrait: renderBotlingPng,
          render: PickerEditor
        }
      });
  }
};
var index_default = plugin;
export {
  index_default as default
};
/*! Bundled license information:

lucide-react/dist/esm/shared/src/utils.js:
lucide-react/dist/esm/defaultAttributes.js:
lucide-react/dist/esm/Icon.js:
lucide-react/dist/esm/createLucideIcon.js:
lucide-react/dist/esm/icons/dices.js:
lucide-react/dist/esm/icons/ellipsis.js:
lucide-react/dist/esm/icons/lock-open.js:
lucide-react/dist/esm/icons/lock.js:
lucide-react/dist/esm/icons/undo-2.js:
lucide-react/dist/esm/lucide-react.js:
  (**
   * @license lucide-react v0.475.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)
*/
