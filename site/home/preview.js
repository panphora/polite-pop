const LOCAL = ['localhost', '127.0.0.1'];

export function previewChoice(location, param, count) {
  const params = new URLSearchParams(location.search);
  const asked = Number.parseInt(params.get(param), 10);
  return {
    show: LOCAL.includes(location.hostname) || params.has(param),
    at: Number.isInteger(asked) && asked >= 1 && asked <= count ? asked - 1 : 0,
  };
}

export function startPreview(win, { param, count, label, apply }) {
  const doc = win.document;
  const choice = previewChoice(win.location, param, count);
  let at = choice.at;
  let counter = null;

  const show = () => {
    apply(at);
    if (!counter) return;
    counter.textContent = `${at + 1}/${count}`;
    const url = new URL(win.location.href);
    url.searchParams.set(param, String(at + 1));
    win.history.replaceState(null, '', url);
  };
  const flip = by => {
    at = (at + by + count) % count;
    show();
  };

  if (choice.show) {
    const bar = doc.createElement('div');
    bar.className = 'preview-switch';
    bar.setAttribute('data-dev-only', '');
    const button = (name, text, by) => {
      const node = doc.createElement('button');
      node.type = 'button';
      node.textContent = text;
      node.setAttribute('aria-label', `${name} ${label}`);
      node.addEventListener('click', () => flip(by));
      return node;
    };
    counter = doc.createElement('output');
    bar.append(button('Previous', '‹', -1), counter, button('Next', '›', 1));
    doc.body.append(bar);
  }
  if (choice.show || at) show();
  return { flip, at: () => at };
}
