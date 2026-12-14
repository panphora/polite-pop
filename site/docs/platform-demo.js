const frame = document.querySelector('[data-embed]');
const out = document.querySelector('[data-received]');
const configurator = new URL('/configurator/', window.location.href);

frame.src = `${configurator.pathname}?embed=1&origin=${encodeURIComponent(window.location.origin)}`;
window.addEventListener('message', event => {
  if (event.origin !== configurator.origin || event.source !== frame.contentWindow) return;
  if (event.data?.type !== 'politepop:config') return;
  out.textContent = JSON.stringify(event.data.config, null, 2);
});
