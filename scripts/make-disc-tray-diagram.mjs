#!/usr/bin/env node
// Builds /workspace/disc-tray.svg from the four-decimal tray specification.
//
// The prompt gives screen-like tray coordinates with y = 0 at the top and
// y = 100 at the bottom. The two small coins are vertically symmetric, so the
// SVG draws the pair at cy = 19.6878 (visually upper) and cy = 80.3122
// (visually lower); both coordinate values from the specification are used.

import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const outSvg = resolve(root, "disc-tray.svg");

// --- Authoritative values from the task statement -------------------------
const SPEC = {
  canvas: { width: 1320, height: 1200 },
  scale: 8.0,
  originX: 160,
  originY: 140,
  square: { x: 0, y: 0, size: 100 },
  outer: { cx: 50.0, cy: 50.0, r: 50.0 },
  seam: { x: 58.5786, y: 50.0 },
  smallCenterX: 61.0913,
  gap: 31.3351,
  coins: [
    {
      id: "weight-40",
      weight: "40",
      cx: 29.2893,
      cy: 50.0,
      r: 29.2893,
      fill: "#f59e0b",
      stroke: "#92400e",
      labelStroke: "#d97706",
      weightSize: 58,
    },
    {
      id: "weight-20",
      weight: "20",
      cx: 79.2893,
      cy: 50.0,
      r: 20.7107,
      fill: "#3b82f6",
      stroke: "#1e3a8a",
      labelStroke: "#2563eb",
      weightSize: 46,
    },
    {
      id: "weight-10-upper",
      weight: "10",
      cx: 61.0913,
      cy: 19.6878,
      r: 14.6447,
      fill: "#10b981",
      stroke: "#065f46",
      labelStroke: "#059669",
      weightSize: 36,
    },
    {
      id: "weight-10-lower",
      weight: "10",
      cx: 61.0913,
      cy: 80.3122,
      r: 14.6447,
      fill: "#10b981",
      stroke: "#065f46",
      labelStroke: "#059669",
      weightSize: 36,
    },
  ],
};

const { width: W, height: H } = SPEC.canvas;
const K = SPEC.scale;
const OX = SPEC.originX;
const OY = SPEC.originY;
const X = (x) => OX + K * x;
const Y = (y) => OY + K * y;
const FONT = "'DejaVu Sans', 'Noto Sans', Inter, Arial, sans-serif";

// --- Small geometry cross-check using the rounded stated coordinates -------
const [heavy, medium, smallUpper, smallLower] = SPEC.coins;
const dist = (a, b) => Math.hypot(a.cx - b.cx, a.cy - b.cy);
const checks = [
  ["heavy radius + medium radius", heavy.r + medium.r, 50.0],
  ["heavy radius + small radius", heavy.r + smallUpper.r, 43.934],
  ["medium radius + small radius (rounded sum)", medium.r + smallUpper.r, 35.3554],
  ["small center vertical separation", Math.abs(smallUpper.cy - smallLower.cy), 60.6244],
  ["stated edge gap", SPEC.gap, 31.3351],
];
for (const [name, got, want] of checks) {
  console.log(`[check] ${name}: got ${got.toFixed(4)}, spec ${want.toFixed(4)}`);
}
console.log(`[check] heavy-to-small center distance: ${dist(heavy, smallUpper).toFixed(4)} (spec 43.9340)`);
console.log(`[check] medium-to-small center distance: ${dist(medium, smallUpper).toFixed(4)} (spec 35.3553)`);

// --- SVG helpers -----------------------------------------------------------
const f2 = (n) => Number(n).toFixed(2);
const f3 = (n) => Number(n).toFixed(3);

function text(x, y, content, options = {}) {
  const {
    size = 20,
    weight = 600,
    fill = "#0f172a",
    anchor = "middle",
    opacity = 1,
    extra = "",
  } = options;
  return `<text x="${f2(x)}" y="${f2(y)}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" dominant-baseline="central" opacity="${opacity}" ${extra}>${content}</text>`;
}

function pill(cx, cy, w, h, content, options = {}) {
  const {
    size = 19,
    weight = 700,
    fill = "#ffffff",
    stroke = "#cbd5e1",
    textFill = "#0f172a",
    radius = h / 2,
    strokeWidth = 1.6,
  } = options;
  return [
    `<rect x="${f2(cx - w / 2)}" y="${f2(cy - h / 2)}" width="${w}" height="${h}" rx="${radius}" ry="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}"/>`,
    text(cx, cy + 0.5, content, { size, weight, fill: textFill }),
  ].join("\n  ");
}

function arrowHeadVertical(x, tipY, direction, color) {
  const wing = 8;
  const length = 17;
  const baseY = direction === "up" ? tipY + length : tipY - length;
  return `<polygon points="${f2(x)},${f2(tipY)} ${f2(x - wing)},${f2(baseY)} ${f2(x + wing)},${f2(baseY)}" fill="${color}"/>`;
}

const svg = [];
svg.push(`<?xml version="1.0" encoding="UTF-8"?>`);
svg.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${FONT}" text-rendering="optimizeLegibility" shape-rendering="geometricPrecision">`);
svg.push(`  <title>Disc tray with outer circle and four coins</title>`);
svg.push(`  <desc>100 by 100 tray frame; outer circle center (50.0000, 50.0000), radius 50.0000. Coins: weight 40 at (29.2893, 50.0000), r 29.2893; weight 20 at (79.2893, 50.0000), r 20.7107; two weight 10 coins at x 61.0913 with y 19.6878 and 80.3122, r 14.6447. Seam (58.5786, 50.0000); small-coin edge gap 31.3351.</desc>`);
svg.push(`  <defs>
    <marker id="radius-arrow" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="15" markerHeight="15" markerUnits="userSpaceOnUse" orient="auto">
      <path d="M1,1 L11,6 L1,11 Z" fill="#111827"/>
    </marker>
  </defs>`);

// Canvas and title
svg.push(`  <rect x="0" y="0" width="${W}" height="${H}" fill="#ffffff"/>`);
svg.push(`  ${text(W / 2, 43, "Disc Tray · Four Coins", { size: 32, weight: 800 })}`);
svg.push(`  ${text(W / 2, 78, "Square frame 100 × 100 · outer circle C=(50.0000, 50.0000), R=50.0000", { size: 18, weight: 500, fill: "#475569" })}`);

// Tray square and inscribed outer circle
svg.push(`  <rect x="${f2(X(0))}" y="${f2(Y(0))}" width="${f2(K * 100)}" height="${f2(K * 100)}" fill="#f8fafc" stroke="#0f172a" stroke-width="3"/>`);
svg.push(`  <circle cx="${f2(X(SPEC.outer.cx))}" cy="${f2(Y(SPEC.outer.cy))}" r="${f2(K * SPEC.outer.r)}" fill="#e7f0fb" stroke="#334155" stroke-width="2.2"/>`);

// Corner coordinate marks
for (const [x, y, anchor, dx] of [
  [0, 0, "end", -10],
  [100, 0, "start", 10],
  [0, 100, "end", -10],
  [100, 100, "start", 10],
]) {
  svg.push(`  ${text(X(x) + dx, Y(y) + (y === 0 ? -14 : 16), `(${x.toFixed(0)}, ${y.toFixed(0)})`, { size: 15, weight: 700, fill: "#64748b", anchor })}`);
}

// Coins
for (const c of SPEC.coins) {
  svg.push(`  <circle id="${c.id}" cx="${f2(X(c.cx))}" cy="${f2(Y(c.cy))}" r="${f2(K * c.r)}" fill="${c.fill}" stroke="${c.stroke}" stroke-width="2.6"/>`);
}

// Radius dimension lines. Their inner ends stop just outside the weight labels
// so the dimension strokes do not run through the central numerals.
const heavyGap = heavy.weightSize * 0.78;
const mediumGap = medium.weightSize * 0.78;
const smallGap = smallUpper.weightSize * 0.78;
svg.push(`  <line x1="${f2(X(heavy.cx) - heavyGap)}" y1="${f2(Y(heavy.cy))}" x2="${f2(X(0))}" y2="${f2(Y(50))}" stroke="#111827" stroke-width="2.4" marker-end="url(#radius-arrow)"/>`);
svg.push(`  <line x1="${f2(X(medium.cx) + mediumGap)}" y1="${f2(Y(medium.cy))}" x2="${f2(X(100))}" y2="${f2(Y(50))}" stroke="#111827" stroke-width="2.4" marker-end="url(#radius-arrow)"/>`);

// Vertical radii for the two small coins, toward their free outer poles
svg.push(`  <line x1="${f2(X(smallUpper.cx))}" y1="${f2(Y(smallUpper.cy) - smallGap)}" x2="${f2(X(smallUpper.cx))}" y2="${f2(Y(smallUpper.cy - smallUpper.r))}" stroke="#111827" stroke-width="2.2" marker-end="url(#radius-arrow)"/>`);
svg.push(`  <line x1="${f2(X(smallLower.cx))}" y1="${f2(Y(smallLower.cy) + smallGap)}" x2="${f2(X(smallLower.cx))}" y2="${f2(Y(smallLower.cy + smallLower.r))}" stroke="#111827" stroke-width="2.2" marker-end="url(#radius-arrow)"/>`);

// Weight labels are drawn after radius lines so the numerals mask line origins
for (const c of SPEC.coins) {
  svg.push(`  ${text(X(c.cx), Y(c.cy) + 2, c.weight, {
    size: c.weightSize,
    weight: 800,
    fill: "#ffffff",
    extra: `stroke="#0f172a" stroke-opacity="0.22" stroke-width="3" paint-order="stroke"`,
  })}`);
}

// Radius value pills
svg.push(`  ${pill(X(14.64465), Y(50) - 48, 184, 38, "r = 29.2893", { size: 20, stroke: heavy.labelStroke })}`);
svg.push(`  ${pill(X(89.64465), Y(50) - 48, 164, 38, "r = 20.7107", { size: 20, stroke: medium.labelStroke })}`);
svg.push(`  ${pill(X(SPEC.smallCenterX), 160, 172, 38, "r = 14.6447", { size: 19, stroke: smallUpper.labelStroke })}`);
svg.push(`  ${pill(X(SPEC.smallCenterX), 920, 172, 38, "r = 14.6447", { size: 19, stroke: smallLower.labelStroke })}`);

// Seam callout and marker at (58.5786, 50.0000). The short leader runs down
// the narrow curvilinear gap between the two large tangent coins.
const seamX = X(SPEC.seam.x);
const seamY = Y(SPEC.seam.y);
svg.push(`  <line x1="${f2(seamX)}" y1="${f2(seamY + 8)}" x2="${f2(seamX)}" y2="594" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>`);
svg.push(`  <line x1="${f2(seamX)}" y1="${f2(seamY + 8)}" x2="${f2(seamX)}" y2="594" stroke="#111827" stroke-width="1.8" stroke-linecap="round"/>`);
svg.push(`  ${pill(seamX, 616, 314, 44, "seam (58.5786, 50.0000)", { size: 18, stroke: "#111827" })}`);
svg.push(`  <circle cx="${f2(seamX)}" cy="${f2(seamY)}" r="7" fill="#111827" stroke="#ffffff" stroke-width="2.5"/>`);

// External edge-gap dimension. Projection lines are routed to the right margin.
const gapTopY = Y(smallUpper.cy + smallUpper.r); // facing edge of visually upper coin
const gapBottomY = Y(smallLower.cy - smallLower.r); // facing edge of visually lower coin
const gapDimX = 1000;
const gapColor = "#6d28d9";
for (const gy of [gapTopY, gapBottomY]) {
  svg.push(`  <line x1="${f2(X(SPEC.smallCenterX))}" y1="${f2(gy)}" x2="${gapDimX}" y2="${f2(gy)}" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>`);
  svg.push(`  <line x1="${f2(X(SPEC.smallCenterX))}" y1="${f2(gy)}" x2="${gapDimX}" y2="${f2(gy)}" stroke="${gapColor}" stroke-width="1.8" stroke-dasharray="7 6" stroke-linecap="round"/>`);
}
svg.push(`  <line x1="${gapDimX}" y1="${f2(gapTopY + 16)}" x2="${gapDimX}" y2="${f2(gapBottomY - 16)}" stroke="${gapColor}" stroke-width="2.5"/>`);
svg.push(`  ${arrowHeadVertical(gapDimX, gapTopY, "up", gapColor)}`);
svg.push(`  ${arrowHeadVertical(gapDimX, gapBottomY, "down", gapColor)}`);
svg.push(`  <line x1="${gapDimX}" y1="${f2((gapTopY + gapBottomY) / 2)}" x2="1010" y2="${f2((gapTopY + gapBottomY) / 2)}" stroke="${gapColor}" stroke-width="2"/>`);
svg.push(`  ${pill(1150, (gapTopY + gapBottomY) / 2, 282, 48, "edge gap = 31.3351", { size: 19, fill: gapColor, stroke: "#5b21b6", textFill: "#ffffff" })}`);

// Bottom coordinate key
svg.push(`  <rect x="100" y="985" width="1120" height="150" rx="18" ry="18" fill="#ffffff" stroke="#d7dee8" stroke-width="1.6"/>`);
svg.push(`  ${text(130, 1022, "Coordinate key", { size: 22, weight: 800, anchor: "start" })}`);
svg.push(`  ${text(130, 1061, "Weights, left to right: 40 / 20 / 10 / 10", { size: 19, weight: 700, anchor: "start", fill: "#111827" })}`);
svg.push(`  ${text(130, 1096, "Drawn radii: 29.2893 · 20.7107 · 14.6447 · 14.6447", { size: 18, weight: 500, anchor: "start", fill: "#334155" })}`);
svg.push(`  ${text(660, 1061, "Both small centers: x = 61.0913", { size: 19, weight: 700, anchor: "start", fill: "#0f766e" })}`);
svg.push(`  ${text(660, 1096, "Seam = (58.5786, 50.0000); facing-edge gap = 31.3351", { size: 18, weight: 500, anchor: "start", fill: "#334155" })}`);

svg.push(`</svg>`);

writeFileSync(outSvg, svg.join("\n"), "utf8");
console.log(`[write] ${outSvg}`);
console.log(`[layout] ${W}x${H}, scale=${K}, origin=(${OX},${OY})`);
