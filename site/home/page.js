import { startPreview } from './preview.js';
import { startDemo, dressCast } from './demo.js';

const page = document.querySelector('.page');
startPreview(window, { param: 'free', count: 4, label: 'Free tag', apply: at => { page.dataset.free = String(at + 1); } });
startDemo(window);

const dress = () => dressCast(window).catch(() => {});
const idle = () => (window.requestIdleCallback ? window.requestIdleCallback(dress, { timeout: 2000 }) : window.setTimeout(dress, 200));
if (document.readyState === 'complete') idle();
else window.addEventListener('load', idle, { once: true });
