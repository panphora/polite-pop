export const PROVIDER_PAGES = [
  { slug: 'kit', ids: ['kit'], example: 'https://app.kit.com/forms/1234567/subscriptions', fromSubstack: true },
  { slug: 'substack', ids: ['substack'], example: 'https://yourname.substack.com/' },
  { slug: 'beehiiv', ids: ['beehiiv'], example: 'https://embeds.beehiiv.com/1b2c3d4e-0000-4000-8000-00000000abcd', fromSubstack: true },
  { slug: 'mailchimp', ids: ['mailchimp'], example: 'https://yourname.us21.list-manage.com/subscribe/post?u=1a2b3c4d5e6f7a8b9c0d1e2f3&id=a1b2c3d4e5' },
  { slug: 'ghost', ids: ['ghost'], example: 'https://yourname.ghost.io/members/api/', fromSubstack: true },
  { slug: 'buttondown', ids: ['buttondown'], example: 'https://buttondown.com/yourname', fromSubstack: true },
  { slug: 'mailerlite', ids: ['mailerlite', 'mailerlite-classic'], example: 'https://assets.mailerlite.com/jsonp/123456/forms/98765432101234567/subscribe' },
  { slug: 'brevo', ids: ['brevo'], example: 'https://a1b2c3d4.sibforms.com/serve/MUIFAAbCdEfGhIjKlMnOp' },
  { slug: 'emailoctopus', ids: ['emailoctopus'], example: 'https://eocampaign1.com/form/1b2c3d4e-0000-4000-8000-00000000abcd' },
  { slug: 'sendfox', ids: ['sendfox'], example: 'https://sendfox.com/form/abc123/def456' },
  { slug: 'loops', ids: ['loops'], example: 'https://app.loops.so/api/newsletter-form/abc123def456' },
  { slug: 'hubspot', ids: ['hubspot'], example: 'https://api.hsforms.com/submissions/v3/integration/submit/1234567/1b2c3d4e-0000-4000-8000-00000000abcd' },
];

export const GENERIC_PAGES = [
  { slug: 'any-form', ids: ['any-form'], example: { provider: 'any-form', url: 'https://example.com/subscribe', emailField: 'email' } },
  { slug: 'webhook', ids: ['webhook', 'endpoint'], example: 'https://hooks.zapier.com/hooks/catch/123456/abcdef/' },
];

export function passedIds(page, facts) {
  return page.ids.filter(id => facts[id]?.ok === true && facts[id]?.provider === id);
}

export const shipsProviderPage = (page, facts) => passedIds(page, facts).length > 0;
