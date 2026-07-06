// Flat-lay garment & accessory illustrations, generated entirely from code
// (no external image files). Each shape is built from a shaded base fill,
// fold/seam linework, and construction details (collars, cuffs, stitching)
// so it reads as an actual clothing item rather than an icon.

function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

function hexToRgb(hex) {
  const m = hex.replace("#", "");
  return {
    r: parseInt(m.substring(0, 2), 16),
    g: parseInt(m.substring(2, 4), 16),
    b: parseInt(m.substring(4, 6), 16),
  };
}
function rgbToHex(r, g, b) {
  const h = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`;
}
// percent > 0 lightens, < 0 darkens
function shade(hex, percent) {
  const { r, g, b } = hexToRgb(hex);
  const t = percent < 0 ? 0 : 255;
  const p = Math.abs(percent) / 100;
  return rgbToHex(r + (t - r) * p, g + (t - g) * p, b + (t - b) * p);
}
// relative luminance, used to pick a readable line/stroke color
function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

let gradCounter = 0;

function buildPalette(colorHex) {
  const dark = shade(colorHex, -34);
  const light = shade(colorHex, 22);
  const line = luminance(colorHex) > 0.55 ? shade(colorHex, -55) : shade(colorHex, -45);
  const highlight = luminance(colorHex) > 0.55 ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.28)";
  return { dark, light, line, highlight };
}

function gradientDefs(id, colorHex) {
  const { dark, light } = buildPalette(colorHex);
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${light}"/>
    <stop offset="0.55" stop-color="${colorHex}"/>
    <stop offset="1" stop-color="${dark}"/>
  </linearGradient>`;
}

/* ---------------------------------------------------------------------- */
/* Garment builders — each returns inner SVG markup for a 240x300 canvas  */
/* ---------------------------------------------------------------------- */

function garmentTee(id, colorHex) {
  const { line, highlight } = buildPalette(colorHex);
  return `
  <path d="M120,32 C100,32 85,24 70,21 L28,58 L58,104 L62,101 L62,278
           C62,283 66,286 71,286 L169,286 C174,286 178,283 178,278
           L178,101 L182,104 L212,58 L170,21 C155,24 140,32 120,32 Z"
        fill="url(#${id})" stroke="${line}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M100,26 C108,37 132,37 140,26" fill="none" stroke="${line}" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M76,92 L76,272" stroke="${line}" stroke-width="1.3" opacity="0.3" fill="none"/>
  <path d="M164,92 L164,272" stroke="${highlight}" stroke-width="1.6" fill="none"/>
  <path d="M30,56 L60,102" stroke="${line}" stroke-width="1.1" opacity="0.45" fill="none"/>
  <path d="M210,56 L180,102" stroke="${line}" stroke-width="1.1" opacity="0.45" fill="none"/>`;
}

function garmentShirt(id, colorHex) {
  const { line, highlight } = buildPalette(colorHex);
  return `
  <path d="M118,34 L96,18 L60,30 L24,62 L52,106 L58,101 L58,280
           C58,284 62,287 66,287 L174,287 C178,287 182,284 182,280
           L182,101 L188,106 L216,62 L180,30 L144,18 L122,34 Z"
        fill="url(#${id})" stroke="${line}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M96,18 L120,52 L144,18" fill="none" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/>
  <line x1="120" y1="52" x2="120" y2="284" stroke="${line}" stroke-width="1.6" opacity="0.55"/>
  <circle cx="120" cy="86" r="2.6" fill="${line}" opacity="0.7"/>
  <circle cx="120" cy="130" r="2.6" fill="${line}" opacity="0.7"/>
  <circle cx="120" cy="174" r="2.6" fill="${line}" opacity="0.7"/>
  <circle cx="120" cy="218" r="2.6" fill="${line}" opacity="0.7"/>
  <path d="M172,96 L172,270" stroke="${highlight}" stroke-width="1.6" fill="none"/>
  <path d="M26,60 L54,104" stroke="${line}" stroke-width="1.1" opacity="0.4" fill="none"/>
  <path d="M214,60 L186,104" stroke="${line}" stroke-width="1.1" opacity="0.4" fill="none"/>`;
}

function garmentBlouse(id, colorHex) {
  const { line, highlight } = buildPalette(colorHex);
  return `
  <path d="M120,30 C104,30 92,20 78,24 L34,58 C46,72 54,84 62,96 L68,90 L68,270
           C68,280 96,288 120,288 C144,288 172,280 172,270 L172,90 L178,96
           C186,84 194,72 206,58 L162,24 C148,20 136,30 120,30 Z"
        fill="url(#${id})" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M98,26 L120,58 L142,26" fill="none" stroke="${line}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M80,110 C100,118 140,118 160,110" stroke="${line}" stroke-width="1.1" opacity="0.3" fill="none"/>
  <path d="M158,100 L158,266" stroke="${highlight}" stroke-width="1.6" fill="none"/>
  <path d="M36,56 L64,94" stroke="${line}" stroke-width="1" opacity="0.4" fill="none"/>
  <path d="M204,56 L176,94" stroke="${line}" stroke-width="1" opacity="0.4" fill="none"/>`;
}

function garmentJacket(id, colorHex) {
  const { line, highlight } = buildPalette(colorHex);
  return `
  <path d="M116,26 L88,14 L52,28 L14,64 L44,110 L52,102 L52,282
           C52,288 76,296 120,296 C164,296 188,288 188,282
           L188,102 L196,110 L226,64 L188,28 L152,14 L124,26 Z"
        fill="url(#${id})" stroke="${line}" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M88,14 L112,70 L100,180" fill="none" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M152,14 L128,70 L140,180" fill="none" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
  <line x1="120" y1="30" x2="120" y2="292" stroke="${line}" stroke-width="1.8" opacity="0.6"/>
  <circle cx="112" cy="150" r="2.8" fill="${line}" opacity="0.75"/>
  <circle cx="112" cy="190" r="2.8" fill="${line}" opacity="0.75"/>
  <circle cx="112" cy="230" r="2.8" fill="${line}" opacity="0.75"/>
  <path d="M180,100 L180,276" stroke="${highlight}" stroke-width="1.8" fill="none"/>
  <path d="M16,62 L46,108" stroke="${line}" stroke-width="1.2" opacity="0.4" fill="none"/>
  <path d="M224,62 L194,108" stroke="${line}" stroke-width="1.2" opacity="0.4" fill="none"/>`;
}

function garmentCoat(id, colorHex) {
  const { line, highlight } = buildPalette(colorHex);
  return `
  <path d="M112,20 L82,8 L44,24 L4,66 L36,116 L46,106 L46,298
           C46,304 74,312 120,312 C166,312 194,304 194,298
           L194,106 L204,116 L236,66 L196,24 L158,8 L128,20 Z"
        fill="url(#${id})" stroke="${line}" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M82,8 L110,76 L96,200" fill="none" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M158,8 L130,76 L144,200" fill="none" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
  <line x1="120" y1="26" x2="120" y2="308" stroke="${line}" stroke-width="1.8" opacity="0.55"/>
  <path d="M64,190 C90,198 150,198 176,190" stroke="${line}" stroke-width="1.4" opacity="0.4" fill="none"/>
  <circle cx="110" cy="150" r="2.8" fill="${line}" opacity="0.7"/>
  <circle cx="110" cy="230" r="2.8" fill="${line}" opacity="0.7"/>
  <circle cx="110" cy="270" r="2.8" fill="${line}" opacity="0.7"/>
  <path d="M186,104 L186,292" stroke="${highlight}" stroke-width="1.8" fill="none"/>
  <path d="M6,64 L38,114" stroke="${line}" stroke-width="1.2" opacity="0.4" fill="none"/>
  <path d="M234,64 L202,114" stroke="${line}" stroke-width="1.2" opacity="0.4" fill="none"/>`;
}

function garmentTrousers(id, colorHex) {
  const { line, highlight } = buildPalette(colorHex);
  return `
  <path d="M64,10 L176,10 L182,140 L204,278 L166,284 L142,158 L130,158
           L118,284 L36,278 L58,140 Z"
        fill="url(#${id})" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/>
  <rect x="64" y="10" width="112" height="16" fill="none" stroke="${line}" stroke-width="1.6" opacity="0.6"/>
  <line x1="120" y1="26" x2="120" y2="150" stroke="${line}" stroke-width="1.4" opacity="0.4"/>
  <line x1="150" y1="170" x2="164" y2="270" stroke="${highlight}" stroke-width="1.6"/>
  <line x1="90" y1="170" x2="78" y2="270" stroke="${line}" stroke-width="1" opacity="0.3"/>`;
}

function garmentJeans(id, colorHex) {
  const { line, highlight } = buildPalette(colorHex);
  const stitch = "#E4B85C";
  return `
  <path d="M62,10 L178,10 L184,138 L208,274 L168,282 L146,156 L132,156
           L120,282 L32,274 L56,138 Z"
        fill="url(#${id})" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/>
  <rect x="62" y="10" width="116" height="18" fill="none" stroke="${line}" stroke-width="1.6" opacity="0.6"/>
  <path d="M78,30 C86,44 96,44 100,30" fill="none" stroke="${stitch}" stroke-width="1.6" opacity="0.85"/>
  <path d="M140,30 C144,44 154,44 162,30" fill="none" stroke="${stitch}" stroke-width="1.6" opacity="0.85"/>
  <line x1="120" y1="28" x2="120" y2="150" stroke="${line}" stroke-width="1.4" opacity="0.4"/>
  <line x1="70" y1="14" x2="170" y2="14" stroke="${stitch}" stroke-width="1.4" opacity="0.8"/>
  <line x1="152" y1="168" x2="166" y2="266" stroke="${highlight}" stroke-width="1.8"/>
  <line x1="88" y1="168" x2="76" y2="266" stroke="${line}" stroke-width="1" opacity="0.3"/>`;
}

function garmentSkirt(id, colorHex) {
  const { line, highlight } = buildPalette(colorHex);
  return `
  <path d="M78,14 L162,14 L200,190 L40,190 Z"
        fill="url(#${id})" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/>
  <rect x="78" y="14" width="84" height="14" fill="none" stroke="${line}" stroke-width="1.6" opacity="0.6"/>
  <line x1="90" y1="30" x2="72" y2="186" stroke="${line}" stroke-width="1" opacity="0.3"/>
  <line x1="120" y1="30" x2="120" y2="186" stroke="${line}" stroke-width="1" opacity="0.3"/>
  <line x1="150" y1="30" x2="168" y2="186" stroke="${highlight}" stroke-width="1.4"/>`;
}

function garmentDress(id, colorHex) {
  const { line, highlight } = buildPalette(colorHex);
  return `
  <path d="M110,26 C96,26 86,18 74,22 L32,52 L52,86 L64,76 L64,150
           L24,270 L216,270 L176,150 L176,76 L188,86 L208,52 L166,22
           C154,18 144,26 130,26 Z"
        fill="url(#${id})" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M96,20 L120,50 L144,20" fill="none" stroke="${line}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M64,150 C90,158 150,158 176,150" stroke="${line}" stroke-width="1.4" opacity="0.4" fill="none"/>
  <line x1="120" y1="160" x2="112" y2="264" stroke="${line}" stroke-width="1" opacity="0.3"/>
  <line x1="150" y1="162" x2="172" y2="264" stroke="${highlight}" stroke-width="1.6"/>
  <path d="M34,50 L58,84" stroke="${line}" stroke-width="1" opacity="0.4" fill="none"/>
  <path d="M206,50 L182,84" stroke="${line}" stroke-width="1" opacity="0.4" fill="none"/>`;
}

/* ---------------------------------------------------------------------- */
/* Footwear — 240x130 canvas, side profile                                */
/* ---------------------------------------------------------------------- */

function shoeLoafer(id, colorHex) {
  const { line, highlight } = buildPalette(colorHex);
  return `
  <path d="M12,88 C12,64 44,54 74,56 L150,62 C182,64 202,76 216,90
           C224,98 220,108 208,108 L20,108 C12,108 10,98 12,88 Z"
        fill="url(#${id})" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M20,108 L208,108 L212,118 C214,122 210,124 204,124 L24,124
           C18,124 14,122 16,118 Z" fill="${line}" opacity="0.85"/>
  <path d="M40,64 C58,58 78,58 92,64" fill="none" stroke="${line}" stroke-width="1.6" opacity="0.6"/>
  <path d="M74,66 L64,90" fill="none" stroke="${highlight}" stroke-width="1.6"/>`;
}

function shoeSneaker(id, colorHex) {
  const { line, highlight } = buildPalette(colorHex);
  return `
  <path d="M8,86 C8,68 30,58 52,60 L128,62 C154,60 176,70 196,88
           C204,94 202,108 190,108 L20,108 C10,108 6,98 8,86 Z"
        fill="url(#${id})" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M20,108 L190,108 L194,118 C196,122 192,126 186,126 L24,126
           C18,126 14,122 16,118 Z" fill="#EDE7DD" stroke="${line}" stroke-width="1.6"/>
  <path d="M56,66 L52,92 M76,64 L70,92 M96,63 L90,92 M116,63 L110,92"
        stroke="${line}" stroke-width="2" opacity="0.55"/>
  <path d="M132,64 L178,84" stroke="${highlight}" stroke-width="2"/>`;
}

function shoeBoot(id, colorHex) {
  const { line, highlight } = buildPalette(colorHex);
  return `
  <path d="M58,8 L138,8 L138,64 L184,88 C198,96 198,108 182,108
           L42,108 L42,64 L58,64 Z"
        fill="url(#${id})" stroke="${line}" stroke-width="2.4" stroke-linejoin="round"/>
  <path d="M42,108 L182,108 L186,120 C188,124 184,128 178,128 L46,128
           C40,128 36,124 38,120 Z" fill="${line}" opacity="0.85"/>
  <line x1="70" y1="14" x2="70" y2="60" stroke="${line}" stroke-width="1.4" opacity="0.5"/>
  <line x1="120" y1="14" x2="120" y2="60" stroke="${highlight}" stroke-width="1.6"/>`;
}

/* ---------------------------------------------------------------------- */
/* Accessories — 120x130 canvas                                           */
/* ---------------------------------------------------------------------- */

function accEarring(id, colorHex) {
  const { line, highlight } = buildPalette(colorHex);
  return `
  <circle cx="60" cy="18" r="9" fill="url(#${id})" stroke="${line}" stroke-width="1.6"/>
  <path d="M60,28 C36,28 36,78 60,78 C84,78 84,28 60,28 Z" fill="none" stroke="url(#${id})" stroke-width="6"/>
  <path d="M50,34 C40,44 40,62 50,72" fill="none" stroke="${highlight}" stroke-width="2"/>`;
}

function accNecklace(id, colorHex) {
  const { line, highlight } = buildPalette(colorHex);
  return `
  <path d="M14,16 C14,70 106,70 106,16" fill="none" stroke="${colorHex}" stroke-width="3.4"/>
  <circle cx="60" cy="76" r="13" fill="url(#${id})" stroke="${line}" stroke-width="1.8"/>
  <path d="M54,70 L58,76" stroke="${highlight}" stroke-width="1.6" fill="none"/>`;
}

function accBag(id, colorHex) {
  const { line, highlight } = buildPalette(colorHex);
  return `
  <path d="M32,48 C32,20 78,20 78,48" fill="none" stroke="${line}" stroke-width="5.5"/>
  <path d="M18,48 L92,48 L100,108 L10,108 Z" fill="url(#${id})" stroke="${line}" stroke-width="2.2" stroke-linejoin="round"/>
  <line x1="55" y1="58" x2="55" y2="100" stroke="${highlight}" stroke-width="1.6"/>
  <rect x="42" y="60" width="26" height="18" rx="2" fill="none" stroke="${line}" stroke-width="1.3" opacity="0.6"/>`;
}

function accGlasses(id, colorHex) {
  const { line } = buildPalette(colorHex);
  return `
  <circle cx="30" cy="58" r="22" fill="none" stroke="url(#${id})" stroke-width="7"/>
  <circle cx="84" cy="58" r="22" fill="none" stroke="url(#${id})" stroke-width="7"/>
  <line x1="52" y1="54" x2="62" y2="54" stroke="${line}" stroke-width="6"/>
  <line x1="8" y1="52" x2="0" y2="44" stroke="${line}" stroke-width="5"/>
  <line x1="106" y1="52" x2="114" y2="44" stroke="${line}" stroke-width="5"/>`;
}

function accHat(id, colorHex) {
  const { line, highlight } = buildPalette(colorHex);
  return `
  <ellipse cx="55" cy="82" rx="52" ry="13" fill="url(#${id})" stroke="${line}" stroke-width="2"/>
  <path d="M24,80 C24,36 86,36 86,80 Z" fill="url(#${id})" stroke="${line}" stroke-width="2.2"/>
  <rect x="24" y="66" width="62" height="10" fill="${line}" opacity="0.55"/>
  <path d="M34,68 C40,50 60,44 70,44" fill="none" stroke="${highlight}" stroke-width="2"/>`;
}

function accScarf(id, colorHex) {
  const { line, highlight } = buildPalette(colorHex);
  return `
  <path d="M6,26 C40,4 78,44 108,18 L112,42 C82,66 44,26 10,50 Z"
        fill="url(#${id})" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M12,46 L4,68 M20,44 L14,66" stroke="${line}" stroke-width="1.6" opacity="0.6"/>
  <path d="M30,18 C50,10 66,26 84,22" stroke="${highlight}" stroke-width="1.8" fill="none"/>`;
}

function accBelt(id, colorHex) {
  const { line, highlight } = buildPalette(colorHex);
  return `
  <rect x="4" y="42" width="104" height="22" rx="4" fill="url(#${id})" stroke="${line}" stroke-width="2"/>
  <rect x="44" y="34" width="22" height="38" rx="4" fill="none" stroke="${line}" stroke-width="3"/>
  <circle cx="55" cy="53" r="3.5" fill="${line}"/>
  <line x1="10" y1="48" x2="100" y2="48" stroke="${highlight}" stroke-width="1.6"/>`;
}

/* ---------------------------------------------------------------------- */

const BUILDERS = {
  tee: garmentTee,
  shirt: garmentShirt,
  blouse: garmentBlouse,
  jacket: garmentJacket,
  coat: garmentCoat,
  trousers: garmentTrousers,
  jeans: garmentJeans,
  skirt: garmentSkirt,
  dress: garmentDress,
  loafer: shoeLoafer,
  sneaker: shoeSneaker,
  boot: shoeBoot,
  earring: accEarring,
  necklace: accNecklace,
  bag: accBag,
  glasses: accGlasses,
  hat: accHat,
  scarf: accScarf,
  belt: accBelt,
};

const GARMENT_SHAPES = new Set(["tee", "shirt", "blouse", "jacket", "coat", "trousers", "jeans", "skirt", "dress"]);
const FOOT_SHAPES = new Set(["loafer", "sneaker", "boot"]);

function shapeViewBox(shape) {
  if (GARMENT_SHAPES.has(shape)) return "0 0 240 300";
  if (FOOT_SHAPES.has(shape)) return "0 0 240 130";
  return "0 0 120 130";
}

function renderShapeSVG(shape, colorHex, opts = {}) {
  gradCounter += 1;
  const id = `loomGrad${gradCounter}`;
  const builder = BUILDERS[shape] || BUILDERS.tee;
  const vb = shapeViewBox(shape);
  const [, , w, h] = vb.split(" ");
  const extra = opts.className ? ` class="${opts.className}"` : "";
  const inner = builder(id, colorHex);
  return `<svg viewBox="${vb}" width="${w}" height="${h}"${extra} xmlns="http://www.w3.org/2000/svg">
    <defs>${gradientDefs(id, colorHex)}</defs>
    ${inner}
  </svg>`;
}

function shapeDataUrl(shape, colorHex) {
  const svg = renderShapeSVG(shape, colorHex);
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

if (typeof window !== "undefined") {
  window.LoomShapes = { renderShapeSVG, shapeDataUrl };
}
if (typeof module !== "undefined") {
  module.exports = { renderShapeSVG, shapeDataUrl };
}
