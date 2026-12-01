// PAB42b: a small DOM stand-in to run the Round 6 app.js in node (not a browser).
// Usage: node domstub.js index.html data6.js app.js TILE1,TILE2,...  -> JSON on stdout
'use strict';
const fs = require('fs');
const [idxP, dataP, appP, openList] = process.argv.slice(2);
const html = fs.readFileSync(idxP, 'utf8');
const ids = new Map(); const all = []; const errors = [];
class El {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.children = []; this.parent = null; this._t = ''; this.attrs = {};
    this.dataset = {}; this.style = {}; this.listeners = {}; this._cls = ''; all.push(this);
    const self = this; this.classList = { add: c => { self.className = (self.className + ' ' + c).trim(); }, remove: c => { self.className = self.className.split(' ').filter(x => x !== c).join(' '); },
      toggle: (c, on) => { const has = self.className.split(' ').includes(c); if (on === undefined) on = !has; on ? self.classList.add(c) : self.classList.remove(c); }, contains: c => self.className.split(' ').includes(c) }; }
  set id(v) { this._id = v; ids.set(v, this); } get id() { return this._id; }
  set className(v) { this._cls = v; } get className() { return this._cls; }
  set textContent(v) { this._t = String(v); this.children = []; } get textContent() { return this._t + this.children.map(c => typeof c === 'string' ? c : c.textContent).join(''); }
  set innerHTML(v) { this._t = String(v).replace(/<[^>]*>/g, ''); this.children = []; } get innerHTML() { return this.textContent; }
  append(...xs) { for (const x of xs) { if (x instanceof El) { x.parent = this; } this.children.push(x); } }
  appendChild(x) { this.append(x); return x; }
  prepend(...xs) { for (const x of xs) if (x instanceof El) x.parent = this; this.children.unshift(...xs); }
  after(...xs) { const p = this.parent || body; const i = p.children.indexOf(this); for (const x of xs) if (x instanceof El) x.parent = p; p.children.splice(i + 1, 0, ...xs); }
  before(...xs) { const p = this.parent || body; const i = Math.max(0, p.children.indexOf(this)); for (const x of xs) if (x instanceof El) x.parent = p; p.children.splice(i, 0, ...xs); }
  remove() { if (this.parent) { const i = this.parent.children.indexOf(this); if (i >= 0) this.parent.children.splice(i, 1); this.parent = null; } }
  replaceChildren(...xs) { this.children = []; this._t = ''; this.append(...xs); }
  get lastElementChild() { const e = this.children.filter(c => c instanceof El); return e[e.length - 1] || null; }
  get firstElementChild() { return this.children.find(c => c instanceof El) || null; }
  setAttribute(k, v) { this.attrs[k] = String(v); if (k === 'id') this.id = v; } getAttribute(k) { return this.attrs[k] ?? null; } removeAttribute(k) { delete this.attrs[k]; }
  hasAttribute(k) { return k in this.attrs; }
  addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); } removeEventListener() {}
  fire(t, ev = {}) { for (const f of this.listeners[t] || []) f(Object.assign({ target: this, currentTarget: this, preventDefault() {}, key: '' }, ev)); }
  desc() { const out = []; const w = n => { for (const c of n.children) if (c instanceof El) { out.push(c); w(c); } }; w(this); return out; }
  match(sel) { return sel.split(',').some(s => { s = s.trim(); let m;
    if ((m = s.match(/^\[data-(\w+)\]$/))) return m[1] in this.dataset;
    if ((m = s.match(/^\.([\w-]+)$/))) return this.className.split(' ').includes(m[1]);
    if ((m = s.match(/^#([\w-]+)$/))) return this.id === m[1];
    if (/^[a-z0-9]+$/i.test(s)) return this.tagName === s.toUpperCase();
    return false; }); }
  querySelectorAll(sel) { return this.desc().filter(e => e.match(sel)); }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  showModal() { this.open = true; } close() { this.open = false; } focus() {} select() {} scrollIntoView() {} click() { this.fire('click'); }
  getBoundingClientRect() { return { top: 0, left: 0, width: 0, height: 0 }; }
}
const body = new El('body');
// every element with an id in index.html, as children of body, in order
for (const m of html.matchAll(/<([a-z0-9]+)([^>]*?)\sid="([^"]+)"/gi)) { const e = new El(m[1]); e.id = m[3]; body.append(e); }
const document = { body, documentElement: new El('html'), createElement: t => new El(t), getElementById: id => ids.get(id) || null,
  querySelectorAll: s => body.querySelectorAll(s), querySelector: s => body.querySelector(s), addEventListener() {}, execCommand: () => false,
  createTextNode: t => String(t), title: '' };
const window = { addEventListener() {}, scrollTo() {}, matchMedia: () => ({ matches: false, addEventListener() {} }) };
const location = { hash: '', search: '' };
const history = { replaceState() {}, pushState() {} };
const navigator = { clipboard: { writeText: async () => {} } };
Object.assign(globalThis, { window, document, location, history, navigator, HTMLElement: El });
process.on('uncaughtException', e => errors.push('uncaught: ' + (e && e.stack || e)));
const vm = require('vm');
const ctx = vm.createContext(Object.assign(Object.create(null), { window, document, location, history, navigator, console, setTimeout, clearTimeout, Map, Set, JSON, Math, Object, Array, String, Number, Promise, Error }));
// data6.js assigns window.RR6_DATA (or a top-level const); run both scripts in one context
for (const p of [dataP, appP]) {
  try { vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, { filename: p }); } catch (e) { errors.push(p + ': ' + (e && e.stack || e)); }
}
const out = { errors, groundMarks: ids.get('groundMarks') ? ids.get('groundMarks').textContent : null, opened: {} };
const tileCards = () => all.filter(e => e.tagName === 'ARTICLE' && e.dataset.tile && e.parent);
out.cardsOnFirstView = tileCards().length;
for (const id of (openList || '').split(',').filter(Boolean)) {
  try {
    const find = ids.get('find'); find.value = id; find.fire('input'); find.fire('search');
    const b = all.find(e => e.tagName === 'BUTTON' && e.attrs['aria-label'] === 'Open ' + id && e.parent);
    if (!b) { errors.push('no open button for ' + id); continue; }
    b.fire('click');
    const v = ids.get('viewBody');
    out.opened[id] = { title: ids.get('viewTitle').textContent, text: v.textContent,
      imgs: v.desc().filter(e => e.tagName === 'IMG').map(e => e.src),
      card: (all.find(e => e.tagName === 'ARTICLE' && e.dataset.tile === id && e.parent) || { textContent: '' }).textContent };
  } catch (e) { errors.push('open ' + id + ': ' + (e && e.stack || e)); }
}
process.stdout.write(JSON.stringify(out));
