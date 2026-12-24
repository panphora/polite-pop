const frame = document.querySelector('[data-embed]');
const out = document.querySelector('[data-received]');
const setup = new URL('/setup/embed/', window.location.href);

frame.src = `${setup.pathname}?embed=1&origin=${encodeURIComponent(window.location.origin)}`;
window.addEventListener('message', event => {
  if (event.origin !== setup.origin || event.source !== frame.contentWindow) return;
  if (event.data?.type !== 'politepop:changed') return;
  out.textContent = JSON.stringify(event.data.config, null, 2);
});
