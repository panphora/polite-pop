export const POSTHOG = {
  key: '{{fact.posthogKey}}',
  host: 'https://us.i.posthog.com',
};

export const SITE_HOST = 'politepop.com';

export const withoutFragments = event => {
  for (const [key, value] of Object.entries(event?.properties || {})) {
    if (typeof value === 'string' && /url$/i.test(key)) event.properties[key] = value.split('#')[0];
  }
  return event;
};

export const SETTINGS = {
  api_host: POSTHOG.host,
  persistence: 'memory',
  person_profiles: 'identified_only',
  capture_pageview: true,
  capture_pageleave: true,
  autocapture: { dom_event_allowlist: ['click'], element_allowlist: ['a', 'button'] },
  disable_session_recording: true,
  disable_surveys: true,
  before_send: withoutFragments,
};

export function shouldMeasure(win, key = POSTHOG.key) {
  if (!/^phc_[A-Za-z0-9]+$/.test(key)) return false;
  if (win.location.hostname !== SITE_HOST) return false;
  if (win.parent !== win) return false;
  if (new URLSearchParams(win.location.search).has('embed')) return false;
  return win.navigator.globalPrivacyControl !== true && win.navigator.doNotTrack !== '1';
}

export function startAnalytics(win, { key = POSTHOG.key } = {}) {
  if (!shouldMeasure(win, key)) return false;
  const stub = [];
  stub._i = [[key, SETTINGS, 'posthog']];
  stub.people = [];
  stub.__SV = 1;
  win.posthog = stub;
  const tag = win.document.createElement('script');
  tag.src = `${POSTHOG.host.replace('.i.posthog.com', '-assets.i.posthog.com')}/static/array.js`;
  tag.async = true;
  tag.crossOrigin = 'anonymous';
  win.document.head.append(tag);
  return true;
}

if (typeof window !== 'undefined' && window.document) startAnalytics(window);
