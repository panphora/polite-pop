## Polite Pop - Local Setup

So, you don't want to rely on the Polite Pop CDN -- or you just want a backup!

Great, let's get set up!

1. Upload the following folders to your server:

- demo/
- polite-pop-v1.4.17/
- secret/

(You only need the `demo/` folder if you're planning to turn on the `loadFullStatsDisplay` option)

(You only need the `secret/` folder if you're planning to use the "/!politepop" keyboard shortcut to pop up the secret dashboard)

---

2. Generate your Polite Pop code

Recommended: https://politepop.com/member/configurator/
(But you can also use the offical developer docs: https://politepop.com/member/docs/)

If you use the configurator, make sure to replace this script in its output:

`https://cdn.politepop.com/polite-pop-v1.4.17/polite-pop.min.js`

With your local version:

`/polite-pop-v1.4.17/polite-pop.min.js`

---

3. Most important: Set the `useLocalUrls` option to `true`!

In order to tell Polite Pop to load your CSS, images, and scripts locally -- instead of reaching out to the CDN for them, you need to enable the `useLocalUrls` option

---

All set! You're good to go! 🎉

Now you're hosting Polite Pop locally! 🧑‍💻







