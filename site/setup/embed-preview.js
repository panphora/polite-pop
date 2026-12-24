export const SAMPLE_EMBED = `<style>
  .ns-card,
  .ns-card *,
  .ns-card *::before,
  .ns-card *::after {
    box-sizing: border-box;
  }

  .ns-card {
    --ns-surface-top: #292d3b;
    --ns-surface-bottom: #222632;
    --ns-text-strong: #f1f4fa;
    --ns-text-muted: #b2bccf;
    --ns-text-subtle: #8d97ad;
    --ns-accent-top: #4775e6;
    --ns-accent-bottom: #3560ce;
    --ns-focus-ring: rgb(91 138 245 / 0.36);

    width: 100%;
    max-width: 496px;
    margin: 0 auto;
    padding: 24px 22px 20px;
    border-radius: 14px;
    border: 1px solid rgb(13 16 24 / 0.72);
    background: linear-gradient(180deg, var(--ns-surface-top) 0%, var(--ns-surface-bottom) 100%);
    box-shadow:
      inset 0 1px 0 rgb(241 244 250 / 0.08),
      0 12px 24px -12px rgb(11 14 22 / 0.5);
    color: var(--ns-text-strong);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    text-align: center;
    -webkit-font-smoothing: antialiased;
  }

  .ns-badge {
    position: relative;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    margin: 0 auto 14px;
    border-radius: 50%;
    background: linear-gradient(35deg, #4d9af0 0%, #557ae8 52%, #7b64dc 100%);
    color: #f4f7fc;
    box-shadow:
      inset 0 1px 0.5px rgb(244 247 253 / 0.45),
      0 0 0 1px rgb(14 18 27 / 0.35),
      0 6px 14px -6px rgb(11 14 22 / 0.62);
  }

  .ns-badge::after {
    content: "";
    position: absolute;
    inset: 3px;
    border-radius: 50%;
    border: 1px solid rgb(244 247 253 / 0.4);
    pointer-events: none;
  }

  .ns-title {
    margin: 0 0 6px;
    color: var(--ns-text-strong);
    font-size: 1.375rem;
    font-weight: 650;
    line-height: 1.2;
    letter-spacing: -0.02em;
    text-wrap: balance;
  }

  .ns-copy {
    max-width: 42ch;
    margin: 0 auto 18px;
    color: var(--ns-text-muted);
    font-size: 0.9375rem;
    line-height: 1.5;
    text-wrap: pretty;
  }

  .ns-row {
    display: flex;
    gap: 8px;
    margin: 0 0 12px;
  }

  .ns-input {
    flex: 1 1 auto;
    min-width: 0;
    height: 42px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid rgb(12 15 23 / 0.5);
    background-color: #f3f5fa;
    box-shadow: inset 0 1px 2px rgb(15 19 28 / 0.08);
    color: #161a24;
    font: inherit;
    font-size: 0.9375rem;
  }

  .ns-input::placeholder {
    color: #687287;
    opacity: 1;
  }

  .ns-input:focus {
    outline: none;
    background-color: #f8fafe;
    border-color: #5b8af5;
    box-shadow: 0 0 0 3px var(--ns-focus-ring);
  }

  .ns-button {
    flex: 0 0 auto;
    height: 42px;
    padding: 0 18px;
    border-radius: 8px;
    border: 1px solid #2d55be;
    background: linear-gradient(180deg, var(--ns-accent-top) 0%, var(--ns-accent-bottom) 100%);
    box-shadow:
      inset 0 1px 0 rgb(244 247 253 / 0.26),
      0 1px 2px rgb(11 14 22 / 0.38);
    color: #f6f8fc;
    font: inherit;
    font-size: 0.9375rem;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
  }

  .ns-button:hover {
    filter: brightness(1.06);
  }

  .ns-button:focus-visible {
    outline: none;
    box-shadow:
      inset 0 1px 0 rgb(244 247 253 / 0.26),
      0 0 0 3px var(--ns-focus-ring);
  }

  .ns-note {
    margin: 0;
    color: var(--ns-text-subtle);
    font-size: 0.78125rem;
    line-height: 1.45;
  }

  .ns-sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }

  @media (max-width: 360px) {
    .ns-row {
      flex-direction: column;
    }

    .ns-button {
      width: 100%;
    }
  }
</style>
<form class="ns-card" aria-labelledby="ns-title">
  <div class="ns-badge" aria-hidden="true">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="5.5" width="18" height="13" rx="2.25" />
      <path d="M3.75 6.5 12 12.25 20.25 6.5" />
    </svg>
  </div>
  <h2 id="ns-title" class="ns-title">Newsletter</h2>
  <p class="ns-copy">Stay up to date with our latest news and products.</p>
  <div class="ns-row">
    <label class="ns-sr-only" for="ns-email">Email address</label>
    <input id="ns-email" class="ns-input" name="email" type="email" autocomplete="email" placeholder="Your email address" required>
    <button type="submit" class="ns-button">Subscribe</button>
  </div>
  <p class="ns-note">Your email is safe with us. We never send spam.</p>
</form>`;

export const EMBED_SIZE = 'politepop:embed-size';

export const embedPreviewDoc = html => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>body { margin: 0; padding: 16px; font: 16px/1.5 system-ui, sans-serif; color: #272C38; }</style>
<script>new ResizeObserver(function () { parent.postMessage({ type: '${EMBED_SIZE}', height: Math.ceil(document.documentElement.getBoundingClientRect().height) }, '*'); }).observe(document.documentElement);</script>
</head>
<body>
${html}
</body>
</html>
`;
