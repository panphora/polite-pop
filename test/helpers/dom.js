import { after } from 'node:test';
import { JSDOM } from 'jsdom';

const openWindows = new Set();
after(() => {
  for (const win of openWindows) win.close();
  openWindows.clear();
});

export function makeWindow({ html = '<!doctype html><html><body><article><p>Post</p></article></body></html>', url = 'https://example.com/post/', reducedMotion = true, width = 1280, storage } = {}) {
  const dom = new JSDOM(html, { url, pretendToBeVisual: true });
  const win = dom.window;
  openWindows.add(win);
  Object.defineProperty(win, 'innerWidth', { value: width, configurable: true });
  win.matchMedia = query => ({ matches: reducedMotion && query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} });
  const proto = win.HTMLDialogElement.prototype;
  proto.showModal = function showModal() { this.setAttribute('open', ''); this.dataset.modal = 'true'; };
  proto.show = function show() { this.setAttribute('open', ''); };
  proto.close = function close() {
    this.removeAttribute('open');
    this.dispatchEvent(new win.Event('close'));
  };
  Object.defineProperty(proto, 'open', { get() { return this.hasAttribute('open'); }, configurable: true });
  if (storage === null) Object.defineProperty(win, 'localStorage', { get() { throw new win.DOMException('blocked', 'SecurityError'); } });
  return win;
}

export function addPopover(win) {
  win.HTMLElement.prototype.showPopover = function showPopover() { this.dataset.popoverOpen = 'true'; };
  win.HTMLElement.prototype.hidePopover = function hidePopover() { delete this.dataset.popoverOpen; };
}

export const ready = win => new Promise(resolve => {
  if (win.document.readyState !== 'loading') resolve();
  else win.document.addEventListener('DOMContentLoaded', resolve, { once: true });
});

export const tick = (ms = 0) => new Promise(resolve => setTimeout(resolve, ms));

export function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: key => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: key => data.delete(key),
    data,
  };
}
