/** Small plans identify a front; its source description remains in the legend.
 * Keys follow configuration order, never the HUD's changing danger priority. */
export function operationMapFrontEntries(fronts = []) {
  const compact = fronts.some(front => String(front.label ?? front.id ?? '').length > 28);
  return fronts.map((front, index) => {
    const key = String(index + 1), label = String(front.label ?? front.id ?? `Front ${key}`);
    const title = label.split(/\s*[:：]\s*/, 1)[0];
    const unknown = front.intelState === 'unknown';
    return { id: front.id, key, label, title, compact, unknown,
      mapLabel: (compact ? key : label) + (unknown ? ' ?' : '') };
  });
}

export function renderOperationFrontLegend(list, entries, { full = false } = {}) {
  const signature = JSON.stringify(entries.map(({ id, key, label, title, unknown }) => [id, key, label, title, unknown, full]));
  if (list.dataset.signature === signature) return;
  list.replaceChildren(...entries.map(entry => {
    const item = document.createElement('li'), key = document.createElement('b'), name = document.createElement('span');
    item.dataset.frontId = entry.id;
    item.setAttribute('aria-label', `${entry.key} — ${entry.label}${entry.unknown ? ' · contrôle inconnu' : ''}`);
    item.title = entry.label;
    key.textContent = entry.key;
    name.textContent = (full ? entry.label : entry.title) + (entry.unknown ? ' ?' : '');
    item.append(key, name); return item;
  }));
  list.dataset.signature = signature;
}

// Setting a font on a canvas makes the browser settle the whole page first, ten times a second: names are written once, then copied.
const LABEL_SCALE = 2, names = new Map();
function writeLabel(ctx, text, x, y, fontSize) {
  ctx.font = `${fontSize}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
  ctx.lineWidth = 3; ctx.strokeStyle = '#071018'; ctx.strokeText(text, x, y); ctx.fillStyle = '#f3f6df'; ctx.fillText(text, x, y);
}
function nameStamp(text, fontSize) {
  const key = `${fontSize}|${text}`; let stamp = names.get(key); if (stamp) return stamp;
  const canvas = document.createElement('canvas'), ctx = canvas.getContext?.('2d'); if (!ctx) return null;
  ctx.font = `${fontSize}px sans-serif`; const half = (ctx.measureText(text)?.width ?? text.length * fontSize * .6) / 2, width = Math.ceil(half * 2 + 8), height = Math.ceil(fontSize * 1.5 + 6);
  canvas.width = width * LABEL_SCALE; canvas.height = height * LABEL_SCALE; ctx.scale(LABEL_SCALE, LABEL_SCALE); writeLabel(ctx, text, width / 2, height - 3, fontSize);
  if (names.size >= 64) names.clear();
  stamp = { canvas, half, width, height }; names.set(key, stamp); return stamp;
}

export function drawOperationFrontLabel(ctx, entry, x, y, width, height, fontSize = 11) {
  const stamp = typeof document !== 'undefined' && document.createElement && ctx.drawImage ? nameStamp(entry.mapLabel, fontSize) : null;
  let halfWidth = stamp?.half;
  if (!stamp) { ctx.save(); ctx.font = `${fontSize}px sans-serif`; const measured = ctx.measureText(entry.mapLabel)?.width; halfWidth = (Number.isFinite(measured) ? measured : entry.mapLabel.length * fontSize * .6) / 2; }
  const inset = halfWidth + 3;
  x = Math.min(width - inset, Math.max(inset, x));
  y = Math.min(height - 3, Math.max(fontSize + 3, y - 11));
  if (stamp) ctx.drawImage(stamp.canvas, x - stamp.width / 2, y - stamp.height + 3, stamp.width, stamp.height);
  else { writeLabel(ctx, entry.mapLabel, x, y, fontSize); ctx.restore(); }
}
