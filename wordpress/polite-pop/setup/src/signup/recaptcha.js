const loads = new Map();

function load(win, siteKey) {
  if (!loads.has(siteKey)) {
    loads.set(siteKey, new Promise((resolve, reject) => {
      const script = win.document.createElement('script');
      script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`;
      script.onload = () => resolve(win.grecaptcha);
      script.onerror = () => {
        loads.delete(siteKey);
        script.remove();
        reject(new Error('reCAPTCHA did not load'));
      };
      (win.document.head || win.document.documentElement).append(script);
    }));
  }
  return loads.get(siteKey);
}

export function recaptchaToken(win, siteKey, action, timeout) {
  return new Promise((resolve, reject) => {
    const timer = win.setTimeout(() => reject(new Error('reCAPTCHA timed out')), timeout);
    load(win, siteKey)
      .then(grecaptcha => new Promise((ready, fail) => grecaptcha.ready(() => grecaptcha.execute(siteKey, { action }).then(ready, fail))))
      .then(resolve, reject)
      .finally(() => win.clearTimeout(timer));
  });
}
