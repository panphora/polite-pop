import { startDemo, dressCast } from './demo.js';

startDemo(window);

const dress = () => dressCast(window).catch(() => {});
const idle = () => (window.requestIdleCallback ? window.requestIdleCallback(dress, { timeout: 2000 }) : window.setTimeout(dress, 200));
if (document.readyState === 'complete') idle();
else window.addEventListener('load', idle, { once: true });
