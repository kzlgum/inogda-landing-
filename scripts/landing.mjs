/**
 * Inogda Landing — настраиваемая титульная сцена для Foundry VTT.
 *
 * Модуль создаёт папку «Журнал», пустой журнал «Герои», сцену «Главная»
 * и рисует поверх сцены полноэкранный лендинг. Вся конфигурация лендинга
 * (тексты, разделы, карточки, фон, диалоги, привязки к акторам и журналам)
 * хранится в флаге сцены flags["inogda-landing"].config и редактируется
 * мастером прямо в игре.
 */

import { translateUiString, localizeDom, translateHtmlFragment } from "./i18n.mjs";

export const MODULE_ID = "inogda-landing";

const BG_URL = "modules/inogda-landing/assets/bg-landing.webp";
const FRESH_WORLD_FLAG = "freshWorldVersion";
const FRESH_WORLD_VERSION = 3;
const LEGACY_HIDDEN_KEY = "inogda-landing:gm-hidden";
const CONFIG_VERSION = 5;

function getModuleSetting(key, fallback = "auto") {
  try {
    if (typeof game !== "undefined" && game?.settings?.get) return game.settings.get(MODULE_ID, key) ?? fallback;
  } catch (err) { /* настройки ещё не зарегистрированы */ }
  return fallback;
}

function resolveLanguage(value) {
  if (value === "ru" || value === "en") return value;
  const foundryLang = String((typeof game !== "undefined" && game?.i18n?.lang) || "ru").toLowerCase();
  return foundryLang.startsWith("en") ? "en" : "ru";
}

function settingsLanguage() {
  return resolveLanguage(getModuleSetting("settingsLanguage"));
}

function journalLanguage() {
  return resolveLanguage(getModuleSetting("journalLanguage"));
}

function uiT(text) {
  return translateUiString(text, settingsLanguage());
}

function journalT(text) {
  return translateUiString(text, journalLanguage());
}

const CARD_ACCENTS = ["#d8a56c", "#a9c48a", "#cba792", "#e3a55e", "#b6a4d8", "#d88f7a", "#8fb8c9", "#d6c07a"];

const BASE_TEXTS = {
  eyebrow: "Летопись кампании",
  title: "Иногда *герои* умирают",
  subtitle: "Четыре судьбы. Одна летопись, которую ещё предстоит дописать.",
  journalKicker: "Журнал кампании",
  journalLabel: "Открыть журнал героев",
  hint: "Нажмите на портрет героя, чтобы открыть его страницу в журнале",
  sheetLabel: "Лист персонажа"
};

const DEFAULT_SECTIONS = [
  { id: "heroes", label: "Герои" },
  { id: "companions", label: "Попутчики" },
  { id: "important", label: "Важные персонажи" },
  { id: "bestiary", label: "Бестиарий" }
];

const EMBER_SEEDS = [
  [4, 2.2, 14, -2, 38, 0.65], [9, 3.0, 17, -9, -28, 0.8], [15, 1.8, 12, -5, 42, 0.55],
  [21, 2.6, 19, -14, -34, 0.7], [28, 1.6, 15, -7, 30, 0.5], [35, 2.0, 18, -11, -22, 0.6],
  [43, 1.5, 21, -3, 26, 0.45], [50, 1.8, 16, -12, -18, 0.5], [57, 1.4, 20, -6, 22, 0.4],
  [65, 2.1, 17, -15, -28, 0.6], [72, 1.7, 14, -4, 30, 0.5], [79, 2.7, 19, -10, -36, 0.75],
  [85, 1.9, 13, -8, 34, 0.55], [91, 3.0, 16, -1, -40, 0.8], [96, 2.3, 15, -13, -32, 0.65],
  [12, 1.3, 23, -16, 50, 0.35], [88, 1.4, 22, -17, -48, 0.35]
];

const ICONS = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12h14"/><path d="M12.5 6l6 6-6 6"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.4C10.2 5 7.5 4.4 3.8 4.9v13.2c3.7-.5 6.4.1 8.2 1.5 1.8-1.4 4.5-2 8.2-1.5V4.9C16.5 4.4 13.8 5 12 6.4Z"/><path d="M12 6.4v13.2"/><path d="M6.8 9.1c1.3 0 2.4.2 3.2.6M6.8 12.4c1.3 0 2.4.2 3.2.6M17.2 9.1c-1.3 0-2.4.2-3.2.6M17.2 12.4c-1.3 0-2.4.2-3.2.6"/></svg>',
  scroll: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4h9a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8"/><path d="M8 4a2 2 0 0 0-2 2v1h2M8 4a2 2 0 0 1 0 3v11a2 2 0 0 0 2 2H6.5A1.5 1.5 0 0 1 5 18.5v-9"/><path d="M10.5 9h5M10.5 12h5M10.5 15h3"/></svg>',
  eyeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 6.2A10.5 10.5 0 0 1 12 6c5 0 8.5 4.2 9.6 6-.4.7-1.3 2-2.6 3.2M6.2 6.9C4.4 8.2 3.1 10 2.4 12c1.1 1.8 4.6 6 9.6 6 1.5 0 2.8-.3 4-.8"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
  eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.4 12C3.5 10.2 7 6 12 6s8.5 4.2 9.6 6c-1.1 1.8-4.6 6-9.6 6s-8.5-4.2-9.6-6Z"/><circle cx="12" cy="12" r="3"/></svg>',
  sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M18.5 7H20M4 17h1.5M11 17h9"/><circle cx="15.8" cy="7" r="2.3"/><circle cx="8.2" cy="17" r="2.3"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 15.5l-4.5-4.5-7 7-3-3L3 18"/></svg>',
  dialog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5h10a2 2 0 0 1 2 2V12a2 2 0 0 1-2 2H9l-3.5 2.8V14H4a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2Z"/><path d="M18 8h2a2 2 0 0 1 2 2v4.5a2 2 0 0 1-2 2h-1v2.3L16.3 16.5H13"/></svg>',
  music: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M8.5 5v14M15.5 5v14"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  grip: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="5" cy="4" r="1.1"/><circle cx="11" cy="4" r="1.1"/><circle cx="5" cy="8" r="1.1"/><circle cx="11" cy="8" r="1.1"/><circle cx="5" cy="12" r="1.1"/><circle cx="11" cy="12" r="1.1"/></svg>',
  divider: '<svg viewBox="0 0 132 22" fill="none" stroke="currentColor" aria-hidden="true"><path d="M2 11h38M92 11h38" stroke-width="1" opacity=".8"/><path d="M46 11c5-4 9-4 10-4M86 11c-5-4-9-4-10-4M46 11c5 4 9 4 10 4M86 11c-5 4-9 4-10 4" stroke-width="1" opacity=".55"/><path d="M66 3.5l7.5 7.5-7.5 7.5L58.5 11z" stroke-width="1.2"/><circle cx="66" cy="11" r="2.2" fill="currentColor" stroke="none"/></svg>',
  emblem: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="32" cy="32" r="27" stroke-width="1" opacity=".55"/><circle cx="32" cy="32" r="22" stroke-width="1" opacity=".3"/><path d="M32 15l12 17-12 17-12-17z" stroke-width="1.2"/><circle cx="32" cy="32" r="2.5" fill="currentColor" stroke="none"/><path d="M32 7v5M32 52v5M7 32h5M52 32h5" stroke-width="1" opacity=".55"/></svg>',
  corner: '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" aria-hidden="true"><path d="M2 100V20Q2 2 20 2h80" stroke-width="1"/><path d="M13 100V28Q13 13 28 13h72" stroke-width="1" opacity=".45"/><path d="M2 50l6-6 6 6-6 6z" fill="currentColor" stroke="none"/><path d="M50 2l-6 6 6 6 6-6z" fill="currentColor" stroke="none"/><circle cx="20" cy="20" r="2.2" fill="currentColor" stroke="none"/></svg>'
};

/* -------------------------------------------------------------------------- */
/*  Утилиты                                                                   */
/* -------------------------------------------------------------------------- */

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[ch]));
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function asString(value) {
  return value == null ? "" : String(value);
}

function uid(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}



function pad2(n) {
  return String(n).padStart(2, "0");
}

function roman(n) {
  if (n > 39) return pad2(n);
  const map = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  let rest = n;
  for (const [value, glyph] of map) {
    while (rest >= value) { out += glyph; rest -= value; }
  }
  return out;
}

/** Заголовок: экранируем HTML и превращаем *текст* в золотой акцент <em>. */
export function formatTitle(raw) {
  return escapeHtml(raw || "").replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

function embersMarkup() {
  return EMBER_SEEDS.map(([x, s, d, delay, dx, o]) =>
    `<span style="--x:${x}%;--s:${s}px;--d:${d}s;--delay:${delay}s;--dx:${dx}px;--o:${o}"></span>`
  ).join("");
}

function pseudoRandom(seed) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function effectSpans(count, styleFn) {
  return Array.from({ length: count }, (_, index) => `<span style="${styleFn(index)}"></span>`).join("");
}

function backgroundEffectMarkup(raw) {
  const background = normalizeBackground(raw);
  const intensity = background.intensity / 100;
  if (background.effect === "none") return "";
  if (background.effect === "sparks") {
    return `<div class="il-ember-field" style="--il-fx-i:${intensity}">${embersMarkup()}</div>`;
  }
  if (background.effect === "rain") {
    const count = Math.round(36 + intensity * 38);
    return `<div class="il-effect-field il-effect-field--rain" style="--il-fx-i:${intensity}">${effectSpans(count, index => {
      const r1 = pseudoRandom(index + 1);
      const r2 = pseudoRandom(index + 41);
      const x = (index * 17 + Math.round(r1 * 20)) % 104;
      const duration = (0.55 + r2 * 0.7).toFixed(2);
      const delay = (-(r1 * 2.4)).toFixed(2);
      const len = Math.round(16 + r2 * 28);
      const opacity = (0.24 + r1 * 0.32).toFixed(2);
      return `--x:${x}%;--d:${duration}s;--dl:${delay}s;--len:${len}px;--o:${opacity}`;
    })}</div>`;
  }
  if (background.effect === "snow") {
    const count = Math.round(30 + intensity * 36);
    return `<div class="il-effect-field il-effect-field--snow" style="--il-fx-i:${intensity}">${effectSpans(count, index => {
      const r1 = pseudoRandom(index + 101);
      const r2 = pseudoRandom(index + 151);
      const x = (index * 23 + Math.round(r1 * 24)) % 102;
      const size = (2 + r1 * 4.5).toFixed(1);
      const duration = (7 + r2 * 9).toFixed(1);
      const delay = (-(r1 * 12)).toFixed(1);
      const drift = Math.round((r2 - 0.5) * 220);
      const opacity = (0.36 + r1 * 0.38).toFixed(2);
      return `--x:${x}%;--s:${size}px;--d:${duration}s;--dl:${delay}s;--dr:${drift}px;--o:${opacity}`;
    })}</div>`;
  }
  if (background.effect === "ash") {
    const count = Math.round(24 + intensity * 32);
    return `<div class="il-effect-field il-effect-field--ash" style="--il-fx-i:${intensity}">${effectSpans(count, index => {
      const r1 = pseudoRandom(index + 211);
      const r2 = pseudoRandom(index + 263);
      const x = (index * 29 + Math.round(r1 * 26)) % 104;
      const size = (1.8 + r1 * 3.2).toFixed(1);
      const duration = (9 + r2 * 10).toFixed(1);
      const delay = (-(r1 * 14)).toFixed(1);
      const drift = Math.round((r2 - 0.5) * 260);
      const opacity = (0.22 + r1 * 0.32).toFixed(2);
      return `--x:${x}%;--s:${size}px;--d:${duration}s;--dl:${delay}s;--dr:${drift}px;--o:${opacity}`;
    })}</div>`;
  }
  if (background.effect === "flame") {
    const flames = [];
    for (let index = 0; index < 11; index++) {
      const isBack = index < 5;
      const r1 = pseudoRandom(index + 307);
      const r2 = pseudoRandom(index + 353);
      const r3 = pseudoRandom(index + 389);
      const left = isBack
        ? Math.round(-6 + index * 23 + r1 * 9)
        : Math.round(-3 + (index - 5) * 20 + r1 * 10);
      const width = Math.round(isBack ? 15 + r2 * 12 : 7 + r2 * 7);
      const height = Math.round(isBack ? 24 + r1 * 20 : 14 + r1 * 18);
      const duration = (isBack ? 2.6 + r3 * 1.8 : 1.5 + r3 * 1.4).toFixed(2);
      const delay = (-(r1 * 3.2)).toFixed(2);
      flames.push(`<span class="il-flame ${isBack ? "il-flame--back" : "il-flame--front"}" style="--left:${left}%;--w:${width}vw;--h:${height}vh;--d:${duration}s;--dl:${delay}s"></span>`);
    }
    const emberCount = Math.round(10 + intensity * 18);
    const embers = effectSpans(emberCount, index => {
      const r1 = pseudoRandom(index + 419);
      const r2 = pseudoRandom(index + 457);
      const x = (index * 19 + Math.round(r1 * 14)) % 96 + 2;
      const size = (1.5 + r1 * 2.2).toFixed(1);
      const duration = (2.2 + r2 * 2.4).toFixed(2);
      const delay = (-(r1 * 4.2)).toFixed(2);
      const rise = Math.round(16 + r2 * 34);
      const dx = Math.round((r1 - 0.5) * 90);
      return `--x:${x}%;--s:${size}px;--d:${duration}s;--dl:${delay}s;--rise:${rise};--dx:${dx}px`;
    });
    return `<div class="il-effect-field il-effect-field--flame" style="--il-fx-i:${intensity}">
      <span class="il-flame-glow" aria-hidden="true"></span>
      ${flames.join("")}
      <span class="il-flame-embers" aria-hidden="true">${embers}</span>
    </div>`;
  }
  if (background.effect === "lamp") {
    return `<div class="il-effect-field il-effect-field--lamp" style="--il-fx-i:${intensity}"><span class="il-lamp-glow"></span><span class="il-lamp-cord"></span><span class="il-lamp-bulb"></span></div>`;
  }
  return "";
}

/* -------------------------------------------------------------------------- */
/*  Конфигурация                                                              */
/* -------------------------------------------------------------------------- */

export function buildDefaultConfig({ journalId = "" } = {}) {
  const lang = settingsLanguage();
  const texts = {};
  for (const [key, value] of Object.entries(BASE_TEXTS)) texts[key] = translateUiString(value, lang);
  const categories = DEFAULT_SECTIONS.map(section => ({
    id: section.id,
    label: translateUiString(section.label, lang),
    type: "cards",
    showAll: true,
    showSheetButton: true,
    cards: [],
    subcategories: []
  }));
  return {
    version: CONFIG_VERSION,
    texts,
    journalTarget: { journalId: journalId || "", pageId: "" },
    background: normalizeBackground(),
    categories
  };
}

function normalizeCards(list, usedCardIds) {
  return (Array.isArray(list) ? list : [])
    .filter(card => card && typeof card === "object")
    .map(card => {
      let cardId = asString(card.id) || uid("card");
      if (usedCardIds.has(cardId)) cardId = uid("card");
      usedCardIds.add(cardId);
      return {
        id: cardId,
        name: asString(card.name) || "Без имени",
        className: asString(card.className),
        race: asString(card.race),
        img: asString(card.img),
        actorId: asString(card.actorId),
        journalId: asString(card.journalId),
        pageId: asString(card.pageId),
        accent: asString(card.accent),
        hidden: Boolean(card.hidden)
      };
    });
}

const DIALOG_FORMATS = ["auto", "discord", "colon", "blank", "custom"];
const DIALOG_NARRATOR = "__narrator__";
const DIALOG_DEFAULT_CUSTOM_REGEX = "^(?<speaker>.{1,60}?)\\s*:\\s*(?<text>.*)$";
const DIALOG_DISCORD_HEADER_RE = /^(?<speaker>.{1,80}?)\s+[—–-]\s+(?:.*?)\b\d{1,2}:\d{2}(?:\s*(?:AM|PM))?\s*$/iu;
const DIALOG_COLON_RE = /^\s*([^\s:][^:\n]{0,59}?)\s*:\s*(.*)$/u;
const DIALOG_TIME_RE = /\b(\d{1,2}:\d{2}(?:\s*(?:AM|PM))?)\s*$/iu;
const DIALOG_MENTION_ONLY_RE = /^\s*@[^:\n]{1,80}\s*$/u;

function clampNumber(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function normalizeChronicle(raw) {
  const data = raw && typeof raw === "object" ? raw : {};
  const mode = ["list", "slides", "carousel"].includes(data.mode) ? data.mode : "list";
  const appearance = ["blurred", "standard", "minimal"].includes(data.appearance) ? data.appearance : "blurred";
  return {
    mode,
    appearance,
    heightVh: Math.round(clampNumber(data.heightVh, 35, 90, 60)),
    widthPct: Math.round(clampNumber(data.widthPct, 50, 100, 100)),
    edgeBlur: Math.round(clampNumber(data.edgeBlur, 0, 100, 55)),
    dim: Math.round(clampNumber(data.dim, 0, 100, 30))
  };
}

export const COLOR_SCHEMES = [
  {
    id: "gold",
    label: "Золото и пепел",
    swatch: ["#d9a66c", "#f5d6a6", "#5a3a27"],
    vars: {
      gold: "#d9a66c", goldLight: "#f5d6a6", goldDeep: "#9a6a3d",
      goldRgb: "217, 166, 108", goldLightRgb: "245, 214, 166"
    }
  },
  {
    id: "steel",
    label: "Холодная сталь",
    swatch: ["#8fb9da", "#d7eeff", "#2c4d68"],
    vars: {
      gold: "#8fb9da", goldLight: "#d7eeff", goldDeep: "#4c7897",
      goldRgb: "143, 185, 218", goldLightRgb: "215, 238, 255"
    }
  },
  {
    id: "forest",
    label: "Изумрудный лес",
    swatch: ["#8bc48a", "#d5f2c4", "#2f5b42"],
    vars: {
      gold: "#8bc48a", goldLight: "#d5f2c4", goldDeep: "#4a7c55",
      goldRgb: "139, 196, 138", goldLightRgb: "213, 242, 196"
    }
  },
  {
    id: "crimson",
    label: "Багровый закат",
    swatch: ["#dd886a", "#ffcfb0", "#6b2b27"],
    vars: {
      gold: "#dd886a", goldLight: "#ffcfb0", goldDeep: "#94483e",
      goldRgb: "221, 136, 106", goldLightRgb: "255, 207, 176"
    }
  },
  {
    id: "violet",
    label: "Фиолетовые сумерки",
    swatch: ["#b49ad8", "#ead9ff", "#473462"],
    vars: {
      gold: "#b49ad8", goldLight: "#ead9ff", goldDeep: "#6a4d8d",
      goldRgb: "180, 154, 216", goldLightRgb: "234, 217, 255"
    }
  },
  {
    id: "ash",
    label: "Пепел и кость",
    swatch: ["#b8b1a4", "#eee8dc", "#4f4a42"],
    vars: {
      gold: "#b8b1a4", goldLight: "#eee8dc", goldDeep: "#7a7368",
      goldRgb: "184, 177, 164", goldLightRgb: "238, 232, 220"
    }
  }
];

export const BACKGROUND_EFFECTS = [
  { id: "none", label: "Без эффекта" },
  { id: "sparks", label: "Искры" },
  { id: "rain", label: "Дождь" },
  { id: "snow", label: "Снег" },
  { id: "ash", label: "Пепел" },
  { id: "flame", label: "Пламя" },
  { id: "lamp", label: "Мигающая лампочка" }
];

function safeDecodePath(value) {
  const raw = asString(value).trim();
  try { return decodeURIComponent(raw); } catch (err) { return raw; }
}

export function normalizeBackground(raw) {
  const data = raw && typeof raw === "object" ? raw : {};
  const schemeIds = COLOR_SCHEMES.map(item => item.id);
  const effectIds = BACKGROUND_EFFECTS.map(item => item.id);
  return {
    art: safeDecodePath(data.art),
    scheme: schemeIds.includes(data.scheme) ? data.scheme : "gold",
    effect: effectIds.includes(data.effect) ? data.effect : "sparks",
    intensity: Math.round(clampNumber(data.intensity, 10, 100, 60)),
    dim: Math.round(clampNumber(data.dim, 0, 90, 25))
  };
}

function backgroundScheme(id) {
  return COLOR_SCHEMES.find(item => item.id === id) ?? COLOR_SCHEMES[0];
}

function cssSafeUrl(path) {
  let value = safeDecodePath(path);
  if (!/^(?:[a-z][a-z0-9+.-]*:|\/\/|\/)/iu.test(value)) value = `/${value}`;
  try { value = encodeURI(value); } catch (err) { /* noop */ }
  return value.replace(/['"]/g, ch => (ch === "'" ? "%27" : "%22")).replace(/#/g, "%23");
}

function createDialogMusic(raw = {}) {
  const data = raw && typeof raw === "object" ? raw : {};
  const rawVolume = Number(data.volume);
  const volume = Number.isFinite(rawVolume) ? Math.min(1, Math.max(0, rawVolume)) : 0.6;
  return {
    playlistId: asString(data.playlistId),
    trackId: asString(data.trackId),
    src: asString(data.src),
    volume,
    autoplay: data.autoplay !== false
  };
}

function normalizeDialogLine(raw, usedIds) {
  if (!raw || typeof raw !== "object") return null;
  let lineId = asString(raw.id) || uid("line");
  if (usedIds.has(lineId)) lineId = uid("line");
  usedIds.add(lineId);
  return {
    id: lineId,
    speaker: asString(raw.speaker).trim(),
    text: asString(raw.text),
    time: asString(raw.time),
    override: asString(raw.override),
    art: asString(raw.art),
    artCaption: asString(raw.artCaption)
  };
}

export function normalizeDialog(raw) {
  const data = raw && typeof raw === "object" ? raw : {};
  const format = DIALOG_FORMATS.includes(data.format) ? data.format : "auto";
  const usedIds = new Set();
  const lines = (Array.isArray(data.lines) ? data.lines : [])
    .map(line => normalizeDialogLine(line, usedIds))
    .filter(Boolean);
  const mapping = {};
  if (data.mapping && typeof data.mapping === "object") {
    for (const [speaker, cardId] of Object.entries(data.mapping)) {
      const key = asString(speaker).trim();
      if (!key) continue;
      mapping[key] = asString(cardId);
    }
  }
  return {
    title: asString(data.title),
    raw: asString(data.raw),
    format,
    headerRegex: asString(data.headerRegex),
    ignoreMentions: data.ignoreMentions !== false,
    mapping,
    lines,
    music: createDialogMusic(data.music)
  };
}

function createDefaultDialog() {
  return normalizeDialog({
    format: "auto",
    headerRegex: "",
    ignoreMentions: true,
    mapping: {},
    lines: [],
    music: { volume: 0.6, autoplay: true }
  });
}

function cleanDialogText(raw) {
  return asString(raw)
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/^\s*\n+/, "")
    .replace(/\n+\s*$/, "")
    .trim();
}

function dialogMatchSpeaker(match) {
  const groups = match?.groups ?? {};
  return asString(groups.speaker ?? groups.name ?? groups[1] ?? match?.[1] ?? "").trim();
}

function dialogMatchText(match) {
  const groups = match?.groups ?? {};
  if (Object.prototype.hasOwnProperty.call(groups, "text")) return asString(groups.text);
  if (Object.prototype.hasOwnProperty.call(groups, "message")) return asString(groups.message);
  if (match && match.length > 2 && match[2] !== undefined) return asString(match[2]);
  return "";
}

function compileDialogRegex(pattern) {
  const source = asString(pattern).trim();
  if (!source) return null;
  try {
    return new RegExp(source, "u");
  } catch (err) {
    return null;
  }
}

function collectDialogByHeaders(sourceLines, matchFn, { ignoreMentions = true } = {}) {
  const messages = [];
  let current = null;
  const finalize = () => {
    if (!current) return;
    const text = cleanDialogText(current.textParts.join("\n"));
    if (text) messages.push({ speaker: current.speaker, text, time: current.time });
    current = null;
  };
  const isHeaderAt = index => {
    const line = sourceLines[index] ?? "";
    return Boolean(matchFn(line));
  };
  for (let i = 0; i < sourceLines.length; i++) {
    const line = sourceLines[i];
    const match = matchFn(line);
    if (match) {
      finalize();
      const speaker = dialogMatchSpeaker(match);
      const timeMatch = line.match(DIALOG_TIME_RE);
      current = {
        speaker: speaker || "Рассказчик",
        time: timeMatch ? timeMatch[1] : "",
        textParts: []
      };
      const initialText = dialogMatchText(match);
      if (initialText) current.textParts.push(initialText);
      continue;
    }
    if (ignoreMentions && DIALOG_MENTION_ONLY_RE.test(line)) {
      let next = i + 1;
      while (next < sourceLines.length && !sourceLines[next].trim()) next++;
      if (next < sourceLines.length && isHeaderAt(next)) continue;
    }
    if (current) current.textParts.push(line);
  }
  finalize();
  return messages;
}

function parseDialogByBlankBlocks(text) {
  const blocks = text.split(/\n[ \t]*\n+/u).map(block => block.replace(/^\n+|\n+$/g, "")).filter(block => block.trim());
  const messages = [];
  for (const block of blocks) {
    const lines = block.split("\n");
    const first = (lines[0] || "").trim();
    if (!first) continue;
    const rest = lines.slice(1).join("\n");
    if (rest.trim()) {
      messages.push({ speaker: first, text: cleanDialogText(rest), time: "" });
      continue;
    }
    const colon = first.match(DIALOG_COLON_RE);
    if (colon && colon[2]?.trim()) {
      messages.push({ speaker: colon[1].trim(), text: cleanDialogText(colon[2]), time: "" });
    } else {
      messages.push({ speaker: "Рассказчик", text: cleanDialogText(first), time: "" });
    }
  }
  return messages;
}

/**
 * Разбирает скопированный текст переписки на реплики.
 * Поддерживает Discord-заголовки, «Имя: текст», блоки через пустую строку и свой regex.
 */
export function parseDialogText(raw, options = {}) {
  const text = asString(raw).replace(/\r\n?/g, "\n");
  const requested = DIALOG_FORMATS.includes(options.format) ? options.format : "auto";
  const ignoreMentions = options.ignoreMentions !== false;
  const sourceLines = text.split("\n");

  const parseFormat = format => {
    if (format === "discord") {
      return collectDialogByHeaders(sourceLines, line => line.match(DIALOG_DISCORD_HEADER_RE), { ignoreMentions });
    }
    if (format === "colon") {
      return collectDialogByHeaders(sourceLines, line => line.match(DIALOG_COLON_RE), { ignoreMentions: false });
    }
    if (format === "custom") {
      const rx = compileDialogRegex(options.headerRegex || DIALOG_DEFAULT_CUSTOM_REGEX) || compileDialogRegex(DIALOG_DEFAULT_CUSTOM_REGEX);
      return collectDialogByHeaders(sourceLines, line => line.match(rx), { ignoreMentions });
    }
    return parseDialogByBlankBlocks(text);
  };

  let format = requested;
  if (format === "auto") {
    const discordCount = collectDialogByHeaders(sourceLines, line => line.match(DIALOG_DISCORD_HEADER_RE), { ignoreMentions }).length;
    if (discordCount > 0) {
      format = "discord";
    } else {
      const colonCount = collectDialogByHeaders(sourceLines, line => line.match(DIALOG_COLON_RE), { ignoreMentions: false }).length;
      format = colonCount >= 2 ? "colon" : "blank";
    }
  }
  const lines = parseFormat(format).filter(line => line.text.trim());
  return { format, lines };
}

function mergeParsedDialogLines(dialog, parsedLines) {
  const previous = Array.isArray(dialog.lines) ? dialog.lines : [];
  const usedIds = new Set();
  return parsedLines.map((msg, index) => {
    const old = previous[index];
    const sameSpeaker = old && old.speaker === msg.speaker;
    let lineId = sameSpeaker && old.id ? old.id : uid("line");
    if (usedIds.has(lineId)) lineId = uid("line");
    usedIds.add(lineId);
    return {
      id: lineId,
      speaker: asString(msg.speaker).trim() || "Рассказчик",
      text: asString(msg.text),
      time: asString(msg.time),
      override: sameSpeaker ? asString(old.override) : "",
      art: sameSpeaker ? asString(old.art) : "",
      artCaption: sameSpeaker ? asString(old.artCaption) : ""
    };
  });
}

export function reparseDialog(dialog) {
  if (!dialog) return { format: "blank", lines: [] };
  const parsed = parseDialogText(dialog.raw, {
    format: dialog.format,
    headerRegex: dialog.headerRegex,
    ignoreMentions: dialog.ignoreMentions
  });
  dialog.lines = mergeParsedDialogLines(dialog, parsed.lines);
  return parsed;
}

function isDialogCategory(category) {
  return category?.type === "dialog";
}

export function normalizeConfig(raw, fallback = null) {
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.categories)) return fallback ?? buildDefaultConfig();

  const texts = { ...BASE_TEXTS };
  if (raw.texts && typeof raw.texts === "object") {
    for (const key of Object.keys(BASE_TEXTS)) {
      if (Object.prototype.hasOwnProperty.call(raw.texts, key)) texts[key] = asString(raw.texts[key]);
    }
  }
  if (!texts.title.trim()) texts.title = BASE_TEXTS.title;
  if (!texts.journalLabel.trim()) texts.journalLabel = BASE_TEXTS.journalLabel;
  if (!texts.sheetLabel.trim()) texts.sheetLabel = BASE_TEXTS.sheetLabel;

  const usedCatIds = new Set();
  const usedSubIds = new Set();
  const usedCardIds = new Set();
  const categories = raw.categories
    .filter(cat => cat && typeof cat === "object")
    .map(cat => {
      let catId = asString(cat.id) || uid("cat");
      if (usedCatIds.has(catId)) catId = uid("cat");
      usedCatIds.add(catId);

      const cards = normalizeCards(cat.cards, usedCardIds);
      const subcategories = (Array.isArray(cat.subcategories) ? cat.subcategories : [])
        .filter(sub => sub && typeof sub === "object")
        .map(sub => {
          let subId = asString(sub.id) || uid("sub");
          if (usedSubIds.has(subId)) subId = uid("sub");
          usedSubIds.add(subId);
          const out = {
            id: subId,
            label: asString(sub.label) || "Без названия",
            cards: normalizeCards(sub.cards, usedCardIds)
          };
          if (sub.dialog) out.dialog = normalizeDialog(sub.dialog);
          return out;
        });

      const catType = cat.type === "chronicle" ? "chronicle" : (cat.type === "dialog" ? "dialog" : "cards");
      const category = {
        id: catId,
        label: asString(cat.label) || "Без названия",
        type: catType,
        showAll: cat.showAll !== false,
        showSheetButton: cat.showSheetButton !== false,
        cards: subcategories.length ? [] : cards,
        subcategories
      };
      if (catType === "dialog" || cat.dialog) category.dialog = normalizeDialog(cat.dialog);
      if (catType === "chronicle" || cat.chronicle) category.chronicle = normalizeChronicle(cat.chronicle);
      if (catType === "dialog") {
        for (const sub of subcategories) {
          if (sub.dialog || catType === "dialog") sub.dialog = normalizeDialog(sub.dialog);
        }
      }
      return category;
    });

  if (!categories.length) {
    categories.push({ id: uid("cat"), label: "Новый раздел", type: "cards", showAll: true, showSheetButton: true, cards: [], subcategories: [] });
  }

  const rawTarget = raw.journalTarget && typeof raw.journalTarget === "object" ? raw.journalTarget : {};
  return {
    version: CONFIG_VERSION,
    texts,
    journalTarget: {
      journalId: asString(rawTarget.journalId),
      pageId: asString(rawTarget.pageId)
    },
    background: normalizeBackground(raw.background),
    categories
  };
}

/* -------------------------------------------------------------------------- */
/*  Разметка лендинга                                                         */
/* -------------------------------------------------------------------------- */

function isChronicleCategory(category) {
  return category?.type === "chronicle";
}

function categoryShowsAll(category) {
  return category?.showAll !== false;
}

function railMarkup(config, activeCategoryId, activeSubcategoryId) {
  return config.categories.map((category, index) => {
    const active = category.id === activeCategoryId;
    const label = category.label || "Без названия";
    const subs = category.subcategories ?? [];
    let subMarkup = "";
    if (active && subs.length) {
      const allActive = categoryShowsAll(category) && !subs.some(s => s.id === activeSubcategoryId);
      const allButton = categoryShowsAll(category)
        ? `<button type="button" class="il-rail-subitem${allActive ? " is-active" : ""}" data-subcategory-tab="__all__" data-drop-category="${escapeHtml(category.id)}" aria-pressed="${allActive}" title="Все подкатегории">
            <span class="il-rail-subs-dot" aria-hidden="true"></span>
            <span class="il-rail-sublabel">Все</span>
          </button>`
        : "";
      const items = subs.map(sub => {
        const subActive = sub.id === activeSubcategoryId;
        const subLabel = sub.label || "Без названия";
        return `<button type="button" class="il-rail-subitem${subActive ? " is-active" : ""}" data-subcategory-tab="${escapeHtml(sub.id)}" data-drop-category="${escapeHtml(category.id)}" data-drop-subcategory="${escapeHtml(sub.id)}" aria-pressed="${subActive}" title="${escapeHtml(subLabel)}">
            <span class="il-rail-subs-dot" aria-hidden="true"></span>
            <span class="il-rail-sublabel">${escapeHtml(subLabel)}</span>
          </button>`;
      }).join("");
      subMarkup = `<div class="il-rail-subs" role="group" aria-label="Подкатегории раздела ${escapeHtml(label)}">${allButton}${items}</div>`;
    }
    return `<div class="il-rail-group">
      <button type="button" class="il-rail-item${active ? " is-active" : ""}" data-category-tab="${escapeHtml(category.id)}" data-drop-category="${escapeHtml(category.id)}" aria-pressed="${active}" title="${escapeHtml(label)}">
        <span class="il-rail-index" aria-hidden="true">${pad2(index + 1)}</span>
        <span class="il-rail-label">${escapeHtml(label)}</span>
      </button>
      ${subMarkup}
    </div>`;
  }).join("");
}

function getActiveGroup(config, activeCategoryId, activeSubcategoryId) {
  const category = config.categories.find(c => c.id === activeCategoryId) ?? config.categories[0];
  const subs = category?.subcategories ?? [];
  if (subs.length) {
    const exact = subs.find(s => s.id === activeSubcategoryId) ?? null;
    const sub = exact ?? (categoryShowsAll(category) ? null : (subs[0] ?? null));
    if (sub) return { category, sub, isSub: true, isAggregate: false, label: sub.label || "Без названия", cards: sub.cards ?? [] };
    return { category, sub: null, isSub: false, isAggregate: true, label: category?.label || "Без названия", cards: [] };
  }
  return { category, sub: null, isSub: false, isAggregate: false, label: category?.label || "Без названия", cards: category?.cards ?? [] };
}

function cardMarkup(card, index, config, { isGM = false, allowSheetButton = true } = {}) {
  const name = card.name || "Без имени";
  const accent = card.accent || CARD_ACCENTS[index % CARD_ACCENTS.length];
  const hasJournal = Boolean(card.journalId);
  const showSheet = allowSheetButton && Boolean(card.actorId || hasJournal);
  const sheetLabel = config.texts.sheetLabel || BASE_TEXTS.sheetLabel;
  const isHidden = Boolean(card.hidden);
  const hiddenClass = isHidden ? " il-hero-card--hidden" : "";

  const imgMarkup = card.img
    ? `<img src="${escapeHtml(card.img)}" alt="" draggable="false">`
    : `<span class="il-portrait-empty" aria-hidden="true"><span class="il-portrait-empty-mark">${escapeHtml((name.trim()[0] || "?").toUpperCase())}</span></span>`;

  const classRow = card.className
    ? `<span class="il-hero-meta il-hero-meta--class"><span class="il-hero-class">${escapeHtml(card.className)}</span></span>`
    : "";
  const raceRow = card.race
    ? `<span class="il-hero-meta il-hero-meta--race"><span class="il-sep" aria-hidden="true"></span><span class="il-hero-race">${escapeHtml(card.race)}</span></span>`
    : "";
  const sheetButton = showSheet
    ? `<button type="button" class="il-sheet-button" data-sheet="${escapeHtml(card.id)}" aria-label="${escapeHtml(sheetLabel)} — ${escapeHtml(name)}">${ICONS.scroll}<span>${escapeHtml(sheetLabel)}</span></button>`
    : "";
  const journalCta = hasJournal
    ? `<span class="il-card-cta">Открыть историю ${ICONS.arrow}</span>`
    : "";
  const visibilityButton = isGM
    ? `<button type="button" class="il-card-visibility${isHidden ? " is-hidden" : ""}" data-card-visibility="${escapeHtml(card.id)}" aria-pressed="${isHidden}" title="${isHidden ? "Показать игрокам" : "Скрыть от игроков"}" aria-label="${isHidden ? "Показать карточку игрокам" : "Скрыть карточку от игроков"}">${isHidden ? ICONS.eyeOff : ICONS.eye}<span>${isHidden ? "Скрыта" : "Скрыть"}</span></button>`
    : "";

  return `<article class="il-hero-card${hiddenClass}" role="listitem" data-hero="${escapeHtml(card.id)}" style="--il-hero-accent:${escapeHtml(accent)};--il-index:${index}">
      <button type="button" class="il-card-open" data-card-journal="${escapeHtml(card.id)}" aria-label="${escapeHtml(name)} — открыть страницу в журнале"></button>
      <span class="il-portrait" aria-hidden="true">${imgMarkup}</span>
      <span class="il-card-veil" aria-hidden="true"></span>
      <span class="il-card-shine" aria-hidden="true"></span>
      <span class="il-card-sparks" aria-hidden="true">${Array.from({ length: 6 }, () => "<span></span>").join("")}</span>
      <span class="il-card-frame" aria-hidden="true"></span>
      <span class="il-card-order" aria-hidden="true">${roman(index + 1)}</span>
      ${visibilityButton}
      <span class="il-card-body">
        <span class="il-hero-name">${escapeHtml(name)}</span>
        ${classRow}
        ${raceRow}
        <span class="il-card-actions${showSheet ? " il-card-actions--with-sheet" : ""}">
          ${sheetButton}
          ${journalCta}
        </span>
      </span>
    </article>`;
}

function emptyStateMarkup(category, { isGM = false, isSub = false } = {}) {
  const label = escapeHtml(category?.label || "Без названия");
  const gmAction = isGM
    ? `<p class="il-empty-note">Добавьте первую карточку, перетащите актёра на лендинг или настройте тексты, фон и разделы кнопкой «Настроить».</p>
       <button type="button" class="il-empty-add" data-empty-add>${ICONS.plus}<span>Добавить карточку</span></button>`
    : `<p class="il-empty-note">Записи появятся здесь позже.</p>`;
  const title = isSub ? `В подкатегории «${label}» пока нет записей` : `В разделе «${label}» пока нет записей`;
  return `<div class="il-empty">
      <span class="il-empty-emblem" aria-hidden="true">${ICONS.emblem}</span>
      <p class="il-empty-title">${title}</p>
      ${gmAction}
    </div>`;
}

function chronicleCardMarkup(card, config, { isGM = false, kicker = "", text = "", allowSheetButton = true, sheetLabel = "Лист персонажа" } = {}) {
  const name = card.name || "Без имени";
  const accent = card.accent || CARD_ACCENTS[0];
  const hasJournal = Boolean(card.journalId);
  const showSheet = allowSheetButton && Boolean(card.actorId || hasJournal);
  const isHidden = Boolean(card.hidden);
  const hiddenWrapClass = isHidden ? " il-chronicle-wrap--hidden" : "";
  const imgSrc = card.img ? `<img src="${escapeHtml(card.img)}" alt="" draggable="false">` : "";
  const artMarkup = card.img
    ? imgSrc
    : `<span class="il-portrait-empty il-chronicle-placeholder" aria-hidden="true"><span class="il-portrait-empty-mark">${escapeHtml((name.trim()[0] || "?").toUpperCase())}</span></span>`;
  const classRow = card.className
    ? `<span class="il-hero-meta il-hero-meta--class"><span class="il-hero-class">${escapeHtml(card.className)}</span></span>`
    : "";
  const raceRow = card.race
    ? `<span class="il-hero-meta il-hero-meta--race"><span class="il-sep" aria-hidden="true"></span><span class="il-hero-race">${escapeHtml(card.race)}</span></span>`
    : "";
  const paragraphs = String(text || "").split(/\n+/).map(part => part.trim()).filter(Boolean);
  const textBody = paragraphs.length
    ? paragraphs.map(part => `<p>${escapeHtml(part)}</p>`).join("")
    : `<p class="il-chronicle-empty-text">Текст этой страницы журнала пока не заполнен. Двойной клик откроет страницу целиком.</p>`;
  const visibilityButton = isGM
    ? `<button type="button" class="il-card-visibility${isHidden ? " is-hidden" : ""}" data-card-visibility="${escapeHtml(card.id)}" aria-pressed="${isHidden}" title="${isHidden ? "Показать игрокам" : "Скрыть от игроков"}" aria-label="${isHidden ? "Показать карточку игрокам" : "Скрыть карточку от игроков"}">${isHidden ? ICONS.eyeOff : ICONS.eye}<span>${isHidden ? "Скрыта" : "Скрыть"}</span></button>`
    : "";
  const safeSheetLabel = sheetLabel || "Лист персонажа";
  const sheetButton = showSheet
    ? `<button type="button" class="il-chronicle-open il-chronicle-sheet" data-sheet="${escapeHtml(card.id)}" aria-label="${escapeHtml(safeSheetLabel)} — ${escapeHtml(name)}" title="${escapeHtml(safeSheetLabel)}">${ICONS.scroll}<span>${escapeHtml(safeSheetLabel)}</span></button>`
    : "";
  const openButton = hasJournal
    ? `<button type="button" class="il-chronicle-open" data-card-journal="${escapeHtml(card.id)}" aria-label="Открыть страницу журнала «${escapeHtml(name)}»" title="Открыть страницу журнала">${ICONS.book}<span>Открыть в журнале</span></button>`
    : "";

  return `<div class="il-chronicle-wrap${hiddenWrapClass}" role="listitem" style="--il-hero-accent:${escapeHtml(accent)}">
      ${card.img ? `<div class="il-chronicle-aura" aria-hidden="true">${imgSrc}</div>` : ""}
      <article class="il-chronicle-card" data-chronicle="${escapeHtml(card.id)}" tabindex="0" role="button" aria-pressed="false" aria-label="${escapeHtml(name)} — нажмите, чтобы проявить текст из журнала; двойной клик откроет страницу журнала">
        <span class="il-chronicle-art" aria-hidden="true">${artMarkup}</span>
        <span class="il-chronicle-veil" aria-hidden="true"></span>
        <span class="il-chronicle-frame" aria-hidden="true"></span>
        <div class="il-chronicle-controls">
          ${visibilityButton}
          ${sheetButton}
          ${openButton}
        </div>
        <div class="il-chronicle-head">
          <span class="il-chronicle-kicker">${escapeHtml(kicker || "Летопись")}</span>
          <h2 class="il-chronicle-title">${escapeHtml(name)}</h2>
          ${classRow}
          ${raceRow}
          <span class="il-chronicle-hint">${ICONS.book}<span>Нажмите, чтобы проявить текст · Двойной клик — открыть журнал</span></span>
        </div>
        <div class="il-chronicle-text">
          <span class="il-chronicle-text-kicker">Из журнала</span>
          <div class="il-chronicle-text-body">${textBody}</div>
          <span class="il-chronicle-text-hint">Двойной клик — открыть страницу журнала</span>
        </div>
      </article>
    </div>`;
}

function chronicleStyleVars(raw) {
  const c = normalizeChronicle(raw);
  const blur = c.edgeBlur;
  const solid = Math.round(46 - blur * 0.36);
  const mid = Math.round(64 - blur * 0.33);
  const end = Math.round(80 - blur * 0.22);
  const aura = Math.round(34 + blur * 0.5);
  return `--il-chr-height:${c.heightVh}vh;--il-chr-width:${c.widthPct}%;--il-chr-mask-solid:${solid}%;--il-chr-mask-mid:${mid}%;--il-chr-mask-end:${end}%;--il-chr-aura-blur:${aura}px;--il-chr-dim:${c.dim};`;
}

function chronicleListMarkup(cards, config, { isGM = false, kicker = "", getCardText = null, allowSheetButton = true } = {}) {
  const sheetLabel = config.texts.sheetLabel || BASE_TEXTS.sheetLabel;
  return `<div class="il-chronicle-list" role="list">${cards.map(card => chronicleCardMarkup(card, config, {
    isGM,
    kicker,
    text: typeof getCardText === "function" ? getCardText(card) : "",
    allowSheetButton,
    sheetLabel
  })).join("")}</div>`;
}

function chronicleShowcaseMarkup(entries, category, config, settings, { isGM = false, getCardText = null, allowSheetButton = true } = {}) {
  const mode = settings.mode === "slides" ? "slides" : "carousel";
  const sheetLabel = config.texts.sheetLabel || BASE_TEXTS.sheetLabel;
  const style = chronicleStyleVars(settings);
  const cards = entries.map((entry, index) => {
    const cardHtml = chronicleCardMarkup(entry.card, config, {
      isGM,
      kicker: entry.kicker,
      text: typeof getCardText === "function" ? getCardText(entry.card) : "",
      allowSheetButton,
      sheetLabel
    });
    if (mode === "slides") {
      return `<div class="il-chronicle-slide${index === 0 ? " is-current" : ""}" data-chronicle-slide="${index}">${cardHtml}</div>`;
    }
    return cardHtml;
  }).join("");
  const showNav = entries.length > 1;
  const nav = showNav
    ? `<div class="il-chronicle-nav">
        <button type="button" class="il-chronicle-nav-btn il-chronicle-nav-btn--prev" data-chronicle-nav="-1" aria-label="Предыдущая карточка" title="Назад">${ICONS.arrow}</button>
        ${mode === "slides" ? `<span class="il-chronicle-counter" data-chronicle-counter>1 / ${entries.length}</span>` : ""}
        <button type="button" class="il-chronicle-nav-btn" data-chronicle-nav="1" aria-label="Следующая карточка" title="Вперёд">${ICONS.arrow}</button>
      </div>`
    : "";
  const appearance = settings.appearance || "blurred";
  return `<div class="il-stage-group il-stage-group--chronicle il-stage-group--showcase il-chronicle-style--${appearance}" data-drop-category="${escapeHtml(category?.id || "")}" style="${style}">
    <div class="il-chronicle-showcase il-chronicle-showcase--${mode}" data-chronicle-showcase="${mode}">
      <div class="il-chronicle-list il-chronicle-list--${mode}" data-chronicle-deck role="list">${cards}</div>
      ${nav}
    </div>
  </div>`;
}

function pluralRu(n, forms) {
  const abs = Math.abs(Number(n) || 0);
  const mod10 = abs % 10;
  const mod100 = abs % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
  return forms[2];
}

function cleanDialogSpeaker(raw) {
  return asString(raw).trim().replace(/^@+/, "");
}

function dialogSpeakerKey(speaker) {
  return asString(speaker).trim();
}

function allCardsInConfig(config) {
  const out = [];
  const seen = new Set();
  const push = (card, category, subcategory) => {
    if (!card || !card.id || seen.has(card.id)) return;
    seen.add(card.id);
    out.push({ card, category, subcategory });
  };
  for (const category of config?.categories ?? []) {
    for (const card of category.cards ?? []) push(card, category, null);
    for (const sub of category.subcategories ?? []) {
      for (const card of sub.cards ?? []) push(card, category, sub);
    }
  }
  return out;
}

function dialogMusicConfigured(music) {
  if (!music) return false;
  return Boolean(asString(music.playlistId) || asString(music.src));
}

function resolveDialogLine(config, dialog, line) {
  const override = asString(line?.override);
  const mappedRaw = override === DIALOG_NARRATOR
    ? DIALOG_NARRATOR
    : (override || asString(dialog?.mapping?.[dialogSpeakerKey(line?.speaker)]));
  let card = null;
  if (mappedRaw && mappedRaw !== DIALOG_NARRATOR) {
    const found = findCardInConfig(config, mappedRaw);
    card = found.card || null;
  }
  const rawName = cleanDialogSpeaker(line?.speaker);
  const narrator = !card;
  const label = card ? (card.name || "Без имени") : (rawName || "Рассказчик");
  return { card, narrator, label, rawName, hidden: Boolean(card?.hidden) };
}

function dialogTextMarkup(text) {
  const paragraphs = asString(text).split(/\n{2,}/u).map(part => part.trim()).filter(Boolean);
  if (!paragraphs.length) return `<p class="il-dialog-empty-text">…</p>`;
  return paragraphs.map(part => `<p>${escapeHtml(part).replace(/\n/g, "<br>")}</p>`).join("");
}

function dialogHeadMarkup(category, sub, dialog, lines) {
  const kicker = sub
    ? `${category?.label || "Диалог"} · ${sub.label || "Без названия"}`
    : `${category?.label || "Диалог"}`;
  const title = (asString(dialog?.title).trim() || (sub ? sub.label : category?.label) || "Диалог");
  const count = lines.length
    ? `<span class="il-dialog-meta-count">${lines.length} ${pluralRu(lines.length, ["реплика", "реплики", "реплик"])}</span>`
    : "";
  const musicChip = dialogMusicConfigured(dialog?.music)
    ? `<button type="button" class="il-dialog-music-chip" data-dialog-music-toggle aria-pressed="true" title="Выключить или включить фоновую музыку">${ICONS.music}<span>Музыка</span></button>`
    : "";
  return `<div class="il-dialog-head">
      <div class="il-group-head il-group-head--dialog">
        <span class="il-group-kicker">${escapeHtml(kicker)}</span>
        <h2 class="il-group-title">${escapeHtml(title)}</h2>
        <span class="il-group-line" aria-hidden="true"></span>
      </div>
      ${(count || musicChip) ? `<div class="il-dialog-meta">${count}${musicChip}</div>` : ""}
    </div>`;
}

function dialogLineMarkup(category, sub, dialog, config, line, index, side, speaker) {
  const card = speaker.card;
  const accent = card?.accent || CARD_ACCENTS[index % CARD_ACCENTS.length];
  const hiddenClass = speaker.hidden ? " is-hidden" : "";
  const art = asString(line.art).trim();
  const artMarkup = art
    ? `<figure class="il-dialog-art" data-dialog-art="${escapeHtml(art)}" data-dialog-art-caption="${escapeHtml(line.artCaption || speaker.label || "")}">
        <img src="${escapeHtml(art)}" alt="${escapeHtml(line.artCaption || speaker.label || "Иллюстрация к диалогу")}" loading="lazy" draggable="false">
        ${line.artCaption ? `<figcaption>${escapeHtml(line.artCaption)}</figcaption>` : ""}
      </figure>`
    : "";
  if (speaker.narrator) {
    const narratorName = cleanDialogSpeaker(line.speaker);
    return `${artMarkup}<div class="il-dialog-narrator${hiddenClass}" data-dialog-line="${escapeHtml(line.id)}" style="--il-hero-accent:${escapeHtml(accent)};--il-dialog-index:${index}">
        ${narratorName ? `<span class="il-dialog-narrator-name">${escapeHtml(narratorName)}</span>` : ""}
        <div class="il-dialog-narrator-text">${dialogTextMarkup(line.text)}</div>
      </div>`;
  }
  const avatar = card?.img
    ? `<img src="${escapeHtml(card.img)}" alt="" loading="lazy" draggable="false">`
    : `<span class="il-dialog-avatar-empty" aria-hidden="true">${escapeHtml((speaker.label.trim()[0] || "?").toUpperCase())}</span>`;
  const meta = [card?.className, card?.race].filter(Boolean).map(escapeHtml).join(" · ");
  return `${artMarkup}<div class="il-dialog-line il-dialog-line--${side}${hiddenClass}" data-dialog-line="${escapeHtml(line.id)}" style="--il-hero-accent:${escapeHtml(accent)};--il-dialog-index:${index}">
      <span class="il-dialog-avatar" aria-hidden="true">${avatar}</span>
      <div class="il-dialog-bubble">
        <div class="il-dialog-line-head">
          <span class="il-dialog-name">${escapeHtml(speaker.label)}</span>
          ${meta ? `<span class="il-dialog-sub">${meta}</span>` : ""}
        </div>
        <div class="il-dialog-text">${dialogTextMarkup(line.text)}</div>
      </div>
    </div>`;
}

function dialogMarkup(category, sub, dialog, config, { isGM = false } = {}) {
  const lines = Array.isArray(dialog?.lines) ? dialog.lines : [];
  const dropAttrs = `data-drop-category="${escapeHtml(category?.id || "")}"${sub ? ` data-drop-subcategory="${escapeHtml(sub.id)}"` : ""}`;
  const head = dialogHeadMarkup(category, sub, dialog, lines);
  if (!lines.length) {
    const gmAction = isGM
      ? `<p class="il-empty-note">Вставьте текст переписки в редакторе и разберите его на реплики.</p>
         <button type="button" class="il-empty-add" data-dialog-edit>${ICONS.sliders}<span>Настроить диалог</span></button>`
      : `<p class="il-empty-note">Реплики появятся здесь позже.</p>`;
    return `<div class="il-stage-group il-stage-group--dialog" ${dropAttrs}>
      ${head}
      <div class="il-empty il-empty--dialog">
        <span class="il-empty-emblem" aria-hidden="true">${ICONS.dialog}</span>
        <p class="il-empty-title">Диалог пока не заполнен</p>
        ${gmAction}
      </div>
    </div>`;
  }
  const sideByCard = new Map();
  let sideIndex = 0;
  const rows = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const speaker = resolveDialogLine(config, dialog, line);
    let side = "center";
    if (speaker.card) {
      const key = speaker.card.id;
      if (!sideByCard.has(key)) {
        sideByCard.set(key, sideIndex % 2 === 0 ? "left" : "right");
        sideIndex += 1;
      }
      side = sideByCard.get(key);
    }
    rows.push(dialogLineMarkup(category, sub, dialog, config, line, i, side, speaker));
  }
  return `<div class="il-stage-group il-stage-group--dialog" ${dropAttrs}>
    ${head}
    <div class="il-dialog" role="log" aria-label="${escapeHtml((dialog.title || sub?.label || category?.label || "Диалог"))}">
      ${rows.join("")}
    </div>
  </div>`;
}

export function buildLandingMarkup(config, { isGM = false, activeCategoryId = null, activeSubcategoryId = null, getCardText = null } = {}) {
  const cfg = normalizeConfig(config);
  const texts = cfg.texts;
  const group = getActiveGroup(cfg, activeCategoryId, activeSubcategoryId);
  const category = group.category;
  const isChronicle = isChronicleCategory(category);
  const allowSheetButton = category?.showSheetButton !== false;
  const resolveText = card => (typeof getCardText === "function" ? getCardText(card) : "");
  const visibleCards = list => (isGM ? (list ?? []) : (list ?? []).filter(card => !card.hidden));
  const cardsMarkupFor = list => `<div class="il-heroes" role="list">${list.map((card, index) => cardMarkup(card, index, cfg, { isGM, allowSheetButton })).join("")}</div>`;
  const groupHeadFor = (categoryLabel, groupLabel) => `<div class="il-group-head">
      <span class="il-group-kicker">${escapeHtml(categoryLabel || "Раздел")}</span>
      <h2 class="il-group-title">${escapeHtml(groupLabel || "Без названия")}</h2>
      <span class="il-group-line" aria-hidden="true"></span>
    </div>`;

  let stageMarkup;
  if (isDialogCategory(category)) {
    const renderDialog = (sub = null) => {
      const dialog = normalizeDialog(sub ? sub.dialog : category.dialog);
      return dialogMarkup(category, sub, dialog, cfg, { isGM });
    };
    if (group.isAggregate) {
      const subs = category.subcategories ?? [];
      stageMarkup = subs.length ? subs.map(sub => renderDialog(sub)).join("") : renderDialog(null);
    } else {
      stageMarkup = renderDialog(group.isSub ? group.sub : null);
    }
  } else if (isChronicle) {
    // «Летопись»: лента, полноэкранные слайды или горизонтальная карусель.
    const settings = normalizeChronicle(category.chronicle);
    const style = chronicleStyleVars(settings);
    const appearance = settings.appearance || "blurred";
    const renderChronicleSection = (list, kicker, subId = null) => `<div class="il-stage-group il-stage-group--chronicle il-chronicle-style--${appearance}" data-drop-category="${escapeHtml(category.id)}"${subId ? ` data-drop-subcategory="${escapeHtml(subId)}"` : ""} style="${style}">${chronicleListMarkup(list, cfg, { isGM, kicker, getCardText, allowSheetButton })}</div>`;
    const baseKicker = `${category.label || "Раздел"}${group.isSub && group.sub ? ` · ${group.sub.label || "Без названия"}` : ""}`;
    if (settings.mode === "list") {
      if (group.isAggregate) {
        const sections = [];
        for (const sub of category.subcategories ?? []) {
          const sectionCards = visibleCards(sub.cards);
          if (!sectionCards.length) continue;
          sections.push(renderChronicleSection(sectionCards, `${category.label || "Раздел"} · ${sub.label || "Без названия"}`, sub.id));
        }
        stageMarkup = sections.length ? sections.join("") : emptyStateMarkup(category, { isGM });
      } else {
        const sectionCards = visibleCards(group.cards);
        stageMarkup = sectionCards.length
          ? renderChronicleSection(sectionCards, baseKicker, group.isSub ? group.sub.id : null)
          : emptyStateMarkup(group.isSub ? group.sub : category, { isGM, isSub: group.isSub });
      }
    } else {
      const entries = [];
      if (group.isAggregate) {
        for (const sub of category.subcategories ?? []) {
          const sectionCards = visibleCards(sub.cards);
          for (const card of sectionCards) entries.push({ card, kicker: `${category.label || "Раздел"} · ${sub.label || "Без названия"}` });
        }
        if (!entries.length) stageMarkup = emptyStateMarkup(category, { isGM });
      } else {
        for (const card of visibleCards(group.cards)) entries.push({ card, kicker: baseKicker });
        if (!entries.length) stageMarkup = emptyStateMarkup(group.isSub ? group.sub : category, { isGM, isSub: group.isSub });
      }
      if (entries.length) {
        stageMarkup = chronicleShowcaseMarkup(entries, category, cfg, settings, { isGM, getCardText, allowSheetButton });
      }
    }
  } else if (group.isAggregate) {
    const sections = [];
    for (const sub of group.category.subcategories ?? []) {
      const sectionCards = visibleCards(sub.cards);
      if (!sectionCards.length) continue;
      sections.push(`<div class="il-stage-group" data-drop-category="${escapeHtml(group.category.id)}" data-drop-subcategory="${escapeHtml(sub.id)}">${groupHeadFor(group.category.label, sub.label)}${cardsMarkupFor(sectionCards)}</div>`);
    }
    stageMarkup = sections.length ? sections.join("") : emptyStateMarkup(group.category, { isGM });
  } else if (group.isSub) {
    const sectionCards = visibleCards(group.cards);
    const groupHead = groupHeadFor(group.category.label, group.label);
    const groupBody = sectionCards.length ? cardsMarkupFor(sectionCards) : emptyStateMarkup(group.sub, { isGM, isSub: true });
    stageMarkup = `<div class="il-stage-group" data-drop-category="${escapeHtml(group.category.id)}" data-drop-subcategory="${escapeHtml(group.sub.id)}">${groupHead}${groupBody}</div>`;
  } else {
    const sectionCards = visibleCards(group.cards);
    stageMarkup = sectionCards.length ? cardsMarkupFor(sectionCards) : emptyStateMarkup(group.category, { isGM });
  }

  const eyebrow = texts.eyebrow.trim()
    ? `<p class="il-eyebrow">
        <span class="il-eyebrow-line" aria-hidden="true"></span>
        <span class="il-eyebrow-diamond" aria-hidden="true"></span>
        <span class="il-eyebrow-text">${escapeHtml(texts.eyebrow)}</span>
        <span class="il-eyebrow-diamond" aria-hidden="true"></span>
        <span class="il-eyebrow-line" aria-hidden="true"></span>
      </p>`
    : "";
  const subtitle = texts.subtitle.trim()
    ? `<p class="il-subtitle">${escapeHtml(texts.subtitle)}</p>`
    : "";
  const journalKicker = texts.journalKicker.trim()
    ? `<span class="il-journal-kicker">${escapeHtml(texts.journalKicker)}</span>`
    : "";
  const hint = texts.hint.trim()
    ? `<p class="il-hint">${escapeHtml(texts.hint)}</p>`
    : "";

  const background = normalizeBackground(cfg.background);
  const bgArtUrl = cssSafeUrl(background.art || BG_URL);
  const gmTools = `<div class="il-gm-tools${isGM ? "" : " il-gm-tools--player"}">
      ${isGM ? `<button type="button" class="il-gm-btn il-gm-btn--primary" data-gm-action="edit" aria-label="Настроить лендинг" title="Настроить лендинг">
        ${ICONS.sliders}<span>Настроить</span>
      </button>` : ""}
      <button type="button" class="il-gm-btn il-gm-toggle" data-gm-action="hide" aria-label="Скрыть лендинг" title="Скрыть лендинг">
        ${ICONS.eyeOff}<span>Скрыть лендинг</span>
      </button>
    </div>
    <button type="button" class="il-gm-show" data-gm-action="show" aria-label="Показать лендинг" title="Показать лендинг">
      ${ICONS.eye}<span>Показать лендинг</span>
    </button>`;

  return `
  <div class="il-backdrop" aria-hidden="true" style="--il-bg-art:url('${escapeHtml(bgArtUrl)}');--il-bg-dim:${background.dim / 100}"></div>
  <div class="il-atmosphere" aria-hidden="true">
    ${backgroundEffectMarkup(background)}
    <div class="il-glow"></div>
    <div class="il-vignette"></div>
  </div>
  <div class="il-corners" aria-hidden="true">
    <span class="il-corner il-corner--tl">${ICONS.corner}</span>
    <span class="il-corner il-corner--tr">${ICONS.corner}</span>
    <span class="il-corner il-corner--bl">${ICONS.corner}</span>
    <span class="il-corner il-corner--br">${ICONS.corner}</span>
  </div>
  <button type="button" class="il-rail-toggle" data-rail-toggle aria-expanded="false" aria-label="Открыть меню разделов" title="Меню разделов">${ICONS.menu}<span>Разделы</span></button>
  <div class="il-rail-scrim" data-rail-close aria-hidden="true"></div>
  <div class="il-content">
    <aside class="il-rail-wrap">
      <div class="il-rail-sticky">
        <div class="il-rail-brand" aria-hidden="true">
          <div class="il-rail-brand-title">${formatTitle(texts.title)}</div>
          <span class="il-rail-brand-line"></span>
        </div>
        <nav class="il-rail" aria-label="Разделы лендинга">${railMarkup(cfg, group.category?.id, group.isSub ? group.sub.id : null)}</nav>
      </div>
    </aside>
    <div class="il-main">
      <header class="il-header">
        ${eyebrow}
        <h1 class="il-title">${formatTitle(texts.title)}</h1>
        <div class="il-divider" aria-hidden="true">${ICONS.divider}</div>
        ${subtitle}
      </header>
      <section class="il-stage" data-drop-category="${escapeHtml(group.category?.id || "")}"${group.isSub ? ` data-drop-subcategory="${escapeHtml(group.sub.id)}"` : ""} aria-label="${escapeHtml(group.isAggregate ? `${group.category.label} — все подкатегории` : group.isSub ? `${group.category.label} — ${group.label}` : group.label || "Раздел")}">${stageMarkup}</section>
      <footer class="il-footer">
        <button type="button" class="il-journal-button" data-open-journal aria-label="${escapeHtml(texts.journalLabel)}">
          <span class="il-journal-icon" aria-hidden="true">${ICONS.book}</span>
          <span class="il-journal-text">
            ${journalKicker}
            <span class="il-journal-label">${escapeHtml(texts.journalLabel)}</span>
          </span>
          <span class="il-journal-arrow" aria-hidden="true">${ICONS.arrow}</span>
        </button>
        ${hint}
      </footer>
    </div>
  </div>
  ${gmTools}`;
}

/* -------------------------------------------------------------------------- */
/*  Foundry runtime                                                           */
/* -------------------------------------------------------------------------- */

// На этапе загрузки ES-модуля часть глобальных объектов Foundry (например, canvas) ещё не создана,
// поэтому проверяем только Hooks, который доступен всегда внутри клиента.
const HAS_FOUNDRY = typeof Hooks !== "undefined";

let savedConfig = null;
let activeCategoryId = null;
let activeSubcategoryId = null;
let previewTimer = null;
let editorLayer = null;
let suppressSceneRender = false;
const editorState = {
  open: false,
  tab: "texts",
  categoryId: null,
  subcategoryId: null,
  draft: null,
  previousCategoryId: null,
  previousSubcategoryId: null,
  previewAll: false,
  openDialogLines: new Set(),
  undoStack: [],
  redoStack: []
};

function findLandingScene() {
  return game.scenes?.find(scene => scene.getFlag(MODULE_ID, "landing") === true) ?? null;
}

function getActiveLanding() {
  const scene = canvas?.scene;
  if (!scene || scene.getFlag(MODULE_ID, "landing") !== true) return null;
  return scene;
}

function loadConfigFromScene(scene) {
  const journalId = scene?.getFlag(MODULE_ID, "journalId") ?? "";
  const pages = scene?.getFlag(MODULE_ID, "pages") ?? {};
  const fallback = buildDefaultConfig({ journalId });
  return normalizeConfig(scene?.getFlag(MODULE_ID, "config"), fallback);
}

function ensureActiveCategory(config = savedConfig) {
  if (!config?.categories?.length) { activeCategoryId = null; activeSubcategoryId = null; return; }
  let category = config.categories.find(c => c.id === activeCategoryId);
  if (!category) {
    category = config.categories[0];
    activeCategoryId = category.id;
    activeSubcategoryId = null;
  }
  const subs = category.subcategories ?? [];
  if (!subs.length) {
    activeSubcategoryId = null;
  } else if (!categoryShowsAll(category)) {
    // «Все» отключено или раздел в режиме «Летопись»: всегда выбрана конкретная подкатегория.
    if (!subs.some(s => s.id === activeSubcategoryId)) activeSubcategoryId = subs[0].id;
  } else if (activeSubcategoryId !== null && !subs.some(s => s.id === activeSubcategoryId)) {
    // null означает «основная категория»: показываем карточки всех подкатегорий.
    activeSubcategoryId = null;
  }
}

function findCardInConfig(config, cardId) {
  for (const category of config?.categories ?? []) {
    for (const subcategory of category.subcategories ?? []) {
      const card = subcategory.cards.find(c => c.id === cardId);
      if (card) return { card, category, subcategory };
    }
    const card = category.cards.find(c => c.id === cardId);
    if (card) return { card, category, subcategory: null };
  }
  return { card: null, category: null, subcategory: null };
}

/** Первичное создание журнала, сцены и конфигурации. Идемпотентно, не перезаписывает правки. */
async function ensureLanding() {
  if (!game.user?.isGM) return null;
  try {
    // 1. Папка журнала
    let folder = game.folders.find(f => f.type === "JournalEntry" && f.getFlag(MODULE_ID, "kind") === "journal-folder");
    if (!folder) {
      folder = await Folder.create({
        name: journalT("Журнал"),
        type: "JournalEntry",
        color: "#b58b5a",
        flags: { [MODULE_ID]: { kind: "journal-folder" } }
      });
    }

    // 2. Пустой журнал «Герои» (не добавляет чужие страницы в новый мир)
    let entry = game.journal.find(j => j.getFlag(MODULE_ID, "kind") === "heroes-journal");
    if (!entry) {
      entry = await JournalEntry.create({
        name: journalT("Герои"),
        folder: folder.id,
        ownership: { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER },
        flags: { [MODULE_ID]: { kind: "heroes-journal" } }
      });
    }

    // 3. Сцена «Главная»
    let scene = findLandingScene();
    let created = false;
    if (!scene) {
      const config = buildDefaultConfig({ journalId: entry.id });
      scene = await Scene.create({
        name: uiT("Главная"),
        active: false,
        navigation: false,
        tokenVision: false,
        grid: { type: 0, size: 100 },
        background: { src: BG_URL },
        fog: { exploration: false },
        ownership: { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER },
        flags: {
          [MODULE_ID]: {
            landing: true,
            version: 1,
            journalId: entry.id,
            config
          }
        }
      });
      created = true;
      await scene.activate();
    } else {
      if (scene.getFlag(MODULE_ID, "journalId") !== entry.id) await scene.setFlag(MODULE_ID, "journalId", entry.id);
      const rawConfig = scene.getFlag(MODULE_ID, "config");
      if (!rawConfig || !Array.isArray(rawConfig.categories)) {
        await scene.setFlag(MODULE_ID, "config", buildDefaultConfig({ journalId: entry.id }));
      }
    }

    const freshScene = findLandingScene() ?? scene;
    console.log(`${MODULE_ID} | Лендинг готов`, { sceneId: freshScene.id, journalId: entry.id, created });
    return freshScene;
  } catch (err) {
    console.error(`${MODULE_ID} | Не удалось подготовить лендинг`, err);
    ui?.notifications?.error(uiT("Не удалось подготовить лендинг. Подробности — в консоли браузера (F12)."));
    return null;
  }
}

/* -------------------------------------------------------------------------- */
/*  Открытие журналов и листов персонажей                                     */
/* -------------------------------------------------------------------------- */

async function showJournalPage(entry, pageId = null) {
  if (!entry) return false;
  const validPageId = pageId && entry.pages?.get(pageId) ? pageId : null;
  try {
    await entry.sheet.render({ force: true, pageId: validPageId || undefined });
    if (validPageId && entry.sheet.goToPage && entry.sheet.pageId !== validPageId) entry.sheet.goToPage(validPageId);
    return true;
  } catch (err) {
    console.error(`${MODULE_ID} | Ошибка открытия журнала`, err);
    try { entry.sheet.render({ force: true }); return true; } catch (e) { return false; }
  }
}

function journalHtmlToText(html) {
  if (!html) return "";
  try {
    const container = document.createElement("div");
    container.innerHTML = html;
    container.querySelectorAll("script,style,figure").forEach(el => el.remove());
    // Подписи и значения в строке метаданных разделяем, чтобы они не слипались в тексте.
    container.querySelectorAll(".il-journal-meta").forEach(meta => {
      const spans = [...meta.querySelectorAll("span")];
      spans.forEach((span, index) => {
        if (index > 0) span.before(document.createTextNode(" · "));
        span.after(document.createTextNode(": "));
      });
      meta.append("\n");
    });
    container.querySelectorAll("br").forEach(br => br.replaceWith("\n"));
    container.querySelectorAll("p,h1,h2,h3,h4,h5,h6,li,div,tr,blockquote").forEach(el => {
      if (!el.classList?.contains("il-journal-meta")) el.append("\n");
    });
    return (container.textContent || "")
      .replace(/@UUID\[[^\]]+\]\{([^}]+)\}/g, "$1")
      .replace(/@UUID\[[^\]]+\]/g, "")
      .replace(/@Embed\[[^\]]+\]/g, "")
      .replace(/@Compendium\[[^\]]+\]\{([^}]+)\}/g, "$1")
      .replace(/\[\[\/r\s+([^\]]+)\]\]/g, "$1")
      .replace(/\u00a0/g, " ")
      .replace(/[ \t]+/g, " ")
      .replace(/\s*\n\s*/g, "\n")
      .replace(/\n{2,}/g, "\n")
      .trim();
  } catch (err) {
    return "";
  }
}

function getChronicleExcerpt(card, limit = 650) {
  const entry = card.journalId ? game.journal?.get(card.journalId) : null;
  if (!entry) return "";
  const pages = entry.pages;
  let page = card.pageId ? pages?.get(card.pageId) : null;
  if (!page) {
    page = pages?.contents?.[0]
      ?? (typeof pages?.values === "function" ? pages.values().next().value : null)
      ?? null;
  }
  if (!page) return "";
  const raw = page.type === "text"
    ? (page.text?.content || "")
    : (page.type === "image" ? (page.image?.caption || page.text?.content || "") : "");
  let text = journalHtmlToText(raw);
  if (!text) return "";
  if (text.length > limit) {
    let cut = text.slice(0, limit);
    const lastSpace = cut.lastIndexOf(" ");
    if (lastSpace > limit * 0.6) cut = cut.slice(0, lastSpace);
    text = cut.replace(/[\s,.;:!?\-–—]+$/g, "") + "…";
  }
  return text;
}

async function openMainJournal() {
  const target = savedConfig?.journalTarget ?? {};
  let entry = target.journalId ? game.journal?.get(target.journalId) : null;
  if (!entry) {
    const scene = findLandingScene();
    const legacyId = scene?.getFlag(MODULE_ID, "journalId");
    entry = legacyId ? game.journal?.get(legacyId) : null;
  }
  if (!entry) {
    ui?.notifications?.warn(uiT("Журнал для главной кнопки не найден. Выберите журнал в настройках лендинга."));
    return;
  }
  await showJournalPage(entry, target.pageId || null);
}

async function openCardJournal(cardId) {
  const { card } = findCardInConfig(savedConfig, cardId);
  if (!card) return;
  const entry = card.journalId ? game.journal?.get(card.journalId) : null;
  if (entry) {
    await showJournalPage(entry, card.pageId || null);
    return;
  }
  if (card.actorId) {
    await openCardSheet(cardId);
    return;
  }
  ui?.notifications?.warn(uiT("Для этой карточки не выбрана страница журнала."));
}

async function openCardSheet(cardId) {
  const { card } = findCardInConfig(savedConfig, cardId);
  if (!card) return;

  const actor = card.actorId ? game.actors?.get(card.actorId) : null;
  const canOpenSheet = Boolean(actor && (game.user?.isGM || actor.isOwner));

  if (canOpenSheet) {
    try {
      await actor.sheet.render({ force: true });
      return;
    } catch (err) {
      console.error(`${MODULE_ID} | Ошибка открытия листа актора`, err);
      try { actor.sheet.render(true); return; } catch (e) { /* переходим к резервному варианту */ }
    }
  }

  // Владение не настроено (или актор недоступен) — открываем привязанную страницу журнала.
  const entry = card.journalId ? game.journal?.get(card.journalId) : null;
  if (entry) {
    const opened = await showJournalPage(entry, card.pageId || null);
    if (opened) return;
  }

  if (actor && !canOpenSheet) {
    ui?.notifications?.info(uiT("Лист персонажа недоступен: у вас нет прав владения, а страница журнала для этой карточки не привязана."));
  } else if (card.journalId) {
    ui?.notifications?.warn(uiT("Журнал, привязанный к карточке, не найден."));
  } else {
    ui?.notifications?.warn(uiT("Для карточки не настроены ни лист персонажа, ни журнал."));
  }
}

async function toggleCardVisibility(cardId) {
  if (!game.user?.isGM) return;
  const scene = getActiveLanding();
  if (!scene || !savedConfig) return;
  const next = clone(savedConfig);
  const { card } = findCardInConfig(next, cardId);
  if (!card) return;
  card.hidden = !card.hidden;
  const normalized = normalizeConfig(next);
  try {
    await scene.setFlag(MODULE_ID, "config", normalized);
    savedConfig = normalized;
    if (!editorState.open) renderLanding({ animate: false });
    ui?.notifications?.info(card.hidden
      ? `Карточка «${card.name}» скрыта от игроков.`
      : `Карточка «${card.name}» снова видна игрокам.`);
  } catch (err) {
    console.error(`${MODULE_ID} | Не удалось изменить видимость карточки`, err);
    ui?.notifications?.error(uiT("Не удалось изменить видимость карточки."));
  }
}

/* -------------------------------------------------------------------------- */
/*  Отрисовка лендинга                                                        */
/* -------------------------------------------------------------------------- */

function hiddenStorageKey() {
  const worldId = game?.world?.id ?? "world";
  const userId = game?.user?.id ?? "user";
  return `inogda-landing:${worldId}:${userId}:hidden`;
}

function applyHiddenState(root) {
  if (!root) return;
  let hidden = false;
  try {
    const key = hiddenStorageKey();
    const stored = localStorage.getItem(key);
    if (stored === null) {
      const legacy = localStorage.getItem(LEGACY_HIDDEN_KEY);
      if (legacy === "1") {
        localStorage.setItem(key, "1");
        localStorage.removeItem(LEGACY_HIDDEN_KEY);
      }
    }
    hidden = localStorage.getItem(key) === "1";
  } catch (e) { hidden = false; }
  root.classList.toggle("il-is-hidden", hidden);
}

function renderLanding({ animate = true } = {}) {
  const root = document.getElementById("inogda-landing");
  if (!root) return;
  clearTimeout(chronicleClickTimer);
  chronicleClickTimer = null;
  chronicleClickCard = null;
  chronicleLastClick = 0;
  const config = editorState.open && editorState.draft ? editorState.draft : savedConfig;
  if (!config) return;
  if (editorState.open) {
    if (!config.categories.some(c => c.id === editorState.categoryId)) {
      editorState.categoryId = config.categories[0]?.id ?? null;
      editorState.previewAll = false;
    }
    const previewCategory = config.categories.find(c => c.id === editorState.categoryId);
    const previewSubs = previewCategory?.subcategories ?? [];
    if (previewSubs.length) {
      if (!previewSubs.some(s => s.id === editorState.subcategoryId)) editorState.subcategoryId = previewSubs[0].id;
    } else {
      editorState.subcategoryId = null;
    }
    // В предпросмотре редактора можно временно смотреть «Все», даже пока редактируется конкретная подкатегория.
    const previewAll = Boolean(editorState.previewAll && previewSubs.length && categoryShowsAll(previewCategory));
    activeCategoryId = editorState.categoryId;
    activeSubcategoryId = previewAll ? null : editorState.subcategoryId;
  } else {
    ensureActiveCategory(config);
  }
  root.classList.toggle("il-no-anim", !animate || editorState.open);
  root.innerHTML = buildLandingMarkup(config, {
    isGM: Boolean(game.user?.isGM),
    activeCategoryId,
    activeSubcategoryId,
    getCardText: getChronicleExcerpt
  });
  applyHiddenState(root);
  ensureFlyingTitle(root);
  updateTitleFlight();
  applyBackgroundSettings(root, config);
  syncDialogMusic(config);
}

function renderLandingPreview() {
  if (!editorState.open) return;
  renderLanding({ animate: false });
}

function schedulePreview() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(renderLandingPreview, 60);
}

/* --- Переезд названия кампании из шапки к списку категорий при прокрутке --- */

let titleFlightRaf = 0;

function scheduleTitleFlight() {
  if (titleFlightRaf) return;
  titleFlightRaf = requestAnimationFrame(() => {
    titleFlightRaf = 0;
    updateTitleFlight();
  });
}

function ensureFlyingTitle(root) {
  const headerTitle = root.querySelector(".il-header .il-title");
  let clone = root.querySelector("#inogda-landing-flying-title");
  if (!clone) {
    clone = document.createElement("div");
    clone.id = "inogda-landing-flying-title";
    clone.className = "il-flying-title";
    clone.setAttribute("aria-hidden", "true");
    root.appendChild(clone);
  }
  if (headerTitle && clone.dataset.source !== headerTitle.innerHTML) {
    clone.innerHTML = headerTitle.innerHTML;
    clone.dataset.source = headerTitle.innerHTML;
  }
  return clone;
}

function updateTitleFlight() {
  const root = document.getElementById("inogda-landing");
  if (!root) return;
  const headerTitle = root.querySelector(".il-header .il-title");
  const brandTitle = root.querySelector(".il-rail-brand-title");
  const clone = ensureFlyingTitle(root);
  const reset = () => {
    clone.classList.remove("is-visible");
    headerTitle && (headerTitle.style.visibility = "");
    root.classList.remove("il-title-flying", "il-title-docked");
  };
  if (!headerTitle || !brandTitle) { reset(); return; }
  if (window.matchMedia("(max-width: 900px)").matches || root.classList.contains("il-is-hidden")) { reset(); return; }

  const scrollTop = root.scrollTop;
  const vh = root.clientHeight || window.innerHeight;
  const distance = Math.max(160, Math.min(260, vh * 0.16));
  const progress = Math.max(0, Math.min(1, scrollTop / distance));
  if (progress <= 0.0005) { reset(); return; }

  const eased = progress * progress * (3 - 2 * progress);
  const lerp = (a, b, t) => a + (b - a) * t;

  const srcRect = headerTitle.getBoundingClientRect();
  const srcTop = srcRect.top + scrollTop; // позиция вьюпорта при scrollTop = 0
  const srcLeft = srcRect.left;
  const srcWidth = srcRect.width;
  const tgtRect = brandTitle.getBoundingClientRect();
  const csSrc = getComputedStyle(headerTitle);
  const csTgt = getComputedStyle(brandTitle);
  const fsSrc = parseFloat(csSrc.fontSize) || 64;
  const fsTgt = parseFloat(csTgt.fontSize) || 30;
  const lhSrc = parseFloat(csSrc.lineHeight) || fsSrc * 0.98;
  const lhTgt = parseFloat(csTgt.lineHeight) || fsTgt * 1.05;
  const lsSrc = parseFloat(csSrc.letterSpacing) || 0;
  const lsTgt = parseFloat(csTgt.letterSpacing) || 0;

  clone.classList.add("is-visible");
  clone.style.left = `${lerp(srcLeft, tgtRect.left, eased).toFixed(2)}px`;
  clone.style.top = `${lerp(srcTop, tgtRect.top, eased).toFixed(2)}px`;
  clone.style.width = `${lerp(srcWidth, tgtRect.width, eased).toFixed(2)}px`;
  clone.style.fontSize = `${lerp(fsSrc, fsTgt, eased).toFixed(2)}px`;
  clone.style.lineHeight = `${lerp(lhSrc, lhTgt, eased).toFixed(2)}px`;
  clone.style.letterSpacing = `${lerp(lsSrc, lsTgt, eased).toFixed(3)}px`;
  clone.style.textAlign = eased > 0.12 ? "left" : "center";

  headerTitle.style.visibility = "hidden";
  root.classList.add("il-title-flying");
  root.classList.toggle("il-title-docked", progress >= 0.999);
}

/* --- Фон, мобильное меню и переключение слайдов ---------------------------- */

function applySchemeVars(element, scheme) {
  if (!element || !scheme) return;
  element.dataset.scheme = scheme.id;
  element.style.setProperty("--il-gold", scheme.vars.gold);
  element.style.setProperty("--il-gold-light", scheme.vars.goldLight);
  element.style.setProperty("--il-gold-deep", scheme.vars.goldDeep);
  element.style.setProperty("--il-gold-rgb", scheme.vars.goldRgb);
  element.style.setProperty("--il-gold-light-rgb", scheme.vars.goldLightRgb);
  element.style.setProperty("--il-line", `rgba(${scheme.vars.goldRgb}, 0.34)`);
}

function applyBackgroundSettings(root, config) {
  if (!root) return;
  const bg = normalizeBackground(config?.background);
  const scheme = backgroundScheme(bg.scheme);
  applySchemeVars(root, scheme);
  root.dataset.effect = bg.effect;
}

function applyEditorTheme() {
  if (!editorLayer) return;
  const draft = editorState.draft;
  const scheme = backgroundScheme(normalizeBackground(draft?.background).scheme);
  applySchemeVars(editorLayer, scheme);
  editorLayer.style.setProperty("--il-ed-gold", scheme.vars.gold);
  editorLayer.style.setProperty("--il-ed-gold-light", scheme.vars.goldLight);
  editorLayer.style.setProperty("--il-ed-gold-deep", scheme.vars.goldDeep);
  editorLayer.style.setProperty("--il-ed-gold-rgb", scheme.vars.goldRgb);
  editorLayer.style.setProperty("--il-ed-gold-light-rgb", scheme.vars.goldLightRgb);
  editorLayer.style.setProperty("--il-ed-line", `rgba(${scheme.vars.goldRgb}, 0.26)`);
}

function setRailOpen(open) {
  const root = document.getElementById("inogda-landing");
  if (!root) return;
  root.classList.toggle("il-rail-open", Boolean(open));
  const btn = root.querySelector("[data-rail-toggle]");
  if (btn) btn.setAttribute("aria-expanded", String(Boolean(open)));
}

function closeRail() {
  setRailOpen(false);
}

function handleChronicleNav(direction) {
  const root = document.getElementById("inogda-landing");
  const showcase = root?.querySelector("[data-chronicle-showcase]");
  if (!showcase) return;
  const step = direction >= 0 ? 1 : -1;
  const mode = showcase.dataset.chronicleShowcase;
  if (mode === "slides") {
    const slides = [...showcase.querySelectorAll("[data-chronicle-slide]")];
    if (!slides.length) return;
    let current = slides.findIndex(slide => slide.classList.contains("is-current"));
    if (current < 0) current = 0;
    const next = (current + step + slides.length) % slides.length;
    slides[current].classList.remove("is-current");
    slides[next].classList.add("is-current");
    const counter = showcase.querySelector("[data-chronicle-counter]");
    if (counter) counter.textContent = `${next + 1} / ${slides.length}`;
    return;
  }
  if (mode === "carousel") {
    const deck = showcase.querySelector("[data-chronicle-deck]");
    if (!deck) return;
    const item = deck.querySelector(".il-chronicle-wrap");
    const gap = 24;
    const distance = item ? item.getBoundingClientRect().width + gap : Math.max(280, deck.clientWidth * 0.72);
    deck.scrollBy({ left: step * distance, behavior: "smooth" });
  }
}

/* --- «Диалог»: фоновая музыка и просмотр иллюстраций ----------------------- */

let activeDialogMusic = null;
let dialogMusicCurrentKey = "";
let dialogMusicMuted = false;
let dialogMusicWarned = false;

function closeDialogLightbox() {
  document.getElementById("inogda-landing-lightbox")?.remove();
}

function openDialogLightbox(src, caption = "") {
  if (!src) return;
  closeDialogLightbox();
  const root = document.getElementById("inogda-landing");
  if (!root) return;
  const box = document.createElement("div");
  box.id = "inogda-landing-lightbox";
  box.className = "il-dialog-lightbox";
  box.dataset.dialogLightboxClose = "";
  box.innerHTML = `<button type="button" class="il-dialog-lightbox-close" data-dialog-lightbox-close aria-label="Закрыть иллюстрацию" title="Закрыть">${ICONS.close}</button>
    <figure class="il-dialog-lightbox-figure">
      <img src="${escapeHtml(src)}" alt="${escapeHtml(caption || "Иллюстрация к диалогу")}" draggable="false">
      ${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ""}
    </figure>`;
  root.appendChild(box);
}

function dialogMusicKey(music) {
  return JSON.stringify([
    asString(music?.playlistId),
    asString(music?.trackId),
    asString(music?.src),
    Number(music?.volume ?? 0.6),
    music?.autoplay !== false ? 1 : 0
  ]);
}

function stopDialogMusic() {
  const current = activeDialogMusic;
  activeDialogMusic = null;
  if (!current) return;
  try {
    if (current.audio) {
      const audio = current.audio;
      if (typeof audio.then === "function") {
        Promise.resolve(audio).then(sound => sound?.stop?.({ fade: 0 })).catch(() => {});
      } else if (typeof audio.stop === "function") {
        Promise.resolve(audio.stop({ fade: 0 })).catch(() => {});
      } else if (typeof audio.pause === "function") {
        audio.pause();
      }
    }
    if (current.playlist) {
      if (current.sound) {
        if (typeof current.playlist.stopSound === "function") Promise.resolve(current.playlist.stopSound(current.sound)).catch(() => {});
        else if (typeof current.sound.stop === "function") Promise.resolve(current.sound.stop()).catch(() => {});
      } else if (typeof current.playlist.stopAll === "function") {
        Promise.resolve(current.playlist.stopAll()).catch(() => {});
      }
    }
  } catch (err) {
    console.warn(`${MODULE_ID} | Не удалось остановить музыку диалога`, err);
  }
}

function resetDialogMusicState() {
  stopDialogMusic();
  dialogMusicCurrentKey = "";
  dialogMusicMuted = false;
  updateDialogMusicChips();
}

function startDialogMusic(music, key) {
  const state = { key, playlist: null, sound: null, audio: null };
  (async () => {
    await Promise.resolve();
    try {
      if (music.playlistId) {
        const playlist = game.playlists?.get(music.playlistId);
        if (!playlist) {
          if (!dialogMusicWarned) {
            dialogMusicWarned = true;
            console.warn(`${MODULE_ID} | Плейлист для диалога не найден: ${music.playlistId}`);
          }
          return;
        }
        if (activeDialogMusic !== state) return;
        const soundsCollection = playlist.sounds;
        const sounds = Array.isArray(soundsCollection)
          ? soundsCollection
          : (soundsCollection?.contents ?? []);
        const sound = music.trackId
          ? (sounds.find(s => s?.id === music.trackId) ?? (typeof soundsCollection?.get === "function" ? soundsCollection.get(music.trackId) : null))
          : null;
        const helper = globalThis.foundry?.audio?.AudioHelper ?? globalThis.AudioHelper;
        const soundPath = asString(sound?.path || sound?._source?.path || sound?.data?.path || "");
        // Надёжнее играть трек локально через AudioHelper: это работает и у игроков,
        // не требуя прав на изменение документа плейлиста, и учитывает громкость из настроек.
        if (soundPath && helper && typeof helper.play === "function") {
          const audio = await helper.play({
            src: soundPath,
            channel: "music",
            loop: true,
            volume: Math.min(1, Math.max(0, Number(music.volume ?? 0.6))),
            autoplay: true,
            playbackRate: 1
          });
          if (activeDialogMusic !== state) {
            try { Promise.resolve(audio?.stop?.({ fade: 0 })).catch(() => {}); } catch (err) { /* noop */ }
            return;
          }
          state.audio = audio;
          return;
        }
        state.playlist = playlist;
        state.sound = sound;
        if (sound) {
          if (typeof playlist.playSound === "function") await playlist.playSound(sound);
          else if (typeof sound.play === "function") await sound.play();
          else if (typeof playlist.playAll === "function") await playlist.playAll();
        } else if (typeof playlist.playAll === "function") {
          await playlist.playAll();
        }
        if (activeDialogMusic !== state) {
          try {
            if (sound && typeof playlist.stopSound === "function") await playlist.stopSound(sound);
            else if (typeof playlist.stopAll === "function") await playlist.stopAll();
          } catch (err) { /* noop */ }
        }
        return;
      }
      if (music.src) {
        const helper = globalThis.foundry?.audio?.AudioHelper ?? globalThis.AudioHelper;
        if (!helper || typeof helper.play !== "function") return;
        const audio = await helper.play({
          src: music.src,
          channel: "music",
          loop: true,
          volume: Math.min(1, Math.max(0, Number(music.volume ?? 0.6))),
          autoplay: true,
          playbackRate: 1
        });
        if (activeDialogMusic !== state) {
          try { Promise.resolve(audio?.stop?.({ fade: 0 })).catch(() => {}); } catch (err) { /* noop */ }
          return;
        }
        state.audio = audio;
      }
    } catch (err) {
      console.warn(`${MODULE_ID} | Не удалось запустить музыку диалога`, err);
      if (activeDialogMusic === state) activeDialogMusic = null;
    }
  })();
  return state;
}

function updateDialogMusicChips() {
  document.querySelectorAll("#inogda-landing [data-dialog-music-toggle]").forEach(btn => {
    btn.setAttribute("aria-pressed", String(!dialogMusicMuted));
    btn.classList.toggle("is-muted", dialogMusicMuted);
    const label = btn.querySelector("span");
    if (label) label.textContent = dialogMusicMuted ? "Музыка выкл" : "Музыка";
  });
}

function getActiveDialogMusic(config) {
  const group = getActiveGroup(config, activeCategoryId, activeSubcategoryId);
  const category = group?.category;
  if (!category || !isDialogCategory(category)) return null;
  if (group.isSub) return normalizeDialog(group.sub?.dialog).music;
  if (!group.isAggregate) return normalizeDialog(category.dialog).music;
  const categoryMusic = normalizeDialog(category.dialog).music;
  if (dialogMusicConfigured(categoryMusic)) return categoryMusic;
  for (const sub of category.subcategories ?? []) {
    const music = normalizeDialog(sub.dialog).music;
    if (dialogMusicConfigured(music)) return music;
  }
  return categoryMusic;
}

function syncDialogMusic(config) {
  const root = document.getElementById("inogda-landing");
  if (!root || !config || editorState.open) {
    stopDialogMusic();
    return;
  }
  const group = getActiveGroup(config, activeCategoryId, activeSubcategoryId);
  const category = group?.category;
  const music = category && isDialogCategory(category) ? getActiveDialogMusic(config) : null;
  if (!music || !dialogMusicConfigured(music)) {
    stopDialogMusic();
    dialogMusicCurrentKey = "";
    dialogMusicMuted = false;
    updateDialogMusicChips();
    return;
  }
  const key = dialogMusicKey(music);
  if (key !== dialogMusicCurrentKey) {
    stopDialogMusic();
    dialogMusicCurrentKey = key;
    dialogMusicMuted = music.autoplay === false;
  }
  updateDialogMusicChips();
  if (dialogMusicMuted || activeDialogMusic) return;
  activeDialogMusic = startDialogMusic(music, key);
}

function toggleDialogMusic() {
  if (!dialogMusicCurrentKey) return;
  if (dialogMusicMuted) {
    dialogMusicMuted = false;
    const config = editorState.open && editorState.draft ? editorState.draft : savedConfig;
    if (config) syncDialogMusic(config);
  } else {
    dialogMusicMuted = true;
    stopDialogMusic();
  }
  updateDialogMusicChips();
}

function mountLanding(scene) {
  removeLanding();
  savedConfig = loadConfigFromScene(scene);
  ensureActiveCategory();
  const root = document.createElement("div");
  root.id = "inogda-landing";
  root.className = "il-shell";
  root.setAttribute("role", "region");
  root.setAttribute("aria-label", "Летопись кампании");
  root.dataset.scene = scene.id;
  root.addEventListener("click", onLandingClick);
  root.addEventListener("keydown", onLandingKeyDown);
  root.addEventListener("dragover", onLandingDragOver);
  root.addEventListener("dragleave", onLandingDragLeave);
  root.addEventListener("drop", onLandingDrop);
  root.addEventListener("scroll", scheduleTitleFlight, { passive: true });
  root.addEventListener("pointerdown", () => {
    if (editorState.open) return;
    if (!activeDialogMusic && dialogMusicCurrentKey && !dialogMusicMuted && savedConfig) syncDialogMusic(savedConfig);
  }, { passive: true, capture: true });
  document.addEventListener("keydown", onDocumentKeyDown, true);
  document.body.appendChild(root);
  document.body.classList.add("il-landing-open");
  renderLanding({ animate: true });
}

function removeLanding() {
  if (editorState.open || editorLayer) closeEditor({ silent: true });
  clearTimeout(previewTimer);
  clearTimeout(chronicleClickTimer);
  chronicleClickTimer = null;
  chronicleClickCard = null;
  chronicleLastClick = 0;
  document.removeEventListener("keydown", onDocumentKeyDown, true);
  closeDialogLightbox();
  resetDialogMusicState();
  clearDropUi();
  document.getElementById("inogda-landing")?.remove();
  document.body.classList.remove("il-landing-open");
}

function syncLanding() {
  const scene = getActiveLanding();
  if (!scene) { removeLanding(); return; }
  const freshConfig = loadConfigFromScene(scene);
  savedConfig = freshConfig;
  ensureActiveCategory();
  const existing = document.getElementById("inogda-landing");
  if (existing && existing.dataset.scene === scene.id) {
    if (!editorState.open) renderLanding({ animate: false });
    return;
  }
  mountLanding(scene);
}

/* --- «Летопись»: одиночный клик проявляет текст, двойной открывает журнал --- */

let chronicleClickTimer = null;
let chronicleClickCard = null;
let chronicleLastClick = 0;

function toggleChronicleReveal(cardId, force = null) {
  const cardEl = document.querySelector(`#inogda-landing [data-chronicle="${cardId}"]`);
  if (!cardEl) return;
  const revealed = force === null ? !cardEl.classList.contains("is-revealed") : Boolean(force);
  cardEl.classList.toggle("is-revealed", revealed);
  cardEl.setAttribute("aria-pressed", String(revealed));
}

function handleChronicleClick(cardId) {
  const now = performance.now();
  const doubleClickWindow = 420;
  if (chronicleClickCard === cardId && now - chronicleLastClick <= doubleClickWindow) {
    clearTimeout(chronicleClickTimer);
    chronicleClickTimer = null;
    chronicleClickCard = null;
    chronicleLastClick = 0;
    openCardJournal(cardId).catch(err => console.error(`${MODULE_ID} | Ошибка открытия журнала из летописи`, err));
    return;
  }
  chronicleClickCard = cardId;
  chronicleLastClick = now;
  clearTimeout(chronicleClickTimer);
  chronicleClickTimer = setTimeout(() => {
    chronicleClickTimer = null;
    // Карточку и время последнего клика не сбрасываем: второй клик в пределах окна
    // всё ещё может оказаться двойным и открыть журнал.
    toggleChronicleReveal(cardId);
  }, 320);
}

function onDocumentKeyDown(event) {
  if (event.key !== "Escape") return;
  if (document.getElementById("inogda-landing-lightbox")) {
    event.preventDefault();
    event.stopImmediatePropagation();
    closeDialogLightbox();
    return;
  }
  const root = document.getElementById("inogda-landing");
  if (root?.classList.contains("il-rail-open")) {
    event.preventDefault();
    event.stopImmediatePropagation();
    closeRail();
  }
}

function onLandingKeyDown(event) {
  if (event.key === "Escape" && document.getElementById("inogda-landing-lightbox")) {
    event.preventDefault();
    closeDialogLightbox();
    return;
  }
  const cardEl = event.target?.closest?.("[data-chronicle]");
  if (!cardEl || event.target !== cardEl) return;
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    toggleChronicleReveal(cardEl.dataset.chronicle);
  }
}

async function onLandingClick(event) {
  const target = event.target.closest("[data-chronicle], [data-chronicle-nav], [data-card-visibility], [data-sheet], [data-card-journal], [data-empty-add], [data-category-tab], [data-subcategory-tab], [data-gm-action], [data-open-journal], [data-dialog-art], [data-dialog-lightbox-close], [data-dialog-music-toggle], [data-dialog-edit], [data-rail-toggle], [data-rail-close]");
  if (!target) return;
  event.preventDefault();
  event.stopPropagation();
  try {
    if (target.matches("[data-rail-toggle]")) {
      const root = document.getElementById("inogda-landing");
      setRailOpen(!root?.classList.contains("il-rail-open"));
      return;
    }
    if (target.matches("[data-rail-close]")) {
      closeRail();
      return;
    }
    if (target.matches("[data-chronicle-nav]")) {
      handleChronicleNav(Number(target.dataset.chronicleNav) || 1);
      return;
    }
    if (target.matches("[data-dialog-art]")) {
      openDialogLightbox(target.dataset.dialogArt, target.dataset.dialogArtCaption || "");
      return;
    }
    if (target.matches("[data-dialog-lightbox-close]")) {
      const insideFigure = Boolean(event.target?.closest?.(".il-dialog-lightbox-figure"));
      if (!insideFigure || target.matches(".il-dialog-lightbox-close")) closeDialogLightbox();
      return;
    }
    if (target.matches("[data-dialog-music-toggle]")) {
      toggleDialogMusic();
      return;
    }
    if (target.matches("[data-dialog-edit]")) {
      if (game.user?.isGM) openEditor({ tab: "cards", categoryId: activeCategoryId, subcategoryId: activeSubcategoryId });
      return;
    }
    if (target.matches("[data-chronicle]")) {
      handleChronicleClick(target.dataset.chronicle);
      return;
    }
    if (target.matches("[data-card-visibility]")) {
      await toggleCardVisibility(target.dataset.cardVisibility);
      return;
    }
    if (target.matches("[data-sheet]")) {
      await openCardSheet(target.dataset.sheet);
      return;
    }
    if (target.matches("[data-card-journal]")) {
      await openCardJournal(target.dataset.cardJournal);
      return;
    }
    if (target.matches("[data-empty-add]")) {
      if (game.user?.isGM) openEditor({ tab: "cards", categoryId: activeCategoryId, subcategoryId: activeSubcategoryId, addCard: true });
      return;
    }
    if (target.matches("[data-category-tab]")) {
      closeRail();
      const id = target.dataset.categoryTab;
      const config = editorState.open && editorState.draft ? editorState.draft : savedConfig;
      const category = config?.categories.find(c => c.id === id);
      if (!category) return;
      // Клик по основному разделу показывает все подкатегории, если включена настройка «Все»;
      // иначе открывается первая подкатегория (или карточки самого раздела).
      const showAllMode = categoryShowsAll(category) && (category.subcategories?.length ?? 0) > 0;
      activeCategoryId = id;
      activeSubcategoryId = showAllMode ? null : (category.subcategories?.[0]?.id ?? null);
      if (editorState.open && editorLayer) {
        editorState.categoryId = id;
        editorState.subcategoryId = category.subcategories?.[0]?.id ?? null;
        editorState.previewAll = showAllMode;
        renderEditor({ resetScroll: true });
        renderLandingPreview();
        const root = document.getElementById("inogda-landing");
        if (root) root.scrollTop = 0;
      } else {
        renderLanding({ animate: true });
        const root = document.getElementById("inogda-landing");
        if (root) root.scrollTop = 0;
      }
      return;
    }
    if (target.matches("[data-subcategory-tab]")) {
      closeRail();
      const subId = target.dataset.subcategoryTab;
      const isAll = subId === "__all__";
      const config = editorState.open && editorState.draft ? editorState.draft : savedConfig;
      const category = config?.categories.find(c => c.id === activeCategoryId);
      if (!category) return;
      if (isAll && !categoryShowsAll(category)) return;
      if (!isAll && !category.subcategories?.some(s => s.id === subId)) return;
      activeSubcategoryId = isAll ? null : subId;
      if (editorState.open && editorLayer) {
        if (isAll) {
          // Редактор продолжает редактировать выбранную подкатегорию, а предпросмотр показывает «Все».
          editorState.categoryId = activeCategoryId;
          editorState.previewAll = true;
          renderLandingPreview();
          const root = document.getElementById("inogda-landing");
          if (root) root.scrollTop = 0;
          return;
        }
        editorState.categoryId = activeCategoryId;
        editorState.subcategoryId = subId;
        editorState.previewAll = false;
        renderEditor();
        renderLandingPreview();
      } else {
        renderLanding({ animate: true });
        const root = document.getElementById("inogda-landing");
        if (root) root.scrollTop = 0;
      }
      return;
    }
    if (target.matches("[data-gm-action]")) {
      const action = target.dataset.gmAction;
      const root = document.getElementById("inogda-landing");
      if (action === "edit") {
        if (!game.user?.isGM) return;
        openEditor({ tab: "texts" });
      } else if (action === "hide" || action === "show") {
        const hidden = action === "hide";
        root?.classList.toggle("il-is-hidden", hidden);
        try { localStorage.setItem(hiddenStorageKey(), hidden ? "1" : "0"); } catch (e) { /* noop */ }
        updateTitleFlight();
      }
      return;
    }
    if (target.matches("[data-open-journal]")) {
      await openMainJournal();
    }
  } catch (err) {
    console.error(`${MODULE_ID} | Ошибка действия на лендинге`, err);
    ui?.notifications?.error(uiT("Не удалось выполнить действие. Подробности — в консоли браузера (F12)."));
  }
}

/* -------------------------------------------------------------------------- */
/*  Редактор лендинга (только мастер)                                         */
/* -------------------------------------------------------------------------- */

function textInput({ field, label, value, maxlength = 120, help = "", placeholder = "" }) {
  return `<label class="il-ed-field">
      <span class="il-ed-label">${escapeHtml(label)}</span>
      <input type="text" class="il-ed-input" data-text-field="${field}" value="${escapeHtml(value)}" maxlength="${maxlength}" placeholder="${escapeHtml(placeholder)}" autocomplete="off">
      ${help ? `<span class="il-ed-help">${help}</span>` : ""}
    </label>`;
}

function textArea({ field, label, value, maxlength = 240, rows = 2, help = "", placeholder = "" }) {
  return `<label class="il-ed-field">
      <span class="il-ed-label">${escapeHtml(label)}</span>
      <textarea class="il-ed-input il-ed-textarea" data-text-field="${field}" rows="${rows}" maxlength="${maxlength}" placeholder="${escapeHtml(placeholder)}">${escapeHtml(value)}</textarea>
      ${help ? `<span class="il-ed-help">${help}</span>` : ""}
    </label>`;
}

function sortedActors() {
  return [...(game.actors?.contents ?? [])].sort((a, b) => a.name.localeCompare(b.name, "ru"));
}

function sortedJournals() {
  return [...(game.journal?.contents ?? [])].sort((a, b) => a.name.localeCompare(b.name, "ru"));
}

function actorOptions(selectedId) {
  const actors = sortedActors();
  let html = `<option value="">— не выбран —</option>`;
  for (const actor of actors) {
    html += `<option value="${escapeHtml(actor.id)}"${actor.id === selectedId ? " selected" : ""}>${escapeHtml(actor.name)}</option>`;
  }
  if (selectedId && !actors.some(a => a.id === selectedId)) {
    html += `<option value="${escapeHtml(selectedId)}" selected>Не найден (${escapeHtml(selectedId)})</option>`;
  }
  return html;
}

function journalOptions(selectedId) {
  const entries = sortedJournals();
  let html = `<option value="">— не выбран —</option>`;
  for (const entry of entries) {
    html += `<option value="${escapeHtml(entry.id)}"${entry.id === selectedId ? " selected" : ""}>${escapeHtml(entry.name)}</option>`;
  }
  if (selectedId && !entries.some(e => e.id === selectedId)) {
    html += `<option value="${escapeHtml(selectedId)}" selected>Не найден (${escapeHtml(selectedId)})</option>`;
  }
  return html;
}

function pageOptions(card) {
  const entry = card.journalId ? game.journal?.get(card.journalId) : null;
  let html = `<option value="">— первая страница / без страницы —</option>`;
  if (entry?.pages?.size) {
    for (const page of entry.pages) {
      html += `<option value="${escapeHtml(page.id)}"${page.id === card.pageId ? " selected" : ""}>${escapeHtml(page.name)}</option>`;
    }
  }
  if (card.pageId && !entry?.pages?.get(card.pageId)) {
    html += `<option value="${escapeHtml(card.pageId)}" selected>Страница не найдена</option>`;
  }
  return html;
}

function targetPageOptions(target) {
  const entry = target.journalId ? game.journal?.get(target.journalId) : null;
  let html = `<option value="">— первая страница —</option>`;
  if (entry?.pages?.size) {
    for (const page of entry.pages) {
      html += `<option value="${escapeHtml(page.id)}"${page.id === target.pageId ? " selected" : ""}>${escapeHtml(page.name)}</option>`;
    }
  }
  if (target.pageId && !entry?.pages?.get(target.pageId)) {
    html += `<option value="${escapeHtml(target.pageId)}" selected>Страница не найдена</option>`;
  }
  return html;
}

function thumbMarkup(card) {
  if (card.img) return `<img src="${escapeHtml(card.img)}" alt="">`;
  return `<span class="il-ed-thumb-empty" aria-hidden="true">${ICONS.image}</span>`;
}

function dialogCardName(draft, cardId) {
  if (!cardId || cardId === DIALOG_NARRATOR) return "Рассказчик";
  const found = findCardInConfig(draft, cardId);
  return found.card?.name || "не найдена";
}

function dialogCardOptions(selectedId, draft, { emptyLabel = "— не выбран —", narratorOption = true, narratorLabel = "Рассказчик / без карточки" } = {}) {
  const selected = asString(selectedId);
  const cards = allCardsInConfig(draft);
  const groups = new Map();
  for (const entry of cards) {
    const groupLabel = entry.subcategory
      ? `${entry.category.label || "Раздел"} · ${entry.subcategory.label || "Без названия"}`
      : (entry.category.label || "Раздел");
    if (!groups.has(groupLabel)) groups.set(groupLabel, []);
    groups.get(groupLabel).push(entry.card);
  }
  let html = `<option value=""${selected === "" ? " selected" : ""}>${escapeHtml(emptyLabel)}</option>`;
  if (narratorOption) {
    html += `<option value="${DIALOG_NARRATOR}"${selected === DIALOG_NARRATOR ? " selected" : ""}>${escapeHtml(narratorLabel)}</option>`;
  }
  for (const [groupLabel, list] of groups) {
    html += `<optgroup label="${escapeHtml(groupLabel)}">`;
    for (const card of list) {
      html += `<option value="${escapeHtml(card.id)}"${card.id === selected ? " selected" : ""}>${escapeHtml(card.name || "Без имени")}${card.hidden ? " (скрыта)" : ""}</option>`;
    }
    html += `</optgroup>`;
  }
  if (selected && selected !== DIALOG_NARRATOR && !cards.some(entry => entry.card.id === selected)) {
    html += `<option value="${escapeHtml(selected)}" selected>Не найдена (${escapeHtml(selected)})</option>`;
  }
  return html;
}

function collectDialogSpeakers(dialog) {
  const map = new Map();
  for (const line of dialog?.lines ?? []) {
    const key = dialogSpeakerKey(line.speaker) || "Рассказчик";
    if (!map.has(key)) map.set(key, { speaker: key, count: 0, duration: 0 });
    const entry = map.get(key);
    entry.count += 1;
  }
  return [...map.values()];
}

function normalizeSpeakerForMatch(value) {
  return asString(value)
    .toLowerCase()
    .replace(/^@+/u, "")
    .replace(/\[[^\]]*\]/gu, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function autoMatchDialogSpeakers(dialog, draft) {
  const cards = allCardsInConfig(draft).map(entry => entry.card);
  let matched = 0;
  for (const speaker of collectDialogSpeakers(dialog).map(item => item.speaker)) {
    const norm = normalizeSpeakerForMatch(speaker);
    if (!norm) continue;
    if (/^(двигатель сюжета|мастер|гм|gm|рассказчик|система|narrator|system)$/iu.test(norm)) {
      dialog.mapping[speaker] = DIALOG_NARRATOR;
      matched += 1;
      continue;
    }
    const found = cards.find(card => {
      const cardNorm = normalizeSpeakerForMatch(card.name);
      if (!cardNorm) return false;
      return norm === cardNorm || norm.includes(cardNorm) || cardNorm.includes(norm);
    });
    if (found) {
      dialog.mapping[speaker] = found.id;
      matched += 1;
    }
  }
  return matched;
}

function dialogFormatHelp(format) {
  switch (format) {
    case "discord":
      return "Каждое сообщение начинается со строки вида «Имя — 25.10.2026, 00:49» или «Имя — Today at 00:49». Текст идёт следом до следующего заголовка.";
    case "colon":
      return "Каждое сообщение начинается со строки «Имя: текст». Продолжение — следующие строки до новой строки с именем.";
    case "blank":
      return "Сообщения разделяются пустой строкой; первая строка блока — имя отправителя, остальные — текст.";
    case "custom":
      return "Регулярное выражение проверяется построчно и открывает новое сообщение. Используйте именованные группы speaker и (необязательно) text.";
    default:
      return "Формат определяется автоматически: сначала ищутся Discord-заголовки с датой и временем, затем «Имя: текст», иначе — блоки через пустую строку.";
  }
}

function dialogPlaylistOptions(selectedId) {
  const playlists = [...(game.playlists?.contents ?? [])].sort((a, b) => a.name.localeCompare(b.name, "ru"));
  let html = `<option value="">— не использовать плейлист —</option>`;
  for (const playlist of playlists) {
    html += `<option value="${escapeHtml(playlist.id)}"${playlist.id === selectedId ? " selected" : ""}>${escapeHtml(playlist.name)}</option>`;
  }
  if (selectedId && !playlists.some(p => p.id === selectedId)) {
    html += `<option value="${escapeHtml(selectedId)}" selected>Не найден (${escapeHtml(selectedId)})</option>`;
  }
  return html;
}

function dialogTrackOptions(playlistId, selectedId) {
  const playlist = playlistId ? game.playlists?.get(playlistId) : null;
  let html = `<option value="">— все треки плейлиста —</option>`;
  const sounds = [...(playlist?.sounds?.contents ?? playlist?.sounds ?? [])];
  for (const sound of sounds) {
    html += `<option value="${escapeHtml(sound.id)}"${sound.id === selectedId ? " selected" : ""}>${escapeHtml(sound.name || "Трек")}</option>`;
  }
  if (selectedId && !sounds.some(sound => sound.id === selectedId)) {
    html += `<option value="${escapeHtml(selectedId)}" selected>Трек не найден</option>`;
  }
  return html;
}

function ensureDialogData(owner) {
  if (!owner) return createDefaultDialog();
  if (!owner.dialog || typeof owner.dialog !== "object") owner.dialog = createDefaultDialog();
  if (!Array.isArray(owner.dialog.lines)) owner.dialog.lines = [];
  if (!owner.dialog.mapping || typeof owner.dialog.mapping !== "object") owner.dialog.mapping = {};
  if (!owner.dialog.music || typeof owner.dialog.music !== "object") owner.dialog.music = createDialogMusic();
  return owner.dialog;
}

function getEditorDialog(draft = editorState.draft) {
  const category = getEditorCategory(draft);
  if (!category) return null;
  const subs = category.subcategories ?? [];
  const subcategory = subs.length
    ? (subs.find(s => s.id === editorState.subcategoryId) ?? subs[0])
    : null;
  const owner = subcategory || category;
  return { category, subcategory, owner, dialog: ensureDialogData(owner) };
}

function buildChronicleSettings(category) {
  const c = normalizeChronicle(category?.chronicle);
  return `<div class="il-ed-chronicle-settings">
    <div class="il-ed-setting-row">
      <span class="il-ed-setting-label">Режим показа</span>
      <select class="il-ed-select il-ed-select--compact" data-chronicle-field="mode" aria-label="Режим показа летописи">
        <option value="list"${c.mode === "list" ? " selected" : ""}>Лента сверху вниз</option>
        <option value="slides"${c.mode === "slides" ? " selected" : ""}>Полноэкранные слайды</option>
        <option value="carousel"${c.mode === "carousel" ? " selected" : ""}>Горизонтальная карусель</option>
      </select>
    </div>
    <div class="il-ed-setting-row">
      <span class="il-ed-setting-label">Вид карточек</span>
      <select class="il-ed-select il-ed-select--compact" data-chronicle-field="appearance" aria-label="Внешний вид карточек летописи">
        <option value="blurred"${c.appearance === "blurred" ? " selected" : ""}>Растворённые края (размытие)</option>
        <option value="standard"${c.appearance === "standard" ? " selected" : ""}>Стандартная прямоугольная карточка</option>
        <option value="minimal"${c.appearance === "minimal" ? " selected" : ""}>Минимализм (без рамки и размытия)</option>
      </select>
    </div>
    <div class="il-ed-grid il-ed-grid--sliders">
      <label class="il-ed-field il-ed-chronicle-slider">
        <span class="il-ed-label">Высота карточки <span data-chronicle-value="heightVh">${c.heightVh}vh</span></span>
        <input type="range" class="il-ed-range" data-chronicle-field="heightVh" min="35" max="90" step="1" value="${c.heightVh}">
      </label>
      <label class="il-ed-field il-ed-chronicle-slider">
        <span class="il-ed-label">Ширина <span data-chronicle-value="widthPct">${c.widthPct}%</span></span>
        <input type="range" class="il-ed-range" data-chronicle-field="widthPct" min="50" max="100" step="1" value="${c.widthPct}">
      </label>
      <label class="il-ed-field il-ed-chronicle-slider">
        <span class="il-ed-label">Размытие краёв <span data-chronicle-value="edgeBlur">${c.edgeBlur}%</span></span>
        <input type="range" class="il-ed-range" data-chronicle-field="edgeBlur" min="0" max="100" step="1" value="${c.edgeBlur}">
      </label>
      <label class="il-ed-field il-ed-chronicle-slider">
        <span class="il-ed-label">Затемнение арта <span data-chronicle-value="dim">${c.dim}%</span></span>
        <input type="range" class="il-ed-range" data-chronicle-field="dim" min="0" max="100" step="1" value="${c.dim}">
      </label>
    </div>
  </div>`;
}

function buildDialogEditor(draft, category, subcategory) {
  const owner = subcategory || category;
  const dialog = ensureDialogData(owner);
  const lines = dialog.lines ?? [];
  const speakers = collectDialogSpeakers(dialog);
  const music = dialog.music ?? createDialogMusic();
  const format = dialog.format || "auto";
  const openLines = editorState.openDialogLines ?? new Set();

  const formatOptions = [
    ["auto", "Автоопределение"],
    ["discord", "Discord: «Имя — дата, время»"],
    ["colon", "Мессенджер: «Имя: текст»"],
    ["blank", "Пустая строка, имя первой строкой"],
    ["custom", "Свой шаблон (regex)"]
  ].map(([value, label]) => `<option value="${value}"${format === value ? " selected" : ""}>${label}</option>`).join("");

  const speakerRows = speakers.map(({ speaker, count }) => {
    const mappedId = dialog.mapping[speaker] || "";
    const mappedLabel = mappedId ? dialogCardName(draft, mappedId) : "Рассказчик (не выбран)";
    return `<div class="il-ed-dialog-mapping-row">
      <div class="il-ed-dialog-mapping-info">
        <span class="il-ed-dialog-speaker-tag">${escapeHtml(cleanDialogSpeaker(speaker) || "Без отправителя")}</span>
        <small>${count} ${pluralRu(count, ["реплика", "реплики", "реплик"])} · ${escapeHtml(mappedLabel)}</small>
      </div>
      <select class="il-ed-select" data-dialog-mapping="${escapeHtml(speaker)}" aria-label="Карточка для отправителя ${escapeHtml(cleanDialogSpeaker(speaker) || "")}">
        ${dialogCardOptions(mappedId, draft, { emptyLabel: "— не выбран (как рассказчик) —" })}
      </select>
    </div>`;
  }).join("");

  const linesMarkup = lines.map((line, index) => {
    const resolved = resolveDialogLine(draft, dialog, line);
    const rawSpeaker = cleanDialogSpeaker(line.speaker) || "Рассказчик";
    const mappedLabel = dialogCardName(draft, dialog.mapping[dialogSpeakerKey(line.speaker)] || "");
    const preview = line.text.replace(/\s+/gu, " ").trim().slice(0, 110) + (line.text.length > 110 ? "…" : "");
    const overrideOptions = dialogCardOptions(line.override || "", draft, {
      emptyLabel: `По отправителю (${mappedLabel})`,
      narratorLabel: "Рассказчик / система"
    });
    const isOpen = openLines instanceof Set ? openLines.has(line.id) : false;
    return `<details class="il-ed-dialog-line" data-dialog-line="${escapeHtml(line.id)}"${isOpen ? " open" : ""}>
      <summary class="il-ed-dialog-line-summary">
        <span class="il-ed-dialog-line-num" aria-hidden="true">${pad2(index + 1)}</span>
        <span class="il-ed-dialog-line-main">
          <span class="il-ed-dialog-line-speaker">${escapeHtml(rawSpeaker)} <em>→ ${escapeHtml(resolved.label)}</em></span>
          <span class="il-ed-dialog-line-preview">${escapeHtml(preview)}</span>
        </span>
        ${line.art ? `<span class="il-ed-dialog-line-badge" title="Прикреплён арт">${ICONS.image}</span>` : ""}
      </summary>
      <div class="il-ed-dialog-line-body">
        <label class="il-ed-field">
          <span class="il-ed-label">Кто говорит в этой реплике</span>
          <select class="il-ed-select" data-dialog-line-field="override" data-line-id="${escapeHtml(line.id)}">${overrideOptions}</select>
          <span class="il-ed-help">Ручная привязка только для этой реплики — пригодится, если в диалог вступает другой персонаж с тем же отправителем.</span>
        </label>
        <label class="il-ed-field">
          <span class="il-ed-label">Текст реплики</span>
          <textarea class="il-ed-input il-ed-textarea" data-dialog-line-field="text" data-line-id="${escapeHtml(line.id)}" rows="3">${escapeHtml(line.text)}</textarea>
        </label>
        <div class="il-ed-grid">
          <div class="il-ed-field il-ed-span2">
            <span class="il-ed-label">Арт в этот момент</span>
            <div class="il-ed-file">
              <input type="text" class="il-ed-input" data-dialog-line-field="art" data-line-id="${escapeHtml(line.id)}" value="${escapeHtml(line.art)}" placeholder="Путь к изображению" autocomplete="off">
              <button type="button" class="il-ed-button il-ed-button--secondary il-ed-button--small" data-action="dialog-pick-art" data-line-id="${escapeHtml(line.id)}">Выбрать…</button>
            </div>
            <span class="il-ed-help">Арт появится перед этой репликой. Нажмите на него на лендинге, чтобы увеличить.</span>
          </div>
          <label class="il-ed-field il-ed-span2">
            <span class="il-ed-label">Подпись к арту</span>
            <input type="text" class="il-ed-input" data-dialog-line-field="artCaption" data-line-id="${escapeHtml(line.id)}" value="${escapeHtml(line.artCaption)}" maxlength="120" placeholder="Необязательно" autocomplete="off">
          </label>
        </div>
      </div>
    </details>`;
  }).join("");

  const volumePercent = Math.round(Math.min(1, Math.max(0, Number(music.volume ?? 0.6))) * 100);

  return `<div class="il-ed-form il-ed-dialog-form">
    <div class="il-ed-group">
      <h3 class="il-ed-group-title">Диалог</h3>
      <p class="il-ed-group-help">Вставьте скопированную переписку из Discord или другого мессенджера, выберите способ разделения и нажмите «Разобрать текст». Затем сопоставьте отправителей с карточками персонажей.</p>
      <label class="il-ed-field">
        <span class="il-ed-label">Заголовок диалога</span>
        <input type="text" class="il-ed-input" data-dialog-field="title" value="${escapeHtml(dialog.title)}" maxlength="80" placeholder="По умолчанию — название раздела или подкатегории" autocomplete="off">
      </label>
      <label class="il-ed-field">
        <span class="il-ed-label">Текст переписки</span>
        <textarea class="il-ed-input il-ed-textarea il-ed-dialog-raw" data-dialog-field="raw" rows="10" placeholder="Вставьте сюда текст диалога…">${escapeHtml(dialog.raw)}</textarea>
      </label>
      <div class="il-ed-dialog-actions">
        <button type="button" class="il-ed-button il-ed-button--primary il-ed-button--small" data-action="dialog-parse">Разобрать текст</button>
        <span class="il-ed-dialog-stats">${lines.length ? `Реплик: ${lines.length} · отправителей: ${speakers.length}` : "Реплики ещё не разобраны"}</span>
      </div>
    </div>
    <div class="il-ed-group">
      <h3 class="il-ed-group-title">Настройки разделения</h3>
      <label class="il-ed-field">
        <span class="il-ed-label">Как определять, кто говорит</span>
        <select class="il-ed-select" data-dialog-field="format">${formatOptions}</select>
      </label>
      ${format === "custom" ? `<label class="il-ed-field">
        <span class="il-ed-label">Шаблон (регулярное выражение)</span>
        <input type="text" class="il-ed-input il-ed-input--mono" data-dialog-field="headerRegex" value="${escapeHtml(dialog.headerRegex || DIALOG_DEFAULT_CUSTOM_REGEX)}" placeholder="${escapeHtml(DIALOG_DEFAULT_CUSTOM_REGEX)}" autocomplete="off" spellcheck="false">
        <span class="il-ed-help">Проверяется каждая строка. Именованная группа <code>speaker</code> — отправитель, <code>text</code> — начало текста (необязательно).</span>
      </label>` : ""}
      <button type="button" class="il-ed-toggle${dialog.ignoreMentions ? " is-on" : ""}" data-action="dialog-toggle-mentions" aria-pressed="${dialog.ignoreMentions}">
        <span class="il-ed-switch-track" aria-hidden="true"><span class="il-ed-switch-dot"></span></span>
        <span class="il-ed-toggle-label">Игнорировать строки-упоминания (@Имя)</span>
        <small>${dialog.ignoreMentions ? "вкл" : "выкл"}</small>
      </button>
      <p class="il-ed-help">${escapeHtml(dialogFormatHelp(format))}</p>
    </div>
    ${speakers.length ? `<div class="il-ed-group">
      <h3 class="il-ed-group-title">Отправители → карточки</h3>
      <p class="il-ed-group-help">Сопоставьте отправителей из текста с карточками персонажей. Для отдельных реплик привязку можно переопределить в списке ниже.</p>
      <div class="il-ed-dialog-mappings">${speakerRows}</div>
      <button type="button" class="il-ed-button il-ed-button--secondary il-ed-button--small" data-action="dialog-automatch">Подобрать по именам</button>
    </div>` : ""}
    <div class="il-ed-group">
      <h3 class="il-ed-group-title">Музыка диалога</h3>
      <p class="il-ed-group-help">Запускается при переходе на этот диалог и останавливается/меняется при переходе в другой раздел. Если выбран плейлист Foundry, используется он; иначе — аудиофайл.</p>
      <div class="il-ed-grid">
        <label class="il-ed-field">
          <span class="il-ed-label">Плейлист Foundry</span>
          <select class="il-ed-select" data-dialog-music-field="playlistId">${dialogPlaylistOptions(music.playlistId)}</select>
        </label>
        <label class="il-ed-field">
          <span class="il-ed-label">Трек</span>
          <select class="il-ed-select" data-dialog-music-field="trackId">${dialogTrackOptions(music.playlistId, music.trackId)}</select>
        </label>
        <div class="il-ed-field il-ed-span2">
          <span class="il-ed-label">Или аудиофайл</span>
          <div class="il-ed-file">
            <input type="text" class="il-ed-input" data-dialog-music-field="src" value="${escapeHtml(music.src)}" placeholder="Путь к аудиофайлу (mp3 / ogg / webm)" autocomplete="off">
            <button type="button" class="il-ed-button il-ed-button--secondary il-ed-button--small" data-action="dialog-pick-music">Выбрать…</button>
          </div>
        </div>
        <label class="il-ed-field">
          <span class="il-ed-label">Громкость <span data-dialog-volume-label>${volumePercent}%</span></span>
          <input type="range" class="il-ed-range" data-dialog-music-field="volume" min="0" max="100" step="5" value="${volumePercent}">
        </label>
        <div class="il-ed-field il-ed-dialog-autoplay">
          <span class="il-ed-label">Автозапуск</span>
          <button type="button" class="il-ed-toggle${music.autoplay !== false ? " is-on" : ""}" data-action="dialog-toggle-autoplay" aria-pressed="${music.autoplay !== false}">
            <span class="il-ed-switch-track" aria-hidden="true"><span class="il-ed-switch-dot"></span></span>
            <span class="il-ed-toggle-label">Запускать при открытии</span>
            <small>${music.autoplay !== false ? "вкл" : "выкл"}</small>
          </button>
        </div>
      </div>
    </div>
    <div class="il-ed-group">
      <h3 class="il-ed-group-title">Реплики${lines.length ? ` · ${lines.length}` : ""}</h3>
      <p class="il-ed-group-help">Раскройте реплику, чтобы изменить текст, вручную выбрать говорящего или прикрепить арт к этому моменту диалога.</p>
      ${lines.length ? `<div class="il-ed-dialog-lines">${linesMarkup}</div>` : `<div class="il-ed-empty">Реплик пока нет.<br><span>Вставьте текст переписки выше и нажмите «Разобрать текст».</span></div>`}
    </div>
    ${!(category?.subcategories ?? []).length ? `<div class="il-ed-group il-ed-dialog-subadd">
      <p class="il-ed-group-help">Можно добавить подкатегории — каждая станет отдельным диалогом в боковом меню.</p>
      <button type="button" class="il-ed-add il-ed-add--sub" data-action="sub-add">＋ Добавить подкатегорию-диалог</button>
    </div>` : ""}
  </div>`;
}

function buildTextsTab(draft) {
  const t = draft.texts;
  const target = draft.journalTarget;
  const currentSettingsLang = getModuleSetting("settingsLanguage", "auto");
  const currentJournalLang = getModuleSetting("journalLanguage", "auto");
  const langOptions = selected => [["auto", "Авто (язык Foundry)"], ["ru", "Русский"], ["en", "English"]]
    .map(([value, label]) => `<option value="${value}"${selected === value ? " selected" : ""}>${label}</option>`).join("");
  return `<div class="il-ed-form">
    <div class="il-ed-group">
      <h3 class="il-ed-group-title">Язык / Language</h3>
      <div class="il-ed-grid">
        <label class="il-ed-field">
          <span class="il-ed-label">Язык настроек</span>
          <select class="il-ed-select" data-locale-setting="settings">${langOptions(["auto", "ru", "en"].includes(currentSettingsLang) ? currentSettingsLang : "auto")}</select>
        </label>
        <label class="il-ed-field">
          <span class="il-ed-label">Язык журналов</span>
          <select class="il-ed-select" data-locale-setting="journals">${langOptions(["auto", "ru", "en"].includes(currentJournalLang) ? currentJournalLang : "auto")}</select>
        </label>
      </div>
      <p class="il-ed-group-help">Язык интерфейса редактора лендинга и служебных подписей. Язык новых журналов и страниц, создаваемых модулем.</p>
    </div>
    <div class="il-ed-group">
      <h3 class="il-ed-group-title">Заголовок и подзаголовок</h3>
      ${textInput({ field: "eyebrow", label: "Надзаголовок", value: t.eyebrow, maxlength: 56, help: "Маленькая строка над заголовком. Оставьте пустой, чтобы скрыть." })}
      ${textInput({ field: "title", label: "Заголовок", value: t.title, maxlength: 96, help: "Слово или фразу в звёздочках выделим золотом: <code>Иногда *герои* умирают</code>." })}
      ${textArea({ field: "subtitle", label: "Подзаголовок", value: t.subtitle, maxlength: 220, rows: 2, help: "Оставьте пустым, чтобы скрыть." })}
    </div>
    <div class="il-ed-group">
      <h3 class="il-ed-group-title">Главная кнопка журнала</h3>
      <div class="il-ed-grid">
        ${textInput({ field: "journalKicker", label: "Надпись над кнопкой", value: t.journalKicker, maxlength: 40 })}
        ${textInput({ field: "journalLabel", label: "Текст кнопки", value: t.journalLabel, maxlength: 48 })}
        <label class="il-ed-field">
          <span class="il-ed-label">Журнал, который открывает кнопка</span>
          <select class="il-ed-select" data-journal-target-field="journalId">${journalOptions(target.journalId)}</select>
        </label>
        <label class="il-ed-field">
          <span class="il-ed-label">Страница журнала</span>
          <select class="il-ed-select" data-journal-target-field="pageId">${targetPageOptions(target)}</select>
        </label>
      </div>
      ${textArea({ field: "hint", label: "Подсказка под кнопкой", value: t.hint, maxlength: 180, rows: 2, help: "Оставьте пустым, чтобы скрыть подсказку." })}
    </div>
    <div class="il-ed-group">
      <h3 class="il-ed-group-title">Кнопка на карточках</h3>
      ${textInput({ field: "sheetLabel", label: "Надпись на кнопке листа персонажа", value: t.sheetLabel, maxlength: 24, help: "Кнопка открывает лист персонажа, если у игрока есть владение актором. Если владение не настроено — откроется привязанная страница журнала." })}
    </div>
  </div>`;
}

function buildBackgroundTab(draft) {
  const bg = normalizeBackground(draft.background);
  const artUrl = cssSafeUrl(bg.art || BG_URL);
  const schemeCards = COLOR_SCHEMES.map(scheme => `<button type="button" class="il-ed-scheme-card${bg.scheme === scheme.id ? " is-active" : ""}" data-action="background-set-scheme" data-scheme="${scheme.id}" aria-pressed="${bg.scheme === scheme.id}">
      <span class="il-ed-scheme-swatch" aria-hidden="true">
        <span style="background:${scheme.swatch[0]}"></span>
        <span style="background:${scheme.swatch[1]}"></span>
        <span style="background:${scheme.swatch[2]}"></span>
      </span>
      <span class="il-ed-scheme-label">${escapeHtml(scheme.label)}</span>
    </button>`).join("");
  const effectButtons = BACKGROUND_EFFECTS.map(effect => `<button type="button" class="il-ed-effect-btn${bg.effect === effect.id ? " is-active" : ""}" data-action="background-set-effect" data-effect="${effect.id}" aria-pressed="${bg.effect === effect.id}">${escapeHtml(effect.label)}</button>`).join("");
  return `<div class="il-ed-form il-ed-bg-form">
    <div class="il-ed-group">
      <h3 class="il-ed-group-title">Арт заднего фона</h3>
      <p class="il-ed-group-help">Фоновое изображение лендинга. Если путь пустой, используется стандартный арт.</p>
      <div class="il-ed-bg-preview" data-bg-preview style="background-image:url('${escapeHtml(artUrl)}')"><span>Предпросмотр фона</span></div>
      <div class="il-ed-field">
        <span class="il-ed-label">Путь к изображению</span>
        <div class="il-ed-file">
          <input class="il-ed-input" data-background-field="art" value="${escapeHtml(bg.art)}" placeholder="Путь к изображению" autocomplete="off">
          <button type="button" class="il-ed-button il-ed-button--secondary il-ed-button--small" data-action="background-pick">Выбрать…</button>
          <button type="button" class="il-ed-button il-ed-button--ghost il-ed-button--small" data-action="background-reset-art" title="Вернуть стандартный фон">Сброс</button>
        </div>
      </div>
      <label class="il-ed-field">
        <span class="il-ed-label">Затемнение фона <span data-background-value="dim">${bg.dim}%</span></span>
        <input type="range" class="il-ed-range" data-background-field="dim" min="0" max="90" step="1" value="${bg.dim}">
      </label>
    </div>
    <div class="il-ed-group">
      <h3 class="il-ed-group-title">Цветовая схема</h3>
      <p class="il-ed-group-help">Меняет акцентные цвета, свечение, рамки и общую атмосферу лендинга.</p>
      <div class="il-ed-scheme-grid">${schemeCards}</div>
    </div>
    <div class="il-ed-group">
      <h3 class="il-ed-group-title">Эффекты</h3>
      <p class="il-ed-group-help">Фоновые частицы и световые эффекты. Они не перекрывают контент, а при включённом в системе уменьшении движения отключаются.</p>
      <div class="il-ed-effect-grid">${effectButtons}</div>
      <label class="il-ed-field">
        <span class="il-ed-label">Интенсивность <span data-background-value="intensity">${bg.intensity}%</span></span>
        <input type="range" class="il-ed-range" data-background-field="intensity" min="10" max="100" step="5" value="${bg.intensity}">
      </label>
    </div>
  </div>`;
}

function buildCardEditor(card, index, cards, category = null, subcategory = null) {
  const name = card.name || "";
  const moveMarkup = category?.subcategories?.length
    ? `<label class="il-ed-card-move">
        <span class="il-ed-label">Перенести в подкатегорию</span>
        <select class="il-ed-select il-ed-select--compact" data-card-move-sub="${escapeHtml(card.id)}">
          ${category.subcategories.map(sub => `<option value="${escapeHtml(sub.id)}"${subcategory?.id === sub.id ? " selected" : ""}>${escapeHtml(sub.label || "Без названия")}${subcategory?.id === sub.id ? " (текущая)" : ""}</option>`).join("")}
        </select>
      </label>`
    : "";
  return `<div class="il-ed-card" data-editor-card="${escapeHtml(card.id)}">
    <div class="il-ed-card-top">
      <span class="il-ed-drag" draggable="true" data-drag-handle="card" data-drag-id="${escapeHtml(card.id)}" title="Перетащите, чтобы изменить порядок" aria-hidden="true">${ICONS.grip}</span>
      <span class="il-ed-card-num" aria-hidden="true">${pad2(index + 1)}</span>
      <span class="il-ed-thumb" data-card-thumb="${escapeHtml(card.id)}">${thumbMarkup(card)}</span>
      <input type="text" class="il-ed-input il-ed-card-name" data-card-field="name" data-card-id="${escapeHtml(card.id)}" value="${escapeHtml(name)}" maxlength="44" placeholder="Имя / название" aria-label="Имя карточки ${index + 1}" autocomplete="off">
      <div class="il-ed-icon-actions">
        <button type="button" class="il-ed-icon-btn" data-action="card-up" data-card-id="${escapeHtml(card.id)}" title="Переместить выше" aria-label="Переместить карточку выше" ${index === 0 ? "disabled" : ""}>↑</button>
        <button type="button" class="il-ed-icon-btn" data-action="card-down" data-card-id="${escapeHtml(card.id)}" title="Переместить ниже" aria-label="Переместить карточку ниже" ${index === cards.length - 1 ? "disabled" : ""}>↓</button>
        <button type="button" class="il-ed-icon-btn" data-action="card-duplicate" data-card-id="${escapeHtml(card.id)}" title="Дублировать карточку" aria-label="Дублировать карточку">⧉</button>
        <button type="button" class="il-ed-icon-btn il-ed-icon-btn--danger" data-action="card-delete" data-card-id="${escapeHtml(card.id)}" title="Удалить карточку" aria-label="Удалить карточку">×</button>
      </div>
    </div>
    <div class="il-ed-grid">
      <label class="il-ed-field">
        <span class="il-ed-label">Подпись 1</span>
        <input type="text" class="il-ed-input" data-card-field="className" data-card-id="${escapeHtml(card.id)}" value="${escapeHtml(card.className)}" maxlength="48" placeholder="Класс / роль" autocomplete="off">
      </label>
      <label class="il-ed-field">
        <span class="il-ed-label">Подпись 2</span>
        <input type="text" class="il-ed-input" data-card-field="race" data-card-id="${escapeHtml(card.id)}" value="${escapeHtml(card.race)}" maxlength="48" placeholder="Раса / уточнение" autocomplete="off">
      </label>
      <div class="il-ed-field il-ed-span2">
        <span class="il-ed-label">Арт карточки</span>
        <div class="il-ed-file">
          <input type="text" class="il-ed-input" data-card-field="img" data-card-id="${escapeHtml(card.id)}" value="${escapeHtml(card.img)}" placeholder="Путь к изображению" autocomplete="off">
          <button type="button" class="il-ed-button il-ed-button--secondary il-ed-button--small" data-action="pick-image" data-card-id="${escapeHtml(card.id)}">Выбрать…</button>
        </div>
        <span class="il-ed-help">Можно вставить путь вручную или выбрать файл в хранилище.</span>
      </div>
      <label class="il-ed-field">
        <span class="il-ed-label">Актор для кнопки листа</span>
        <select class="il-ed-select" data-card-field="actorId" data-card-id="${escapeHtml(card.id)}">${actorOptions(card.actorId)}</select>
      </label>
      <label class="il-ed-field">
        <span class="il-ed-label">Журнал</span>
        <select class="il-ed-select" data-card-field="journalId" data-card-id="${escapeHtml(card.id)}">${journalOptions(card.journalId)}</select>
      </label>
      <label class="il-ed-field il-ed-span2">
        <span class="il-ed-label">Страница журнала</span>
        <select class="il-ed-select" data-card-field="pageId" data-card-id="${escapeHtml(card.id)}">${pageOptions(card)}</select>
      </label>
    </div>
    <div class="il-ed-card-footer">
      <div class="il-ed-card-footer-row">
        <button type="button" class="il-ed-visibility${card.hidden ? " is-hidden" : ""}" data-action="card-toggle-hidden" data-card-id="${escapeHtml(card.id)}" aria-pressed="${Boolean(card.hidden)}" title="${card.hidden ? "Показать карточку игрокам" : "Скрыть карточку от игроков"}">${card.hidden ? ICONS.eyeOff : ICONS.eye}<span>${card.hidden ? "Скрыта от игроков" : "Видна игрокам"}</span></button>
        ${moveMarkup}
      </div>
      <p class="il-ed-card-hint">Клик по карточке открывает журнал. Кнопка с листом открывает актора, если у игрока есть владение, иначе — эту же страницу журнала.</p>
    </div>
  </div>`;
}

function buildCardsTab(draft) {
  const category = getEditorCategory(draft);
  const group = getEditorGroup(draft);
  const subcategory = group.subcategory;
  const cards = group.cards;
  const cats = draft.categories;
  const subs = category?.subcategories ?? [];
  const isChronicle = isChronicleCategory(category);
  const isDialog = isDialogCategory(category);
  const showAll = category?.showAll !== false;
  const showSheet = category?.showSheetButton !== false;

  const catRows = cats.map((cat, index) => {
    const active = cat.id === category?.id;
    return `<div class="il-ed-cat${active ? " is-active" : ""}" data-editor-cat="${escapeHtml(cat.id)}">
        <span class="il-ed-drag" draggable="true" data-drag-handle="category" data-drag-id="${escapeHtml(cat.id)}" title="Перетащите, чтобы изменить порядок разделов" aria-hidden="true">${ICONS.grip}</span>
        <button type="button" class="il-ed-cat-dot" data-action="select-category" data-category="${escapeHtml(cat.id)}" aria-pressed="${active}" title="Редактировать карточки раздела" aria-label="Выбрать раздел ${escapeHtml(cat.label || "Без названия")}"><span></span></button>
        <input type="text" class="il-ed-input il-ed-cat-label" data-cat-field="label" data-category="${escapeHtml(cat.id)}" value="${escapeHtml(cat.label)}" maxlength="32" placeholder="Название раздела" aria-label="Название раздела ${index + 1}" autocomplete="off">
        <div class="il-ed-icon-actions">
          <button type="button" class="il-ed-icon-btn" data-action="cat-up" data-category="${escapeHtml(cat.id)}" title="Переместить раздел выше" aria-label="Переместить раздел выше" ${index === 0 ? "disabled" : ""}>↑</button>
          <button type="button" class="il-ed-icon-btn" data-action="cat-down" data-category="${escapeHtml(cat.id)}" title="Переместить раздел ниже" aria-label="Переместить раздел ниже" ${index === cats.length - 1 ? "disabled" : ""}>↓</button>
          <button type="button" class="il-ed-icon-btn" data-action="cat-duplicate" data-category="${escapeHtml(cat.id)}" title="Дублировать раздел" aria-label="Дублировать раздел">⧉</button>
          <button type="button" class="il-ed-icon-btn il-ed-icon-btn--danger" data-action="cat-delete" data-category="${escapeHtml(cat.id)}" title="Удалить раздел" aria-label="Удалить раздел" ${cats.length <= 1 ? "disabled" : ""}>×</button>
        </div>
      </div>`;
  }).join("");

  const subRows = subs.map((sub, index) => {
    const active = sub.id === subcategory?.id;
    return `<div class="il-ed-sub${active ? " is-active" : ""}" data-editor-sub="${escapeHtml(sub.id)}">
        <span class="il-ed-drag" draggable="true" data-drag-handle="subcategory" data-drag-id="${escapeHtml(sub.id)}" title="Перетащите, чтобы изменить порядок подкатегорий" aria-hidden="true">${ICONS.grip}</span>
        <button type="button" class="il-ed-cat-dot il-ed-cat-dot--sub" data-action="select-subcategory" data-subcategory="${escapeHtml(sub.id)}" aria-pressed="${active}" title="Редактировать карточки подкатегории" aria-label="Выбрать подкатегорию ${escapeHtml(sub.label || "Без названия")}"><span></span></button>
        <input type="text" class="il-ed-input il-ed-sub-label" data-sub-field="label" data-subcategory="${escapeHtml(sub.id)}" value="${escapeHtml(sub.label)}" maxlength="32" placeholder="Название подкатегории" aria-label="Название подкатегории ${index + 1}" autocomplete="off">
        <div class="il-ed-icon-actions">
          <button type="button" class="il-ed-icon-btn" data-action="sub-up" data-subcategory="${escapeHtml(sub.id)}" title="Переместить подкатегорию выше" aria-label="Переместить подкатегорию выше" ${index === 0 ? "disabled" : ""}>↑</button>
          <button type="button" class="il-ed-icon-btn" data-action="sub-down" data-subcategory="${escapeHtml(sub.id)}" title="Переместить подкатегорию ниже" aria-label="Переместить подкатегорию ниже" ${index === subs.length - 1 ? "disabled" : ""}>↓</button>
          <button type="button" class="il-ed-icon-btn" data-action="sub-duplicate" data-subcategory="${escapeHtml(sub.id)}" title="Дублировать подкатегорию" aria-label="Дублировать подкатегорию">⧉</button>
          <button type="button" class="il-ed-icon-btn il-ed-icon-btn--danger" data-action="sub-delete" data-subcategory="${escapeHtml(sub.id)}" title="Удалить подкатегорию" aria-label="Удалить подкатегорию">×</button>
        </div>
      </div>`;
  }).join("");

  const cardsMarkup = cards.length
    ? cards.map((card, index) => buildCardEditor(card, index, cards, category, subcategory)).join("")
    : `<div class="il-ed-empty">${subcategory ? "В этой подкатегории пока нет карточек." : "В этом разделе пока нет карточек."}<br><span>Нажмите «Добавить карточку», чтобы создать первую.</span></div>`;

  const subsGroup = subs.length
    ? `<div class="il-ed-group">
        <h3 class="il-ed-group-title">${isDialog ? `Подкатегории-диалоги раздела «${escapeHtml(category?.label || "Без названия")}»` : `Подкатегории раздела «${escapeHtml(category?.label || "Без названия")}»`}</h3>
        <p class="il-ed-group-help">${isDialog ? "Кружок слева выбирает диалог, который редактируется ниже. В боковом меню каждый диалог показывается отдельным пунктом." : "Кружок слева выбирает подкатегорию, карточки которой редактируются ниже. В боковом меню подкатегории показываются под названием раздела."}</p>
        <div class="il-ed-subs">${subRows}</div>
        <button type="button" class="il-ed-add il-ed-add--sub" data-action="sub-add">＋ ${isDialog ? "Добавить подкатегорию-диалог" : "Добавить подкатегорию"}</button>
      </div>`
    : "";

  const settingsGroup = category
    ? `<div class="il-ed-group">
        <h3 class="il-ed-group-title">Настройки раздела «${escapeHtml(category.label || "Без названия")}»</h3>
        <div class="il-ed-setting-row">
          <span class="il-ed-setting-label">Вид раздела</span>
          <div class="il-ed-segmented" role="group" aria-label="Вид раздела">
            <button type="button" class="il-ed-segment${!isChronicle && !isDialog ? " is-active" : ""}" data-action="cat-set-type" data-category="${escapeHtml(category.id)}" data-type="cards" aria-pressed="${!isChronicle && !isDialog}">Карточки</button>
            <button type="button" class="il-ed-segment${isChronicle ? " is-active" : ""}" data-action="cat-set-type" data-category="${escapeHtml(category.id)}" data-type="chronicle" aria-pressed="${isChronicle}">Летопись</button>
            <button type="button" class="il-ed-segment${isDialog ? " is-active" : ""}" data-action="cat-set-type" data-category="${escapeHtml(category.id)}" data-type="dialog" aria-pressed="${isDialog}">Диалог</button>
          </div>
        </div>
        <p class="il-ed-group-help">${isChronicle ? "«Летопись» показывает большие карточки с артом лентой сверху вниз: клик проявляет текст из журнала, двойной клик открывает страницу журнала." : isDialog ? "«Диалог» показывает переписку с репликами, привязанными к карточкам персонажей, иллюстрациями и фоновой музыкой." : "Обычная сетка карточек."}</p>
        <div class="il-ed-toggles">
          <button type="button" class="il-ed-toggle${showAll ? " is-on" : ""}" data-action="cat-toggle-show-all" data-category="${escapeHtml(category.id)}" aria-pressed="${showAll}" title="Показывать пункт «Все» под разделом">
            <span class="il-ed-switch-track" aria-hidden="true"><span class="il-ed-switch-dot"></span></span>
            <span class="il-ed-toggle-label">Показывать «Все»</span>
            <small>${showAll ? "вкл" : "выкл"}</small>
          </button>
          ${isDialog ? "" : `<button type="button" class="il-ed-toggle${showSheet ? " is-on" : ""}" data-action="cat-toggle-sheet" data-category="${escapeHtml(category.id)}" aria-pressed="${showSheet}" title="Показывать кнопку «Лист персонажа» на карточках раздела">
            <span class="il-ed-switch-track" aria-hidden="true"><span class="il-ed-switch-dot"></span></span>
            <span class="il-ed-toggle-label">Кнопка «Лист персонажа»</span>
            <small>${showSheet ? "вкл" : "выкл"}</small>
          </button>`}
        </div>
        ${isChronicle ? `<p class="il-ed-group-help">Карточки идут в порядке из редактора; при перетаскивании нового актёра карточка встаёт первой.</p>${buildChronicleSettings(category)}` : isDialog ? `<p class="il-ed-group-help">${subs.length ? "Пункт «Все» показывает все диалоги раздела подряд; выберите конкретный диалог в подкатегориях ниже." : "Добавьте подкатегории, если хотите несколько отдельных диалогов в одном разделе."}</p>` : (!subs.length ? `<p class="il-ed-group-help">Настройка «Все» начнёт действовать, когда у раздела появятся подкатегории.</p>` : "")}
      </div>`
    : "";

  const cardsTitle = subcategory ? "Карточки подкатегории" : "Карточки раздела";
  const cardsLabel = subcategory ? subcategory.label : (category?.label || "Без названия");
  let groupHelp = subcategory
    ? `Подкатегория раздела «${escapeHtml(category?.label || "Без названия")}».`
    : "Подкатегорий пока нет — карточки находятся прямо в разделе. При добавлении подкатегории они переместятся в неё.";
  if (isChronicle && category) {
    groupHelp += cards.length > 1
      ? ` В режиме «Летопись» карточки показываются лентой сверху вниз (в группе ${cards.length}).`
      : " В режиме «Летопись» карточки группы показываются лентой сверху вниз.";
  }

  const cardsGroup = `<div class="il-ed-group">
      <div class="il-ed-subhead"><span>${cardsTitle}</span><strong>«${escapeHtml(cardsLabel || "Без названия")}»</strong></div>
      <p class="il-ed-group-help">${groupHelp}</p>
      <div class="il-ed-mass-actions">
        <button type="button" class="il-ed-button il-ed-button--secondary il-ed-button--small" data-action="category-hide-all">${ICONS.eyeOff}<span>Скрыть все в разделе</span></button>
        <button type="button" class="il-ed-button il-ed-button--secondary il-ed-button--small" data-action="category-show-all">${ICONS.eye}<span>Показать все в разделе</span></button>
      </div>
      <div class="il-ed-cards">${cardsMarkup}</div>
      <button type="button" class="il-ed-add il-ed-add--card" data-action="card-add">＋ Добавить карточку</button>
      ${!subs.length ? `<button type="button" class="il-ed-add il-ed-add--sub" data-action="sub-add" title="Карточки раздела переместятся в новую подкатегорию">＋ Добавить подкатегорию</button>` : ""}
    </div>`;

  return `<div class="il-ed-form">
    <div class="il-ed-group">
      <h3 class="il-ed-group-title">Разделы на боковой панели</h3>
      <p class="il-ed-group-help">Названия разделов можно менять. Кружок слева выбирает раздел, подкатегории и карточки которого вы редактируете ниже.</p>
      <div class="il-ed-cats">${catRows}</div>
      <button type="button" class="il-ed-add il-ed-add--section" data-action="cat-add">＋ Добавить раздел</button>
    </div>
    ${settingsGroup}
    ${subsGroup}
    ${isDialog ? buildDialogEditor(draft, category, subcategory) : cardsGroup}
  </div>`;
}

function buildEditorLayerMarkup() {
  const draft = editorState.draft;
  const tab = editorState.tab;
  return `
  <div class="il-editor-scrim" aria-hidden="true"></div>
  <aside class="il-editor-panel" role="dialog" aria-label="Настройка лендинга">
    <header class="il-editor-head">
      <div>
        <p class="il-editor-kicker">Только для мастера</p>
        <h2 class="il-editor-title">Настройка лендинга</h2>
      </div>
      <button type="button" class="il-editor-close" data-action="close" aria-label="Закрыть редактор" title="Закрыть">${ICONS.close}</button>
    </header>
    <div class="il-editor-tabs" role="tablist" aria-label="Разделы редактора">
      <button type="button" class="il-editor-tab${tab === "texts" ? " is-active" : ""}" data-action="tab" data-tab="texts" role="tab" aria-selected="${tab === "texts"}">Тексты</button>
      <button type="button" class="il-editor-tab${tab === "cards" ? " is-active" : ""}" data-action="tab" data-tab="cards" role="tab" aria-selected="${tab === "cards"}">Разделы и карточки</button>
      <button type="button" class="il-editor-tab${tab === "background" ? " is-active" : ""}" data-action="tab" data-tab="background" role="tab" aria-selected="${tab === "background"}">Фон</button>
    </div>
    <div class="il-editor-body">${tab === "texts" ? buildTextsTab(draft) : (tab === "background" ? buildBackgroundTab(draft) : buildCardsTab(draft))}</div>
    <footer class="il-editor-foot">
      <span class="il-editor-note">Изменения применятся после сохранения</span>
      <div class="il-editor-foot-actions">
        <button type="button" class="il-ed-history-btn" data-action="undo" title="Отменить (Ctrl+Z)" aria-label="Отменить последнее изменение"${editorState.undoStack?.length ? "" : " disabled"}>↶</button>
        <button type="button" class="il-ed-history-btn" data-action="redo" title="Повторить (Ctrl+Shift+Z)" aria-label="Повторить отменённое изменение"${editorState.redoStack?.length ? "" : " disabled"}>↷</button>
        <button type="button" class="il-ed-button il-ed-button--ghost" data-action="cancel">Отмена</button>
        <button type="button" class="il-ed-button il-ed-button--primary" data-action="save">Сохранить</button>
      </div>
    </footer>
  </aside>`;
}

function getEditorCategory(draft = editorState.draft) {
  if (!draft) return null;
  let category = draft.categories.find(c => c.id === editorState.categoryId);
  if (!category) { category = draft.categories[0] ?? null; editorState.categoryId = category?.id ?? null; }
  return category;
}

function getEditorGroup(draft = editorState.draft) {
  const category = getEditorCategory(draft);
  if (!category) return { category: null, subcategory: null, cards: [] };
  const subs = category.subcategories ?? [];
  if (subs.length) {
    let subcategory = subs.find(s => s.id === editorState.subcategoryId);
    if (!subcategory) { subcategory = subs[0]; editorState.subcategoryId = subcategory.id; }
    return { category, subcategory, cards: subcategory.cards };
  }
  editorState.subcategoryId = null;
  return { category, subcategory: null, cards: category.cards };
}

function addNewCard(cards) {
  const card = { id: uid("card"), name: "", className: "", race: "", img: "", actorId: "", journalId: "", pageId: "", accent: "" };
  cards.push(card);
  return card;
}

function findDraftCard(cardId) {
  for (const category of editorState.draft?.categories ?? []) {
    for (const subcategory of category.subcategories ?? []) {
      const card = subcategory.cards.find(c => c.id === cardId);
      if (card) return card;
    }
    const card = category.cards.find(c => c.id === cardId);
    if (card) return card;
  }
  return null;
}

function refreshCardThumb(cardId) {
  const card = findDraftCard(cardId);
  const el = editorLayer?.querySelector(`[data-card-thumb="${cardId}"]`);
  if (card && el) el.innerHTML = thumbMarkup(card);
}

function duplicateDialogWithNewIds(rawDialog, cardIdMap) {
  const dialog = normalizeDialog(rawDialog);
  dialog.lines = (dialog.lines ?? []).map(line => ({
    ...line,
    id: uid("line"),
    override: cardIdMap.get(line.override) || line.override
  }));
  const mapping = {};
  for (const [speaker, cardId] of Object.entries(dialog.mapping ?? {})) {
    mapping[speaker] = cardIdMap.get(cardId) || cardId;
  }
  dialog.mapping = mapping;
  return dialog;
}

function duplicateSubcategoryData(sub) {
  const copy = clone(sub);
  copy.id = uid("sub");
  copy.label = `${sub.label || "Без названия"} (копия)`;
  const idMap = new Map();
  copy.cards = (copy.cards ?? []).map(card => {
    const oldId = card.id;
    const next = clone(card);
    next.id = uid("card");
    if (oldId) idMap.set(oldId, next.id);
    return next;
  });
  if (sub.dialog) copy.dialog = duplicateDialogWithNewIds(sub.dialog, idMap);
  return copy;
}

function duplicateCategoryData(category) {
  const copy = clone(category);
  copy.id = uid("cat");
  copy.label = `${category.label || "Без названия"} (копия)`;
  const idMap = new Map();
  const mapCard = card => {
    const oldId = card.id;
    const next = clone(card);
    next.id = uid("card");
    if (oldId) idMap.set(oldId, next.id);
    return next;
  };
  copy.cards = (copy.cards ?? []).map(mapCard);
  copy.subcategories = (copy.subcategories ?? []).map(sub => {
    const nextSub = clone(sub);
    nextSub.id = uid("sub");
    nextSub.cards = (sub.cards ?? []).map(mapCard);
    return nextSub;
  });
  if (category.dialog) copy.dialog = duplicateDialogWithNewIds(category.dialog, idMap);
  copy.subcategories.forEach(sub => {
    if (sub.dialog) sub.dialog = duplicateDialogWithNewIds(sub.dialog, idMap);
  });
  return copy;
}

function editorSnapshot() {
  return {
    draft: clone(editorState.draft),
    categoryId: editorState.categoryId,
    subcategoryId: editorState.subcategoryId,
    previewAll: Boolean(editorState.previewAll)
  };
}

function updateEditorHistoryButtons() {
  if (!editorLayer) return;
  const undoBtn = editorLayer.querySelector('[data-action="undo"]');
  const redoBtn = editorLayer.querySelector('[data-action="redo"]');
  if (undoBtn) undoBtn.disabled = !(editorState.undoStack?.length);
  if (redoBtn) redoBtn.disabled = !(editorState.redoStack?.length);
}

function pushEditorHistory() {
  if (!editorState.open || !editorState.draft) return;
  if (!Array.isArray(editorState.undoStack)) editorState.undoStack = [];
  if (!Array.isArray(editorState.redoStack)) editorState.redoStack = [];
  editorState.undoStack.push(editorSnapshot());
  if (editorState.undoStack.length > 80) editorState.undoStack.shift();
  editorState.redoStack = [];
  updateEditorHistoryButtons();
}

function rememberFieldHistory(target) {
  if (!target?.dataset) return;
  if (target.dataset.ilHistoryMarked === "1") return;
  pushEditorHistory();
  target.dataset.ilHistoryMarked = "1";
}

function restoreEditorSnapshot(snapshot) {
  if (!snapshot || !snapshot.draft) return;
  editorState.draft = clone(snapshot.draft);
  if (!editorState.draft.categories?.some(c => c.id === snapshot.categoryId)) {
    editorState.categoryId = editorState.draft.categories?.[0]?.id ?? null;
  } else {
    editorState.categoryId = snapshot.categoryId;
  }
  const cat = editorState.draft.categories?.find(c => c.id === editorState.categoryId);
  const subs = cat?.subcategories ?? [];
  editorState.subcategoryId = subs.length
    ? (subs.some(s => s.id === snapshot.subcategoryId) ? snapshot.subcategoryId : subs[0].id)
    : null;
  editorState.previewAll = Boolean(snapshot.previewAll && categoryShowsAll(cat) && subs.length);
  activeCategoryId = editorState.categoryId;
  activeSubcategoryId = editorState.previewAll ? null : editorState.subcategoryId;
  renderEditor();
  renderLandingPreview();
  updateEditorHistoryButtons();
}

function undoEditor() {
  if (!editorState.open || !editorState.undoStack?.length) return;
  const snapshot = editorState.undoStack.pop();
  editorState.redoStack.push(editorSnapshot());
  restoreEditorSnapshot(snapshot);
}

function redoEditor() {
  if (!editorState.open || !editorState.redoStack?.length) return;
  const snapshot = editorState.redoStack.pop();
  editorState.undoStack.push(editorSnapshot());
  restoreEditorSnapshot(snapshot);
}

function renderEditor({ resetScroll = false, focusCardId = null } = {}) {
  if (!editorLayer || !editorState.open || !editorState.draft) return;
  const previousBody = editorLayer.querySelector(".il-editor-body");
  const previousScroll = resetScroll ? 0 : (previousBody?.scrollTop ?? 0);
  editorLayer.innerHTML = buildEditorLayerMarkup();
  applyEditorTheme();
  localizeDom(editorLayer, settingsLanguage());
  const body = editorLayer.querySelector(".il-editor-body");
  if (body) body.scrollTop = previousScroll;
  if (focusCardId) {
    const cardEl = editorLayer.querySelector(`[data-editor-card="${focusCardId}"]`);
    if (cardEl) {
      cardEl.scrollIntoView({ block: "nearest" });
      const input = cardEl.querySelector('[data-card-field="name"]');
      if (input) { input.focus(); if (input.select) input.select(); }
    } else if (body) {
      body.scrollTop = body.scrollHeight;
    }
  }
  updateEditorHistoryButtons();
}

function openFilePicker({ type = "image", current = "", onPick = null } = {}) {
  try {
    const PickerClass = foundry.applications?.apps?.FilePicker?.implementation ?? globalThis.FilePicker;
    if (!PickerClass) {
      ui?.notifications?.warn(uiT("Файловый менеджер недоступен. Введите путь вручную."));
      return;
    }
    const picker = new PickerClass({
      type,
      current: current || "",
      callback: path => {
        if (typeof onPick === "function") onPick(asString(path));
      }
    });
    if (typeof picker.render === "function") picker.render({ force: true });
    else if (typeof picker.browse === "function") picker.browse();
  } catch (err) {
    console.error(`${MODULE_ID} | Не удалось открыть FilePicker`, err);
    ui?.notifications?.warn(uiT("Не удалось открыть файловый менеджер. Введите путь вручную."));
  }
}

function openImagePicker(card) {
  openFilePicker({
    type: "image",
    current: card.img || "",
    onPick: path => {
      card.img = asString(path);
      if (!editorState.open || !editorLayer) { schedulePreview(); return; }
      const input = editorLayer.querySelector(`input[data-card-field="img"][data-card-id="${card.id}"]`);
      if (input) input.value = card.img;
      refreshCardThumb(card.id);
      schedulePreview();
    }
  });
}

async function saveEditor() {
  if (!editorState.open || !editorState.draft) return;
  const scene = getActiveLanding();
  if (!scene) { ui?.notifications?.warn(uiT("Активная сцена лендинга не найдена.")); return; }
  const normalized = normalizeConfig(editorState.draft);
  try {
    await scene.setFlag(MODULE_ID, "config", normalized);
    savedConfig = normalized;
    closeEditor({ saved: true });
  } catch (err) {
    console.error(`${MODULE_ID} | Не удалось сохранить настройки`, err);
    ui?.notifications?.error(uiT("Не удалось сохранить настройки лендинга. Подробности — в консоли браузера (F12)."));
  }
}

function closeEditor({ saved = false, silent = false } = {}) {
  const wasOpen = editorState.open;
  const keepCategory = editorState.categoryId;
  const keepSubcategory = editorState.subcategoryId;
  const keepPreviewAll = editorState.previewAll;
  const previousCategory = editorState.previousCategoryId;
  const previousSubcategory = editorState.previousSubcategoryId;
  clearTimeout(previewTimer);
  if (editorLayer) { editorLayer.remove(); editorLayer = null; }
  editorState.open = false;
  editorState.tab = "texts";
  editorState.categoryId = null;
  editorState.subcategoryId = null;
  editorState.previewAll = false;
  editorState.draft = null;
  editorState.previousCategoryId = null;
  editorState.previousSubcategoryId = null;
  editorState.openDialogLines = new Set();
  editorState.undoStack = [];
  editorState.redoStack = [];

  const root = document.getElementById("inogda-landing");
  root?.classList.remove("il-editing", "il-no-anim");

  if (saved) {
    if (keepCategory && savedConfig?.categories.some(c => c.id === keepCategory)) {
      activeCategoryId = keepCategory;
      const kept = savedConfig.categories.find(c => c.id === keepCategory);
      if (keepPreviewAll && kept && categoryShowsAll(kept) && (kept.subcategories?.length ?? 0) > 0) activeSubcategoryId = null;
      else activeSubcategoryId = kept?.subcategories?.some(s => s.id === keepSubcategory) ? keepSubcategory : null;
    }
  } else if (previousCategory && savedConfig?.categories.some(c => c.id === previousCategory)) {
    activeCategoryId = previousCategory;
    const prev = savedConfig.categories.find(c => c.id === previousCategory);
    activeSubcategoryId = prev?.subcategories?.some(s => s.id === previousSubcategory) ? previousSubcategory : null;
  }
  ensureActiveCategory();

  if (!silent && wasOpen) renderLanding({ animate: false });
  if (wasOpen) setTimeout(scheduleTitleFlight, 460);
  if (saved) ui?.notifications?.info(uiT("Лендинг сохранён"));
}

function openEditor({ tab = "texts", categoryId = null, subcategoryId = null, addCard = false } = {}) {
  if (!game.user?.isGM) return;
  if (editorState.open) return;
  if (!savedConfig) savedConfig = loadConfigFromScene(findLandingScene());
  const draft = clone(savedConfig);
  const root = document.getElementById("inogda-landing");
  if (!root) return;

  editorState.open = true;
  editorState.tab = tab === "cards" || tab === "background" ? tab : "texts";
  editorState.draft = draft;
  editorState.openDialogLines = new Set();
  editorState.undoStack = [];
  editorState.redoStack = [];
  editorState.previousCategoryId = activeCategoryId;
  editorState.previousSubcategoryId = activeSubcategoryId;

  const requested = categoryId && draft.categories.some(c => c.id === categoryId) ? categoryId : null;
  const category = requested
    ? draft.categories.find(c => c.id === requested)
    : (draft.categories.find(c => c.id === activeCategoryId) ?? draft.categories[0]);
  editorState.categoryId = category?.id ?? null;

  const subs = category?.subcategories ?? [];
  const requestedSub = subcategoryId ?? activeSubcategoryId;
  editorState.subcategoryId = subs.length
    ? (subs.some(s => s.id === requestedSub) ? requestedSub : subs[0].id)
    : null;

  // Если редактор открыт из общего вида «Все», сохраняем этот вид в предпросмотре.
  editorState.previewAll = Boolean(
    category && category.id === activeCategoryId && !subcategoryId &&
    activeSubcategoryId === null && subs.length && categoryShowsAll(category)
  );

  let newCard = null;
  if (addCard) {
    const group = getEditorGroup(draft);
    if (group.category) { newCard = addNewCard(group.cards); editorState.tab = "cards"; }
  }
  activeCategoryId = editorState.categoryId;
  activeSubcategoryId = editorState.previewAll ? null : editorState.subcategoryId;
  root.classList.add("il-editing", "il-no-anim");

  editorLayer = document.createElement("div");
  editorLayer.id = "inogda-landing-editor";
  editorLayer.className = "il-editor-layer";
  document.body.appendChild(editorLayer);
  editorLayer.addEventListener("click", onEditorClick);
  editorLayer.addEventListener("input", onEditorInput);
  editorLayer.addEventListener("change", onEditorInput);
  editorLayer.addEventListener("dragstart", onEditorDragStart);
  editorLayer.addEventListener("dragover", onEditorDragOver);
  editorLayer.addEventListener("drop", onEditorDrop);
  editorLayer.addEventListener("dragend", onEditorDragEnd);
  editorLayer.addEventListener("toggle", event => {
    const details = event.target?.closest?.("details[data-dialog-line]");
    if (!details) return;
    const lineId = details.dataset.dialogLine;
    if (!lineId) return;
    if (!(editorState.openDialogLines instanceof Set)) editorState.openDialogLines = new Set();
    if (details.open) editorState.openDialogLines.add(lineId);
    else editorState.openDialogLines.delete(lineId);
  }, true);
  editorLayer.addEventListener("keydown", event => {
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closeEditor(); return; }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
      event.preventDefault();
      event.stopPropagation();
      if (event.shiftKey) redoEditor();
      else undoEditor();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y") {
      event.preventDefault();
      event.stopPropagation();
      redoEditor();
    }
  });
  editorLayer.addEventListener("focusout", event => {
    if (event.target?.dataset) delete event.target.dataset.ilHistoryMarked;
  });

  renderEditor({ focusCardId: newCard?.id ?? null });
  renderLandingPreview();
  setTimeout(scheduleTitleFlight, 460);
}

function onEditorInput(event) {
  const target = event.target;
  if (!editorState.open || !editorState.draft || !target) return;
  // Селекты обрабатываем по change, чтобы не срабатывать дважды и не терять перерисовку.
  if (target.tagName === "SELECT" && event.type !== "change") return;
  if (target.dataset.localeSetting) {
    const settingKey = target.dataset.localeSetting === "journals" ? "journalLanguage" : "settingsLanguage";
    const value = ["auto", "ru", "en"].includes(target.value) ? target.value : "auto";
    Promise.resolve(game?.settings?.set?.(MODULE_ID, settingKey, value)).then(() => {
      if (editorState.open && editorLayer) renderEditor();
      renderLandingPreview();
    });
    return;
  }
  rememberFieldHistory(target);
  const draft = editorState.draft;

  if (target.dataset.textField) {
    const field = target.dataset.textField;
    if (!(field in BASE_TEXTS)) return;
    if (draft.texts[field] === target.value) return;
    draft.texts[field] = target.value;
    schedulePreview();
    return;
  }

  if (target.dataset.backgroundField) {
    draft.background = normalizeBackground(draft.background);
    const field = target.dataset.backgroundField;
    if (field === "art") {
      if (draft.background.art === target.value) return;
      draft.background.art = target.value;
      const preview = editorLayer?.querySelector("[data-bg-preview]");
      if (preview) preview.style.backgroundImage = `url("${cssSafeUrl(draft.background.art || BG_URL)}")`;
      schedulePreview();
      return;
    }
    if (field === "dim" || field === "intensity") {
      const min = field === "intensity" ? 10 : 0;
      const max = field === "intensity" ? 100 : 90;
      const value = Math.round(clampNumber(target.value, min, max, draft.background[field]));
      draft.background[field] = value;
      const label = editorLayer?.querySelector(`[data-background-value="${field}"]`);
      if (label) label.textContent = `${value}%`;
      schedulePreview();
      return;
    }
    return;
  }

  if (target.dataset.chronicleField) {
    const category = getEditorCategory(draft);
    if (!category) return;
    category.chronicle = normalizeChronicle(category.chronicle);
    const field = target.dataset.chronicleField;
    if (field === "mode") {
      if (category.chronicle.mode === target.value) return;
      category.chronicle.mode = ["list", "slides", "carousel"].includes(target.value) ? target.value : "list";
      schedulePreview();
      return;
    }
    if (field === "appearance") {
      if (category.chronicle.appearance === target.value) return;
      category.chronicle.appearance = ["blurred", "standard", "minimal"].includes(target.value) ? target.value : "blurred";
      schedulePreview();
      return;
    }
    const ranges = { heightVh: [35, 90], widthPct: [50, 100], edgeBlur: [0, 100], dim: [0, 100] };
    if (Object.prototype.hasOwnProperty.call(ranges, field)) {
      const [min, max] = ranges[field];
      const value = Math.round(clampNumber(target.value, min, max, category.chronicle[field]));
      category.chronicle[field] = value;
      const label = editorLayer?.querySelector(`[data-chronicle-value="${field}"]`);
      if (label) label.textContent = `${value}${field === "heightVh" ? "vh" : "%"}`;
      schedulePreview();
      return;
    }
    return;
  }

  if (target.dataset.catField === "label") {
    const category = draft.categories.find(c => c.id === target.dataset.category);
    if (!category || category.label === target.value) return;
    category.label = target.value;
    if (category.id === editorState.categoryId && !(category.subcategories ?? []).length) {
      const heading = editorLayer?.querySelector(".il-ed-subhead strong");
      if (heading) heading.textContent = `«${category.label || "Без названия"}»`;
    }
    schedulePreview();
    return;
  }

  if (target.dataset.subField === "label") {
    const category = draft.categories.find(c => c.id === editorState.categoryId);
    const subcategory = category?.subcategories?.find(s => s.id === target.dataset.subcategory);
    if (!subcategory || subcategory.label === target.value) return;
    subcategory.label = target.value;
    if (subcategory.id === editorState.subcategoryId) {
      const heading = editorLayer?.querySelector(".il-ed-subhead strong");
      if (heading) heading.textContent = `«${subcategory.label || "Без названия"}»`;
    }
    schedulePreview();
    return;
  }

  if (target.dataset.journalTargetField) {
    const field = target.dataset.journalTargetField;
    const targetCfg = draft.journalTarget;
    if (field === "journalId") {
      if (targetCfg.journalId === target.value) return;
      targetCfg.journalId = target.value;
      targetCfg.pageId = "";
      const pageSelect = editorLayer?.querySelector('[data-journal-target-field="pageId"]');
      if (pageSelect) pageSelect.innerHTML = targetPageOptions(targetCfg);
      schedulePreview();
    } else if (field === "pageId") {
      if (targetCfg.pageId === target.value) return;
      targetCfg.pageId = target.value;
      schedulePreview();
    }
    return;
  }

  if (target.dataset.dialogField) {
    const info = getEditorDialog(draft);
    if (!info) return;
    const dialog = info.dialog;
    const field = target.dataset.dialogField;
    if (field === "raw") {
      if (dialog.raw === target.value) return;
      dialog.raw = target.value;
      return;
    }
    if (field === "title") {
      if (dialog.title === target.value) return;
      dialog.title = target.value;
      schedulePreview();
      return;
    }
    if (field === "format") {
      if (dialog.format === target.value) return;
      dialog.format = target.value;
      if (event.type === "change") {
        if (dialog.raw.trim()) reparseDialog(dialog);
        renderEditor();
        renderLandingPreview();
      } else {
        schedulePreview();
      }
      return;
    }
    if (field === "headerRegex") {
      if (dialog.headerRegex === target.value) return;
      dialog.headerRegex = target.value;
      if (event.type === "change") {
        if (dialog.raw.trim()) reparseDialog(dialog);
        renderEditor();
        renderLandingPreview();
      }
      return;
    }
    return;
  }

  if (target.dataset.dialogMapping !== undefined) {
    const info = getEditorDialog(draft);
    if (!info) return;
    const speaker = target.dataset.dialogMapping;
    if (info.dialog.mapping[speaker] === target.value) return;
    info.dialog.mapping[speaker] = target.value;
    if (event.type === "change") {
      renderEditor();
      renderLandingPreview();
    }
    return;
  }

  if (target.dataset.dialogMusicField) {
    const info = getEditorDialog(draft);
    if (!info) return;
    const music = info.dialog.music ?? (info.dialog.music = createDialogMusic());
    const field = target.dataset.dialogMusicField;
    if (field === "playlistId") {
      if (music.playlistId === target.value) return;
      music.playlistId = target.value;
      music.trackId = "";
      const trackSelect = editorLayer?.querySelector('select[data-dialog-music-field="trackId"]');
      if (trackSelect) trackSelect.innerHTML = dialogTrackOptions(music.playlistId, "");
      return;
    }
    if (field === "trackId") {
      music.trackId = target.value;
      return;
    }
    if (field === "src") {
      if (music.src === target.value) return;
      music.src = target.value;
      return;
    }
    if (field === "volume") {
      const value = Number(target.value);
      music.volume = Number.isFinite(value) ? Math.min(1, Math.max(0, value / 100)) : 0.6;
      const label = editorLayer?.querySelector("[data-dialog-volume-label]");
      if (label) label.textContent = `${Math.round(music.volume * 100)}%`;
      return;
    }
    return;
  }

  if (target.dataset.dialogLineField && target.dataset.lineId) {
    const info = getEditorDialog(draft);
    if (!info) return;
    const line = (info.dialog.lines ?? []).find(item => item.id === target.dataset.lineId);
    if (!line) return;
    const field = target.dataset.dialogLineField;
    if (field === "override") {
      if (line.override === target.value) return;
      line.override = target.value;
      if (event.type === "change") {
        renderEditor();
        renderLandingPreview();
      }
      return;
    }
    if (field === "text") {
      if (line.text === target.value) return;
      line.text = target.value;
      const details = target.closest("details[data-dialog-line]");
      const previewEl = details?.querySelector(".il-ed-dialog-line-preview");
      if (previewEl) {
        const clean = target.value.replace(/\s+/gu, " ").trim();
        previewEl.textContent = clean.slice(0, 110) + (clean.length > 110 ? "…" : "");
      }
      schedulePreview();
      return;
    }
    if (field === "art") {
      if (line.art === target.value) return;
      line.art = target.value;
      const details = target.closest("details[data-dialog-line]");
      const summary = details?.querySelector(".il-ed-dialog-line-summary");
      if (summary) {
        let badge = summary.querySelector(".il-ed-dialog-line-badge");
        if (line.art && !badge) {
          badge = document.createElement("span");
          badge.className = "il-ed-dialog-line-badge";
          badge.title = "Прикреплён арт";
          badge.innerHTML = ICONS.image;
          summary.appendChild(badge);
        } else if (!line.art && badge) {
          badge.remove();
        }
      }
      schedulePreview();
      return;
    }
    if (field === "artCaption") {
      if (line.artCaption === target.value) return;
      line.artCaption = target.value;
      schedulePreview();
      return;
    }
    return;
  }

  if (target.dataset.cardMoveSub) {
    const cardId = target.dataset.cardMoveSub;
    const destinationSubId = target.value;
    if (!destinationSubId) return;
    const found = findCardInConfig(draft, cardId);
    if (!found.card || !found.category) return;
    const hostCategory = found.category;
    const targetSub = hostCategory.subcategories?.find(s => s.id === destinationSubId);
    if (!targetSub || targetSub === found.subcategory) return;
    const sourceList = found.subcategory ? found.subcategory.cards : hostCategory.cards;
    const sourceIndex = sourceList.findIndex(item => item.id === cardId);
    if (sourceIndex < 0) return;
    const [moved] = sourceList.splice(sourceIndex, 1);
    if (!Array.isArray(targetSub.cards)) targetSub.cards = [];
    targetSub.cards.push(moved);
    renderEditor();
    renderLandingPreview();
    return;
  }

  if (!target.dataset.cardField || !target.dataset.cardId) return;
  const card = findDraftCard(target.dataset.cardId);
  if (!card) return;
  const field = target.dataset.cardField;

  if (field === "journalId") {
    if (card.journalId === target.value) return;
    card.journalId = target.value;
    card.pageId = "";
    const pageSelect = editorLayer?.querySelector(`select[data-card-field="pageId"][data-card-id="${card.id}"]`);
    if (pageSelect) pageSelect.innerHTML = pageOptions(card);
    schedulePreview();
    return;
  }
  if (field === "actorId" || field === "pageId") {
    if (card[field] === target.value) return;
    card[field] = target.value;
    schedulePreview();
    return;
  }
  if (!["img", "name", "className", "race"].includes(field)) return;
  if (card[field] === target.value) return;
  card[field] = target.value;
  if (field === "img") refreshCardThumb(card.id);
  schedulePreview();
}

let editorDragState = null;

function clearEditorDragUi() {
  editorLayer?.querySelectorAll(".is-dragging, .is-drag-over, .is-drag-over--before, .is-drag-over--after").forEach(el => {
    el.classList.remove("is-dragging", "is-drag-over", "is-drag-over--before", "is-drag-over--after");
    if (el.dataset?.dragAfter) delete el.dataset.dragAfter;
  });
}

function editorDragSelector(type) {
  if (type === "category") return ".il-ed-cat";
  if (type === "subcategory") return ".il-ed-sub";
  if (type === "card") return ".il-ed-card";
  return "";
}

function onEditorDragStart(event) {
  const handle = event.target?.closest?.("[data-drag-handle]");
  if (!handle || !editorState.open) return;
  const type = handle.dataset.dragHandle;
  const id = handle.dataset.dragId;
  if (!type || !id) return;
  editorDragState = { type, id };
  try {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", `${type}:${id}`);
  } catch (err) { /* noop */ }
  handle.closest(".il-ed-cat, .il-ed-sub, .il-ed-card")?.classList.add("is-dragging");
}

function onEditorDragOver(event) {
  if (!editorDragState) return;
  const selector = editorDragSelector(editorDragState.type);
  if (!selector) return;
  const row = event.target?.closest?.(selector);
  if (!row) return;
  event.preventDefault();
  try { event.dataTransfer.dropEffect = "move"; } catch (err) { /* noop */ }
  const rect = row.getBoundingClientRect();
  const after = event.clientY > rect.top + rect.height / 2;
  editorLayer?.querySelectorAll(".is-drag-over, .is-drag-over--before, .is-drag-over--after").forEach(el => {
    if (el === row) return;
    el.classList.remove("is-drag-over", "is-drag-over--before", "is-drag-over--after");
  });
  row.classList.add("is-drag-over");
  row.classList.toggle("is-drag-over--after", after);
  row.classList.toggle("is-drag-over--before", !after);
  row.dataset.dragAfter = after ? "1" : "0";
}

function onEditorDragEnd() {
  editorDragState = null;
  clearEditorDragUi();
}

function onEditorDrop(event) {
  if (!editorDragState || !editorState.open || !editorState.draft) return;
  const selector = editorDragSelector(editorDragState.type);
  const row = event.target?.closest?.(selector);
  if (!row) { onEditorDragEnd(); return; }
  event.preventDefault();
  event.stopPropagation();
  const type = editorDragState.type;
  const sourceId = editorDragState.id;
  const after = row.dataset.dragAfter === "1";
  const targetId = type === "category"
    ? row.dataset.editorCat
    : (type === "subcategory" ? row.dataset.editorSub : row.dataset.editorCard);
  let items = null;
  if (type === "category") {
    items = editorState.draft.categories;
  } else if (type === "subcategory") {
    items = getEditorCategory(editorState.draft)?.subcategories;
  } else if (type === "card") {
    items = getEditorGroup(editorState.draft).cards;
  }
  onEditorDragEnd();
  if (!Array.isArray(items) || !sourceId || !targetId || sourceId === targetId) return;
  const from = items.findIndex(item => item.id === sourceId);
  if (from < 0) return;
  pushEditorHistory();
  const [moved] = items.splice(from, 1);
  let to = items.findIndex(item => item.id === targetId);
  if (to < 0) {
    items.splice(from, 0, moved);
    updateEditorHistoryButtons();
    return;
  }
  if (after) to += 1;
  items.splice(to, 0, moved);
  renderEditor();
  renderLandingPreview();
}

async function onEditorClick(event) {
  const button = event.target.closest("[data-action]");
  if (!button || !editorState.open || !editorState.draft) return;
  event.preventDefault();
  event.stopPropagation();
  const action = button.dataset.action;
  const draft = editorState.draft;
  const category = getEditorCategory(draft);
  const historyActions = new Set([
    "cat-add", "cat-up", "cat-down", "cat-delete", "cat-duplicate", "cat-set-type",
    "cat-toggle-show-all", "cat-toggle-sheet",
    "sub-add", "sub-up", "sub-down", "sub-delete", "sub-duplicate",
    "card-add", "card-up", "card-down", "card-delete", "card-duplicate", "card-toggle-hidden",
    "category-hide-all", "category-show-all",
    "pick-image", "background-pick", "background-reset-art", "background-set-scheme", "background-set-effect",
    "dialog-parse", "dialog-toggle-mentions", "dialog-automatch", "dialog-toggle-autoplay",
    "dialog-pick-art", "dialog-pick-music"
  ]);
  if (historyActions.has(action)) pushEditorHistory();

  switch (action) {
    case "undo":
      undoEditor();
      break;

    case "redo":
      redoEditor();
      break;

    case "close":
    case "cancel":
      closeEditor();
      break;

    case "save":
      await saveEditor();
      break;

    case "tab": {
      const requestedTab = button.dataset.tab;
      editorState.tab = requestedTab === "cards" || requestedTab === "background" ? requestedTab : "texts";
      renderEditor({ resetScroll: true });
      break;
    }

    case "select-category": {
      const id = button.dataset.category;
      const nextCategory = draft.categories.find(c => c.id === id);
      if (!nextCategory) break;
      editorState.categoryId = id;
      editorState.subcategoryId = nextCategory.subcategories?.[0]?.id ?? null;
      editorState.previewAll = false;
      activeCategoryId = id;
      activeSubcategoryId = editorState.subcategoryId;
      renderEditor({ resetScroll: true });
      renderLandingPreview();
      break;
    }

    case "cat-add": {
      const newCategory = { id: uid("cat"), label: uiT("Новый раздел"), type: "cards", showAll: true, showSheetButton: true, cards: [], subcategories: [] };
      draft.categories.push(newCategory);
      editorState.categoryId = newCategory.id;
      editorState.subcategoryId = null;
      editorState.previewAll = false;
      activeCategoryId = newCategory.id;
      activeSubcategoryId = null;
      renderEditor({ resetScroll: true });
      renderLandingPreview();
      const input = editorLayer?.querySelector(`input[data-cat-field="label"][data-category="${newCategory.id}"]`);
      if (input) { input.focus(); if (input.select) input.select(); }
      break;
    }

    case "cat-up":
    case "cat-down": {
      const index = draft.categories.findIndex(c => c.id === button.dataset.category);
      const targetIndex = action === "cat-up" ? index - 1 : index + 1;
      if (index < 0 || targetIndex < 0 || targetIndex >= draft.categories.length) break;
      [draft.categories[index], draft.categories[targetIndex]] = [draft.categories[targetIndex], draft.categories[index]];
      renderEditor();
      renderLandingPreview();
      break;
    }

    case "cat-delete": {
      if (draft.categories.length <= 1) break;
      const index = draft.categories.findIndex(c => c.id === button.dataset.category);
      if (index < 0) break;
      draft.categories.splice(index, 1);
      if (editorState.categoryId === button.dataset.category) {
        const next = draft.categories[Math.min(index, draft.categories.length - 1)];
        editorState.categoryId = next.id;
        editorState.subcategoryId = next.subcategories?.[0]?.id ?? null;
        editorState.previewAll = false;
        activeCategoryId = next.id;
        activeSubcategoryId = editorState.subcategoryId;
      }
      renderEditor();
      renderLandingPreview();
      break;
    }

    case "cat-duplicate": {
      const index = draft.categories.findIndex(c => c.id === button.dataset.category);
      if (index < 0) break;
      const copy = duplicateCategoryData(draft.categories[index]);
      draft.categories.splice(index + 1, 0, copy);
      editorState.categoryId = copy.id;
      editorState.subcategoryId = copy.subcategories?.[0]?.id ?? null;
      editorState.previewAll = false;
      activeCategoryId = copy.id;
      activeSubcategoryId = editorState.subcategoryId;
      renderEditor({ resetScroll: true });
      renderLandingPreview();
      break;
    }

    case "cat-set-type": {
      const targetCategory = draft.categories.find(c => c.id === button.dataset.category);
      if (!targetCategory) break;
      const requestedType = button.dataset.type;
      const nextType = requestedType === "chronicle" ? "chronicle" : (requestedType === "dialog" ? "dialog" : "cards");
      if (targetCategory.type === nextType) break;
      targetCategory.type = nextType;
      editorState.categoryId = targetCategory.id;
      activeCategoryId = targetCategory.id;
      if (nextType === "dialog") {
        ensureDialogData(targetCategory);
        for (const sub of targetCategory.subcategories ?? []) ensureDialogData(sub);
      }
      const catSubs = targetCategory.subcategories ?? [];
      if (catSubs.length) {
        if (!catSubs.some(s => s.id === editorState.subcategoryId)) editorState.subcategoryId = catSubs[0].id;
        editorState.previewAll = Boolean(editorState.previewAll && categoryShowsAll(targetCategory));
        activeSubcategoryId = editorState.previewAll ? null : editorState.subcategoryId;
      } else {
        editorState.subcategoryId = null;
        editorState.previewAll = false;
        activeSubcategoryId = null;
      }
      renderEditor();
      renderLandingPreview();
      break;
    }

    case "cat-toggle-show-all": {
      const targetCategory = draft.categories.find(c => c.id === button.dataset.category);
      if (!targetCategory) break;
      targetCategory.showAll = targetCategory.showAll === false;
      if (targetCategory.id === editorState.categoryId) {
        // Сразу показываем результат в предпросмотре: включили «Все» — открываем общий вид.
        editorState.previewAll = Boolean(targetCategory.showAll && (targetCategory.subcategories?.length ?? 0) > 0);
        activeCategoryId = targetCategory.id;
      }
      renderEditor();
      renderLandingPreview();
      break;
    }

    case "cat-toggle-sheet": {
      const targetCategory = draft.categories.find(c => c.id === button.dataset.category);
      if (!targetCategory) break;
      targetCategory.showSheetButton = targetCategory.showSheetButton === false;
      renderEditor();
      renderLandingPreview();
      break;
    }

    case "select-subcategory": {
      if (!category) break;
      const subId = button.dataset.subcategory;
      if (!category.subcategories?.some(s => s.id === subId)) break;
      editorState.subcategoryId = subId;
      editorState.previewAll = false;
      activeCategoryId = category.id;
      activeSubcategoryId = subId;
      renderEditor();
      renderLandingPreview();
      break;
    }

    case "sub-add": {
      if (!category) break;
      if (!Array.isArray(category.subcategories)) category.subcategories = [];
      const isDialogCat = isDialogCategory(category);
      const newSub = { id: uid("sub"), label: uiT(isDialogCat ? "Новый диалог" : "Новая подкатегория"), cards: [] };
      if (isDialogCat) newSub.dialog = createDefaultDialog();
      if (!category.subcategories.length && category.cards?.length && !isDialogCat) {
        newSub.cards = category.cards;
        category.cards = [];
      }
      category.subcategories.push(newSub);
      editorState.subcategoryId = newSub.id;
      editorState.previewAll = false;
      activeCategoryId = category.id;
      activeSubcategoryId = newSub.id;
      renderEditor();
      renderLandingPreview();
      const input = editorLayer?.querySelector(`input[data-sub-field="label"][data-subcategory="${newSub.id}"]`);
      if (input) { input.focus(); if (input.select) input.select(); }
      break;
    }

    case "sub-up":
    case "sub-down": {
      if (!category?.subcategories?.length) break;
      const index = category.subcategories.findIndex(s => s.id === button.dataset.subcategory);
      const targetIndex = action === "sub-up" ? index - 1 : index + 1;
      if (index < 0 || targetIndex < 0 || targetIndex >= category.subcategories.length) break;
      [category.subcategories[index], category.subcategories[targetIndex]] = [category.subcategories[targetIndex], category.subcategories[index]];
      renderEditor();
      renderLandingPreview();
      break;
    }

    case "sub-duplicate": {
      if (!category?.subcategories?.length) break;
      const index = category.subcategories.findIndex(s => s.id === button.dataset.subcategory);
      if (index < 0) break;
      const copy = duplicateSubcategoryData(category.subcategories[index]);
      category.subcategories.splice(index + 1, 0, copy);
      editorState.subcategoryId = copy.id;
      editorState.previewAll = false;
      activeCategoryId = category.id;
      activeSubcategoryId = copy.id;
      renderEditor();
      renderLandingPreview();
      break;
    }

    case "sub-delete": {
      if (!category?.subcategories?.length) break;
      const index = category.subcategories.findIndex(s => s.id === button.dataset.subcategory);
      if (index < 0) break;
      category.subcategories.splice(index, 1);
      if (!category.subcategories.length) {
        category.cards = [];
        editorState.subcategoryId = null;
        editorState.previewAll = false;
        activeSubcategoryId = null;
      } else if (editorState.subcategoryId === button.dataset.subcategory) {
        const next = category.subcategories[Math.min(index, category.subcategories.length - 1)];
        editorState.subcategoryId = next.id;
        editorState.previewAll = false;
        activeSubcategoryId = next.id;
      }
      renderEditor();
      renderLandingPreview();
      break;
    }

    case "card-add": {
      const group = getEditorGroup(draft);
      if (!group.category) break;
      const card = addNewCard(group.cards);
      renderEditor({ focusCardId: card.id });
      renderLandingPreview();
      break;
    }

    case "card-up":
    case "card-down": {
      const cards = getEditorGroup(draft).cards;
      const index = cards.findIndex(c => c.id === button.dataset.cardId);
      const targetIndex = action === "card-up" ? index - 1 : index + 1;
      if (index < 0 || targetIndex < 0 || targetIndex >= cards.length) break;
      [cards[index], cards[targetIndex]] = [cards[targetIndex], cards[index]];
      renderEditor();
      renderLandingPreview();
      break;
    }

    case "card-delete": {
      const cards = getEditorGroup(draft).cards;
      const index = cards.findIndex(c => c.id === button.dataset.cardId);
      if (index < 0) break;
      cards.splice(index, 1);
      renderEditor();
      renderLandingPreview();
      break;
    }

    case "card-duplicate": {
      const cards = getEditorGroup(draft).cards;
      const index = cards.findIndex(c => c.id === button.dataset.cardId);
      if (index < 0) break;
      const copy = clone(cards[index]);
      copy.id = uid("card");
      copy.name = `${cards[index].name || "Без имени"} (копия)`;
      cards.splice(index + 1, 0, copy);
      renderEditor({ focusCardId: copy.id });
      renderLandingPreview();
      break;
    }

    case "category-hide-all":
    case "category-show-all": {
      if (!category) break;
      const hidden = action === "category-hide-all";
      const allCards = [
        ...(category.cards ?? []),
        ...((category.subcategories ?? []).flatMap(sub => sub.cards ?? []))
      ];
      allCards.forEach(card => { card.hidden = hidden; });
      renderEditor();
      renderLandingPreview();
      break;
    }

    case "background-pick": {
      draft.background = normalizeBackground(draft.background);
      openFilePicker({
        type: "image",
        current: draft.background.art || "",
        onPick: path => {
          draft.background.art = asString(path);
          const input = editorLayer?.querySelector('input[data-background-field="art"]');
          if (input) input.value = draft.background.art;
          const preview = editorLayer?.querySelector("[data-bg-preview]");
          if (preview) preview.style.backgroundImage = `url("${cssSafeUrl(draft.background.art || BG_URL)}")`;
          schedulePreview();
        }
      });
      break;
    }

    case "background-reset-art": {
      draft.background = normalizeBackground(draft.background);
      draft.background.art = "";
      renderEditor();
      renderLandingPreview();
      break;
    }

    case "background-set-scheme": {
      draft.background = normalizeBackground(draft.background);
      draft.background.scheme = button.dataset.scheme || "gold";
      renderEditor();
      renderLandingPreview();
      break;
    }

    case "background-set-effect": {
      draft.background = normalizeBackground(draft.background);
      draft.background.effect = button.dataset.effect || "none";
      renderEditor();
      renderLandingPreview();
      break;
    }

    case "card-toggle-hidden": {
      const card = findDraftCard(button.dataset.cardId);
      if (!card) break;
      card.hidden = !card.hidden;
      renderEditor();
      renderLandingPreview();
      break;
    }

    case "pick-image": {
      const card = findDraftCard(button.dataset.cardId);
      if (card) openImagePicker(card);
      break;
    }

    case "dialog-parse": {
      const info = getEditorDialog(draft);
      if (!info) break;
      reparseDialog(info.dialog);
      renderEditor();
      renderLandingPreview();
      break;
    }

    case "dialog-toggle-mentions": {
      const info = getEditorDialog(draft);
      if (!info) break;
      info.dialog.ignoreMentions = info.dialog.ignoreMentions === false;
      if (info.dialog.raw.trim()) reparseDialog(info.dialog);
      renderEditor();
      renderLandingPreview();
      break;
    }

    case "dialog-automatch": {
      const info = getEditorDialog(draft);
      if (!info) break;
      const matched = autoMatchDialogSpeakers(info.dialog, draft);
      renderEditor();
      renderLandingPreview();
      ui?.notifications?.info(matched ? `Подобрано привязок: ${matched}. Проверьте результат в списке отправителей.` : "Не удалось автоматически подобрать карточки — выберите их вручную.");
      break;
    }

    case "dialog-toggle-autoplay": {
      const info = getEditorDialog(draft);
      if (!info) break;
      info.dialog.music.autoplay = info.dialog.music.autoplay === false;
      renderEditor();
      renderLandingPreview();
      break;
    }

    case "dialog-pick-art": {
      const info = getEditorDialog(draft);
      if (!info) break;
      const line = (info.dialog.lines ?? []).find(item => item.id === button.dataset.lineId);
      if (!line) break;
      openFilePicker({
        type: "image",
        current: line.art || "",
        onPick: path => {
          line.art = asString(path);
          if (editorState.open && editorLayer) renderEditor();
          schedulePreview();
        }
      });
      break;
    }

    case "dialog-pick-music": {
      const info = getEditorDialog(draft);
      if (!info) break;
      openFilePicker({
        type: "audio",
        current: info.dialog.music.src || "",
        onPick: path => {
          info.dialog.music.src = asString(path);
          if (editorState.open && editorLayer) {
            const input = editorLayer.querySelector('input[data-dialog-music-field="src"]');
            if (input) input.value = info.dialog.music.src;
          }
        }
      });
      break;
    }

    default:
      break;
  }
}

/* -------------------------------------------------------------------------- */
/*  Перетаскивание актёров на лендинг (только мастер)                         */
/* -------------------------------------------------------------------------- */

let dropHoverEl = null;

function actorFolderPath(folder) {
  const parts = [];
  const seen = new Set();
  let current = folder ?? null;
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    parts.unshift(current.name);
    current = current.folder ?? null;
  }
  return parts.join(" / ");
}

function actorClassCaption(actor) {
  const classes = (actor.items?.contents ?? actor.items ?? [])
    .filter(item => item.type === "class")
    .map(item => ({ name: item.name || "", levels: Number(item.system?.levels ?? 0) }))
    .filter(item => item.name);
  classes.sort((a, b) => b.levels - a.levels);
  if (classes.length) return classes.map(c => (c.levels ? `${c.name} ${c.levels}` : c.name)).join(" / ");
  const cr = actor.system?.details?.cr;
  if (actor.type === "npc") return cr !== undefined && cr !== null && cr !== "" ? `${journalT("НПС")} · CR ${cr}` : journalT("НПС");
  if (actor.type === "character") return journalT("Персонаж");
  if (actor.type === "vehicle") return journalT("Транспорт");
  if (actor.type === "group") return journalT("Группа");
  return actor.type || journalT("Актёр");
}

function actorRaceCaption(actor, fallback = "") {
  const race = (actor.items?.contents ?? actor.items ?? []).find(item => item.type === "race");
  if (race?.name) return race.name;
  if (fallback) return fallback;
  const cr = actor.system?.details?.cr;
  if (actor.type === "npc" && cr !== undefined && cr !== null && cr !== "") return `CR ${cr}`;
  return "";
}

function findActorPlayers(actor) {
  const users = game.users?.contents ?? [];
  const characterId = user => {
    const character = user?.character;
    if (!character) return null;
    return typeof character === "string" ? character : (character.id ?? null);
  };
  const linked = users.filter(user => !user.isGM && characterId(user) === actor.id).map(user => user.name);
  if (linked.length) return [...new Set(linked)];
  const owned = [];
  for (const [userId, level] of Object.entries(actor.ownership ?? {})) {
    if (userId === "default") continue;
    const user = users.find(u => u.id === userId);
    if (!user || user.isGM) continue;
    if (Number(level) < CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER) continue;
    const charId = characterId(user);
    if (charId && charId !== actor.id) continue;
    owned.push(user.name);
  }
  return [...new Set(owned)];
}

function actorBioParagraphs(actor, limit = 8) {
  const raw = actor.system?.details?.biography?.value;
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const container = document.createElement("div");
    container.innerHTML = raw;
    const text = (container.textContent || "").replace(/\r/g, "").trim();
    if (!text) return [];
    return text.split(/\n+/).map(s => s.replace(/[ \t]+/g, " ").trim()).filter(Boolean).slice(0, limit);
  } catch (err) {
    return [];
  }
}

function buildAutoJournalPageHtml(actor, info = {}) {
  const name = escapeHtml(actor.name || "Без имени");
  const img = actor.img || actor.prototypeToken?.texture?.src || "";
  const items = actor.items?.contents ?? actor.items ?? [];
  const className = info.className || actorClassCaption(actor);
  const race = info.race || actorRaceCaption(actor, "");
  const players = findActorPlayers(actor);
  const meta = [];
  if (info.location) meta.push(`<span>Раздел</span>${escapeHtml(info.location)}`);
  if (players.length) meta.push(`<span>Игрок</span>${escapeHtml(players.join(", "))}`);

  const facts = [];
  facts.push(["Тип", actor.type === "character" ? "Персонаж игрока" : actor.type === "npc" ? "НПС" : (actor.type || "Актёр")]);
  const classes = items.filter(i => i.type === "class").map(i => `${i.name}${i.system?.levels ? ` ${i.system.levels}` : ""}`);
  if (classes.length) facts.push(["Классы", classes.join(" / ")]);
  const subclasses = items.filter(i => i.type === "subclass").map(i => i.name);
  if (subclasses.length) facts.push(["Подклассы", subclasses.join(", ")]);
  const races = items.filter(i => i.type === "race").map(i => i.name);
  if (races.length) facts.push(["Раса", races.join(", ")]);
  const backgrounds = items.filter(i => i.type === "background").map(i => i.name);
  if (backgrounds.length) facts.push(["Предыстория", backgrounds.join(", ")]);
  const cr = actor.system?.details?.cr;
  if (cr !== undefined && cr !== null && cr !== "") facts.push(["CR", String(cr)]);
  const folder = actorFolderPath(actor.folder);
  if (folder) facts.push(["Папка в актёрах", folder]);
  const factsHtml = `<ul>${facts.map(([k, v]) => `<li><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</li>`).join("")}</ul>`;

  const bioParas = actorBioParagraphs(actor);
  const bioHtml = bioParas.length
    ? bioParas.map(p => `<p>${escapeHtml(p)}</p>`).join("")
    : `<p><em>Биография в актёре пока не заполнена — допишите её здесь.</em></p>`;
  const imgHtml = img ? `<img src="${escapeHtml(img)}" alt="${name}">` : "";

  const html = `<div class="il-journal-page">
  <figure class="il-journal-figure">${imgHtml}<figcaption>${name}</figcaption></figure>
  <p class="il-journal-lead"><strong>${escapeHtml(className)}</strong>${race ? ` · ${escapeHtml(race)}` : ""}</p>
  <p class="il-journal-meta">${meta.join("")}</p>
  <h2>Кто это</h2>
  <p>Карточка создана автоматически из актёра <strong>${name}</strong> при перетаскивании на лендинг. Текст и оформление можно дополнить в режиме редактирования журнала.</p>
  <h2>Класс и происхождение</h2>${factsHtml}
  <h2>История</h2>${bioHtml}
  <h2>Заметки</h2><p><em>Свободное поле для заметок мастера и игрока.</em></p>
</div>`;
  return translateHtmlFragment(html, journalLanguage());
}

async function resolveCategoryJournal(category) {
  const journals = game.journal?.contents ?? [];
  let entry = journals.find(j => j.getFlag(MODULE_ID, "journalKey") === category.id) ?? null;
  if (entry) return entry;

  const allCards = [
    ...(category.cards ?? []),
    ...((category.subcategories ?? []).flatMap(sub => sub.cards ?? []))
  ];
  for (const card of allCards) {
    if (!card.journalId) continue;
    const candidate = game.journal?.get(card.journalId);
    if (candidate) return candidate;
  }

  entry = journals.find(j => j.getFlag(MODULE_ID, "categoryJournalKey") === category.id) ?? null;
  if (entry) return entry;

  const folderName = journalT("Журнал");
  let folder = game.folders?.find(f => f.type === "JournalEntry" && f.getFlag(MODULE_ID, "kind") === "journal-folder")
    ?? game.folders?.find(f => f.type === "JournalEntry" && (f.name === folderName || f.name === "Журнал"))
    ?? null;
  if (!folder) {
    folder = await Folder.create({
      name: folderName,
      type: "JournalEntry",
      color: "#b58b5a",
      flags: { [MODULE_ID]: { kind: "journal-folder" } }
    });
  }
  return JournalEntry.create({
    name: category.label || journalT("Журнал"),
    folder: folder.id,
    ownership: { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER, [game.user.id]: CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER },
    flags: { [MODULE_ID]: { categoryJournalKey: category.id } }
  });
}

async function importActorAsCard(actor, dest) {
  if (!game.user?.isGM) return;
  const scene = getActiveLanding();
  if (!scene || !savedConfig) return;
  if (actor.inCompendium || !game.actors?.get(actor.id)) {
    ui?.notifications?.warn(uiT("Перетащите актёра из списка актёров мира — актёры из компендиумов не импортируются."));
    return;
  }

  const next = clone(savedConfig);
  const category = next.categories.find(c => c.id === dest.categoryId) ?? next.categories[0];
  if (!category) return;
  let subcategory = null;
  if (category.subcategories?.length) {
    subcategory = category.subcategories.find(s => s.id === dest.subcategoryId) ?? category.subcategories[0];
  }
  if (subcategory) { if (!Array.isArray(subcategory.cards)) subcategory.cards = []; }
  else if (!Array.isArray(category.cards)) category.cards = [];
  const targetCards = subcategory ? subcategory.cards : category.cards;
  const locationLabel = subcategory ? `${category.label} → ${subcategory.label}` : (category.label || "Раздел");

  let entry;
  try {
    entry = await resolveCategoryJournal(category);
  } catch (err) {
    console.error(`${MODULE_ID} | Не удалось найти журнал для раздела`, err);
    ui?.notifications?.error(uiT("Не удалось найти или создать журнал для этого раздела."));
    return;
  }
  if (!entry) return;

  const className = actorClassCaption(actor);
  const race = actorRaceCaption(actor, subcategory?.label || category.label || "");
  const maxSort = Math.max(0, ...entry.pages.map(p => Number(p.sort) || 0));
  const pageData = {
    name: actor.name || "Без имени",
    type: "text",
    sort: maxSort + 100000,
    text: { format: 1, content: buildAutoJournalPageHtml(actor, { className, race, location: locationLabel }) },
    flags: { [MODULE_ID]: { pageKey: uid("page"), journalKey: category.id, actorId: actor.id, autoCreated: true } }
  };
  let page;
  try {
    [page] = await entry.createEmbeddedDocuments("JournalEntryPage", [pageData]);
  } catch (err) {
    console.error(`${MODULE_ID} | Не удалось создать страницу журнала`, err);
    ui?.notifications?.error(uiT("Не удалось создать запись в журнале для нового актёра."));
    return;
  }

  const card = {
    id: uid("card"),
    name: actor.name || "Без имени",
    className,
    race,
    img: actor.img || actor.prototypeToken?.texture?.src || "",
    actorId: actor.id,
    journalId: entry.id,
    pageId: page?.id || "",
    accent: CARD_ACCENTS[targetCards.length % CARD_ACCENTS.length],
    hidden: false
  };
  if (isChronicleCategory(category)) targetCards.unshift(card);
  else targetCards.push(card);

  const normalized = normalizeConfig(next);
  try {
    await scene.setFlag(MODULE_ID, "config", normalized);
    savedConfig = normalized;
    activeCategoryId = category.id;
    activeSubcategoryId = subcategory ? subcategory.id : null;
    if (!editorState.open) renderLanding({ animate: false });
    ui?.notifications?.info(`Карточка «${actor.name}» добавлена в «${locationLabel}». Создана запись в журнале «${entry.name}».`);
  } catch (err) {
    console.error(`${MODULE_ID} | Не удалось сохранить новую карточку`, err);
    ui?.notifications?.error(uiT("Не удалось сохранить новую карточку на лендинге."));
  }
}

async function resolveActorFromDrop(event) {
  const dt = event.dataTransfer;
  if (!dt) return null;
  const raws = [];
  try { const plain = dt.getData("text/plain"); if (plain) raws.push(plain); } catch (err) { /* noop */ }
  for (const type of ["application/x-foundry-document", "application/json"]) {
    try { const value = dt.getData(type); if (value && !raws.includes(value)) raws.push(value); } catch (err) { /* noop */ }
  }
  for (const raw of raws) {
    let data = null;
    try { data = JSON.parse(raw); } catch (err) { continue; }
    if (!data || typeof data !== "object") continue;
    if (data.type && data.type !== "Actor") continue;
    try {
      let actor = null;
      if (data.uuid) actor = await fromUuid(data.uuid);
      else if (data.id) actor = game.actors?.get(data.id) ?? null;
      else if (data._id) actor = game.actors?.get(data._id) ?? null;
      if (actor?.documentName === "Actor") return actor;
    } catch (err) {
      console.warn(`${MODULE_ID} | Не удалось разрешить актёра из drag-and-drop`, err);
    }
  }
  return null;
}

function getDropDestination(event) {
  const config = savedConfig;
  if (!config?.categories?.length) return null;
  let categoryId = activeCategoryId;
  let subcategoryId = activeSubcategoryId;
  const el = event.target?.closest?.("[data-drop-subcategory], [data-drop-category]") ?? null;
  if (el) {
    categoryId = el.dataset.dropCategory || categoryId;
    if (el.dataset.dropSubcategory) subcategoryId = el.dataset.dropSubcategory;
    else {
      const cat = config.categories.find(c => c.id === categoryId);
      if (cat?.subcategories?.length) {
        subcategoryId = cat.subcategories.some(s => s.id === subcategoryId) ? subcategoryId : cat.subcategories[0].id;
      } else subcategoryId = null;
    }
  } else {
    const cat = config.categories.find(c => c.id === categoryId) ?? config.categories[0];
    if (!cat) return null;
    categoryId = cat.id;
    if (!cat.subcategories?.length) subcategoryId = null;
    else if (!cat.subcategories.some(s => s.id === subcategoryId)) subcategoryId = cat.subcategories[0].id;
  }
  const category = config.categories.find(c => c.id === categoryId) ?? null;
  if (!category) return null;
  if (category.subcategories?.length) {
    const sub = category.subcategories.find(s => s.id === subcategoryId) ?? category.subcategories[0];
    subcategoryId = sub?.id ?? null;
  } else subcategoryId = null;
  return { categoryId, subcategoryId };
}

function describeDropDestination(dest) {
  const category = savedConfig?.categories.find(c => c.id === dest.categoryId);
  if (!category) return "Раздел";
  const sub = category.subcategories?.find(s => s.id === dest.subcategoryId);
  return sub ? `${category.label || "Раздел"} → ${sub.label || "Без названия"}` : (category.label || "Раздел");
}

function clearDropUi() {
  const root = document.getElementById("inogda-landing");
  root?.classList.remove("il-is-dragging");
  if (dropHoverEl) dropHoverEl.classList.remove("il-drop-hover");
  dropHoverEl = null;
  document.getElementById("inogda-landing-drop-hint")?.classList.remove("is-visible");
}

function onLandingDragOver(event) {
  if (!game.user?.isGM || editorState.open) return;
  const dt = event.dataTransfer;
  if (!dt) return;
  const types = Array.from(dt.types ?? []);
  if (!types.includes("text/plain") && !types.includes("application/x-foundry-document") && !types.includes("application/json")) return;
  event.preventDefault();
  try { dt.dropEffect = "copy"; } catch (err) { /* noop */ }
  const dest = getDropDestination(event);
  const root = document.getElementById("inogda-landing");
  if (!dest || !root) return;
  root.classList.add("il-is-dragging");

  const targetEl = event.target?.closest?.("[data-drop-subcategory], [data-drop-category]") ?? root.querySelector(".il-stage");
  if (dropHoverEl !== targetEl) {
    dropHoverEl?.classList.remove("il-drop-hover");
    dropHoverEl = targetEl;
    dropHoverEl?.classList.add("il-drop-hover");
  }
  let hint = document.getElementById("inogda-landing-drop-hint");
  if (!hint) {
    hint = document.createElement("div");
    hint.id = "inogda-landing-drop-hint";
    hint.className = "il-drop-hint";
    hint.setAttribute("aria-live", "polite");
    root.appendChild(hint);
  }
  hint.innerHTML = `${ICONS.plus}<span>Добавить карточку в «${escapeHtml(describeDropDestination(dest))}»</span>`;
  hint.classList.add("is-visible");
}

function onLandingDragLeave(event) {
  if (!game.user?.isGM) return;
  const root = document.getElementById("inogda-landing");
  if (!root) return;
  const related = event.relatedTarget;
  if (!related || !root.contains(related)) clearDropUi();
}

async function onLandingDrop(event) {
  if (!game.user?.isGM || editorState.open) return;
  event.preventDefault();
  event.stopPropagation();
  const dest = getDropDestination(event);
  clearDropUi();
  if (!dest) return;
  let actor = null;
  try { actor = await resolveActorFromDrop(event); } catch (err) { console.warn(`${MODULE_ID} | Ошибка разбора drag-and-drop`, err); }
  if (!actor) {
    ui?.notifications?.warn(uiT("Перетащите актёра из списка актёров, чтобы создать карточку и запись в журнале."));
    return;
  }
  try {
    await importActorAsCard(actor, dest);
  } catch (err) {
    console.error(`${MODULE_ID} | Ошибка импорта актёра`, err);
    ui?.notifications?.error(uiT("Не удалось добавить карточку из актёра. Подробности — в консоли браузера (F12)."));
  }
}

/**
 * Одноразовая очистка чужих миров, в которые старые версии модуля автоматически
 * перенесли демонстрационные данные кампании. Оригинальный мир помечен флагом
 * campaignOrigin и не затрагивается.
 */
async function maybeResetForeignWorld() {
  if (!game.user?.isGM) return;
  const scene = findLandingScene();
  if (!scene) return;
  if (scene.getFlag(MODULE_ID, "campaignOrigin") === true) return;
  if (Number(scene.getFlag(MODULE_ID, FRESH_WORLD_FLAG) ?? 0) >= FRESH_WORLD_VERSION) return;
  const seedVersion = Number(scene.getFlag(MODULE_ID, "seedVersion") ?? 0);
  if (seedVersion <= 0) return;
  suppressSceneRender = true;
  try {
    const seedJournalKeys = new Set(["heroes", "companions", "important", "bestiary"]);
    const seededJournals = game.journal.filter(entry => {
      const flags = entry.flags?.[MODULE_ID] ?? {};
      return seedJournalKeys.has(flags.journalKey) || seedJournalKeys.has(flags.categoryJournalKey);
    });
    for (const entry of seededJournals) {
      try {
        await entry.delete();
      } catch (err) {
        console.warn(`${MODULE_ID} | Не удалось удалить перенесённый журнал «${entry.name}»`, err);
      }
    }
    let folder = game.folders.find(f => f.type === "JournalEntry" && f.getFlag(MODULE_ID, "kind") === "journal-folder");
    if (!folder) {
      folder = await Folder.create({
        name: journalT("Журнал"),
        type: "JournalEntry",
        color: "#b58b5a",
        flags: { [MODULE_ID]: { kind: "journal-folder" } }
      });
    }
    let entry = game.journal.find(j => j.getFlag(MODULE_ID, "kind") === "heroes-journal");
    if (!entry) {
      entry = await JournalEntry.create({
        name: journalT("Герои"),
        folder: folder.id,
        ownership: { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER },
        flags: { [MODULE_ID]: { kind: "heroes-journal" } }
      });
    }
    const config = buildDefaultConfig({ journalId: entry.id });
    await scene.update({
      flags: {
        [MODULE_ID]: {
          landing: true,
          version: 1,
          journalId: entry.id,
          config,
          [FRESH_WORLD_FLAG]: FRESH_WORLD_VERSION
        }
      }
    });
    savedConfig = normalizeConfig(config);
    ui?.notifications?.info(uiT("Лендинг инициализирован заново для этого мира."));
    console.log(`${MODULE_ID} | Данные старой кампании удалены, создан чистый лендинг.`);
  } catch (err) {
    console.error(`${MODULE_ID} | Не удалось очистить перенесённые данные кампании`, err);
  } finally {
    suppressSceneRender = false;
  }
}

/* -------------------------------------------------------------------------- */
/*  Хуки Foundry                                                              */
/* -------------------------------------------------------------------------- */

function onUpdateScene(scene, changes) {
  if (suppressSceneRender) return;
  if (scene.id !== canvas?.scene?.id) return;
  if (scene.getFlag(MODULE_ID, "landing") !== true) { removeLanding(); return; }
  const flagsChanged = Boolean(changes?.flags && Object.prototype.hasOwnProperty.call(changes.flags, MODULE_ID));
  if (!flagsChanged) return;
  savedConfig = loadConfigFromScene(scene);
  if (editorState.open) return;
  ensureActiveCategory();
  const root = document.getElementById("inogda-landing");
  if (root) renderLanding({ animate: false });
  else syncLanding();
}

async function onReady() {
  const mod = game.modules?.get(MODULE_ID);
  if (mod) {
    mod.api = {
      findLandingScene,
      ensureLanding,
      getConfig: () => clone(savedConfig),
      openMainJournal,
      openCardJournal,
      openCardSheet,
      openEditor: opts => openEditor(opts ?? {})
    };
  }
  if (game.user?.isGM) {
    try {
      await maybeResetForeignWorld();
      let scene = await ensureLanding();
      scene = findLandingScene() ?? scene;
      syncLanding();
    } catch (err) {
      console.error(`${MODULE_ID} |`, err);
      ui?.notifications?.error(uiT("Не удалось применить настройки кампании. Подробности — в консоли браузера (F12)."));
      syncLanding();
    }
  } else {
    syncLanding();
  }
}

if (HAS_FOUNDRY) {
  Hooks.once("init", () => {
    if (!game?.settings?.register) return;
    game.settings.register(MODULE_ID, "settingsLanguage", {
      name: "Язык настроек / Settings language",
      hint: "Язык интерфейса редактора лендинга / Landing editor interface language",
      scope: "world",
      config: true,
      type: String,
      choices: { auto: "Авто (Foundry) / Auto", ru: "Русский / Russian", en: "English" },
      default: "auto"
    });
    game.settings.register(MODULE_ID, "journalLanguage", {
      name: "Язык журналов / Journal language",
      hint: "Язык новых журналов и страниц, создаваемых модулем / Language of journals and pages created by the module",
      scope: "world",
      config: true,
      type: String,
      choices: { auto: "Авто (Foundry) / Auto", ru: "Русский / Russian", en: "English" },
      default: "auto"
    });
  });
  Hooks.once("ready", onReady);
  Hooks.on("canvasReady", () => syncLanding());
  Hooks.on("updateScene", onUpdateScene);
  Hooks.on("deleteScene", scene => { if (scene.id === canvas?.scene?.id) removeLanding(); });
  window.addEventListener("resize", scheduleTitleFlight, { passive: true });
}
