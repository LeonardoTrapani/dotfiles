#!/usr/bin/env node
/**
 * Renders a statechart/diagram spec (.json) or raw Mermaid (.mmd) into a self-contained,
 * interactive HTML file themed with T3 Code's html_render CSS variables via pele@1.9.0.
 *
 * Usage:
 *   node render.mjs <input.json|input.mmd> <output.html>
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const PELE_VERSION = "1.9.0";
const CACHE_DIR = path.join(os.homedir(), ".cache", "statechart-pele");
const PELE_ENTRY = path.join(CACHE_DIR, "node_modules", "pele", "dist", "pele.js");

function ensurePele() {
  if (fs.existsSync(PELE_ENTRY)) return PELE_ENTRY;
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const pkgPath = path.join(CACHE_DIR, "package.json");
  if (!fs.existsSync(pkgPath)) {
    fs.writeFileSync(pkgPath, JSON.stringify({ name: "statechart-pele", private: true }) + "\n");
  }
  execFileSync("npm", ["install", "--no-audit", "--no-fund", `pele@${PELE_VERSION}`], {
    cwd: CACHE_DIR,
    stdio: "inherit",
  });
  return PELE_ENTRY;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeJsonScript(value) {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

function loadSpec(inputPath) {
  const raw = fs.readFileSync(inputPath, "utf8");
  if (inputPath.endsWith(".mmd") || inputPath.endsWith(".mermaid")) {
    return {
      title: path.basename(inputPath, path.extname(inputPath)),
      mermaid: raw,
      initial: null,
      items: {},
    };
  }
  const parsed = JSON.parse(raw);
  if (typeof parsed.mermaid !== "string" || !parsed.mermaid.trim()) {
    throw new Error("Spec JSON must include a non-empty 'mermaid' string.");
  }
  return {
    title: typeof parsed.title === "string" && parsed.title.trim() ? parsed.title.trim() : "Statechart",
    mermaid: parsed.mermaid,
    initial: typeof parsed.initial === "string" ? parsed.initial : null,
    items: parsed.items && typeof parsed.items === "object" ? parsed.items : {},
  };
}

function buildHtml(spec, svg) {
  const hasItems = Object.keys(spec.items).length > 0;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*{box-sizing:border-box}
body{margin:0;font:12.5px/1.45 var(--font-sans,system-ui,-apple-system,sans-serif);color:var(--foreground)}
.sc-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:8px}
.sc-title{font-size:13px;font-weight:600;margin-right:auto;letter-spacing:-0.01em}
.sc-btn{all:unset;padding:2px 8px;line-height:20px;border:1px solid var(--border);border-radius:var(--radius,6px);cursor:pointer;color:var(--muted-foreground);font-size:11.5px;user-select:none}
.sc-btn:hover,.sc-btn[aria-pressed=true]{color:var(--foreground);background:color-mix(in srgb,var(--foreground) 9%,transparent)}
.sc-stage{position:relative;overflow:clip;border:1px solid var(--border);border-radius:var(--radius,10px);background:var(--card);cursor:grab;touch-action:pan-x pan-y}
.sc-stage.drag{cursor:grabbing}
.sc-pan{transform-origin:0 0;padding:12px;user-select:none}
.sc-card{position:absolute;width:min(320px,100% - 16px);overflow:auto;overscroll-behavior:contain;overflow-wrap:anywhere;cursor:auto;border:1px solid var(--border);border-radius:var(--radius,10px);background:var(--popover,var(--card,Canvas));box-shadow:0 3px 16px #0002}
.sc-card:not([hidden]){display:grid;gap:8px;padding:0 12px 12px}
.sc-head{position:sticky;top:0;display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px;padding:10px 28px 0 0;background:inherit}
.sc-head h3{font-size:13.5px;font-weight:650;letter-spacing:-0.01em;margin:0 auto 0 0}
.sc-close{position:absolute;top:9px;right:0;border:0;background:none;color:inherit;font-size:18px;cursor:pointer;padding:0;min-width:24px;height:24px}
.sc-close:hover{background:var(--secondary);border-radius:var(--radius,6px)}
.sc-badge{font:500 10.5px/16px var(--font-mono,ui-monospace,monospace);padding:2px 8px;border-radius:999px;border:1px solid var(--border);background:var(--secondary);color:var(--muted-foreground)}
.sc-summary{margin:0;color:var(--muted-foreground);font-size:12.5px;line-height:1.5}
.sc-summary strong,.sc-meta-v strong{color:var(--foreground);font-weight:600}
.sc-summary code,.sc-meta-v code{font:11px/1.3 var(--font-mono,ui-monospace,monospace);padding:1px 5px;border-radius:4px;background:var(--code-background,var(--secondary));color:var(--foreground)}
.sc-meta{display:grid;gap:6px;border-top:1px solid var(--border);padding-top:8px}
.sc-meta-row{display:grid;grid-template-columns:minmax(0,30%) 1fr;gap:8px;font-size:12px}
.sc-meta-k{color:var(--muted-foreground);font-weight:500}
.sc-meta-v{color:var(--foreground)}
.sc-tabs{display:flex;flex-wrap:wrap;gap:6px;border-top:1px solid var(--border);padding-top:8px}
.sc-tab{all:unset;padding:3px 10px;border-radius:var(--radius,6px);border:1px solid var(--border);cursor:pointer;font-size:11.5px;color:var(--muted-foreground)}
.sc-tab[aria-selected=true]{color:var(--foreground);border-color:var(--primary);background:color-mix(in srgb,var(--primary) 12%,var(--background))}
.sc-var{border:1px solid var(--border);border-radius:var(--radius,8px);background:var(--background);padding:10px 12px;display:grid;gap:6px}
.sc-var-sub{font-size:12px;font-weight:600;color:var(--foreground)}
.sc-var-body{margin:0;white-space:pre-wrap;font:12px/1.5 var(--font-sans,system-ui,-apple-system,sans-serif);color:var(--foreground)}
.sc-var-code{margin:0;white-space:pre-wrap;font:11.5px/1.45 var(--font-mono,ui-monospace,monospace);color:var(--foreground)}
.sc-next{display:flex;flex-wrap:wrap;gap:6px;align-items:center;border-top:1px solid var(--border);padding-top:8px}
.sc-next-lbl{font-size:11px;color:var(--muted-foreground);margin-right:2px}
.sc-chip{all:unset;padding:2px 9px;border-radius:999px;border:1px solid var(--border);background:var(--secondary);color:var(--foreground);font:11px/18px var(--font-mono,ui-monospace,monospace);cursor:pointer}
.sc-chip:hover{border-color:var(--primary);color:var(--primary)}
.sc-tip{margin-top:6px;color:var(--muted-foreground);font-size:11.5px}
.sc-btn:focus-visible,.sc-card button:focus-visible,.pele [data-clickable]:focus-visible{outline:2px solid var(--ring,Highlight);outline-offset:2px}
@media (max-width:480px){.sc-meta-row{grid-template-columns:1fr;gap:2px}}
.pele{
  --pele-bg:var(--card);
  --pele-fg:var(--foreground);
  --pele-muted:var(--muted-foreground);
  --pele-line:var(--muted-foreground);
  --pele-surface:var(--background);
  --pele-surface-alt:var(--secondary);
  --pele-border:var(--border);
  --pele-accent:var(--primary);
  --pele-font:var(--font-sans,system-ui,-apple-system,sans-serif);
  --pele-font-mono:var(--font-mono,ui-monospace,monospace);
  display:block;
}
.pele [data-clickable="1"]{cursor:pointer}
.pele .pele-node[data-clickable="1"]:hover rect,
.pele .pele-node[data-clickable="1"]:hover polygon,
.pele .pele-cluster[data-clickable="1"]:hover > rect{stroke-width:2.3px}
.pele .pele-edge[data-clickable="1"]:hover path:not(.sc-hit){stroke:var(--primary)!important;stroke-width:2.2px}
.pele .pele-edge[data-clickable="1"]:hover .pele-marker{fill:var(--primary)!important}
.pele .pele-edge-label[data-clickable="1"]:hover text{fill:var(--primary)!important}
.pele .pele-node.sel rect,
.pele .pele-node.sel polygon,
.pele .pele-cluster.sel > rect{stroke:var(--primary)!important;stroke-width:2.8px!important}
.pele .pele-edge.sel path:not(.sc-hit){stroke:var(--primary)!important;stroke-width:2.6px!important}
.pele .pele-edge.sel .pele-marker{fill:var(--primary)!important}
.pele .pele-edge-label.sel rect{stroke:var(--primary)!important;stroke-width:1.4px!important}
.pele .pele-edge-label.sel text{fill:var(--primary)!important;font-weight:650}
.pele .blue rect,.pele .blue polygon{fill:color-mix(in srgb,var(--primary) 13%,var(--background))!important;stroke:var(--primary)!important;stroke-width:1.6px!important}
.pele .teal rect,.pele .teal polygon,.pele .closed rect{fill:color-mix(in srgb,var(--success,#22c55e) 14%,var(--background))!important;stroke:var(--success,#22c55e)!important;stroke-width:1.7px!important}
.pele .orange rect,.pele .orange polygon,.pele .mayBreak rect{fill:color-mix(in srgb,var(--warning,#f59e0b) 15%,var(--background))!important;stroke:var(--warning,#f59e0b)!important;stroke-width:1.7px!important}
.pele .purple rect,.pele .purple polygon{fill:color-mix(in srgb,var(--chart-4,#a855f7) 14%,var(--background))!important;stroke:var(--chart-4,#a855f7)!important;stroke-width:1.6px!important}
.pele .breaks rect,.pele .breaks polygon{fill:color-mix(in srgb,var(--destructive,#ef4444) 15%,var(--background))!important;stroke:var(--destructive,#ef4444)!important;stroke-width:2px!important}
.pele .bugPath rect,.pele .bugPath polygon{stroke:var(--primary)!important;stroke-width:2.6px!important}
.pele .repeats rect{stroke:var(--chart-4,#a855f7)!important;stroke-width:2.2px!important;stroke-dasharray:6 3}
.pele .pele-edge-label rect{fill:var(--card)!important}
</style>
</head>
<body>
<div class="sc-bar">
  <span class="sc-title">${escapeHtml(spec.title)}</span>
  <button class="sc-btn" data-z="fit" aria-pressed="true">Fit</button>
  <button class="sc-btn" data-z="1">100%</button>
  <button class="sc-btn" data-z="-">−</button>
  <button class="sc-btn" data-z="+">+</button>
</div>
<div class="sc-stage" id="stage">
  <div class="sc-pan" id="pan">${svg}</div>
  ${hasItems ? '<div class="sc-card" id="card" role="dialog" aria-labelledby="card-title" hidden></div>' : ""}
</div>
${hasItems ? '<div class="sc-tip">Click for details · Drag to pan</div>' : ""}
<script>
const ITEMS = ${escapeJsonScript(spec.items)};
const INITIAL = ${escapeJsonScript(spec.initial)};
const stage = document.getElementById('stage');
const pan = document.getElementById('pan');
const card = document.getElementById('card');
const svg = pan.querySelector('svg');
const [, , vw, vh] = svg.getAttribute('viewBox').trim().split(/\\s+/).map(Number);
let z = 1, tx = 0, ty = 0, fitMode = true, drag = null;

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function fmt(s) {
  return esc(s)
    .replace(/\`([^\`]+)\`/g, '<code>$1</code>')
    .replace(/\\*\\*([^*]+)\\*\\*/g, '<strong>$1</strong>');
}

// The host measures the frame once. Zoom and pan only transform its contents.
const fitWidth = () => Math.min(1, (stage.clientWidth - 24) / vw);
stage.style.height = Math.max(card ? 280 : 0, Math.ceil(vh * fitWidth()) + 26) + 'px';
const frameBottom = stage.getBoundingClientRect().bottom;
svg.style.width = vw + 'px';
svg.style.height = vh + 'px';
svg.style.maxWidth = 'none';
function transform() {
  pan.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + z + ')';
}
function apply(reveal = false) {
  if (fitMode) {
    z = Math.min(fitWidth(), (stage.clientHeight - 24) / vh);
    tx = (stage.clientWidth - (vw + 24) * z) / 2;
    ty = 12 * (1 - z);
  }
  transform();
  if (anchor) placeCard(reveal);
  document.querySelector('[data-z="fit"]').ariaPressed = String(fitMode);
  document.querySelector('[data-z="1"]').ariaPressed = String(!fitMode && Math.abs(z - 1) < 0.01);
}

document.querySelectorAll('.sc-btn').forEach((b) => b.addEventListener('click', () => {
  const a = b.dataset.z;
  if (a === 'fit') fitMode = true;
  else if (a === '1') { fitMode = false; z = 1; tx = 0; ty = 0; }
  else if (a === '+') { fitMode = false; z = Math.min(2.4, z * 1.25); }
  else if (a === '-') { fitMode = false; z = Math.max(0.3, z / 1.25); }
  apply(true);
}));

let dragged = false;
// A finger moves the chart only while more of it lies that way. Otherwise it scrolls the page.
let touchPans = null;
const spareX = () => stage.clientWidth - (vw + 24) * z;
const spareY = () => stage.clientHeight - (vh + 24) * z;
const hasMore = (d, at, spare) => d > 0 ? at < -1 : at > spare + 1;
const canPan = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? hasMore(dx, tx, spareX()) : hasMore(dy, ty, spareY());
const within = (v, start, spare) => Math.min(Math.max(v, Math.min(start, spare)), Math.max(start, 0));
stage.addEventListener('touchmove', (e) => {
  if (!drag || e.touches.length !== 1) return;
  touchPans ??= canPan(e.touches[0].clientX - drag.x, e.touches[0].clientY - drag.y);
  if (touchPans) e.preventDefault();
}, { passive: false });
stage.addEventListener('pointerdown', (e) => {
  if (card?.contains(e.target) || e.button !== 0 || !e.isPrimary) return;
  dragged = false;
  touchPans = null;
  drag = { x: e.clientX, y: e.clientY, tx, ty };
  e.target.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove', (e) => {
  if (!drag || !e.isPrimary) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!dragged && Math.hypot(dx, dy) < 4) return;
  const touch = e.pointerType === 'touch';
  if (touch && !(touchPans ??= canPan(dx, dy))) return;
  dragged = true;
  stage.classList.add('drag');
  fitMode = false;
  tx = touch ? within(drag.tx + dx, drag.tx, spareX()) : drag.tx + dx;
  ty = touch ? within(drag.ty + dy, drag.ty, spareY()) : drag.ty + dy;
  apply();
});
stage.addEventListener('lostpointercapture', () => { drag = null; stage.classList.remove('drag'); });
stage.addEventListener('click', (e) => {
  if (!dragged) closeCard();
});

// Map item keys -> matching SVG elements (nodes, clusters, edges + their labels).
const keyToEls = new Map();
// A Next destination may have a diagram label but no item of its own.
for (const item of Object.values(ITEMS)) {
  for (const [key] of item.next || []) ITEMS[key] ??= { title: key };
}
const addBind = (key, el) => {
  if (!ITEMS[key]) return;
  el.setAttribute('data-clickable', '1');
  const list = keyToEls.get(key) || [];
  list.push(el);
  keyToEls.set(key, list);
  el.setAttribute('tabindex', '0');
  el.setAttribute('role', 'button');
  el.setAttribute('aria-label', ITEMS[key].title || key);
  el.setAttribute('aria-haspopup', 'dialog');
  const toggle = () => activeKey === key ? closeCard() : openCard(key, el);
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!dragged || !e.detail) toggle();
  });
  el.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (!e.repeat) toggle();
  });
};

svg.querySelectorAll('.pele-node, .pele-cluster').forEach((el) => {
  const id = el.getAttribute('data-id');
  if (id && ITEMS[id]) addBind(id, el);
});

const edgeLabelsById = new Map();
svg.querySelectorAll('.pele-edge-label').forEach((lbl) => {
  const id = lbl.getAttribute('data-id');
  const txt = lbl.textContent.replace(/\\s+/g, ' ').trim();
  if (id) edgeLabelsById.set(id, { el: lbl, text: txt });
});

svg.querySelectorAll('.pele-edge').forEach((edge) => {
  const id = edge.getAttribute('data-id');
  const lbl = id ? edgeLabelsById.get(id) : null;
  const key = (lbl && ITEMS['edge:' + lbl.text]) ? ('edge:' + lbl.text)
    : (id && ITEMS['edge:' + id]) ? ('edge:' + id) : null;
  if (!key) return;
  const pathEl = edge.querySelector('path:not(.pele-marker)');
  if (pathEl) {
    const hit = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    hit.setAttribute('d', pathEl.getAttribute('d') || '');
    hit.setAttribute('fill', 'none');
    hit.setAttribute('stroke', 'transparent');
    hit.setAttribute('stroke-width', '16');
    hit.setAttribute('class', 'sc-hit');
    edge.appendChild(hit);
  }
  if (lbl) addBind(key, lbl.el);
  addBind(key, edge);
});

let activeKey = null, anchor = null;
const clamp = (x, min, max) => Math.max(min, Math.min(x, max));

function placeCard(reveal) {
  const gap = 8, w = stage.clientWidth, h = stage.clientHeight;
  const stageRect = stage.getBoundingClientRect();
  // Keep the label clear even when the arrow itself was clicked.
  const path = anchor.getBoundingClientRect();
  const label = anchor.matches('.pele-edge') && edgeLabelsById.get(anchor.dataset.id)?.el;
  const r = label ? label.getBoundingClientRect() : path;
  if (label) {
    const left = Math.min(path.left, r.left), top = Math.min(path.top, r.top);
    r.width = Math.max(path.right, r.right) - left;
    r.height = Math.max(path.bottom, r.bottom) - top;
    r.x = left;
    r.y = top;
  }
  let x = r.left - stageRect.left - stage.clientLeft;
  let y = r.top - stageRect.top - stage.clientTop;
  const startX = x, startY = y;
  if (reveal) {
    x = clamp(x, gap, w - r.width - gap);
    y = clamp(y, gap, h - r.height - gap);
  }
  const width = card.offsetWidth;
  const right = x + r.width + gap, left = x - gap - width;
  const beside = w > 480 && (right + width <= w - gap || left >= gap);
  const below = y + r.height / 2 < h / 2;
  // A zoomed composite can fill the stage. Leave room for a scrollable card.
  if (!beside) {
    y = below ? Math.min(y, h - r.height - 96 - 2 * gap) : Math.max(y, 96 + 2 * gap);
  }
  if (x !== startX || y !== startY) {
    fitMode = false;
    tx += x - startX;
    ty += y - startY;
    transform();
  }
  const space = beside ? h : below ? h - y - r.height : y;
  card.style.maxHeight = Math.min(440, space - 2 * gap) + 'px';
  const height = card.offsetHeight;
  const cx = beside ? (left >= gap ? left : right) : x + (r.width - width) / 2;
  const cy = beside ? y + (r.height - height) / 2 : below ? y + r.height + gap : y - gap - height;
  card.style.left = clamp(cx, gap, w - width - gap) + 'px';
  card.style.top = clamp(cy, gap, h - height - gap) + 'px';
}

function renderCard(activeTab = 0) {
  const it = ITEMS[activeKey];
  let out = '<div class="sc-head"><h3 id="card-title">' + esc(it.title || activeKey) + '</h3>' +
    (it.badge ? '<span class="sc-badge">' + esc(it.badge) + '</span>' : '') +
    '<button class="sc-close" aria-label="Close details">×</button></div>';
  if (it.summary) out += '<p class="sc-summary">' + fmt(it.summary) + '</p>';
  if (Array.isArray(it.meta) && it.meta.length) {
    out += '<div class="sc-meta">' + it.meta.map(([k, v]) =>
      '<div class="sc-meta-row"><span class="sc-meta-k">' + esc(k) + '</span><span class="sc-meta-v">' + fmt(v) + '</span></div>'
    ).join('') + '</div>';
  }
  if (Array.isArray(it.variants) && it.variants.length) {
    const idx = Math.min(activeTab, it.variants.length - 1);
    const v = it.variants[idx];
    out += '<div class="sc-tabs">' + it.variants.map((item, i) =>
      '<button class="sc-tab" data-tab="' + i + '" aria-selected="' + (i === idx) + '">' + esc(item.tab) + '</button>'
    ).join('') + '</div>';
    out += '<div class="sc-var">' +
      (v.subject ? '<div class="sc-var-sub">' + esc(v.subject) + '</div>' : '') +
      (v.body ? '<pre class="sc-var-body">' + esc(v.body) + '</pre>' : '') +
      (v.code ? '<pre class="sc-var-code">' + esc(v.code) + '</pre>' : '') +
      '</div>';
  }
  if (Array.isArray(it.next) && it.next.length) {
    out += '<div class="sc-next"><span class="sc-next-lbl">Next</span>' + it.next.map(([target, label]) =>
      '<button class="sc-chip" data-jump="' + esc(target) + '">' + esc(label) + '</button>'
    ).join('') + '</div>';
  }
  card.innerHTML = out;
}

function highlight(key) {
  svg.querySelectorAll('.sel').forEach((el) => el.classList.remove('sel'));
  for (const el of keyToEls.get(key) || []) el.classList.add('sel');
}

function openCard(key, target = keyToEls.get(key)?.[0]) {
  if (!target) return;
  activeKey = key;
  anchor = target;
  highlight(key);
  renderCard();
  card.hidden = false;
  card.scrollTop = 0;
  apply(true);
  card.querySelector('.sc-close').focus({ preventScroll: true });
}

function closeCard() {
  if (!anchor) return;
  card.hidden = true;
  highlight(null);
  anchor.focus({ preventScroll: true });
  anchor = activeKey = null;
}

card?.addEventListener('click', (e) => {
  e.stopPropagation();
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.tab != null) {
    renderCard(Number(b.dataset.tab));
    placeCard(false);
    card.querySelector('[aria-selected=true]').focus({ preventScroll: true });
  } else if (b.dataset.jump) openCard(b.dataset.jump);
  else closeCard();
});
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCard(); });
addEventListener('resize', () => {
  stage.style.height = frameBottom - stage.getBoundingClientRect().top + 'px';
  apply(true);
});
apply();
if (INITIAL) highlight(INITIAL);
</script>
</body>
</html>`;
}

async function main() {
  const [, , inputPath, outputPath] = process.argv;
  if (!inputPath || !outputPath) {
    console.error("Usage: node render.mjs <input.json|input.mmd> <output.html>");
    process.exit(1);
  }
  const peleEntry = ensurePele();
  const { render } = await import(pathToFileURL(peleEntry).href);
  const spec = loadSpec(path.resolve(inputPath));
  const { svg } = render(spec.mermaid, {
    limit: 1_000_000,
    outputLimit: 8_000_000,
    maxEdges: 10_000,
  });
  const html = buildHtml(spec, svg);
  fs.mkdirSync(path.dirname(path.resolve(outputPath)), { recursive: true });
  fs.writeFileSync(path.resolve(outputPath), html, "utf8");
  console.log(`Rendered ${path.resolve(outputPath)} (${html.length} bytes)`);
}

main().catch((err) => {
  console.error(err?.message || err);
  process.exit(1);
});
