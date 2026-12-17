/* Review notes — right-click anywhere on the site to leave a note on that spot.
 *
 * Storage: when the site runs as a claude.ai artifact, notes are kept in the artifact's shared database (`db`, collection
 * "notes"), so they survive reloads, devices and other reviewers. A copy is always kept in localStorage as well, and is the
 * only store when the db is not available (local dev, GitHub Pages). The notes panel exports everything to CSV (Excel-ready,
 * UTF-8 with BOM) and can import a CSV back.
 *
 * Shift + right-click opens the browser's own menu. Theme Options → "הערות בקליק ימני" turns the feature off.
 */
import { get } from './state.js';
import { ic } from './utils.js';
import { toast, refreshIcons } from './ui.js';

const LS = 'beyond-notes-v1';
const NAME = 'beyond-notes-author';
let notes = []; // [{ id, text, author, path, title, selector, ox, oy, px, py, snippet, device, status, createdAt }]
let db = null;
let unsub = null;

const on = () => get().config.notes !== 'off';
/* Eye toggle under the yellow tab: hide / show the pins on the page (remembered per browser). */
const HIDE = 'beyond-notes-pins-hidden';
const pinsHidden = () => localStorage.getItem(HIDE) === '1';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const path = () => (location.hash || '#/').split('?')[0];
const uid = () => `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
/* Deleted ids are remembered (tombstones) so a note deleted here is never shown or written back by a later db snapshot. */
const DEL = 'beyond-notes-deleted';
const loadDeleted = () => { try { return new Set(JSON.parse(localStorage.getItem(DEL) || '[]')); } catch { return new Set(); } };
const deleted = loadDeleted();
const saveDeleted = () => { try { localStorage.setItem(DEL, JSON.stringify([...deleted].slice(-500))); } catch { /* ignore */ } };
const loadLocal = () => { try { return JSON.parse(localStorage.getItem(LS) || '[]'); } catch { return []; } };
const saveLocal = () => { try { localStorage.setItem(LS, JSON.stringify(notes)); } catch { /* storage full / blocked */ } };
const sortNotes = () => notes.sort((a, b) => a.createdAt - b.createdAt);

/* ---------- element <-> selector ---------- */
function selectorOf(el) {
  const parts = [];
  for (let n = el; n && n.nodeType === 1 && n !== document.body; n = n.parentElement) {
    if (n.id && !/^\d/.test(n.id) && document.querySelectorAll(`#${CSS.escape(n.id)}`).length === 1) { parts.unshift(`#${CSS.escape(n.id)}`); break; }
    const p = n.parentElement;
    const i = p ? [...p.children].filter((c) => c.tagName === n.tagName).indexOf(n) + 1 : 1;
    parts.unshift(`${n.tagName.toLowerCase()}:nth-of-type(${i})`);
  }
  return parts.join(' > ');
}
const find = (sel) => { try { return sel ? document.querySelector(sel) : null; } catch { return null; } };

/* ---------- storage ---------- */
/* Shared notes outside claude.ai (GitHub Pages, local): Firebase project "beyond" (Firestore, collection `notes`), wrapped
 * in the same small interface as the artifact db. Firestore rules allow only the `notes` collection and these fields. */
const FIREBASE = {
  apiKey: 'AIzaSyB9J865jtggZVFQfKzNwA59tV1EqKssI_g',
  authDomain: 'beyond-f4e36.firebaseapp.com',
  projectId: 'beyond-f4e36',
  storageBucket: 'beyond-f4e36.firebasestorage.app',
  messagingSenderId: '1057357300788',
  appId: '1:1057357300788:web:8eac257fab65295d09b661',
};
const FIELDS = ['id', 'text', 'author', 'scope', 'status', 'path', 'title', 'selector', 'ox', 'oy', 'px', 'py', 'snippet', 'device', 'ctx', 'ctxTitle', 'general', 'createdAt', 'editedAt', 'version'];
// The site version (V1 / V2 floating switch) the note was written on. Firestore rules must list 'version'; until they do, the note is saved without it.
const siteVersion = () => { const b = document.querySelector('[data-version-toggle]'); return b && !b.hidden && b.textContent.trim() === 'V2' ? 'V2' : 'V1'; };
const verTag = (n) => (n.version ? ` · <span class="note-tag">${n.version}</span>` : '');
const cleanForFirestore = (d) => Object.fromEntries(FIELDS.filter((k) => d[k] !== undefined && d[k] !== null).map((k) => [k, d[k]]));
async function firebaseDb() {
  const [{ initializeApp }, fs] = await Promise.all([import('firebase/app'), import('firebase/firestore')]);
  const store = fs.getFirestore(initializeApp(FIREBASE));
  return {
    shared: 'firebase',
    collection: (name) => ({ onSnapshot: (cb, err) => fs.onSnapshot(fs.collection(store, name), { includeMetadataChanges: false }, cb, err) }),
    doc: (path) => ({ set: (d) => fs.setDoc(fs.doc(store, path), cleanForFirestore(d)).catch((err) => { if (d.version === undefined) throw err; const { version: _v, ...rest } = d; return fs.setDoc(fs.doc(store, path), cleanForFirestore(rest)); }), delete: () => fs.deleteDoc(fs.doc(store, path)) }),
  };
}
async function connectDb() {
  try {
    // claude.ai artifact → its own shared db; anywhere else (GitHub Pages) → Firebase
    db = window.claude?.use ? await window.claude.use('db') : await firebaseDb();
    if (!db) return;
    unsub = db.collection('notes').onSnapshot((snap) => {
      if (snap.metadata?.fromCache && !snap.docs.length) return; // nothing known yet — keep the local copy
      const remote = snap.docs.map((d) => ({ ...d.data(), id: d.id })).filter((n) => !deleted.has(n.id));
      // a remote copy of a note deleted here (e.g. a snapshot that was already on its way) is deleted again, never restored
      snap.docs.filter((d) => deleted.has(d.id)).forEach((d) => db.doc(`notes/${d.id}`).delete().catch(() => {}));
      const ids = new Set(remote.map((n) => n.id));
      // only notes written here that never reached the db (offline / before it answered) are pushed up. A note that was
      // in the db and is gone from it now was deleted elsewhere, so it is dropped here too.
      const pending = notes.filter((n) => n.pending && !ids.has(n.id));
      pending.forEach((n) => { const { pending: _p, ...clean } = n; db.doc(`notes/${n.id}`).set(clean).then(() => { n.pending = false; saveLocal(); }).catch(() => {}); });
      notes = [...remote, ...pending];
      sortNotes(); saveLocal(); renderPins(); renderPanel();
    }, () => { /* keep working from localStorage */ });
  } catch { db = null; }
}
async function put(n) {
  if (deleted.has(n.id)) return;
  n = { ...n, pending: !db || n.pending };
  const i = notes.findIndex((x) => x.id === n.id);
  if (i > -1) notes[i] = n; else notes.push(n);
  sortNotes(); saveLocal(); renderPins(); renderPanel();
  if (db) {
    const { pending: _p, ...clean } = n;
    await db.doc(`notes/${n.id}`).set(clean)
      .then(() => { const x = notes.find((y) => y.id === n.id); if (x) { x.pending = false; saveLocal(); } })
      .catch(() => { const x = notes.find((y) => y.id === n.id); if (x) { x.pending = true; saveLocal(); } toast('ההערה נשמרה במכשיר בלבד — השמירה המשותפת נכשלה', { icon: 'triangle-alert' }); });
  }
}
async function remove(id) {
  deleted.add(id); saveDeleted();
  notes = notes.filter((x) => x.id !== id);
  saveLocal(); renderPins(); renderPanel();
  if (db) await db.doc(`notes/${id}`).delete().catch(() => toast('המחיקה מהמאגר המשותף נכשלה', { icon: 'triangle-alert' }));
}

/* Two-step delete: the first press turns the button into "למחוק? לחיצה נוספת" for 4 s. window.confirm() can't be used —
   the claude.ai artifact frame blocks dialogs, so confirm() returns false at once and nothing was ever deleted. */
function armDelete(btn, run) {
  if (btn.dataset.armed) { run(); return; }
  btn.dataset.armed = '1';
  const label = btn.textContent;
  btn.textContent = 'למחוק? לחיצה נוספת';
  btn.classList.add('text-danger', 'font-bold');
  setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.textContent = label; btn.classList.remove('font-bold'); } }, 4000);
}

/* Where a note sits: the element under the point plus the point's offset inside it (and a page fallback). */
function anchorAt(x, y, target) {
  const r = target.getBoundingClientRect();
  return {
    selector: selectorOf(target),
    ox: r.width ? +((x - r.left) / r.width).toFixed(4) : 0, oy: r.height ? +((y - r.top) / r.height).toFixed(4) : 0,
    px: +((x + scrollX) / document.documentElement.scrollWidth).toFixed(4), py: Math.round(y + scrollY),
    snippet: (target.innerText || target.getAttribute('aria-label') || target.alt || '').trim().replace(/\s+/g, ' ').slice(0, 80),
  };
}
/* Popups: a note made inside an open dialog (#modal-root) belongs to that popup — `ctx` = "modal:<id>" (from the dialog's
   aria-labelledby "<id>-title"), shown on the popup whenever it is open, from any page. */
/* The same goes for menus that open over the page (mega menu, categories dropdown, user menu, popovers): "layer:<id>". */
const LAYERS = '#modal-root [role="dialog"], #mega-menu, #cat-menu, #user-menu, [data-popover][id]';
const LAYER_NAMES = { 'mega-menu': 'מגה מניו · קטגוריות', 'cat-menu': 'תפריט קטגוריות', 'user-menu': 'תפריט החשבון' };
const dialogCtx = (dlg) => {
  if (!dlg) return null;
  if (dlg.matches('#modal-root [role="dialog"]')) { const id = (dlg.getAttribute('aria-labelledby') || '').replace(/-title$/, ''); return id ? `modal:${id}` : null; }
  return dlg.id ? `layer:${dlg.id}` : null;
};
const isOpen = (el) => !el.hidden && !el.classList.contains('hidden') && el.getClientRects().length > 0;
const openLayers = () => [...document.querySelectorAll(LAYERS)].filter(isOpen);
function ctxOf(target) {
  const dlg = target.closest?.(LAYERS);
  if (!dlg) return { ctx: null, ctxTitle: null };
  const title = dlg.matches('#modal-root [role="dialog"]') ? (dlg.querySelector('h2')?.textContent || 'פופאפ') : (LAYER_NAMES[dlg.id] || dlg.getAttribute('aria-label') || 'תפריט');
  return { ctx: dialogCtx(dlg), ctxTitle: title.trim() };
}
const ctxLabel = (n) => (n.ctx?.startsWith('layer:') ? n.ctxTitle : `פופאפ · ${n.ctxTitle || ''}`);

/* Which layout a note is for (required when saving): desktop ≥ 1024px, mobile below. */
const SCOPES = [['desktop', 'דסקטופ'], ['mobile', 'ניידים'], ['both', 'גם וגם']];
const scopeLabel = (s) => (SCOPES.find(([k]) => k === s) || SCOPES[2])[1];
const viewNow = () => (innerWidth >= 1024 ? 'desktop' : 'mobile');
const showsHere = (n) => !n.scope || n.scope === 'both' || n.scope === viewNow();

/* ---------- compose popup ---------- */
function closeCompose() { document.getElementById('note-compose')?.remove(); }
function openCompose({ x, y, target, edit, general }) {
  closeCompose();
  // general: a note written in the notes panel, not tied to a place on the site (no pin, no desktop / mobile choice)
  general = general || edit?.general;
  // edit: an existing note — same form, filled in; keeps its place, page and status
  const draft = edit || (general ? { general: true, path: '#general', title: 'הערה כללית', device: innerWidth < 768 ? 'מובייל' : innerWidth < 1024 ? 'טאבלט' : 'דסקטופ' } : null) || {
    path: path(), title: document.title.replace(/ · Beyond$/, ''), ...anchorAt(x, y, target), ...ctxOf(target),
    device: innerWidth < 768 ? 'מובייל' : innerWidth < 1024 ? 'טאבלט' : 'דסקטופ',
  };
  const box = document.createElement('div');
  box.id = 'note-compose';
  box.className = 'note-pop';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'הוספת הערה');
  box.innerHTML = `
    <p class="mb-2 flex items-center gap-2 text-sm font-bold">${ic(edit ? 'message-square-text' : 'message-square-plus', 'size-4 text-primary')}${edit ? 'עריכת הערה' : 'הערה חדשה'}</p>
    <textarea class="input min-h-24 text-sm" placeholder="${general ? 'הערה כללית על האתר' : 'מה צריך לשנות כאן?'}" data-note-text>${edit ? esc(edit.text) : ''}</textarea>
    <input class="input mt-2 text-sm" placeholder="השם שלך (לא חובה)" value="${esc(edit ? edit.author || '' : localStorage.getItem(NAME) || '')}" data-note-author>
    <fieldset class="mt-3" ${general ? 'hidden' : ''}>
      <legend class="mb-1.5 text-xs font-bold">ההערה עבור <span class="text-danger">*</span></legend>
      <div class="flex flex-wrap gap-2" data-note-scope>
        ${SCOPES.map(([k, l]) => `<label class="note-scope"><input type="checkbox" class="check" value="${k}" data-note-scope-opt ${edit?.scope === k ? 'checked' : ''}>${l}</label>`).join('')}
      </div>
      <p class="mt-1 hidden text-xs text-danger" data-note-scope-err>יש לבחור עבור איזו תצוגה ההערה</p>
    </fieldset>
    <div class="mt-3 flex items-center justify-between gap-2">
      <span class="truncate text-xs text-ink-3">${draft.ctx ? esc(ctxLabel(draft)) : esc(draft.title)}</span>
      <span class="flex gap-2"><button type="button" class="btn btn-ghost btn-sm" data-note-cancel>ביטול</button><button type="button" class="btn btn-primary btn-sm" data-note-save>שמירה</button></span>
    </div>`;
  document.body.append(box);
  refreshIcons(box);
  const w = box.offsetWidth, h = box.offsetHeight;
  box.style.left = `${Math.min(Math.max(8, x - w / 2), innerWidth - w - 8)}px`;
  box.style.top = `${y + h + 16 > innerHeight ? Math.max(8, y - h - 12) : y + 12}px`;
  const ta = box.querySelector('[data-note-text]');
  ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
  // one choice only: ticking one box clears the others ("גם וגם" is its own option)
  const opts = [...box.querySelectorAll('[data-note-scope-opt]')];
  opts.forEach((o) => o.addEventListener('change', () => { if (o.checked) opts.forEach((x) => { if (x !== o) x.checked = false; }); box.querySelector('[data-note-scope-err]').classList.add('hidden'); }));
  const save = () => {
    const text = ta.value.trim();
    if (!text) { ta.focus(); return; }
    const scope = general ? 'both' : opts.find((o) => o.checked)?.value;
    if (scope && !general) localStorage.setItem(HIDE, '0');
    if (!scope) { box.querySelector('[data-note-scope-err]').classList.remove('hidden'); opts[0].focus(); return; }
    const author = box.querySelector('[data-note-author]').value.trim();
    if (edit) { put({ ...edit, text, author, scope, editedAt: Date.now() }); closeCompose(); toast('ההערה עודכנה'); return; }
    localStorage.setItem(NAME, author);
    put({ ...draft, id: uid(), text, author, scope, version: siteVersion(), status: 'open', createdAt: Date.now() });
    closeCompose();
    if (general) renderPanel();
    toast(db ? 'ההערה נשמרה' : 'ההערה נשמרה בדפדפן הזה · אפשר לייצא ל־CSV מחלון ההערות');
  };
  box.querySelector('[data-note-save]').addEventListener('click', save);
  box.querySelector('[data-note-cancel]').addEventListener('click', closeCompose);
  box.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') { ev.stopPropagation(); closeCompose(); }
    if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) save();
  });
}

/* ---------- pins on the current page ---------- */
function pinPos(n) {
  const el = find(n.selector);
  if (el && el.getClientRects().length) {
    const r = el.getBoundingClientRect();
    return { left: r.left + scrollX + r.width * n.ox, top: r.top + scrollY + r.height * n.oy };
  }
  return { left: n.px * document.documentElement.scrollWidth, top: n.py };
}
const pinHtml = (n, i, p) => `<button type="button" class="note-pin ${n.status === 'done' ? 'is-done' : ''}" style="left:${p.left}px;top:${p.top}px" data-note-pin="${esc(n.id)}" aria-label="הערה ${i + 1}: ${esc(n.text.slice(0, 60))}">${i + 1}</button>`;
export function renderPins() {
  document.getElementById('note-pins')?.remove();
  document.querySelectorAll('.note-pins-layer').forEach((l) => l.remove());
  if (!on() || pinsHidden()) return;
  const all = notes.map((n, i) => ({ n, i }));
  const here = all.filter(({ n }) => !n.ctx && n.path === path() && showsHere(n));
  if (here.length) {
    const layer = document.createElement('div');
    layer.id = 'note-pins';
    layer.innerHTML = here.map(({ n, i }) => pinHtml(n, i, pinPos(n))).join('');
    document.body.append(layer);
  }
  // popup / menu notes: drawn inside each open dialog or menu, above its content, at the element's spot (re-drawn on scroll / resize)
  for (const dlg of openLayers()) {
  const ctx = dialogCtx(dlg);
  const inPopup = ctx ? all.filter(({ n }) => n.ctx === ctx && showsHere(n)) : [];
  if (inPopup.length) {
    if (getComputedStyle(dlg).position === 'static') dlg.style.position = 'relative';
    const box = dlg.getBoundingClientRect();
    const layer = document.createElement('div');
    layer.className = 'note-pins-layer';
    if (dlg.matches('#modal-root [role="dialog"]')) layer.id = 'note-pins-modal';
    // a popup can change its content (e.g. כניסה / הרשמה tabs): a note whose element is not shown right now waits for it
    layer.innerHTML = inPopup.map(({ n, i }) => {
      const el = find(n.selector); if (!el || !el.getClientRects().length) return '';
      const r = el.getBoundingClientRect();
      return pinHtml(n, i, { left: r.left - box.left + r.width * n.ox, top: r.top - box.top + r.height * n.oy });
    }).join('');
    dlg.append(layer);
  }
  }
}
function openPin(id, btn) {
  closeCompose();
  const n = notes.find((x) => x.id === id);
  if (!n) return;
  const box = document.createElement('div');
  box.id = 'note-compose';
  box.className = 'note-pop';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'הערה');
  box.innerHTML = `
    <p class="whitespace-pre-wrap text-sm">${esc(n.text)}</p>
    <p class="mt-2 text-xs text-ink-3">${esc(n.author || 'ללא שם')} · ${new Date(n.createdAt).toLocaleString('he-IL')}${n.editedAt ? ' · נערכה' : ''} · ${scopeLabel(n.scope)}${n.version ? ` · ${n.version}` : ''}</p>
    <p class="mt-1 text-xs text-ink-3">אפשר לגרור את המספר למקום אחר</p>
    <div class="mt-3 flex justify-end gap-2">
      <button type="button" class="btn btn-ghost btn-sm" data-note-del>מחיקה</button>
      <button type="button" class="btn btn-ghost btn-sm" data-note-edit>עריכה</button>
      <button type="button" class="btn btn-secondary btn-sm" data-note-toggle>${n.status === 'done' ? 'פתיחה מחדש' : 'סימון כטופל'}</button>
    </div>`;
  document.body.append(box);
  const r = btn.getBoundingClientRect(); const w = box.offsetWidth;
  box.style.left = `${Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8)}px`;
  box.style.top = `${r.bottom + box.offsetHeight + 12 > innerHeight ? Math.max(8, r.top - box.offsetHeight - 8) : r.bottom + 8}px`;
  box.querySelector('[data-note-del]').addEventListener('click', (ev) => armDelete(ev.currentTarget, () => { remove(n.id); closeCompose(); }));
  box.querySelector('[data-note-edit]').addEventListener('click', () => openCompose({ x: r.left + r.width / 2, y: r.bottom, edit: n }));
  box.querySelector('[data-note-toggle]').addEventListener('click', () => { put({ ...n, status: n.status === 'done' ? 'open' : 'done' }); closeCompose(); });
  box.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') closeCompose(); });
  box.querySelector('button').focus();
}

/* ---------- panel: all notes, CSV export / import ---------- */
const COLS = [['id', 'מזהה'], ['status', 'סטטוס'], ['text', 'הערה'], ['author', 'כותב'], ['title', 'עמוד'], ['path', 'כתובת'], ['scope', 'עבור'], ['version', 'גרסה'], ['ctxTitle', 'פופאפ'], ['ctx', 'ctx'], ['device', 'מכשיר'], ['snippet', 'טקסט באזור'], ['createdAt', 'תאריך'], ['selector', 'selector'], ['ox', 'ox'], ['oy', 'oy'], ['px', 'px'], ['py', 'py']];
const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
function toCsv() {
  const rows = notes.map((n) => COLS.map(([k]) => (k === 'createdAt' ? new Date(n.createdAt).toISOString() : k === 'status' ? (n.status === 'done' ? 'טופל' : 'פתוח') : k === 'scope' ? scopeLabel(n.scope) : n[k])).map(csvCell).join(','));
  return '﻿' + [COLS.map(([, h]) => csvCell(h)).join(','), ...rows].join('\r\n');
}
function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  text = text.replace(/^﻿/, '');
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i += 1; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i += 1; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  const keys = head.map((h) => (COLS.find(([, l]) => l === h) || COLS.find(([k]) => k === h) || [h])[0]);
  return body.filter((r) => r.some(Boolean)).map((r) => {
    const o = Object.fromEntries(keys.map((k, i) => [k, r[i] ?? '']));
    if (!o.ctx) { o.ctx = null; o.ctxTitle = null; }
    const sc = { 'דסקטופ': 'desktop', 'ניידים': 'mobile', 'גם וגם': 'both' }[o.scope] || o.scope || 'both';
    return { ...o, scope: ['desktop', 'mobile', 'both'].includes(sc) ? sc : 'both', status: o.status === 'טופל' || o.status === 'done' ? 'done' : 'open', createdAt: Date.parse(o.createdAt) || Date.now(),
      ox: +o.ox || 0, oy: +o.oy || 0, px: +o.px || 0, py: +o.py || 0, id: o.id || uid() };
  });
}
async function exportCsv() {
  const name = `beyond-notes-${new Date().toISOString().slice(0, 10)}.csv`;
  const data = toCsv();
  try {
    const dl = window.claude?.use ? await window.claude.use('downloads') : null;
    if (dl) { await dl.save({ filename: name, data }); return; }
  } catch { /* fall back to a plain link */ }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], { type: 'text/csv;charset=utf-8' }));
  a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

const noteItem = (n, i) => `
            <li class="rounded-md border border-line p-3 text-sm ${n.status === 'done' ? 'opacity-60' : ''}">
              <div class="flex items-start gap-2">${n.general ? `<span class="note-pin note-pin--static note-pin--general ${n.status === 'done' ? 'is-done' : ''}" aria-hidden="true">${i + 1}</span>` : `<button type="button" class="note-pin note-pin--static note-pin--locate ${n.status === 'done' ? 'is-done' : ''}" data-notes-locate="${esc(n.id)}" aria-label="הצגת הערה ${i + 1} באתר" title="מעבר להערה באתר">${i + 1}</button>`}
                <p class="min-w-0 flex-1 whitespace-pre-wrap ${n.status === 'done' ? 'line-through' : ''}">${esc(n.text)}</p></div>
              <p class="mt-1 text-xs text-ink-3">${esc(n.author || 'ללא שם')} · ${new Date(n.createdAt).toLocaleDateString('he-IL')}${verTag(n)}${n.general ? '' : ` · <span class="note-tag">${scopeLabel(n.scope)}</span>${showsHere(n) ? '' : ' · לא מוצגת בתצוגה הזו'}`}</p>
              <div class="mt-2 flex gap-3 text-xs">
                <button type="button" class="btn-link" data-notes-toggle="${esc(n.id)}">${n.status === 'done' ? 'פתיחה מחדש' : 'סימון כטופל'}</button>
                <button type="button" class="btn-link" data-notes-edit="${esc(n.id)}">עריכה</button>
                <button type="button" class="btn-link text-danger" data-notes-del="${esc(n.id)}">מחיקה</button>
              </div>
            </li>`;
function panelHtml() {
  const groups = {};
  const general = notes.map((n, i) => ({ n, i })).filter(({ n }) => n.general);
  notes.forEach((n, i) => { if (n.general) return; const k = n.ctx || n.path; (groups[k] ||= { title: n.ctx ? ctxLabel(n) : n.title, popup: !!n.ctx, items: [] }).items.push({ n, i }); });
  const open = notes.filter((n) => n.status !== 'done').length;
  return `
    <div class="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
      <h2 class="h3">הערות (${notes.length}${open !== notes.length ? ` · ${open} פתוחות` : ''})</h2>
      <div class="flex items-center gap-1">
        <button type="button" class="notes-eye-btn" data-notes-eye aria-pressed="${pinsHidden()}" title="${pinsHidden() ? 'הצגת הבועות על העמוד' : 'הסתרת הבועות מהעמוד'}">${ic(pinsHidden() ? 'eye' : 'eye-off', 'size-4')}${pinsHidden() ? 'חשוף' : 'הסתר'}</button>
        <button type="button" class="icon-btn" data-notes-close aria-label="סגירה">${ic('x')}</button>
      </div>
    </div>
    <div class="flex flex-wrap gap-2 border-b border-line px-5 py-3">
      <button type="button" class="btn btn-secondary btn-sm" data-notes-export ${notes.length ? '' : 'disabled'}>${ic('download', 'size-4')}ייצוא ל־CSV</button>
      <label class="btn btn-ghost btn-sm cursor-pointer">${ic('upload', 'size-4')}ייבוא CSV<input type="file" accept=".csv,text/csv" class="sr-only" data-notes-import></label>
    </div>
    <p class="px-5 pt-3 text-xs text-ink-3">קליק ימני על כל אזור באתר מוסיף הערה (Shift + קליק ימני — התפריט הרגיל). ${db ? 'ההערות נשמרות במאגר המשותף של הפרוטוטייפ.' : 'ההערות נשמרות בדפדפן הזה — כדאי לייצא ל־CSV.'}</p>
    <div class="flex-1 overflow-y-auto px-5 py-3">
      <section class="notes-general mb-5" aria-labelledby="notes-general-h">
        <div class="mb-2 flex items-center justify-between gap-2">
          <h3 id="notes-general-h" class="text-sm font-bold">${ic('notebook-pen', 'size-4 text-primary')}הערות כלליות <span class="font-normal text-ink-3">(${general.length})</span></h3>
          <button type="button" class="btn btn-secondary btn-sm" data-notes-general-add>${ic('plus', 'size-4')}הערה כללית</button>
        </div>
        ${general.length ? `<ul class="space-y-2">${general.map(({ n, i }) => noteItem(n, i)).join('')}</ul>` : '<p class="text-xs text-ink-3">הערות שלא קשורות למקום מסוים באתר. הן לא מוצגות כבועות על העמודים.</p>'}
      </section>
      <h3 class="mb-2 flex items-center gap-1.5 text-sm font-bold">${ic('message-square-text', 'size-4 text-primary')}הערות על אזורים באתר <span class="font-normal text-ink-3">(${notes.length - general.length})</span></h3>
      ${notes.length - general.length ? Object.entries(groups).map(([p, g]) => `
        <section class="mb-4">
          ${g.popup ? `<p class="mb-2 flex items-center gap-1.5 text-sm font-bold text-primary">${ic('app-window', 'size-4')}${esc(g.title)}</p>` : `<a href="${esc(p)}" class="mb-2 block text-sm font-bold text-primary hover:underline" data-notes-go>${esc(g.title || p)}</a>`}
          <ul class="space-y-2">${g.items.map(({ n, i }) => noteItem(n, i)).join('')}</ul>
        </section>`).join('') : '<p class="py-6 text-center text-sm text-ink-3">עדיין אין הערות על האתר. קליק ימני על כל אזור באתר כדי להוסיף.</p>'}
    </div>`;
}
/* Panel → click a note's number: go to its page, open its popup / menu if it lives in one, scroll its pin into view and open it. */
const wait = (ms) => new Promise((res) => setTimeout(res, ms));
async function locateNote(id) {
  const n = notes.find((x) => x.id === id); if (!n) return;
  openPanel(false); closeCompose();
  if (pinsHidden()) { localStorage.setItem(HIDE, '0'); renderPanel(); }
  if (!showsHere(n)) { toast(`ההערה מיועדת ל${n.scope === 'mobile' ? 'ניידים' : 'דסקטופ'} בלבד · שנו את רוחב החלון כדי לראות אותה`); }
  if (path() !== n.path) { location.hash = n.path; await wait(900); }
  if (n.ctx === 'layer:mega-menu') { document.querySelector('[data-cat-toggle]')?.click(); await wait(900); }
  else if (n.ctx === 'layer:user-menu') { document.querySelector('[data-user-menu] button')?.click(); await wait(500); }
  else if (n.ctx === 'modal:auth') { [...document.querySelectorAll('[data-action=login]')].find((b) => b.getClientRects().length)?.click(); await wait(700); }
  else if (n.ctx) { toast(`ההערה נמצאת ב${ctxLabel(n)} · פתחו אותו כדי לראות אותה`); return; }
  if (!showsHere(n)) return;
  renderPins();
  const pin = document.querySelector(`[data-note-pin="${CSS.escape(id)}"]`);
  if (!pin) { toast('המקום של ההערה לא נמצא בעמוד הזה'); return; }
  pin.scrollIntoView({ block: 'center', behavior: 'smooth' });
  await wait(550);
  const again = document.querySelector(`[data-note-pin="${CSS.escape(id)}"]`) || pin;
  again.classList.add('is-flash'); setTimeout(() => again.classList.remove('is-flash'), 2400);
  openPin(id, again);
}
function renderPanel() {
  const p = document.getElementById('notes-panel');
  if (p && !p.hidden) { p.querySelector('.notes-panel__body').innerHTML = panelHtml(); refreshIcons(p); }
  const b = document.querySelector('[data-notes-count]');
  if (b) b.textContent = notes.filter((n) => n.status !== 'done').length || '';
  const fab = document.getElementById('notes-fab');
  if (fab) fab.hidden = !on();
}
function openPanel(show) {
  const p = document.getElementById('notes-panel');
  p.hidden = !show;
  document.getElementById('notes-fab').setAttribute('aria-expanded', String(show));
  if (show) { renderPanel(); p.querySelector('[data-notes-close]')?.focus(); }
}

/* ---------- boot ---------- */
export function initNotes() {
  notes = loadLocal(); sortNotes();
  document.body.insertAdjacentHTML('beforeend', `
    <div class="notes-dock"><button type="button" id="notes-fab" class="notes-fab" aria-label="הערות" aria-expanded="false" aria-controls="notes-panel">${ic('message-square-text', 'size-5')}<span data-notes-count class="notes-fab__count empty:hidden"></span></button></div>
    <div id="notes-panel" class="notes-panel" hidden><div class="notes-panel__backdrop" data-notes-close></div><aside class="notes-panel__body" role="dialog" aria-label="הערות"></aside></div>`);
  refreshIcons(document.getElementById('notes-fab'));

  document.addEventListener('contextmenu', (ev) => {
    if (!on() || ev.shiftKey) return;
    if (ev.target.closest('#note-compose, #notes-panel, .theme-panel, #notes-fab, .note-pin')) return;
    ev.preventDefault();
    openCompose({ x: ev.clientX, y: ev.clientY, target: ev.target });
  });
  let drag = null, justDragged = false;
  document.addEventListener('pointerdown', (ev) => {
    const pin = ev.target.closest('[data-note-pin]');
    if (!pin || ev.button !== 0) return;
    drag = { pin, id: pin.dataset.notePin, sx: ev.clientX, sy: ev.clientY, ox: parseFloat(pin.style.left), oy: parseFloat(pin.style.top), moved: false };
    pin.setPointerCapture?.(ev.pointerId);
  });
  document.addEventListener('pointermove', (ev) => {
    if (!drag) return;
    const dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
    if (!drag.moved && Math.hypot(dx, dy) < 4) return;
    if (!drag.moved) { drag.moved = true; closeCompose(); drag.pin.classList.add('is-dragging'); }
    drag.pin.style.left = `${drag.ox + dx}px`; drag.pin.style.top = `${drag.oy + dy}px`;
    ev.preventDefault();
  });
  document.addEventListener('pointerup', (ev) => {
    if (!drag) return;
    const d = drag; drag = null;
    if (!d.moved) return;
    justDragged = true; setTimeout(() => { justDragged = false; }, 0);
    d.pin.classList.remove('is-dragging');
    // the element under the drop point, looking through the pins layer
    const layers = [document.getElementById('note-pins'), ...document.querySelectorAll('.note-pins-layer')].filter(Boolean);
    layers.forEach((l) => { l.style.display = 'none'; });
    const target = document.elementFromPoint(ev.clientX, ev.clientY) || document.body;
    layers.forEach((l) => { l.style.display = ''; });
    const n = notes.find((x) => x.id === d.id);
    if (n) { put({ ...n, ...anchorAt(ev.clientX, ev.clientY, target) }); toast('מיקום ההערה עודכן'); }
  });
  document.addEventListener('click', (ev) => {
    const pin = ev.target.closest('[data-note-pin]');
    if (pin) { ev.preventDefault(); if (!justDragged) openPin(pin.dataset.notePin, pin); return; }
    if (ev.target.closest('[data-notes-eye]')) {
      localStorage.setItem(HIDE, pinsHidden() ? '0' : '1');
      closeCompose(); renderPins(); renderPanel();
      toast(pinsHidden() ? 'הבועות הוסתרו · ההערות שמורות' : 'הבועות מוצגות');
      return;
    }
    if (ev.target.closest('#notes-fab')) { openPanel(document.getElementById('notes-panel').hidden); return; }
    if (ev.target.closest('[data-notes-close]')) { openPanel(false); return; }
    if (ev.target.closest('[data-notes-go]')) { openPanel(false); return; }
    const gAdd = ev.target.closest('[data-notes-general-add]');
    if (gAdd) { const r = gAdd.getBoundingClientRect(); openCompose({ x: r.left + r.width / 2, y: r.bottom, general: true }); return; }
    const loc = ev.target.closest('[data-notes-locate]');
    if (loc) { locateNote(loc.dataset.notesLocate); return; }
    if (ev.target.closest('[data-notes-export]')) { exportCsv(); return; }
    const t = ev.target.closest('[data-notes-toggle]');
    if (t) { const n = notes.find((x) => x.id === t.dataset.notesToggle); if (n) put({ ...n, status: n.status === 'done' ? 'open' : 'done' }); return; }
    const ed = ev.target.closest('[data-notes-edit]');
    if (ed) { const n = notes.find((x) => x.id === ed.dataset.notesEdit); const r = ed.getBoundingClientRect(); if (n) openCompose({ x: r.left + r.width / 2, y: r.bottom, edit: n }); return; }
    const d = ev.target.closest('[data-notes-del]');
    if (d) { armDelete(d, () => remove(d.dataset.notesDel)); return; }
    if (!ev.target.closest('#note-compose')) closeCompose();
  });
  document.addEventListener('change', async (ev) => {
    const f = ev.target.closest('[data-notes-import]');
    if (!f?.files?.[0]) return;
    try {
      const rows = parseCsv(await f.files[0].text());
      const have = new Set(notes.map((n) => n.id));
      const fresh = rows.filter((n) => n.text && !have.has(n.id) && !deleted.has(n.id));
      for (const n of fresh) await put(n);
      toast(`יובאו ${fresh.length} הערות`);
    } catch { toast('לא הצלחנו לקרוא את הקובץ', { icon: 'triangle-alert' }); }
    f.value = '';
  });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !document.getElementById('notes-panel').hidden) openPanel(false); });
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(renderPins, 150); });
  const mr = document.getElementById('modal-root');
  if (mr) new MutationObserver(() => { clearTimeout(t); t = setTimeout(renderPins, 60); }).observe(mr, { childList: true });
  // menus open / close by class or hidden: re-draw their pins
  new MutationObserver((list) => {
    if (list.some((m) => m.target.matches?.(LAYERS))) { clearTimeout(t); t = setTimeout(renderPins, 60); setTimeout(renderPins, 750); } // again after the open animation
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  let raf = 0; document.addEventListener('scroll', (ev) => { if (ev.target instanceof Element && ev.target.closest('#modal-root')) { cancelAnimationFrame(raf); raf = requestAnimationFrame(renderPins); } }, true);
  renderPanel();
  connectDb();
}
let late;
export const refreshNotes = () => { closeCompose(); renderPins(); renderPanel(); clearTimeout(late); late = setTimeout(renderPins, 1200); }; // again once images have settled the layout
void unsub;
