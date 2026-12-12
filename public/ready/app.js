import * as pdfjs from './vendor/pdf.min.mjs';
import { EXAMS, KINDS, CHECKED } from './presets.js';
import { LANGS, T, getLang, setLang, translatePage } from './i18n.js';

pdfjs.GlobalWorkerOptions.workerSrc = './vendor/pdf.worker.min.mjs';
// Follow the main site's Animations setting.
try { if (localStorage.getItem('toolmedha-motion') === '"off"') document.documentElement.dataset.motion = 'off'; } catch { /* storage blocked */ }
const { PDFDocument, degrees, StandardFonts, rgb } = PDFLib;
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const here = (p) => new URL(p, location.href).href;
// Portals differ on whether 1 KB is 1000 or 1024 bytes. Maximums use 1000 and minimums use 1024
// (plus a small margin), so the file passes either way.
const KB = 1000, MIN_KB = 1024;
const A4 = [595.28, 841.89];

const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
const toBlob = (c, q, type = 'image/jpeg') => new Promise((r) => c.toBlob(r, type, q));
const bytesOf = async (blob) => new Uint8Array(await blob.arrayBuffer());
const fmtSize = (n) => n >= 1e6 ? (n / 1e6).toFixed(2) + ' MB' : (n < 10 * KB ? (n / KB).toFixed(1) : Math.round(n / KB)) + ' KB';
const safeName = (s, fallback) => (String(s || '').trim().replace(/[^\p{L}\p{N} ._-]+/gu, '').replace(/\s+/g, '-').slice(0, 60) || fallback);
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem('pr.' + key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem('pr.' + key, JSON.stringify(value)); } catch { /* private mode */ } },
};

/* ================= Toast with undo ================= */
let toastTimer = null;
function toast(text, undo) {
  const t = $('#toast'), b = $('button', t);
  $('span', t).textContent = text;
  b.hidden = !undo;
  b.textContent = T('Undo');
  b.onclick = () => { undo?.(); t.hidden = true; };
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, undo ? 7000 : 3500);
}

/* ================= Tabs ================= */
function showTab(name) {
  $$('[data-tab]').forEach((o) => { const on = o.dataset.tab === name; o.setAttribute('aria-selected', on); $('#' + o.dataset.tab).hidden = !on; });
  const url = new URL(location.href); url.searchParams.set('tab', name); history.replaceState(null, '', url);
  scrollTo({ top: 0, behavior: 'smooth' });
}
$$('[data-tab]').forEach((t) => {
  t.onclick = () => showTab(t.dataset.tab);
  t.onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const tabs = $$('[data-tab]'), i = tabs.indexOf(t), next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    next.focus(); showTab(next.dataset.tab);
  };
});
$$('[data-go]').forEach((b) => b.onclick = () => {
  clearTarget();
  if (b.dataset.fmt) { $(`[name=fmt][value=${b.dataset.fmt}]`).checked = true; syncFormat(); }
  showTab(b.dataset.go);
});

/* ================= Exam kit ================= */
let exam = null;
let done = store.get('done', {}); // { examId: { itemIndex: true } }
let target = null; // { examId, index, item } currently being made

function renderExams() {
  $('#exams').replaceChildren(...EXAMS.map((e) => {
    const b = document.createElement('button');
    b.className = 'exam'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', exam?.id === e.id);
    b.innerHTML = `<b></b><span></span>`;
    $('b', b).textContent = e.name; $('span', b).textContent = e.full;
    b.onclick = () => chooseExam(e.id, true);
    return b;
  }));
}
function chooseExam(id, scroll) {
  exam = EXAMS.find((e) => e.id === id) || null;
  store.set('exam', exam?.id ?? null);
  const url = new URL(location.href);
  exam ? url.searchParams.set('exam', exam.id) : url.searchParams.delete('exam');
  history.replaceState(null, '', url);
  renderExams(); renderKit();
  if (scroll && exam) $('#kitbody').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function spec(item) {
  if (item.kind === 'note') return '';
  const range = item.min ? `${item.min}–${item.max}` : `${T('up to')} ${item.max}`;
  if (item.kind === 'doc') return `PDF · ${range} KB`;
  return `JPG · ${item.w} × ${item.h} px · ${range} KB`;
}
function renderKit() {
  $('#kitbody').hidden = !exam;
  if (!exam) return;
  $('#kittitle').textContent = exam.name;
  $('#kitfull').textContent = exam.full;
  $('#cautiontext').textContent = T('These sizes come from the latest notices we checked ({date}). Rules can change each year. Compare them with the official notice on {site}.', { date: CHECKED, site: exam.site });
  const marks = done[exam.id] || {};
  const real = exam.items.map((it, i) => [it, i]).filter(([it]) => it.kind !== 'note');
  const count = real.filter(([, i]) => marks[i]).length;
  $('#kitcount').textContent = T('{done} of {total} ready', { done: count, total: real.length });
  $('#kitring').style.setProperty('--p', real.length ? count / real.length : 0);
  $('#checklist').replaceChildren(...exam.items.map((item, i) => {
    const li = document.createElement('li');
    li.className = 'item ' + item.kind + (marks[i] ? ' done' : '');
    li.innerHTML = `<span class="tick" aria-hidden="true"></span><div class="what"><b></b><span class="spec"></span><small></small></div>`;
    $('b', li).textContent = T(item.label);
    $('.spec', li).textContent = spec(item);
    $('small', li).textContent = item.note ? T(item.note) : '';
    if (item.kind !== 'note') {
      const go = document.createElement('button');
      go.className = 'btn ' + (marks[i] ? '' : 'primary');
      go.textContent = marks[i] ? T('Make again') : T('Make it');
      go.onclick = () => startItem(i);
      li.append(go);
    }
    return li;
  }));
}
function markDone() {
  if (!target) return;
  done[target.examId] = { ...(done[target.examId] || {}), [target.index]: true };
  store.set('done', done);
  renderKit();
  const ex = EXAMS.find((e) => e.id === target.examId);
  const next = ex.items.findIndex((it, i) => it.kind !== 'note' && !done[ex.id]?.[i]);
  $('#pnext').hidden = next < 0 || target.item.kind === 'doc';
  $('#pnext').onclick = () => startItem(next);
}
function targetBanner(el) {
  if (!target) { el.hidden = true; return; }
  el.hidden = false;
  el.innerHTML = `<span><b></b> · <span class="spec"></span></span><button class="link"></button>`;
  $('button', el).textContent = T('Clear');
  $('b', el).textContent = `${EXAMS.find((e) => e.id === target.examId).name}: ${T(target.item.label)}`;
  $('.spec', el).textContent = spec(target.item);
  $('button', el).onclick = () => { clearTarget(); };
}
function clearTarget() { target = null; targetBanner($('#doctarget')); targetBanner($('#phototarget')); }

function startItem(index) {
  const item = exam.items[index];
  target = { examId: exam.id, index, item };
  if (item.kind === 'doc') {
    $('[name=fmt][value=pdf]').checked = true; syncFormat();
    $('#limit').value = item.max; $('#minimum').value = item.min || '';
    $('#docname').value = item.file;
    targetBanner($('#doctarget')); targetBanner($('#phototarget'));
    stale(); showTab('docs');
  } else {
    setKind(item.kind, false);
    $('#pw').value = item.w; $('#ph').value = item.h; $('#pmin').value = item.min || 0; $('#pkb').value = item.max;
    $('#pname').value = item.file;
    $('#pstamp').checked = !!item.stamp; syncStamp();
    targetBanner($('#phototarget')); targetBanner($('#doctarget'));
    $('#presult').hidden = true;
    drawPhoto(); showTab('photo');
  }
}

/* ================= Documents ================= */
let pages = [], dragId = null, busy = false, nextId = 0, blankDismissed = new Set();

async function render(p, dpi, gray = false) {
  let c;
  if (p.src.pdf) {
    const page = await p.src.pdf.getPage(p.index + 1);
    const vp = page.getViewport({ scale: dpi / 72, rotation: (page.rotate + p.rot) % 360 });
    c = canvas(vp.width, vp.height);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
  } else {
    const img = p.src.img, side = p.rot % 180 !== 0;
    const k = Math.min(1, (dpi * 11.7) / Math.max(img.width, img.height)); // a photo is treated as an A4-length page
    const w = img.width * k, h = img.height * k;
    c = canvas(side ? h : w, side ? w : h);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.translate(c.width / 2, c.height / 2); ctx.rotate(p.rot * Math.PI / 180);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
  }
  if (gray) grayscale(c);
  return c;
}
function grayscale(c) {
  const ctx = c.getContext('2d'), d = ctx.getImageData(0, 0, c.width, c.height), a = d.data;
  for (let i = 0; i < a.length; i += 4) { const v = a[i] * .299 + a[i + 1] * .587 + a[i + 2] * .114; a[i] = a[i + 1] = a[i + 2] = v; }
  ctx.putImageData(d, 0, 0);
}
function looksBlank(c) {
  const mx = Math.round(c.width * .04), my = Math.round(c.height * .04);
  const d = c.getContext('2d').getImageData(mx, my, c.width - 2 * mx, c.height - 2 * my).data;
  let dark = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] < 660) dark++;
  return dark / (d.length / 4) < .0008;
}

async function addFiles(list) {
  if (busy || !list.length) return;
  setBusy(true); stale();
  const problems = [];
  for (const [n, f] of list.entries()) {
    try {
      $('#status').textContent = T('Opening {name} ({i} of {n})', { name: f.name, i: n + 1, n: list.length });
      const isPdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
      const src = { name: f.name, size: f.size };
      let count = 1;
      if (isPdf) {
        src.bytes = await bytesOf(f);
        src.pdf = await pdfjs.getDocument({ data: src.bytes.slice(), cMapUrl: here('vendor/cmaps/'), cMapPacked: true, standardFontDataUrl: here('vendor/standard_fonts/') }).promise;
        count = src.pdf.numPages;
      } else src.img = await createImageBitmap(f, { imageOrientation: 'from-image' });
      for (let i = 0; i < count; i++) {
        const p = { id: ++nextId, src, index: i, rot: 0 };
        const c = await render(p, 48);
        p.thumb = c.toDataURL('image/jpeg', .72);
        p.blank = looksBlank(c);
        pages.push(p);
        if (i % 4 === 3 || i === count - 1) draw();
      }
    } catch (e) {
      console.error(e);
      problems.push(T(e?.name === 'PasswordException' ? '{name} has a password. Remove it with "Unlock PDF" in All tools, then add it again.' : '{name} could not be opened. Use a PDF, JPG or PNG.', { name: f.name }));
    }
  }
  setBusy(false); draw();
  $('#status').textContent = problems.join(' ');
}

function stale() { $('#result').hidden = true; $('#preview').hidden = true; $('#gauge').hidden = true; }
function setBusy(b) {
  busy = b;
  $('#make').disabled = b || !pages.length;
  $('#drop').classList.toggle('busy', b);
}
function move(id, to) {
  const from = pages.findIndex((p) => p.id === id);
  if (from < 0 || to < 0 || to >= pages.length || from === to) return;
  pages.splice(to, 0, ...pages.splice(from, 1)); stale(); draw();
  requestAnimationFrame(() => $(`#grid li[data-id="${id}"] .view`)?.focus());
}
function removePages(ids, label) {
  const before = pages.slice();
  pages = pages.filter((p) => !ids.includes(p.id));
  stale(); draw();
  toast(label, () => { pages = before; stale(); draw(); });
}

function draw() {
  const has = pages.length > 0;
  $('#empty').hidden = has;
  $('#tools').hidden = !has;
  $('#st1').className = has ? 'done' : 'on';
  $('#st2').className = has ? 'on' : '';
  $('#count').textContent = pages.length === 1 ? T('1 page · drag or use arrows to reorder') : T('{n} pages · drag or use arrows to reorder', { n: pages.length });
  const blanks = pages.filter((p) => p.blank && !blankDismissed.has(p.id));
  $('#blankbar').hidden = !blanks.length || busy;
  if (blanks.length) {
    const nums = blanks.map((p) => pages.indexOf(p) + 1);
    $('#blankremove').textContent = T(blanks.length === 1 ? 'Remove it' : 'Remove them');
    $('#blankkeep').textContent = T(blanks.length === 1 ? 'Keep it' : 'Keep them');
    $('#blanktext').textContent = blanks.length === 1 ? T('Page {n} looks blank.', { n: nums[0] }) : T('Pages {list} look blank.', { list: `${nums.slice(0, -1).join(', ')} ${T('and')} ${nums.at(-1)}` });
  }
  $('#make').disabled = busy || !has;
  $('#grid').replaceChildren(...pages.map((p, i) => {
    const li = document.createElement('li');
    const flagged = p.blank && !blankDismissed.has(p.id);
    li.className = 'page' + (flagged ? ' blank' : '');
    li.draggable = true; li.dataset.id = p.id;
    li.innerHTML = `<div class="view" tabindex="0"><img alt="" src="${p.thumb}" style="transform:rotate(${p.rot}deg)"></div>
      <div class="meta"><span class="num">${i + 1}</span><span class="src"></span></div>
      <div class="row"><button aria-label="Move page ${i + 1} earlier">‹</button><button aria-label="Rotate page ${i + 1}">⟳</button><button aria-label="Remove page ${i + 1}">✕</button><button aria-label="Move page ${i + 1} later">›</button></div>`;
    $('img', li).alt = `Page ${i + 1}${flagged ? ', looks blank' : ''}, from ${p.src.name}`;
    $('.src', li).textContent = p.src.name;
    const [l, r, x, n] = $$('button', li);
    l.disabled = i === 0; n.disabled = i === pages.length - 1;
    l.onclick = () => !busy && move(p.id, i - 1);
    n.onclick = () => !busy && move(p.id, i + 1);
    r.onclick = () => { if (busy) return; p.rot = (p.rot + 90) % 360; stale(); draw(); $(`#grid li[data-id="${p.id}"] button[aria-label^="Rotate"]`)?.focus(); };
    x.onclick = () => !busy && removePages([p.id], T('Removed page {n}', { n: i + 1 }));
    $('.view', li).onkeydown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); move(p.id, i - 1); }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); move(p.id, i + 1); }
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); removePages([p.id], T('Removed page {n}', { n: i + 1 })); }
      if (e.key.toLowerCase() === 'r') { p.rot = (p.rot + 90) % 360; stale(); draw(); }
    };
    li.ondragstart = (e) => { dragId = p.id; li.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); };
    li.ondragend = () => { dragId = null; li.classList.remove('dragging'); };
    li.ondragover = (e) => { if (dragId !== null) { e.preventDefault(); li.classList.add('dropto'); } };
    li.ondragleave = () => li.classList.remove('dropto');
    li.ondrop = (e) => { li.classList.remove('dropto'); if (dragId !== null && !busy) { e.preventDefault(); e.stopPropagation(); move(dragId, i); } };
    return li;
  }));
}

/* ---------- PDF output ---------- */
function opts() {
  return { gray: $('#gray').checked, numbers: $('#numbers').checked, a4: $('#a4').checked };
}
function placeOnA4(w, h) {
  const portrait = h >= w, [pw, ph] = portrait ? A4 : [A4[1], A4[0]];
  const k = Math.min(pw / w, ph / h);
  return { pw, ph, w: w * k, h: h * k, x: (pw - w * k) / 2, y: (ph - h * k) / 2 };
}
async function finishPdf(out, o) {
  if (o.numbers) {
    const font = await out.embedFont(StandardFonts.Helvetica), all = out.getPages();
    all.forEach((pg, i) => {
      const { width } = pg.getSize(), rot = pg.getRotation().angle % 360, label = `${i + 1} / ${all.length}`;
      const size = 9, tw = font.widthOfTextAtSize(label, size);
      if (rot === 0) pg.drawText(label, { x: (width - tw) / 2, y: 16, size, font, color: rgb(.3, .3, .3) });
      else {
        // Rotated source pages: put the number at the bottom of the page as it is viewed.
        const { width: W, height: H } = pg.getSize();
        const pos = { 90: { x: W - 16, y: (H - tw) / 2 }, 180: { x: (W + tw) / 2, y: H - 16 }, 270: { x: 16, y: (H + tw) / 2 } }[rot] || { x: (W - tw) / 2, y: 16 };
        pg.drawText(label, { ...pos, size, font, color: rgb(.3, .3, .3), rotate: degrees(rot) });
      }
    });
  }
  return out.save({ useObjectStreams: true });
}
async function losslessPdf(o) {
  const out = await PDFDocument.create(), cache = new Map();
  for (const p of pages) {
    if (p.src.pdf) {
      if (!cache.has(p.src)) cache.set(p.src, await PDFDocument.load(p.src.bytes));
      const [pg] = await out.copyPages(cache.get(p.src), [p.index]);
      pg.setRotation(degrees((pg.getRotation().angle + p.rot) % 360));
      if (o.a4) {
        const emb = await out.embedPage(pg), ang = pg.getRotation().angle % 360, side = ang % 180 !== 0;
        const fit = placeOnA4(side ? emb.height : emb.width, side ? emb.width : emb.height);
        const np = out.addPage([fit.pw, fit.ph]);
        const sw = side ? fit.h : fit.w, sh = side ? fit.w : fit.h;
        const off = { 0: [0, 0], 90: [fit.w, 0], 180: [fit.w, fit.h], 270: [0, fit.h] }[(360 - ang) % 360] || [0, 0];
        np.drawPage(emb, { x: fit.x + off[0], y: fit.y + off[1], width: sw, height: sh, rotate: degrees((360 - ang) % 360) });
      } else out.addPage(pg);
    } else await addImagePage(out, await render(p, 200), .9, o.a4 || true);
  }
  return finishPdf(out, o);
}
async function addImagePage(out, c, q, a4) {
  const img = await out.embedJpg(await bytesOf(await toBlob(c, q)));
  if (a4) {
    const f = placeOnA4(c.width, c.height);
    out.addPage([f.pw, f.ph]).drawImage(img, { x: f.x, y: f.y, width: f.w, height: f.h });
  } else {
    const k = 842 / Math.max(c.width, c.height);
    out.addPage([c.width * k, c.height * k]).drawImage(img, { x: 0, y: 0, width: c.width * k, height: c.height * k });
  }
}
// Turns pages into pictures. Keeps each PDF page's real paper size unless A4 is chosen.
async function rasterPdf(dpi, q, limit, o, onPage) {
  const out = await PDFDocument.create();
  let total = 0;
  for (const [i, p] of pages.entries()) {
    onPage(i);
    const c = await render(p, dpi, o.gray), blob = await toBlob(c, q);
    total += blob.size;
    if (limit && total > limit) return null;
    const img = await out.embedJpg(await bytesOf(blob));
    if (o.a4 || !p.src.pdf) {
      const f = placeOnA4(c.width, c.height);
      out.addPage([f.pw, f.ph]).drawImage(img, { x: f.x, y: f.y, width: f.w, height: f.h });
    } else {
      const k = 72 / dpi;
      out.addPage([c.width * k, c.height * k]).drawImage(img, { x: 0, y: 0, width: c.width * k, height: c.height * k });
    }
    c.width = c.height = 0;
  }
  const bytes = await finishPdf(out, o);
  return limit && bytes.length > limit ? null : bytes;
}
async function makePdf(limit, o) {
  let first = null;
  if (!o.gray) { try { first = await losslessPdf(o); } catch (e) { console.warn('Lossless copy failed, using pictures', e); } }
  if (first && (!limit || first.length <= limit)) return { bytes: first, flattened: false };
  const ladder = [[200, .85], [160, .8], [130, .72], [110, .65], [96, .55], [82, .5], [70, .42], [58, .36]];
  for (const [step, [dpi, q]] of ladder.entries()) {
    const bytes = await rasterPdf(dpi, q, limit, o, (i) => progress((step + i / pages.length) / ladder.length, T('Shrinking: page {i} of {n}, try {k}', { i: i + 1, n: pages.length, k: step + 1 })));
    if (bytes) return { bytes, flattened: true, dpi };
  }
  return null;
}

/* ---------- Text, Word, Excel ---------- */
async function readPages(langs) {
  let worker = null;
  const result = [];
  try {
    for (const [i, p] of pages.entries()) {
      progress(i / pages.length, T('Reading page {i} of {n}', { i: i + 1, n: pages.length }));
      let items = [];
      if (p.src.pdf) {
        const page = await p.src.pdf.getPage(p.index + 1);
        const vp = page.getViewport({ scale: 1, rotation: (page.rotate + p.rot) % 360 });
        items = (await page.getTextContent()).items.filter((t) => t.str.trim()).map((t) => {
          const m = pdfjs.Util.transform(vp.transform, t.transform);
          const h = Math.hypot(m[2], m[3]) || t.height || 10;
          return { str: t.str, x: m[4], y: m[5], w: t.width * (vp.scale || 1), h };
        });
      }
      if (!items.length) { // no text layer, so it is a scan or a photo
        if (!langs.length) throw new Error(T('Pick at least one language to read scanned pages.'));
        if (typeof Tesseract === 'undefined') throw new Error('The text reader is still loading. Try again in a moment.');
        progress(i / pages.length, T('Loading the reader (first time only)'));
        worker ??= await Tesseract.createWorker(langs, 1, { workerPath: here('vendor/worker.min.js'), corePath: here('vendor/core'), langPath: here('vendor/lang'), workerBlobURL: false });
        progress(i / pages.length, T('Reading scanned page {i} of {n}. This can take a while.', { i: i + 1, n: pages.length }));
        const c = await render(p, 220);
        const { data } = await worker.recognize(c);
        c.width = c.height = 0;
        items = data.words.filter((w) => w.text.trim() && w.confidence > 20).map((w) => ({ str: w.text, x: w.bbox.x0, y: w.bbox.y1, w: w.bbox.x1 - w.bbox.x0, h: w.bbox.y1 - w.bbox.y0 }));
      }
      result.push(toRows(items));
    }
  } finally { await worker?.terminate(); }
  return result;
}
// Group words into lines, then split each line into cells at wide gaps.
function toRows(items) {
  const lines = [];
  for (const t of [...items].sort((a, b) => a.y - b.y || a.x - b.x)) {
    const line = lines.at(-1);
    if (line && Math.abs(t.y - line.y) < Math.max(4, t.h * .6)) line.items.push(t); else lines.push({ y: t.y, items: [t] });
  }
  return lines.map(({ y, items }) => {
    items.sort((a, b) => a.x - b.x);
    const cells = [];
    for (const t of items) {
      const c = cells.at(-1), gap = c ? t.x - c.end : 0;
      if (c && gap < t.h * 1.2) { c.text += (gap > t.h * .12 ? ' ' : '') + t.str; c.end = t.x + t.w; }
      else cells.push({ x: t.x, end: t.x + t.w, text: t.str, h: t.h });
    }
    const h = Math.max(...items.map((t) => t.h));
    return { y, h, x: cells[0].x, cells };
  });
}
function columns(rows) {
  const cols = [];
  for (const c of rows.flatMap((r) => r.cells).sort((a, b) => a.x - b.x)) if (!cols.length || c.x - cols.at(-1) > Math.max(12, c.h * 1.5)) cols.push(c.x);
  return rows.map((r) => {
    const out = Array(Math.max(1, cols.length)).fill('');
    for (const c of r.cells) {
      let k = 0; while (k + 1 < cols.length && cols[k + 1] <= c.x + 1) k++;
      out[k] = out[k] ? out[k] + ' ' + c.text : c.text;
    }
    return out;
  });
}
// Turn the rows of one page into blocks: headings, paragraphs (wrapped lines joined) and tables.
function blocks(rows) {
  if (!rows.length) return [];
  const sizes = rows.map((r) => r.h).sort((a, b) => a - b), body = sizes[Math.floor(sizes.length / 2)] || 10;
  const out = [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (r.cells.length >= 2) { // a run of multi-cell rows is a table
      const run = [r];
      while (i + 1 < rows.length && rows[i + 1].cells.length >= 2) run.push(rows[++i]);
      if (run.length >= 2) { out.push({ type: 'table', rows: columns(run) }); continue; }
    }
    const text = r.cells.map((c) => c.text).join('    ');
    if (r.h > body * 1.3 && text.length < 120) { out.push({ type: 'heading', text, level: r.h > body * 1.8 ? 1 : 2 }); continue; }
    const prev = out.at(-1), prevRow = rows[i - 1];
    if (prev?.type === 'para' && prevRow && r.y - prevRow.y < r.h * 1.9 && !/[.:;!?।]$/.test(prev.text) && Math.abs(r.x - prev.x) < body * 3) prev.text += ' ' + text;
    else out.push({ type: 'para', text, x: r.x });
  }
  return out;
}
async function makeText(fmt, langs) {
  const doc = await readPages(langs);
  if (!doc.flat().length) throw new Error(T('No readable text found. Check the language and that the scan is clear.'));
  const line = (r) => r.cells.map((c) => c.text).join('    ');
  if (fmt === 'txt') return new Blob([doc.map((p) => p.map(line).join('\n')).join('\n\n')], { type: 'text/plain;charset=utf-8' });
  if (fmt === 'docx') {
    if (typeof docx === 'undefined') throw new Error('The Word writer is still loading. Try again in a moment.');
    const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, HeadingLevel } = docx;
    const sections = doc.map((p) => ({
      children: blocks(p).flatMap((b) => {
        if (b.type === 'heading') return [new Paragraph({ text: b.text, heading: b.level === 1 ? HeadingLevel.HEADING_1 : HeadingLevel.HEADING_2 })];
        if (b.type === 'para') return [new Paragraph({ children: [new TextRun(b.text)], spacing: { after: 120 } })];
        return [new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: b.rows.map((cells) => new TableRow({ children: cells.map((t) => new TableCell({ children: [new Paragraph(t)] })) })),
        }), new Paragraph('')];
      }),
    }));
    return Packer.toBlob(new Document({ sections }));
  }
  if (typeof writeXlsxFile === 'undefined') throw new Error('The Excel writer is still loading. Try again in a moment.');
  const sheets = doc.map((p) => {
    const data = columns(p).map((r) => r.map((value) => {
      const n = value.replace(/,/g, '');
      return /^-?\d+(\.\d+)?$/.test(n) && n.length < 15 ? { type: Number, value: Number(n) } : { type: String, value };
    }));
    return data.length ? data : [[{ type: String, value: '' }]];
  });
  return writeXlsxFile(sheets, { sheets: sheets.map((_, i) => 'Page ' + (i + 1)) });
}

/* ---------- Make button ---------- */
function progress(share, text) {
  $('#meter').hidden = false;
  $('#meterfill').style.width = Math.round(Math.min(1, Math.max(0, share)) * 100) + '%';
  if (text) $('#status').textContent = text;
}
function offer(link, blob, name) {
  if (link.href.startsWith('blob:')) URL.revokeObjectURL(link.href);
  link.href = URL.createObjectURL(blob); link.download = name;
  link.textContent = `${T('Download')} ${name} · ${fmtSize(blob.size)}`;
}
function gauge(size, limit, min) {
  const g = $('#gauge'); g.hidden = !limit; if (!limit) return;
  const max = Math.max(size, limit) * 1.1, fits = size <= limit && (!min || size >= min);
  g.classList.toggle('over-limit', !fits);
  $('#fill').style.width = (size / max * 100) + '%'; $('#mark').style.left = (limit / max * 100) + '%';
  $('#gaugetext').innerHTML = `<b>${T(fits ? '✓ Fits' : '✕ Does not fit')}</b> ${fmtSize(size)} · ${T('limit')} ${min ? $('#minimum').value + '–' : ''}${$('#limit').value} KB`;
}
$('#make').onclick = async () => {
  stale(); setBusy(true);
  const fmt = $('[name=fmt]:checked').value;
  const freeze = (on) => $$('#drop button, #drop input, .slip input, .slip button:not(#make)').forEach((e) => e.disabled = on);
  freeze(true);
  const started = performance.now();
  try {
    const name = safeName($('#docname').value, 'document');
    if (fmt === 'pdf') {
      const limit = (+$('#limit').value || 0) * KB, min = (+$('#minimum').value || 0) * MIN_KB;
      if (limit && min && min > limit) throw new Error(T('The minimum is bigger than the limit. Check the numbers.'));
      progress(.02, T('Building your PDF'));
      const o = opts();
      const r = await makePdf(limit, o);
      if (!r) throw new Error(T('This cannot fit the limit and stay readable. Remove some pages, turn on Black and white, or check the limit.'));
      offer($('#download'), new Blob([r.bytes], { type: 'application/pdf' }), name + '.pdf');
      gauge(r.bytes.length, limit, min);
      const notes = [];
      if (r.flattened) notes.push(T('Pages were saved as pictures, so text can no longer be selected.'));
      if (min && r.bytes.length < min) notes.push(T('It is smaller than your {min} KB minimum. Turn off Black and white, or add the pages at better quality.', { min: $('#minimum').value }));
      $('#status').textContent = T('Done.') + ' ' + notes.join(' ');
      const pdf = await pdfjs.getDocument({ data: r.bytes.slice() }).promise;
      const pv = await render({ src: { pdf }, index: 0, rot: 0 }, 90);
      $('#preview img').src = pv.toDataURL('image/jpeg', .85); $('#preview').hidden = false;
      pdf.destroy();
      if (target?.item.kind === 'doc' && (!limit || r.bytes.length <= limit) && (!min || r.bytes.length >= min)) markDone();
    } else {
      const blob = await makeText(fmt, $$('[name=lang]:checked').map((e) => e.value));
      offer($('#download'), blob, name + '.' + fmt);
      $('#status').textContent = T('Done. Compare it with the original before you use it.');
    }
    $('#result').hidden = false;
    $('#st2').className = 'done'; $('#st3').className = 'on';
    $('#download').focus();
    if (performance.now() - started > 4000) toast(T('Your file is ready'));
  } catch (e) {
    console.error(e);
    const known = e?.message && !/^(TypeError|RangeError)/.test(e.name) && e.message.length < 200;
    $('#status').textContent = known ? e.message : T('Could not make the file. Try fewer pages, or reload the page.');
  } finally { freeze(false); setBusy(false); $('#meter').hidden = true; draw(); }
};
$('#download').addEventListener('click', () => { $('#st3').className = 'done'; });

/* ---------- Document controls ---------- */
function chips() {
  const saved = store.get('presets', []);
  const all = [[100], [200], [300], [500], [1000], [2000], ...saved.map((p) => [p.kb, p.name])];
  $('#chips').replaceChildren(...all.map(([kb, name], i) => {
    const b = document.createElement('button');
    b.className = 'chip' + (name ? ' mine' : '');
    b.textContent = name ? `${name} · ${kb} KB` : kb < 1000 ? kb + ' KB' : kb / 1000 + ' MB';
    b.onclick = () => { $('#limit').value = kb; stale(); };
    if (name) {
      b.title = 'Right-click or long-press to delete';
      b.oncontextmenu = (e) => { e.preventDefault(); const list = store.get('presets', []); list.splice(i - 6, 1); store.set('presets', list); chips(); toast(T('Deleted “{name}”', { name })); };
    }
    return b;
  }));
}
$('#savepreset').onclick = () => {
  const kb = +$('#limit').value, name = $('#presetname').value.trim();
  if (!kb) { $('#limit').focus(); return toast(T('Enter a size limit first')); }
  if (!name) { $('#presetname').focus(); return toast(T('Give the limit a name')); }
  store.set('presets', [...store.get('presets', []).filter((p) => p.name !== name), { name: name.slice(0, 30), kb }]);
  $('#presetname').value = ''; chips(); toast(T('Saved “{name}”', { name }));
};
$('#limit').oninput = $('#minimum').oninput = stale;
['#gray', '#numbers', '#a4'].forEach((id) => $(id).onchange = stale);
function syncFormat() {
  const v = $('[name=fmt]:checked').value;
  $('#pdfopts').hidden = v !== 'pdf'; $('#ocropts').hidden = v === 'pdf'; stale();
}
$$('[name=fmt]').forEach((r) => r.onchange = syncFormat);
for (const id of ['#files', '#more', '#camera']) $(id).onchange = (e) => { addFiles([...e.target.files]); e.target.value = ''; };
$('#blankremove').onclick = () => {
  const ids = pages.filter((p) => p.blank && !blankDismissed.has(p.id)).map((p) => p.id);
  removePages(ids, ids.length > 1 ? T('Removed {n} blank pages', { n: ids.length }) : T('Removed 1 blank page'));
};
$('#blankkeep').onclick = () => { pages.forEach((p) => p.blank && blankDismissed.add(p.id)); draw(); };
$('#clear').onclick = () => {
  const before = pages.slice();
  pages = []; stale(); $('#status').textContent = ''; draw();
  toast(T('Cleared all pages'), () => { pages = before; draw(); });
};
function dropzone(el, fn) {
  let depth = 0;
  el.addEventListener('dragenter', (e) => { if (e.dataTransfer.types.includes('Files')) { depth++; el.classList.add('over'); } });
  el.addEventListener('dragover', (e) => { if (e.dataTransfer.types.includes('Files')) e.preventDefault(); });
  el.addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; el.classList.remove('over'); } });
  el.addEventListener('drop', (e) => { depth = 0; el.classList.remove('over'); if (e.dataTransfer.files.length) { e.preventDefault(); fn([...e.dataTransfer.files]); } });
}
dropzone($('#drop'), addFiles);
window.addEventListener('dragover', (e) => e.preventDefault());
window.addEventListener('drop', (e) => e.preventDefault());
// Paste a screenshot or copied file straight into the active tab.
window.addEventListener('paste', (e) => {
  const files = [...(e.clipboardData?.files || [])];
  if (!files.length) return;
  if (!$('#photo').hidden) loadPhoto(files[0]);
  else { if ($('#docs').hidden) showTab('docs'); addFiles(files); }
});

/* ================= Photo & signature ================= */
let photo = null, kind = 'photo';
const view = { z: 1, x: .5, y: .5, rot: 0, fit: false };

function setKind(k, applyDefaults = true) {
  kind = k;
  $$('#kinds input').forEach((i) => i.checked = i.value === k);
  const d = KINDS[k];
  if (applyDefaults && d) { $('#pw').value = d.w; $('#ph').value = d.h; $('#pmin').value = d.min; $('#pkb').value = d.max; $('#pname').value = k; }
  $('#pclean').checked = !!d?.clean;
  if (applyDefaults) { $('#pstamp').checked = false; syncStamp(); }
  drawPhoto();
}
function renderKinds() {
$('#kinds').querySelectorAll('label').forEach((l) => l.remove());
$('#kinds').append(...Object.entries(KINDS).map(([k, d]) => {
  const l = document.createElement('label');
  l.innerHTML = `<input type="radio" name="kind" value="${k}"><span></span>`;
  l.querySelector('input').checked = k === kind;
  $('span', l).textContent = T(d.label);
  $('input', l).onchange = () => { clearTarget(); setKind(k); };
  return l;
}));
}
renderKinds();
function syncStamp() {
  $('#stampfields').hidden = !$('#pstamp').checked;
  if ($('#pstamp').checked) {
    if (!$('#sname').value) $('#sname').value = store.get('name', '');
    if (!$('#sdate').value) $('#sdate').value = new Date().toISOString().slice(0, 10);
  }
}
$('#pstamp').onchange = () => { syncStamp(); drawPhoto(); };
$('#sname').oninput = () => { store.set('name', $('#sname').value); drawPhoto(); };

function size() {
  return [Math.min(4000, Math.max(20, Math.round(+$('#pw').value || 200))), Math.min(4000, Math.max(20, Math.round(+$('#ph').value || 230)))];
}
// Make paper white and ink dark, even when the photo of the paper has shadows or uneven light.
// The paper brightness is estimated per block (the brightest pixels in each block are paper),
// then each pixel is compared with the paper around it.
function cleanPaper(ctx, w, h) {
  const d = ctx.getImageData(0, 0, w, h), a = d.data, n = w * h, lum = new Float32Array(n);
  for (let i = 0, j = 0; j < n; i += 4, j++) lum[j] = a[i] * .299 + a[i + 1] * .587 + a[i + 2] * .114;
  const bs = Math.max(6, Math.round(Math.min(w, h) / 6)), bw = Math.ceil(w / bs), bh = Math.ceil(h / bs), bg = new Float32Array(bw * bh);
  for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) {
    const vals = [];
    for (let y = by * bs; y < Math.min(h, by * bs + bs); y += 2) for (let x = bx * bs; x < Math.min(w, bx * bs + bs); x += 2) vals.push(lum[y * w + x]);
    vals.sort((p, q) => p - q);
    bg[by * bw + bx] = Math.max(60, vals[Math.floor(vals.length * .9)] ?? 255);
  }
  const at = (x, y) => { // bilinear paper brightness
    const fx = Math.min(bw - 1, Math.max(0, x / bs - .5)), fy = Math.min(bh - 1, Math.max(0, y / bs - .5));
    const x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(bw - 1, x0 + 1), y1 = Math.min(bh - 1, y0 + 1), tx = fx - x0, ty = fy - y0;
    return (bg[y0 * bw + x0] * (1 - tx) + bg[y0 * bw + x1] * tx) * (1 - ty) + (bg[y1 * bw + x0] * (1 - tx) + bg[y1 * bw + x1] * tx) * ty;
  };
  for (let y = 0, j = 0; y < h; y++) for (let x = 0; x < w; x++, j++) {
    const i = j * 4, r = lum[j] / at(x, y);
    if (r > .86) { a[i] = a[i + 1] = a[i + 2] = 255; continue; }
    const k = Math.pow(Math.max(0, (r - .45) / .41), 1.3); // 0 = full ink, 1 = paper
    const sat = .85; // keep a little of the ink colour (blue or black)
    for (let c = 0; c < 3; c++) a[i + c] = Math.min(255, Math.max(0, ((a[i + c] - lum[j]) * sat + lum[j] * .35) * (1 - k) + 255 * k));
  }
  ctx.putImageData(d, 0, 0);
}
function brighten(ctx, w, h) {
  const d = ctx.getImageData(0, 0, w, h), a = d.data;
  let lo = 255, hi = 0;
  for (let i = 0; i < a.length; i += 16) { const l = (a[i] + a[i + 1] + a[i + 2]) / 3; lo = Math.min(lo, l); hi = Math.max(hi, l); }
  const span = Math.max(40, hi - lo);
  for (let i = 0; i < a.length; i += 4) for (let c = 0; c < 3; c++) a[i + c] = Math.min(255, Math.pow(Math.max(0, a[i + c] - lo) / span, .8) * 255);
  ctx.putImageData(d, 0, 0);
}
function stampBand(h) { return Math.max(18, Math.round(h * .16)); }
function drawStamp(ctx, w, h) {
  const band = stampBand(h), name = $('#sname').value.trim(), date = $('#sdate').value;
  const shown = date ? date.split('-').reverse().join('-') : '';
  ctx.fillStyle = '#fff'; ctx.fillRect(0, h - band, w, band);
  ctx.fillStyle = '#000'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const lines = [name.toUpperCase(), shown].filter(Boolean);
  let fs = Math.floor(band / (lines.length * 1.25 + .2));
  ctx.font = `600 ${fs}px system-ui, "Noto Sans", sans-serif`;
  while (fs > 6 && lines.some((t) => ctx.measureText(t).width > w * .94)) { fs--; ctx.font = `600 ${fs}px system-ui, "Noto Sans", sans-serif`; }
  lines.forEach((t, i) => ctx.fillText(t, w / 2, h - band + band * (i + .5) / lines.length + 1));
}
function drawPhoto() {
  $('#presult').hidden = true; $('#pstatus').textContent = '';
  if (!photo) return;
  const c = $('#pc'), [W, H] = size();
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  const stamp = $('#pstamp').checked, areaH = stamp ? H - stampBand(H) : H;
  const side = view.rot % 180 !== 0, iw = side ? photo.height : photo.width, ih = side ? photo.width : photo.height;
  const base = view.fit ? Math.min(W / iw, areaH / ih) : Math.max(W / iw, areaH / ih);
  const k = base * view.z, w = iw * k, h = ih * k;
  const cx = (W - w) * view.x + w / 2, cy = (areaH - h) * view.y + h / 2;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, areaH); ctx.clip();
  ctx.imageSmoothingQuality = 'high';
  ctx.translate(cx, cy); ctx.rotate(view.rot * Math.PI / 180);
  ctx.drawImage(photo, -(side ? h : w) / 2, -(side ? w : h) / 2, side ? h : w, side ? w : h);
  ctx.restore();
  if ($('#pbright').checked) brighten(ctx, W, areaH);
  if ($('#pclean').checked) cleanPaper(ctx, W, areaH);
  if (stamp) drawStamp(ctx, W, H);
  // Show the canvas at a comfortable size on screen, whatever its pixel size.
  const box = Math.min(420, ($('#pdrop').clientWidth || innerWidth) - 40), scale = Math.min(box / W, 380 / H, 4);
  c.style.width = Math.round(W * scale) + 'px'; c.style.height = Math.round(H * scale) + 'px';
}
async function loadPhoto(f) {
  if (!f) return;
  try { photo = await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch { $('#pstatus').textContent = T('That image could not be opened. Use a JPG or PNG. On iPhone, set Camera → Formats → Most Compatible, or share the photo as JPG.'); return; }
  Object.assign(view, { z: 1, x: .5, y: .5, rot: 0, fit: false }); $('#pz').value = 1; $('#pfit').textContent = T('Fit whole image');
  $('#stage').hidden = false; $('#pempty').hidden = true; $('#pmake').disabled = false; drawPhoto();
}
for (const id of ['#pfile', '#pfile2', '#pcamera']) $(id).onchange = (e) => { loadPhoto(e.target.files[0]); e.target.value = ''; };
dropzone($('#pdrop'), (f) => loadPhoto(f[0]));
for (const id of ['#pw', '#ph', '#pkb', '#pmin', '#sdate']) $(id).oninput = drawPhoto;
for (const id of ['#pclean', '#pbright']) $(id).onchange = drawPhoto;
$('#pz').oninput = () => { view.z = +$('#pz').value; drawPhoto(); };
$('#prot').onclick = () => { view.rot = (view.rot + 90) % 360; drawPhoto(); };
$('#pfit').onclick = () => { view.fit = !view.fit; $('#pfit').textContent = T(view.fit ? 'Fill the frame' : 'Fit whole image'); drawPhoto(); };
$('#preset').onclick = () => { Object.assign(view, { z: 1, x: .5, y: .5, rot: 0 }); $('#pz').value = 1; drawPhoto(); };
// Drag to move, wheel and pinch to zoom.
{
  const c = $('#pc'), pts = new Map();
  let last = null, pinch = null;
  c.addEventListener('pointerdown', (e) => { c.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; });
  c.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) {
      const [[ax, ay], [bx, by]] = [...pts.values()], dist = Math.hypot(ax - bx, ay - by);
      if (pinch) { view.z = Math.min(4, Math.max(1, view.z * dist / pinch)); $('#pz').value = view.z; drawPhoto(); }
      pinch = dist; return;
    }
    const r = c.getBoundingClientRect(), dx = (e.clientX - last[0]) / r.width, dy = (e.clientY - last[1]) / r.height;
    last = [e.clientX, e.clientY];
    const spare = Math.max(.15, view.z - (view.fit ? 0 : .7));
    view.x = Math.min(1, Math.max(0, view.x - dx / spare)); view.y = Math.min(1, Math.max(0, view.y - dy / spare));
    drawPhoto();
  });
  const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  c.addEventListener('wheel', (e) => { e.preventDefault(); view.z = Math.min(4, Math.max(1, view.z * (e.deltaY < 0 ? 1.08 : 1 / 1.08))); $('#pz').value = view.z; drawPhoto(); }, { passive: false });
  c.addEventListener('keydown', (e) => {
    const step = .03, map = { ArrowLeft: ['x', -step], ArrowRight: ['x', step], ArrowUp: ['y', -step], ArrowDown: ['y', step] };
    if (map[e.key]) { e.preventDefault(); const [k, d] = map[e.key]; view[k] = Math.min(1, Math.max(0, view[k] + d)); drawPhoto(); }
    if (e.key === '+' || e.key === '=') { view.z = Math.min(4, view.z * 1.1); $('#pz').value = view.z; drawPhoto(); }
    if (e.key === '-') { view.z = Math.max(1, view.z / 1.1); $('#pz').value = view.z; drawPhoto(); }
  });
  c.tabIndex = 0;
}
// Add JPEG comment segments so a file reaches a portal's minimum size. The picture is unchanged.
async function padJpeg(blob, minBytes) {
  const src = await bytesOf(blob);
  let need = minBytes - src.length;
  if (need <= 0) return blob;
  const parts = [src.subarray(0, 2)];
  while (need > 0) {
    const len = Math.min(65533, Math.max(16, need - 4));
    const seg = new Uint8Array(len + 4);
    seg[0] = 0xFF; seg[1] = 0xFE; seg[2] = (len + 2) >> 8; seg[3] = (len + 2) & 255;
    seg.fill(32, 4);
    parts.push(seg); need -= seg.length;
  }
  parts.push(src.subarray(2));
  return new Blob(parts, { type: 'image/jpeg' });
}
$('#pmake').onclick = async () => {
  drawPhoto();
  const c = $('#pc');
  const max = (+$('#pkb').value || 50) * KB, min = Math.min((+$('#pmin').value || 0) * MIN_KB + 256, max * .9);
  $('#pmake').disabled = true; $('#pstatus').textContent = T('Making your image');
  try {
    let lo = .2, hi = .96, best = await toBlob(c, hi);
    if (best.size > max) {
      best = null;
      for (let i = 0; i < 8; i++) {
        const q = (lo + hi) / 2, b = await toBlob(c, q);
        if (b.size <= max) { best = b; lo = q; } else hi = q;
      }
      if (!best) { const b = await toBlob(c, .12); if (b.size <= max) best = b; }
    }
    if (!best) { $('#pstatus').textContent = T('Too big for that limit even at low quality. Lower the width and height, or check the limit.'); return; }
    let padded = false;
    if (min && best.size < min) {
      const top = await toBlob(c, 1);
      best = top.size >= min && top.size <= max ? top : await padJpeg(top.size <= max ? top : best, min);
      padded = best.size > top.size || best.size > max;
    }
    const name = safeName($('#pname').value, kind) + '.jpg';
    offer($('#pdownload'), best, name);
    const ok = best.size <= max && (!min || best.size >= min);
    $('#pcheck').className = 'check ' + (ok ? 'ok' : 'bad');
    const range = +$('#pmin').value ? `${$('#pmin').value}–${$('#pkb').value}` : `${T('up to')} ${$('#pkb').value}`;
    $('#pcheck').innerHTML = `<b>${T(ok ? '✓ Ready to upload' : '✕ Check the limits')}</b><span>${c.width} × ${c.height} px · ${fmtSize(best.size)} · JPG</span><span>${T('Your limits: {range} KB', { range })}</span>`;
    $('#pstatus').textContent = padded ? T('The picture was small, so extra empty data was added to reach your minimum size. The picture itself is unchanged.') : '';
    $('#presult').hidden = false; $('#pnext').hidden = true;
    if (ok) markDone();
    $('#pdownload').focus();
  } finally { $('#pmake').disabled = false; }
};

/* ================= Install as an app, works offline ================= */
let installPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installPrompt = e; $('#install').hidden = false; });
$('#install').onclick = async () => { $('#install').hidden = true; await installPrompt?.prompt(); installPrompt = null; };
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});

/* ================= Language menu ================= */
function renderLangMenu() {
  const list = $('#langlist'), btn = $('#langbtn');
  $('#langname').textContent = LANGS.find((l) => l.code === getLang()).label;
  btn.setAttribute('aria-label', T('Language'));
  list.replaceChildren(...LANGS.map((l) => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.setAttribute('role', 'option'); b.lang = l.code; b.textContent = l.label;
    b.setAttribute('aria-selected', l.code === getLang());
    b.onclick = () => { closeLang(); applyLang(l.code); btn.focus(); };
    li.append(b); return li;
  }));
}
function openLang() { $('#langlist').hidden = false; $('#langbtn').setAttribute('aria-expanded', 'true'); $('#langlist button[aria-selected=true]')?.focus(); }
function closeLang() { $('#langlist').hidden = true; $('#langbtn').setAttribute('aria-expanded', 'false'); }
$('#langbtn').onclick = () => ($('#langlist').hidden ? openLang() : closeLang());
// Close on outside click, Escape, or when focus leaves the menu.
document.addEventListener('pointerdown', (e) => { if (!$('#langmenu').contains(e.target)) closeLang(); });
document.addEventListener('focusin', (e) => { if (!$('#langmenu').contains(e.target)) closeLang(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#langlist').hidden) { closeLang(); $('#langbtn').focus(); } });
function applyLang(code) {
  setLang(code);
  translatePage();
  renderLangMenu(); renderExams(); renderKit(); renderKinds(); chips(); draw();
  targetBanner($('#doctarget')); targetBanner($('#phototarget'));
  $('#pfit').textContent = T(view.fit ? 'Fill the frame' : 'Fit whole image');
}

/* ================= Background galaxy ================= */
// The kit follows the device's light or dark setting; tell the galaxy which one is active.
{
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const setTheme = () => { document.documentElement.dataset.theme = dark.matches ? 'dark' : 'light'; };
  setTheme(); dark.addEventListener?.('change', setTheme);
  const load = () => import('../galaxy.js').then((m) => m.startGalaxy($('#galaxy'))).catch(() => {});
  window.requestIdleCallback ? requestIdleCallback(load, { timeout: 1500 }) : setTimeout(load, 300);
}

/* ================= Start ================= */
translatePage();
renderLangMenu();
chips();
setKind('photo');
const params = new URLSearchParams(location.search);
chooseExam(params.get('exam') || store.get('exam', null), false);
renderExams();
const startTab = params.get('tab');
if (['kit', 'docs', 'photo'].includes(startTab)) showTab(startTab);
draw();
