# Polite Pop

{{m8.readme.lede}}

- Website: https://politepop.com
- Set it up, no account: https://politepop.com/configurator/
- Docs: https://politepop.com/docs/
- How it decides when to ask: https://politepop.com/how-it-works/

## Install

{{m8.readme.install}}

```html
<script>window.politePopConfig = {"signup":"https://app.kit.com/forms/1234567/subscriptions"};</script>
<script async src="https://cdn.politepop.com/v2/polite-pop.min.js"></script>
```

{{m8.readme.pinned}}

## Use it from npm

{{m8.readme.npm}}

```sh
npm install polite-pop
```

```js
import { createPolitePop } from 'polite-pop';
import cat from 'polite-pop/characters/cat';

const PolitePop = createPolitePop(window);
PolitePop.character('cat', cat);
PolitePop({ signup: 'https://app.kit.com/forms/1234567/subscriptions', character: 'cat' });
```

## Newsletter providers

{{m8.readme.providers}}

## Coming from v1

{{m8.readme.v1}}

## Develop

{{m8.readme.develop}}

```sh
npm install
npm test
npm run build
node scripts/build-site.mjs
node scripts/check-site.mjs
node scripts/check-frozen.mjs main
```

### Add a provider

{{m8.readme.add-provider}}

### Add a character

{{m8.readme.add-character}}

### Release

{{m8.readme.release}}

```sh
npm run release
npm run release -- --alias
node scripts/check-frozen.mjs --live
```

## License

{{m8.readme.license}}
