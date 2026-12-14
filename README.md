# Polite Pop

Polite Pop is a small script that asks your readers to subscribe only after they have really read and paused. It asks once and stays away, with no cookies and nothing sent to Polite Pop. It is free and open source under the MIT license.

- Website: https://politepop.com
- Set it up, no account: https://politepop.com/setup/
- Docs: https://politepop.com/docs/
- How it decides when to ask: https://politepop.com/how-it-works/

## Install

Paste these two lines right before `</body>` or into your site's footer code box. [Setup](https://politepop.com/setup/) writes these lines for you once you paste your signup form.

```html
<script>window.politePopConfig = {"signup":"https://app.kit.com/forms/1234567/subscriptions"};</script>
<script async src="https://cdn.politepop.com/v2/polite-pop.min.js"></script>
```

The `v2/` address above always serves the newest 2.x release. If you want a version that never changes, Setup gives you a script tag pinned to `polite-pop-v2.0.0/` with an integrity hash.

## Use it from npm

Install `polite-pop` to bundle it with your own site so nothing loads from `politepop.com`. The package ships as an ES module with TypeScript types included. Call `createPolitePop(window)` to get the `PolitePop` function, and import any extra character from `polite-pop/characters/<id>`.

```sh
npm install polite-pop
```

```js
import { createPolitePop } from 'polite-pop';
import cat from 'polite-pop/characters/cat';

const PolitePop = createPolitePop(window);
PolitePop({ signup: 'https://app.kit.com/forms/1234567/subscriptions', character: cat });
```

## Newsletter providers

Paste your form address or embed code into Setup and Polite Pop works out the rest. Signups go straight from your reader's browser to your email provider: Kit, Substack, beehiiv, Mailchimp, Ghost, Buttondown, MailerLite, Brevo, EmailOctopus, SendFox, Loops, HubSpot, Formspree, or any form, form endpoint, or webhook.

## Coming from v1

Every v1 script tag keeps working unchanged, file for file, from `cdn.politepop.com`. To move to v2, paste your old snippet into the "Coming from v1" box in [Setup](https://politepop.com/setup/). It gives you the matching v2 setup, and the small credit link stays off for people who paid for v1.

## Develop

Development requires Node 20.19 or newer for the test tools. Tests run on the test runner built into Node, and the build uses esbuild. The library must stay under 32 KB gzipped or the build fails. The site scripts build and check every page, and `check-frozen.mjs` proves the v1 files were not changed.

```sh
npm install
npm test
npm run build
node scripts/build-site.mjs
node scripts/check-site.mjs
node scripts/check-frozen.mjs main
```

### Add a provider

Add an adapter to `PROVIDERS` in `src/providers/index.js` defining how to match the pasted address, build the request, and read the answer. Add test cases in `test/providers.test.js`, then verify one real signup with `node scripts/try-provider.mjs <provider> <form address> <email>`. A provider gets its own docs page only after a real signup worked. Sites can also add one at runtime with `PolitePop.use({ providers: [adapter] })`.

### Add a character

A character is one file in `src/characters/<id>.js` that follows the character contract. [The character docs](https://politepop.com/docs/characters/) include the full contract and a prompt for making your own. Each character builds into `characters/<id>.min.js` next to the library, which loads it only when a site picks it and checks it against an integrity hash built into the library. Each has a gzip budget: 6 KB for drawn vector art, 8 KB for a sprite sheet player (its `characters/<id>.webp` art may be up to 160 KB), and 40 KB for painted art. The build fails above that limit, and `test/characters.test.js` checks the contract.

### Release

`npm run release` builds a new `polite-pop-v<version>/` folder with `integrity.json` and points the site at it, refusing any folder already on `main` because published files never change. About a week after a release, `--alias` copies that folder to `v2/` for the newest 2.x. `check-frozen.mjs --live` fetches every frozen file from `cdn.politepop.com` and compares it byte for byte.

```sh
npm run release
npm run release -- --alias
node scripts/check-frozen.mjs --live
```

## License

Polite Pop is free and open source under the MIT license: see `LICENSE.md`.
