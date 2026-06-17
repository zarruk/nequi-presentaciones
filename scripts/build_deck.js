#!/usr/bin/env node
/*
 * build_deck.js — Render determinista de presentaciones Nequi.
 * Uso: node scripts/build_deck.js <deck.json> <salida.pptx>
 *
 * El modelo solo produce el deck.json (contenido + tipo de slide).
 * Este script pone marca, posiciones, colores, tipografía y logo.
 * Mismo deck.json => mismo .pptx.
 */
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const FA = require("react-icons/fa");

// ---------- rutas / config ----------
const ROOT = path.resolve(__dirname, "..");
const ASSETS = path.join(ROOT, "assets");
const brand = JSON.parse(fs.readFileSync(path.join(ASSETS, "brand.json"), "utf8"));
const P = brand.palette;
const FONT = brand.font;
const AR = brand.logo_aspect;
const LOGO_FULL = path.join(ASSETS, brand.logo_full);
const LOGO_WHITE = path.join(ASSETS, brand.logo_white);
const PW = 13.3, PH = 7.5;

// ---------- catálogo de íconos (vocabulario cerrado) ----------
const ICONS = {
  mobile: FA.FaMobileAlt, bolt: FA.FaBolt, money: FA.FaRegMoneyBillAlt, qr: FA.FaQrcode,
  card: FA.FaRegCreditCard, piggy: FA.FaPiggyBank, hand: FA.FaHandHoldingUsd, globe: FA.FaGlobeAmericas,
  user: FA.FaUser, users: FA.FaUsers, store: FA.FaStore, send: FA.FaPaperPlane, chart: FA.FaChartLine,
  shield: FA.FaShieldAlt, check: FA.FaCheckCircle, star: FA.FaStar, gift: FA.FaGift, lock: FA.FaLock,
  bell: FA.FaBell, heart: FA.FaHeart, wallet: FA.FaWallet, clock: FA.FaRegClock, handshake: FA.FaHandshake,
  rocket: FA.FaRocket, building: FA.FaBuilding, percent: FA.FaPercent, coins: FA.FaCoins,
};
const ACCENTS = { magenta: P.magenta, indigo: P.indigo, turquesa: P.turquesa };
const CHART_TYPES = { bar: "BAR", line: "LINE", pie: "PIE" };

// ---------- utilidades ----------
const fail = (m) => { console.error("ERROR de validación: " + m); process.exit(1); };
const sh = () => ({ type: "outer", color: "000000", blur: 9, offset: 3, angle: 90, opacity: 0.14 });
const clip = (s, n) => (s == null ? "" : (String(s).length > n ? String(s).slice(0, n - 1).trimEnd() + "…" : String(s)));
const pad2 = (n) => String(n).padStart(2, "0");

function iconSvg(C, color, size = 256) {
  return ReactDOMServer.renderToStaticMarkup(React.createElement(C, { color, size: String(size) }));
}
async function iconPng(name, color, size = 256) {
  const C = ICONS[name];
  const png = await sharp(Buffer.from(iconSvg(C, color, size))).png().toBuffer();
  return "image/png;base64," + png.toString("base64");
}

let pres; // global
function dot(s, x, y, d = 0.16, color = P.magenta) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color } });
}
function cornerLogo(s, white) {
  const w = 1.5;
  s.addImage({ path: white ? LOGO_WHITE : LOGO_FULL, x: PW - w - 0.55, y: 0.5, w, h: w / AR });
}
function footer(s) {
  s.addText("nequi.com.co", { x: PW - 2.7, y: PH - 0.5, w: 2.3, h: 0.3, fontFace: FONT, fontSize: 10, color: P.gray, align: "right", valign: "middle", margin: 0 });
}
// encabezado estándar de slide de contenido (claro)
function header(s, title) {
  s.background = { color: P.white };
  dot(s, 0.9, 0.86, 0.16);
  s.addText(clip(title, 60), { x: 1.12, y: 0.6, w: 9.0, h: 0.7, fontFace: FONT, fontSize: 30, bold: true, color: P.indigo, align: "left", valign: "middle", margin: 0 });
  cornerLogo(s, false);
  footer(s);
}
function decoCircles(s, variant) {
  if (variant === "cover") {
    s.addShape(pres.shapes.OVAL, { x: 9.4, y: -1.4, w: 5.2, h: 5.2, fill: { color: P.magenta, transparency: 18 } });
    s.addShape(pres.shapes.OVAL, { x: 11.0, y: 2.4, w: 3.6, h: 3.6, fill: { color: P.turquesa, transparency: 24 } });
    s.addShape(pres.shapes.OVAL, { x: 8.7, y: 4.6, w: 2.5, h: 2.5, fill: { color: P.rose, transparency: 30 } });
  } else if (variant === "divider") {
    s.addShape(pres.shapes.OVAL, { x: -1.6, y: 3.4, w: 5.5, h: 5.5, fill: { color: P.magenta, transparency: 22 } });
    s.addShape(pres.shapes.OVAL, { x: 10.6, y: -1.7, w: 4.4, h: 4.4, fill: { color: P.turquesa, transparency: 26 } });
  } else if (variant === "closing") {
    s.addShape(pres.shapes.OVAL, { x: 9.7, y: 3.7, w: 5.0, h: 5.0, fill: { color: P.magenta, transparency: 20 } });
    s.addShape(pres.shapes.OVAL, { x: 11.4, y: -1.5, w: 3.4, h: 3.4, fill: { color: P.turquesa, transparency: 26 } });
  }
}

// ---------- slides fijas ----------
function slidePortada(meta) {
  const s = pres.addSlide();
  s.background = { color: P.indigo };
  decoCircles(s, "cover");
  s.addImage({ path: LOGO_WHITE, x: 0.9, y: 0.62, w: 2.9, h: 2.9 / AR });
  s.addText(clip(meta.title, 60), { x: 0.9, y: 2.7, w: 9.2, h: 1.6, fontFace: FONT, fontSize: 52, bold: true, color: P.white, align: "left", valign: "middle", margin: 0, lineSpacingMultiple: 0.95 });
  if (meta.subtitle) {
    dot(s, 0.95, 4.55, 0.18);
    s.addText(clip(meta.subtitle, 120), { x: 1.25, y: 4.35, w: 8.6, h: 0.7, fontFace: FONT, fontSize: 17, color: P.text_on_dark, align: "left", valign: "middle", margin: 0 });
  }
}
function slideContenido(sections) {
  const s = pres.addSlide();
  s.background = { color: P.white };
  dot(s, 0.9, 0.86, 0.16);
  s.addText("Contenido", { x: 1.12, y: 0.6, w: 8, h: 0.7, fontFace: FONT, fontSize: 30, bold: true, color: P.indigo, align: "left", valign: "middle", margin: 0 });
  cornerLogo(s, false);
  const n = sections.length;
  const top = 1.9, avail = 5.0;
  const rowH = Math.min(1.18, avail / n);
  const numFs = rowH > 1.0 ? 40 : rowH > 0.85 ? 34 : 28;
  let y = top;
  sections.forEach((sec, i) => {
    s.addText(pad2(i + 1), { x: 0.9, y, w: 1.1, h: rowH, fontFace: FONT, fontSize: numFs, bold: true, color: P.magenta, align: "left", valign: "middle", margin: 0 });
    s.addText(clip(sec.title, 60), { x: 2.1, y: y + 0.04, w: 10.0, h: 0.5, fontFace: FONT, fontSize: 20, bold: true, color: P.indigo, align: "left", valign: "middle", margin: 0 });
    if (sec.subtitle) s.addText(clip(sec.subtitle, 90), { x: 2.1, y: y + 0.52, w: 10.0, h: 0.4, fontFace: FONT, fontSize: 13, color: P.gray, align: "left", valign: "middle", margin: 0 });
    y += rowH;
  });
  footer(s);
}
function slideDivider(section, index) {
  const s = pres.addSlide();
  s.background = { color: P.indigo };
  decoCircles(s, "divider");
  s.addImage({ path: LOGO_WHITE, x: PW - 1.7 - 0.55, y: 0.5, w: 1.7, h: 1.7 / AR });
  s.addText(pad2(index), { x: 0.9, y: 2.2, w: 2, h: 1, fontFace: FONT, fontSize: 26, bold: true, color: P.magenta, align: "left", margin: 0 });
  dot(s, 0.95, 3.5, 0.2);
  s.addText(clip(section.title, 60), { x: 1.3, y: 3.0, w: 11, h: 1.4, fontFace: FONT, fontSize: 48, bold: true, color: P.white, align: "left", valign: "middle", margin: 0 });
  footer(s);
}
function slideGracias(meta) {
  const s = pres.addSlide();
  s.background = { color: P.indigo };
  decoCircles(s, "closing");
  s.addImage({ path: LOGO_WHITE, x: 0.9, y: 1.4, w: 2.9, h: 2.9 / AR });
  s.addText("Gracias", { x: 0.9, y: 2.7, w: 9, h: 1.3, fontFace: FONT, fontSize: 54, bold: true, color: P.white, align: "left", valign: "middle", margin: 0 });
  const contacts = meta.closing_contacts || [];
  if (contacts.length) {
    dot(s, 0.95, 4.35, 0.16);
    s.addText(contacts.map((c, i) => ({ text: clip(c, 40), options: { breakLine: i < contacts.length - 1, color: P.text_on_dark } })),
      { x: 1.25, y: 4.2, w: 8, h: 1.4, fontFace: FONT, fontSize: 15, align: "left", paraSpaceAfter: 5, margin: 0 });
  }
}

// ---------- slides variables ----------
async function tIconRows(sl) {
  const s = pres.addSlide(); header(s, sl.title);
  let topY = 2.55;
  if (sl.intro) { s.addText(clip(sl.intro, 160), { x: 1.12, y: 1.35, w: 11, h: 0.8, fontFace: FONT, fontSize: 15, color: P.text_muted, align: "left", valign: "top", margin: 0 }); }
  const rows = sl.rows; const n = rows.length;
  const step = Math.min(1.35, (5.4 - (sl.intro ? 0.0 : 0.6)) / n);
  let ry = topY;
  for (const r of rows) {
    s.addShape(pres.shapes.OVAL, { x: 1.0, y: ry, w: 1.0, h: 1.0, fill: { color: P.lilac } });
    s.addImage({ data: await iconPng(r.icon, "#" + P.magenta, 256), x: 1.27, y: ry + 0.27, w: 0.46, h: 0.46 });
    s.addText(clip(r.title, 40), { x: 2.3, y: ry + 0.02, w: 10, h: 0.45, fontFace: FONT, fontSize: 18, bold: true, color: P.indigo, align: "left", valign: "middle", margin: 0 });
    if (r.desc) s.addText(clip(r.desc, 90), { x: 2.3, y: ry + 0.46, w: 10, h: 0.5, fontFace: FONT, fontSize: 14, color: P.gray, align: "left", valign: "top", margin: 0 });
    ry += step;
  }
}
async function tStatCards(sl) {
  const s = pres.addSlide(); header(s, sl.title);
  const cards = sl.cards; const n = cards.length;
  const totalW = 11.3, gap = 0.55;
  const cardW = (totalW - gap * (n - 1)) / n;
  const colors = [P.indigo, P.magenta, P.turquesa, P.rose];
  let sx = 1.0;
  cards.forEach((c, i) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: sx, y: 2.2, w: cardW, h: 2.9, rectRadius: 0.16, fill: { color: P.white }, shadow: sh() });
    s.addText(clip(c.big, 10), { x: sx, y: 2.7, w: cardW, h: 1.2, fontFace: FONT, fontSize: n > 3 ? 40 : 50, bold: true, color: colors[i % colors.length], align: "center", valign: "middle", margin: 0 });
    s.addText(clip(c.label, 40), { x: sx + 0.2, y: 3.95, w: cardW - 0.4, h: 0.8, fontFace: FONT, fontSize: 15, color: P.text_muted, align: "center", valign: "top", margin: 0 });
    sx += cardW + gap;
  });
  if (sl.footnote) s.addText(clip(sl.footnote, 140), { x: 1.0, y: 5.4, w: 11, h: 0.3, fontFace: FONT, fontSize: 10, italic: true, color: P.gray, align: "left", margin: 0 });
}
async function tCardGrid(sl) {
  const s = pres.addSlide(); header(s, sl.title);
  const cards = sl.cards; const cols = cards.length <= 4 ? 2 : 3;
  const cw = cols === 3 ? 3.7 : 5.55, chh = 1.95, gx = 0.45, gy = 0.4, startX = 1.0, startY = 1.85;
  for (let i = 0; i < cards.length; i++) {
    const c = cards[i];
    const cx = startX + (i % cols) * (cw + gx);
    const cy = startY + Math.floor(i / cols) * (chh + gy);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: cx, y: cy, w: cw, h: chh, rectRadius: 0.14, fill: { color: P.lilac } });
    s.addShape(pres.shapes.OVAL, { x: cx + 0.35, y: cy + 0.35, w: 0.8, h: 0.8, fill: { color: P.magenta } });
    s.addImage({ data: await iconPng(c.icon, "#" + P.white, 200), x: cx + 0.56, y: cy + 0.56, w: 0.38, h: 0.38 });
    s.addText(clip(c.title, 30), { x: cx + 0.35, y: cy + 1.18, w: cw - 0.7, h: 0.4, fontFace: FONT, fontSize: 16, bold: true, color: P.indigo, align: "left", valign: "middle", margin: 0 });
    if (c.desc) s.addText(clip(c.desc, 70), { x: cx + 0.35, y: cy + 1.52, w: cw - 0.7, h: 0.4, fontFace: FONT, fontSize: 11.5, color: P.gray, align: "left", valign: "top", margin: 0 });
  }
}
async function tTwoColumn(sl) {
  const s = pres.addSlide(); header(s, sl.title);
  const colW = 5.55, colH = 4.4, colY = 1.8;
  const xs = [1.0, 1.0 + colW + 0.4];
  for (let i = 0; i < 2; i++) {
    const col = sl.columns[i]; const x = xs[i]; const emph = !!col.emphasis;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: colY, w: colW, h: colH, rectRadius: 0.16, fill: { color: emph ? P.indigo : P.lilac }, shadow: emph ? undefined : sh() });
    s.addShape(pres.shapes.OVAL, { x: x + 0.4, y: colY + 0.4, w: 0.9, h: 0.9, fill: { color: emph ? P.magenta : P.turquesa } });
    s.addImage({ data: await iconPng(col.icon, "#" + P.white, 200), x: x + 0.66, y: colY + 0.62, w: 0.42, h: 0.42 });
    s.addText(clip(col.heading, 30), { x: x + 0.4, y: colY + 1.45, w: colW - 0.8, h: 0.5, fontFace: FONT, fontSize: 22, bold: true, color: emph ? P.white : P.indigo, align: "left", margin: 0 });
    const txtColor = emph ? "E9E5F5" : "44405C";
    s.addText(col.items.slice(0, 5).map((it, j) => ({ text: clip(it, 50), options: { bullet: true, breakLine: j < Math.min(col.items.length, 5) - 1, color: txtColor } })),
      { x: x + 0.45, y: colY + 2.1, w: colW - 0.9, h: 2.0, fontFace: FONT, fontSize: 14.5, color: txtColor, paraSpaceAfter: 8, margin: 0 });
  }
}
async function tQuote(sl) {
  const s = pres.addSlide();
  const bg = ACCENTS[sl.accent] || P.magenta;
  s.background = { color: bg };
  s.addShape(pres.shapes.OVAL, { x: 10.4, y: 4.2, w: 4.2, h: 4.2, fill: { color: P.white, transparency: 88 } });
  s.addShape(pres.shapes.OVAL, { x: -1.3, y: -1.4, w: 4.0, h: 4.0, fill: { color: P.indigo, transparency: 70 } });
  dot(s, 1.0, 2.5, 0.22, P.white);
  s.addText(clip(sl.text, 180), { x: 1.0, y: 2.85, w: 10.6, h: 2.0, fontFace: FONT, fontSize: 34, bold: true, color: P.white, align: "left", valign: "middle", margin: 0, lineSpacingMultiple: 1.05 });
  if (sl.attribution) s.addText(clip(sl.attribution, 60), { x: 1.0, y: 4.95, w: 8, h: 0.4, fontFace: FONT, fontSize: 14, color: "FFE2F1", align: "left", margin: 0 });
}
async function tBullets(sl) {
  const s = pres.addSlide(); header(s, sl.title);
  let y = 1.7;
  if (sl.intro) { s.addText(clip(sl.intro, 160), { x: 1.12, y, w: 11, h: 0.7, fontFace: FONT, fontSize: 15, color: P.text_muted, align: "left", margin: 0 }); y += 0.9; }
  else y = 2.0;
  s.addText(sl.items.slice(0, 6).map((it, j) => ({ text: clip(it, 110), options: { bullet: { code: "2022" }, breakLine: j < Math.min(sl.items.length, 6) - 1, color: "44405C" } })),
    { x: 1.12, y, w: 10.8, h: 4.2, fontFace: FONT, fontSize: 17, color: "44405C", paraSpaceAfter: 12, margin: 0 });
}
async function tTable(sl) {
  const s = pres.addSlide(); header(s, sl.title);
  const head = sl.columns.map((c) => ({ text: clip(c, 40), options: { fill: { color: P.indigo }, color: P.white, bold: true, fontFace: FONT, fontSize: 14, align: "left", valign: "middle" } }));
  const body = sl.rows.map((r, i) => r.map((cell, ci) => ({
    text: clip(cell, 60),
    options: { fill: { color: i % 2 ? P.white : P.lilac }, color: ci === r.length - 1 ? P.magenta : "44405C", bold: ci === r.length - 1, fontFace: FONT, fontSize: 14, align: "left", valign: "middle" }
  })));
  const data = [head, ...body];
  if (sl.total) data.push([
    { text: clip(sl.total.label, 40), options: { fill: { color: P.magenta }, color: P.white, bold: true, fontFace: FONT, fontSize: 15, align: "left", valign: "middle" } },
    { text: clip(sl.total.value, 30), options: { fill: { color: P.indigo }, color: P.white, bold: true, fontFace: FONT, fontSize: 15, align: "left", valign: "middle" } },
  ]);
  const ncol = sl.columns.length;
  const colW = ncol === 2 ? [8.3, 3.0] : Array(ncol).fill(11.3 / ncol);
  s.addTable(data, { x: 1.0, y: 1.9, w: 11.3, colW, rowH: 0.55, border: { type: "none" }, margin: [4, 8, 4, 8] });
  if (sl.note) s.addText(clip(sl.note, 140), { x: 1.0, y: 6.35, w: 11.3, h: 0.4, fontFace: FONT, fontSize: 11, color: P.text_muted, align: "left", margin: 0 });
}
async function tChart(sl) {
  const s = pres.addSlide(); header(s, sl.title);
  const type = pres.charts[CHART_TYPES[sl.chart_type]];
  const data = [{ name: sl.series_name || "Serie", labels: sl.labels, values: sl.values }];
  const opts = {
    x: 1.0, y: 1.9, w: 11.3, h: 4.6,
    chartColors: [P.magenta, P.turquesa, P.indigo, P.rose, "9A93B8", "B86A9E"],
    showLegend: sl.chart_type === "pie", legendPos: "b", legendColor: P.text_muted,
    catAxisLabelColor: P.text_muted, valAxisLabelColor: P.text_muted, catAxisLabelFontFace: FONT, valAxisLabelFontFace: FONT,
    valGridLine: { color: "E6E2F0", size: 0.5 }, catGridLine: { style: "none" },
    showValue: sl.chart_type !== "pie", showPercent: sl.chart_type === "pie",
    dataLabelColor: sl.chart_type === "pie" ? P.white : P.indigo, dataLabelFontFace: FONT, dataLabelFontSize: 11,
  };
  if (sl.chart_type === "bar") { opts.barDir = "col"; opts.dataLabelPosition = "outEnd"; }
  if (sl.chart_type === "line") { opts.lineSize = 3; opts.lineSmooth = true; }
  s.addChart(type, data, opts);
}
async function tImageFull(sl) {
  const s = pres.addSlide();
  const img = path.join(ASSETS, "images", sl.image);
  s.background = { path: img };
  // scrim para legibilidad
  if (sl.overlay === "left") s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 7.0, h: PH, fill: { color: P.indigo, transparency: 25 } });
  else s.addShape(pres.shapes.RECTANGLE, { x: 0, y: PH - 2.6, w: PW, h: 2.6, fill: { color: P.indigo, transparency: 20 } });
  s.addImage({ path: LOGO_WHITE, x: PW - 1.5 - 0.55, y: 0.5, w: 1.5, h: 1.5 / AR });
  const ty = sl.overlay === "left" ? 2.4 : PH - 2.0;
  dot(s, 0.95, ty - 0.05, 0.18, P.white);
  s.addText(clip(sl.title, 60), { x: 1.25, y: ty - 0.3, w: 7.5, h: 1.2, fontFace: FONT, fontSize: 36, bold: true, color: P.white, align: "left", valign: "middle", margin: 0 });
  if (sl.caption) s.addText(clip(sl.caption, 120), { x: 1.25, y: ty + 1.0, w: 8.0, h: 0.7, fontFace: FONT, fontSize: 15, color: "F0ECF8", align: "left", margin: 0 });
}

const RENDERERS = { icon_rows: tIconRows, stat_cards: tStatCards, card_grid: tCardGrid, two_column: tTwoColumn, quote: tQuote, bullets: tBullets, table: tTable, chart: tChart, image_full: tImageFull };

// ---------- validación ----------
function inRange(v, [a, b]) { return v >= a && v <= b; }
function validate(deck) {
  if (!deck || typeof deck !== "object") fail("el deck.json no es un objeto.");
  if (!deck.meta || !deck.meta.title) fail("falta meta.title (portada).");
  if (!Array.isArray(deck.sections) || deck.sections.length === 0) fail("falta sections (al menos una).");
  if (deck.sections.length > brand.limits.max_sections) fail(`máximo ${brand.limits.max_sections} secciones, hay ${deck.sections.length}.`);
  const imgDir = path.join(ASSETS, "images");
  const available = fs.existsSync(imgDir) ? fs.readdirSync(imgDir) : [];
  deck.sections.forEach((sec, si) => {
    const where = `sección ${si + 1} (${sec.title || "sin título"})`;
    if (!sec.title) fail(`${where}: falta title.`);
    if (!Array.isArray(sec.slides)) fail(`${where}: slides debe ser una lista.`);
    sec.slides.forEach((sl, li) => {
      const w2 = `${where}, slide ${li + 1}`;
      if (!RENDERERS[sl.type]) fail(`${w2}: tipo desconocido "${sl.type}". Válidos: ${Object.keys(RENDERERS).join(", ")}.`);
      if (sl.type === "icon_rows") {
        if (!Array.isArray(sl.rows) || !inRange(sl.rows.length, brand.limits.icon_rows)) fail(`${w2}: icon_rows requiere ${brand.limits.icon_rows.join("-")} filas.`);
        sl.rows.forEach((r) => { if (!ICONS[r.icon]) fail(`${w2}: ícono "${r.icon}" no existe. Válidos: ${Object.keys(ICONS).join(", ")}.`); });
      } else if (sl.type === "stat_cards") {
        if (!Array.isArray(sl.cards) || !inRange(sl.cards.length, brand.limits.stat_cards)) fail(`${w2}: stat_cards requiere ${brand.limits.stat_cards.join("-")} tarjetas.`);
      } else if (sl.type === "card_grid") {
        if (!Array.isArray(sl.cards) || !inRange(sl.cards.length, brand.limits.card_grid)) fail(`${w2}: card_grid requiere ${brand.limits.card_grid.join("-")} tarjetas.`);
        sl.cards.forEach((c) => { if (!ICONS[c.icon]) fail(`${w2}: ícono "${c.icon}" no existe.`); });
      } else if (sl.type === "two_column") {
        if (!Array.isArray(sl.columns) || sl.columns.length !== 2) fail(`${w2}: two_column requiere exactamente 2 columnas.`);
        sl.columns.forEach((c) => { if (!ICONS[c.icon]) fail(`${w2}: ícono "${c.icon}" no existe.`); if (!Array.isArray(c.items)) fail(`${w2}: cada columna requiere items.`); });
      } else if (sl.type === "quote") {
        if (!sl.text) fail(`${w2}: quote requiere text.`);
        if (sl.accent && !ACCENTS[sl.accent]) fail(`${w2}: accent "${sl.accent}" inválido (magenta|indigo|turquesa).`);
      } else if (sl.type === "bullets") {
        if (!Array.isArray(sl.items) || !inRange(sl.items.length, brand.limits.bullets)) fail(`${w2}: bullets requiere ${brand.limits.bullets.join("-")} items.`);
      } else if (sl.type === "table") {
        if (!Array.isArray(sl.columns) || !Array.isArray(sl.rows)) fail(`${w2}: table requiere columns y rows.`);
        sl.rows.forEach((r) => { if (r.length !== sl.columns.length) fail(`${w2}: cada fila debe tener ${sl.columns.length} celdas.`); });
      } else if (sl.type === "chart") {
        if (!CHART_TYPES[sl.chart_type]) fail(`${w2}: chart_type "${sl.chart_type}" inválido (bar|line|pie).`);
        if (!Array.isArray(sl.labels) || !Array.isArray(sl.values) || sl.labels.length !== sl.values.length) fail(`${w2}: labels y values deben existir y tener igual longitud.`);
      } else if (sl.type === "image_full") {
        if (!sl.image) fail(`${w2}: image_full requiere image (id de assets/images/).`);
        if (!available.includes(sl.image)) fail(`${w2}: imagen "${sl.image}" no está en assets/images/. Disponibles: ${available.length ? available.join(", ") : "(ninguna)"}.`);
      }
    });
  });
}

// ---------- main ----------
(async () => {
  const deckPath = process.argv[2], outPath = process.argv[3];
  if (!deckPath || !outPath) fail("uso: node scripts/build_deck.js <deck.json> <salida.pptx>");
  const deck = JSON.parse(fs.readFileSync(deckPath, "utf8"));
  validate(deck);

  pres = new pptxgen();
  pres.layout = brand.layout;
  pres.author = "Nequi";
  pres.title = deck.meta.title;

  slidePortada(deck.meta);
  slideContenido(deck.sections);
  let idx = 1;
  for (const sec of deck.sections) {
    slideDivider(sec, idx++);
    for (const sl of sec.slides) { await RENDERERS[sl.type](sl); }
  }
  slideGracias(deck.meta);

  await pres.writeFile({ fileName: outPath });
  const total = 3 + deck.sections.length + deck.sections.reduce((a, s) => a + s.slides.length, 0);
  console.log(`OK: ${outPath} (${total} slides)`);
})();
