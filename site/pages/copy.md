# Polite Pop docs copy

Every key below fills one {{docs.…}} placeholder in the docs pages. Write each answer under its own "## key" line, exactly as the copy brief says. The build (scripts/build-site.mjs) reads this file; a key that is missing stops the build unless it runs with --stand-in.

## docs.how-it-works.title
Popup after reading: how Polite Pop decides

## docs.how-it-works.description
See how Polite Pop measures active reading time, article depth, and a quiet pause before showing one corner newsletter notice, with a live meter.

## docs.how-it-works.h1
How Polite Pop knows it is polite to ask

## docs.how-it-works.lede
Polite Pop waits until a reader spends real time with your writing and comes to a natural pause. Only then does one quiet card slide into the corner.

## docs.how-it-works.intro
Plain timers count minutes while a tab sits hidden in the background. Simple scroll triggers fire when someone flings the page to the bottom to check its length. Polite Pop replaces both with a small reading engine. Every rule below runs live on this page, and the meter beside this text shows each step as you read.

## docs.how-it-works.clock.heading
A clock that counts only active reading

## docs.how-it-works.clock.text
Counting seconds while a reader checks email in another window proves nothing about their interest in your writing. Polite Pop runs its clock only while your tab is visible on screen, and only while your reader has shown a sign of life within the last 30 seconds. Scrolling, wheel movement, pointer movement, touch, key presses, focus changes, and text selection all count.

A fresh page earns up to 5 seconds before any input, so someone reading the opening paragraph hands free still gets credit. After 5 seconds with no input at all, the clock waits until they move again.

## docs.how-it-works.tick.heading
One tick never banks sleeping time

## docs.how-it-works.tick.text
Browsers slow down background timers, and laptops go to sleep with tabs still open. A naive timer that subtracts the start timestamp from the current clock can credit ten minutes the instant a laptop wakes up.

Polite Pop avoids that trap by capping every clock tick at one second at most. Even if a device sleeps for an hour or a browser pauses scripts, waking the tab adds no phantom reading time. Every second toward the default 20 second goal has to happen while the page is open and active.

## docs.how-it-works.writing.heading
Measured on your writing, not the chrome

## docs.how-it-works.writing.text
Many blog pages carry tall footers, related post grids, or long comment threads beneath a short essay. Measuring depth against the whole document punishes readers who finished every word you wrote and stopped before the footer.

Polite Pop measures reading on the writing itself. By default it finds an element marked `[data-polite-content]`, or falls back to `article`, `main`, `[role=main]`, and finally the page. You can also pass your own selector in [options](/docs/options/). The library defaults require 20 seconds of reading time and half of the writing read, and you can change both.

## docs.how-it-works.slices.heading
Ten slices stop fast skims from counting

## docs.how-it-works.slices.text
Reaching the halfway mark of an article in half a second is a skim, not reading. To tell the difference, Polite Pop cuts your writing element into ten equal horizontal slices.

A slice counts as read only after at least half of it stays in view while the reading clock runs, for its share of 4 seconds per screen. When a slice on a long essay is taller than the screen, half of the screen must hold that slice instead. A fast fling to the bottom and back reads zero slices.

## docs.how-it-works.pause.heading
Waiting for a quiet pause

## docs.how-it-works.pause.text
Interrupting someone mid sentence breaks their train of thought even after they have read enough. Polite Pop waits until the last scroll ended at least 0.7 seconds ago and there was a real input within the last 8 seconds, so the reader is still present and settled.

It also checks that nothing on the page is busy. An ask waits while a form field has focus, text is selected, a dialog is open, the browser is fullscreen, or a cookie banner you named in `quietWhile` is visible. Busy states only delay the ask and never cancel it.

## docs.how-it-works.short.heading
Short posts work without scrolling

## docs.how-it-works.short.text
Not every piece of writing needs a scrollbar. Short notes, poems, and brief updates often fit inside one screen with room to spare. Waiting for scroll events on a short page would mean never asking at all.

When your writing element is shorter than the viewport, Polite Pop marks its slices as read right away. From there, only the active reading seconds and the pause rules decide when it is polite to show the notice. Readers on short posts get the same calm timing without artificial scrolling.

## docs.how-it-works.once.heading
Asking once and remembering the answer

## docs.how-it-works.once.text
Repeating an ask on every page view wears out a reader's patience. Polite Pop shows at most one ask per page view and remembers what happened in `localStorage` on the reader's own browser, with no cookies.

By default it waits 3 days after a notice was shown or left on its own, 14 days after no, close, or Escape, and 60 days after yes opened an embedded provider form whose result cannot be read. After a confirmed signup, it never asks again. A reader who arrives through a link with Kit's `ck_subscriber_id` or Mailchimp's `mc_eid` in the address also counts as already subscribed and is not asked. General marks such as `utm_medium=email` do not count, because other people's newsletters add them too.

## docs.how-it-works.cost.heading
Almost zero cost when staying quiet

## docs.how-it-works.cost.text
A script that stays quiet for days or forever after a signup should not slow down returning readers. When Polite Pop starts, it checks the page path and performs one `localStorage` read first.

If it will not ask this reader today, it stops right there. Nothing is attached to the document, no scroll or pointer listeners run, and no shadow root is built. Even when active, the default script loads `async` after your content and weighs about 25 KB gzipped with every email provider built in.

## docs.how-it-works.why.heading
Why all of these rules exist

## docs.how-it-works.why.text
Your website is your home. When a guest walks in to read something you wrote, shoving a signup clipboard in front of their face at the door feels rude, even when the newsletter itself is worth reading.

Every detail in Polite Pop exists so you can invite engaged readers to subscribe without bothering everyone else. The notice sits as a small card in a corner on desktop or at the bottom of the screen on phones, steals no focus, never blocks scrolling, and leaves by itself after resting if ignored. Try your own settings in [Setup](/setup/) or inspect every rule in [options](/docs/options/).

## docs.table.option
Option

## docs.table.default
Default

## docs.table.type
Type

## docs.table.meaning
Meaning

## docs.table.event
Event

## docs.table.detail
Detail

## docs.table.method
Method

## docs.table.what
What

## docs.table.answer
Answer

## docs.table.field
Field

## docs.options.title
Polite Pop options, events, and methods

## docs.options.description
Look up every Polite Pop configuration option, default value, custom trigger, DOM event, and JavaScript method for tailoring your notice.

## docs.options.h1
Options, events, and methods

## docs.options.lede
Set `window.politePopConfig` before the `async` script tag or pass an object to `PolitePop(config)`. You can also generate any setup visually in [Setup](/setup/).

## docs.options.events.heading
Events

## docs.options.methods.heading
Methods

## docs.platforms.title
Embed newsletter popup settings for platforms

## docs.platforms.description
Give every writer on your publishing platform their own polite signup notice with isolated storage keys, live previews, and embedded Setup.

## docs.platforms.h1
Polite Pop for writing platforms

## docs.platforms.lede
If you host blogs or newsletters for many writers, you can give each writer their own Polite Pop setup, live preview, and embedded settings screen under the [MIT license](/license/).

## docs.platforms.writers.heading
Separate storage keys when writers share a domain

## docs.platforms.writers.text
Polite Pop stores waiting periods in `localStorage` on the reader's browser so a reader who already subscribed or dismissed an ask is left in peace. When every writer on your platform lives under one shared domain, sharing the default storage key would silence every writer's notice after a reader saw just one.

Give each writer a distinct `storageKey` built from their account or publication identifier. Then subscribing to one writer never hides another writer's ask on the same site.

## docs.platforms.preview.heading
Live previews as a writer edits settings

## docs.platforms.preview.text
You can call `PolitePop(config)` again at any time on the same page to restart the library with a fresh setup. In a dashboard preview pane, turn off waiting periods with `waitDays: false` and call `PolitePop.show()` right after updating the configuration.

The notice redraws immediately with the writer's latest copy, colors, corner placement, and character, without reloading the preview frame or writing test entries into `localStorage`.

## docs.platforms.embed.heading
Embed Setup in your settings screen

## docs.platforms.embed.text
Load `/setup/embed/?embed=1` in an iframe and pass your dashboard's origin in the `origin` query parameter. To open Setup with a saved setup, encode its JSON as base64url and add it after `#c=`.

Setup posts `{ type: 'politepop:ready', version: 2, config }` once when it opens, and `{ type: 'politepop:changed', version: 2, config }` after each edit, only to the origin you gave it. It accepts no instructions back from the page around it. Check `event.origin` before you trust a message. Save `config` on `politepop:changed` and pass it to `PolitePop(config)` on the writer's site. Setup keeps settings it does not know about as they were.

## docs.platforms.self-host.heading
Serve the bundles from your own infrastructure

## docs.platforms.self-host.text
Platforms often prefer to serve every script from their own domain or content delivery network rather than loading files from `cdn.politepop.com`. Polite Pop is free for commercial and platform use under the [MIT license](/license/), with no account, telemetry, or usage limits.

Download the zip from Setup, or build from source. Serve `polite-pop.min.js` and the `characters/` folder beside it from one path, and pass each saved setup to `PolitePop(config)`.

## docs.platforms-demo.title
Embedded Setup live message demo

## docs.platforms-demo.description
See Polite Pop Setup embedded in a frame, and watch the exact messages a platform's settings page receives when Setup opens and settings change.

## docs.platforms-demo.h1
Embedded Setup demo

## docs.platforms-demo.lede
Change any setting in the Setup frame below to see the exact message your settings page receives.

## docs.platforms-demo.frame
Embedded Polite Pop Setup demo

## docs.platforms-demo.received
Latest configuration received from the embedded frame

## docs.characters.title
Animated popup characters: pick or make one

## docs.characters.description
Pick a calm character for your Polite Pop notice or build your own single file SVG character with our AI prompt and JavaScript module contract.

## docs.characters.h1
Characters and making your own

## docs.characters.lede
A small character on the notice greets your reader once, waits quietly, and rests if ignored. Pick one from the [gallery](/characters/), use plain text with none, or build your own.

## docs.characters.use.heading
Choose a character or turn characters off

## docs.characters.use.text
The waving hand is the default character. Pick another character in Setup, or set `character` to a name from [the gallery](/characters/). On pages where it may ask, Polite Pop loads the character file by itself from the same folder as `polite-pop.min.js` with integrity checked. Set `character: false` to show no character.

If your site prefers a quiet text card with no illustration at all, set `character: false`. When you use a character, you can also turn on the **Peek first** switch in [Setup](/setup/) or set `notice: { peek: true }` so only the character appears at first and the notice opens when your reader clicks it.

## docs.characters.make.heading
Make your own character with an AI prompt

## docs.characters.make.text
Anyone can create a custom character that matches their publication. Copy the prompt below into an AI coding assistant, describe your character on the `MY CHARACTER` line, and ask it to write both the module file and the `check.mjs` test script.

Once `node check.mjs` passes, load `polite-pop.min.js`, call `PolitePop.use({ characters: [character] })`, and set `character` to its id. Serve the test page over local HTTP, because opening the file directly does not work.

## docs.characters.rules.heading
Rules every character follows

## docs.characters.rules.text
A character sits beside your writing, so it has to stay calm and safe on every site. Every character draws pure SVG in code with no canvas, no image files, no fonts, and no network requests. It avoids inline `style` attributes and `id` attributes so strict security policies never block it and multiple copies never clash.

It must read clearly at 40 pixels tall on phones, adapt to light and dark page colors without pure black or pure white, greet only once, settle into rest after 9 seconds when ignored, and honor reduced motion preferences.

## docs.characters.contract.heading
The character module contract

## docs.characters.contract.text
If you prefer to write a character by hand, export a default ES module with no imports that matches the contract below. The `still` method returns a complete `<svg>` string for the `idle` and `rest` poses, used for static previews and reduced motion.

When the notice opens, `mount(host, ctx)` builds your SVG inside `host` within Polite Pop's shadow root and returns lifecycle methods for arriving, greeting, resting, reacting to clicks, updating colors, and stopping every timer and animation frame on `destroy()`.

Only a character with `seat: 'walk'` receives `ctx.stage`. Polite Pop passes it on desktop and on phones, except while the notice peeks. The character draws inside `stage.layer`, is clipped to `stage.edge`, stands on `stage.floor`, and enters at `stage.enter`. Without a stage, the character draws a still picture in `host`.

A sprite character is `<id>.js` plus five files. `scripts/pack-frames.mjs` writes the frame list `<id>.sheet.json` from a video; never edit it by hand. Edit `<id>.motion.json` by hand to set the walk: which frames play in which order, and how far each one moves. `<id>.avif` holds every frame in one picture under 250 KB, and `<id>.avc` with `<id>.video.json` holds the same frames as a short video that desktop browsers play.

## docs.connect.label.sees
What your reader sees

## docs.connect.sees.form
Polite Pop's email form inside the notice on desktop, or in a dialog on phones.

## docs.connect.label.after
After submitting

## docs.connect.after.pending
A message asking your reader to check their inbox and confirm.

## docs.connect.label.readable
Outcome readable in browser

## docs.connect.yes
Yes

## docs.connect.label.checked-docs
Checked against {name}'s published embed code

## docs.connect.after.docs
Polite Pop reads the reply to tell your reader the address was accepted or show any error, and your provider settings control confirmation emails.

## docs.connect.label.checked
Last live signup check

## docs.connect.h1-provider
Connect {name} to Polite Pop

## docs.connect.steps.heading
Find your form and connect it

## docs.connect.step.paste
Paste that code or address into [Setup](/setup/) and send a test signup, or put it in `signup` as shown below.

## docs.connect.step.install
Copy the generated script tag into your website using your [site builder guide](/docs/#platforms).

## docs.connect.facts.heading
How {name} signups behave

## docs.connect.unknown.heading
What Polite Pop can and cannot see

## docs.connect.unknown.json
Your reader's browser sends the signup straight to {name} and reads back its JSON response when {name} replies. When that response arrives, Polite Pop sees whether {name} accepted or rejected the email address, shows the matching confirmation or error message, and remembers locally never to ask again once accepted, though inbox confirmation still happens in email. If {name} does not answer within 8 seconds, Polite Pop shows the reader an honest message and, where {name} has its own signup page, offers a link to it.

## docs.connect.differs.heading
Why use Polite Pop with {name}

## docs.connect.from-substack.heading
Moving from Substack to your own site

## docs.connect.sees.frame
The provider's own signup form inside the notice on desktop, or in a dialog on phones, with a plain link below it.

## docs.connect.after.frame
The provider's own confirmation step inside the embedded frame.

## docs.connect.unknown.frame
{name} runs signups inside its own hosted frame rather than accepting direct browser posts from outside domains. When a reader clicks yes, Polite Pop opens that {name} frame inside the notice (in a dialog on phones) with a direct link underneath. Browser security prevents scripts from reading inside cross origin frames, so Polite Pop cannot tell whether the reader completed the form and waits 60 days before asking again.

## docs.connect.after.unknown
"Sent. Check your inbox." right away, because the browser cannot read the reply.

## docs.connect.no
No

## docs.connect.unknown.opaque
{name} accepts form submissions straight from a reader's browser without exposing the response body to scripts on other domains. Polite Pop posts the email address directly to {name}, shows "Sent. Check your inbox." once the request leaves the browser, and marks the reader as subscribed in `localStorage`. Because the reply is opaque, Polite Pop cannot see if {name} rejected an address.

## docs.connect.after.done
A confirmed signup message as soon as the provider accepts the address.

## docs.connect.unknown.jsonp
Your reader's browser sends the signup directly to {name} through a JSONP callback, matching how {name} handles its own classic embedded forms. When {name} answers, Polite Pop reads whether {name} accepted the address or returned a validation message, and stops asking forever once a signup succeeds. If {name} does not respond within 8 seconds, Polite Pop shows the reader an honest message and, where {name} has its own signup page, offers a link to it.

## docs.connect.kit.intro
Connect your Kit (formerly ConvertKit) form to Polite Pop so visitors get one calm corner invite after real reading, and existing subscribers read undisturbed.

## docs.connect.kit.title
Kit popup form (ConvertKit) after reading

## docs.connect.kit.description
Connect a Kit or ConvertKit form to Polite Pop so readers get one quiet corner signup ask after real reading and existing subscribers read in peace.

## docs.connect.kit.find
1. In your Kit dashboard, open **Grow** in the top navigation and click **Landing Pages & Forms**.
2. Open the form you want to use (choose a Form rather than a Landing Page) and click **Publish** or **Embed** in the top right.
3. Choose the **HTML** tab and copy the form embed code.

## docs.connect.kit.differs
Polite Pop accepts both `app.kit.com` and older `app.convertkit.com` form addresses, posting your reader's email and optional first name straight to Kit with no Polite Pop server or cookies. Instead of interrupting arrivals on a plain timer, it measures active reading across ten slices of your post and waits for a pause. It also spots Kit's `ck_subscriber_id` mark in links from your newsletter, so loyal subscribers clicking through to your blog are never asked to join a list they already read.

## docs.connect.kit.from-substack
Writers who move their list from Substack to Kit and publish essays on their own site often want a gentle way to turn readers into subscribers without turning their blog into a wall of modal overlays. Polite Pop keeps your site feeling like your own home: one small corner card slides in after 20 seconds of reading and half the article, leaves by itself if ignored, and sends signups straight to Kit.

## docs.nav.label
Documentation navigation

## docs.nav.all
All docs

## docs.connect.substack.find
1. Open your Substack publication **Dashboard** and click **Settings** in the left menu.
2. Click **Growth features** to find your publication's embed signup form.
3. Copy the HTML iframe embed code, or simply copy your `substack.com` publication address.

## docs.connect.substack.differs
Substack publication pages do not run custom scripts, so Polite Pop lives on your own website or blog ([see the Substack install note](#install)). Instead of placing a tall iframe block inside every page before a visitor reads a line, Polite Pop costs almost nothing while waiting, watches for active reading time and a pause, and loads your Substack embed frame inside the corner notice only after your reader clicks yes, with a plain subscribe link right below it.

## docs.connect.beehiiv.intro
Connect your beehiiv subscribe form to Polite Pop so readers on your site see one quiet corner ask after real reading and a pause.

## docs.connect.beehiiv.title
beehiiv popup form after real reading

## docs.connect.beehiiv.description
Connect your beehiiv subscribe form to Polite Pop and open the beehiiv embed inside a quiet corner card only after real reading and a pause.

## docs.connect.beehiiv.find
1. In your beehiiv dashboard, open **Subscribers** or **Audience** in the left menu and click **Subscribe forms**.
2. Select an existing subscribe form or create a new one.
3. Click the menu next to **Save** and select **Get embed code** to copy the iframe snippet.

## docs.connect.beehiiv.differs
Polite Pop recognizes both `embeds.beehiiv.com` and `subscribe-forms.beehiiv.com` addresses. Rather than loading an embedded frame on every page view for visitors who skim and leave, Polite Pop runs in about 25 KB gzipped, waits for 20 seconds of active reading across half your article and a pause, and opens your beehiiv frame inside the corner card only when the reader clicks yes. It sets no cookies and includes a direct link below the frame.

## docs.connect.beehiiv.from-substack
If you moved your newsletter from Substack to beehiiv while publishing articles on your own website, Polite Pop gives your site a calm way to invite subscribers without copying aggressive marketing popups. Your guest reads undisturbed on arrival, gets one quiet notice during a natural pause, and completes their beehiiv signup inside the card on desktop or in a dialog on phones.

## docs.connect.mailchimp.intro
Connect your Mailchimp embedded form to Polite Pop to ask for signups after real reading time, article depth, and a pause rather than a blind timer.

## docs.connect.mailchimp.title
Mailchimp popup form after reading and scroll

## docs.connect.mailchimp.description
Replace plain Mailchimp popup timers with real reading time, ten article slices, and pause detection while keeping your tags and consent fields.

## docs.connect.mailchimp.find
1. In Mailchimp, click **Forms** in the left navigation (or open **Audience** and click **Signup forms**).
2. Choose **Embedded forms** under other form types and pick the fields or audience tags you want.
3. Click **Continue** and copy the generated HTML form code.

## docs.connect.mailchimp.differs
Writers often search for a Mailchimp popup delay or scroll setting because ordinary timers count hidden tabs and simple scroll triggers count quick skims. Polite Pop counts time only while the tab is visible and active, checks ten slices of your article, and waits for a pause. It preserves hidden fields from your pasted Mailchimp embed (such as welcome automation tags) and optional GDPR consent checkboxes, sets no cookies, and skips anyone arriving from your newsletter with `mc_eid` in the page address.

## docs.connect.ghost.find
1. In **Ghost Admin**, click the **Settings** gear icon and scroll to the **Growth** section.
2. Open **Signup forms**, click **Embed**, and copy the script snippet (or copy your Ghost site's `/members/api/` address).

## docs.connect.ghost.differs
Polite Pop adapts to where you install it. When it runs on your [Ghost site](#install) itself, clicking yes on the corner notice opens Ghost's own Portal signup screen, so readers get the native membership flow only after real reading and a pause. When Polite Pop runs on a separate website or documentation site on another domain, it fetches a Ghost integrity token and sends a signup magic link directly from the notice, with no cookies or server in between.

## docs.connect.ghost.from-substack
Moving from Substack to Ghost gives you full ownership of your publication and domain. Adding Polite Pop alongside Ghost Portal lets you keep the reading screen completely clear when a guest arrives from search or a shared link, then offer one polite corner invite once they have actually spent time reading your essay and paused.

## docs.connect.buttondown.intro
Connect your Buttondown newsletter to Polite Pop so signups go straight from a quiet corner notice to Buttondown after real reading and a pause.

## docs.connect.buttondown.title
Buttondown popup form after real reading

## docs.connect.buttondown.description
Send newsletter signups straight from a quiet corner notice to your Buttondown list after active reading and a pause, with no cookies or login.

## docs.connect.buttondown.find
1. Sign in to Buttondown, open **Settings**, and click **Embedding**.
2. Scroll to the **Form** section and copy the HTML form snippet (or simply copy your `buttondown.com` newsletter URL).

## docs.connect.buttondown.differs
Buttondown writers usually care deeply about clean, fast pages without tracking bloat. Polite Pop matches that spirit: it loads `async` in about 25 KB gzipped, sets zero cookies, calls no Polite Pop server, and costs a single `localStorage` read for visitors it will not ask. It accepts both `buttondown.com` and older `buttondown.email` addresses, waits for real reading and a pause, sits quietly in a corner on desktop or at the bottom on phones without stealing focus or blocking scrolling, and leaves on its own when ignored.

## docs.connect.buttondown.from-substack
Many writers leave Substack for Buttondown and a personal blog specifically to get away from heavy platform prompts and full screen splash pages. Polite Pop lets your own site invite subscribers like a thoughtful host: your guest reads undisturbed, sees one small corner card during a quiet pause, and can ignore it without clicking a close button.

## docs.connect.mailerlite.intro
Connect current or classic MailerLite embedded forms to Polite Pop for a calm corner notice that asks only after active reading and a pause.

## docs.connect.mailerlite.title
MailerLite popup form after real reading

## docs.connect.mailerlite.description
Connect current or classic MailerLite embedded forms to Polite Pop for a calm corner signup ask that waits for real reading and leaves if ignored.

## docs.connect.mailerlite.find
1. In your MailerLite dashboard, click **Forms** and open the **Embedded forms** tab.
2. Select your form (or create one) and scroll down its **Overview** screen to the embed code section.
3. Select the **HTML code** tab and copy the raw HTML form snippet.

## docs.connect.mailerlite.differs
Polite Pop detects both current MailerLite embedded HTML forms and MailerLite Classic webforms automatically from the code you paste. Instead of loading external form scripts on every page load or covering the screen on arrival, Polite Pop waits for 20 seconds of active reading across half your writing and a 0.7 second scroll pause. Signups post straight from your reader's browser to your MailerLite form address with an optional first name field, no cookies, and no Polite Pop account.

## docs.connect.brevo.intro
Connect your Brevo subscription form to Polite Pop to send signups straight from a corner notice after real reading, with no API key in your page.

## docs.connect.brevo.title
Brevo popup form after real reading

## docs.connect.brevo.description
Connect your Brevo subscription form to Polite Pop with no API key in your page and ask readers to subscribe only after real reading and a pause.

## docs.connect.brevo.find
1. In Brevo, open **Marketing** (or **Contacts**), click **Forms**, and select the **Sign up** tab.
2. Open a subscription form (with captcha turned off for direct inline signups) and continue to the **Share** step.
3. Choose the **HTML** code option rather than the iframe and copy the form snippet.

## docs.connect.brevo.differs
Polite Pop reads your `sibforms.com` form address from the HTML embed snippet and posts your reader's email and optional first name directly from the browser, so a secret Brevo API key never goes in your page ([Setup](/setup/) refuses secret keys). If your Brevo form requires a captcha, Polite Pop warns you instead of dropping signups and lets you move your on page form into the notice ([see any HTML form](/docs/connect/any-form/)).

## docs.connect.emailoctopus.intro
Connect your EmailOctopus form to Polite Pop so readers get one small corner signup notice after they read your post and pause.

## docs.connect.emailoctopus.title
EmailOctopus popup form after real reading

## docs.connect.emailoctopus.description
Paste your EmailOctopus form snippet into Polite Pop to send signups straight from a quiet corner notice after visitors read your post and pause.

## docs.connect.emailoctopus.find
1. In your EmailOctopus dashboard, click **Grow** (or **Forms**) in the left menu and select **Forms**.
2. Open an inline embedded form or create a new one.
3. Click **Add to your website** in the upper right corner and copy the script snippet.

## docs.connect.emailoctopus.differs
When you paste your EmailOctopus script snippet into [Setup](/setup/), Polite Pop extracts your form identifier and sends signups (email and optional first name) straight to your EmailOctopus form endpoint without loading external widget scripts on every visit. It measures active reading time on your article, waits for a quiet pause, never blocks scrolling or steals keyboard focus, and stays away for 3 days if ignored or forever after a signup, using only `localStorage`.

## docs.connect.sendfox.intro
Connect your SendFox form to Polite Pop so visitors who really read your writing can subscribe from a calm corner card. Polite Pop sets no cookies, though Google's reCAPTCHA may set cookies when a reader clicks subscribe.

## docs.connect.sendfox.title
SendFox popup form after real reading

## docs.connect.sendfox.description
Paste your SendFox embed code into Polite Pop so signups go straight from a calm corner card to SendFox after real reading time and a pause.

## docs.connect.sendfox.find
1. In SendFox, open **Grow** (or **Forms**) and click **All forms**.
2. Open your signup form, or click the menu next to it and choose **Get embed code**.
3. Copy the script tag SendFox shows: `<script src="https://sendfox.com/js/embed.js" data-form="your-form-name" async></script>`.
4. Paste that embed code into [Setup](/setup/) as it is. Polite Pop reads your form's name from it.

You can avoid Google's script altogether as a backup option. Turn reCAPTCHA off for the form in SendFox, then copy its HTML `<form>` version that posts to `sendfox.com/form/...` instead of the script tag. Setup refuses a pasted HTML form with reCAPTCHA still on, because SendFox drops a signup without the token.

## docs.connect.sendfox.differs
Polite Pop waits for real reading time, about half the article read, and a pause before asking. Nothing from Google loads beforehand. When a reader clicks subscribe, Polite Pop asks SendFox for the form settings, loads Google's reCAPTCHA script only if reCAPTCHA is on, and sends its token with the signup. Polite Pop reads the reply to show whether SendFox accepted the address or returned an error, and SendFox sends its confirmation email for double opt in.

## docs.connect.loops.intro
Connect your Loops form endpoint to Polite Pop to capture newsletter signups after real reading and a pause, with no backend proxy to maintain.

## docs.connect.loops.title
Loops newsletter form popup after reading

## docs.connect.loops.description
Post newsletter signups straight from Polite Pop to your Loops form endpoint after real reading and a pause, with no backend proxy or cookies.

## docs.connect.loops.find
1. In your Loops dashboard, open **Forms** from the main navigation.
2. Click the **Settings** (or **Install**) tab for your form.
3. Copy the **Form Endpoint** URL starting with `https://app.loops.so/api/newsletter-form/`.

## docs.connect.loops.differs
Loops form endpoints expect a clean browser form submission with no preflight complications and no secret API key exposed in client code. Polite Pop formats `email` and optional `firstName` in the exact simple request shape Loops accepts, reads the JSON response to show a true confirmation or error, and sets zero cookies. Your readers see the corner card only after active reading across ten slices of your post and a quiet pause.

## docs.connect.hubspot.intro
Connect a HubSpot form to Polite Pop for a 25 KB, cookie free signup notice that waits for real reading instead of loading heavy scripts up front.

## docs.connect.hubspot.title
HubSpot popup form after real reading

## docs.connect.hubspot.description
Submit newsletter signups straight to your HubSpot form from a lightweight corner notice that waits for real reading and sets zero cookies.

## docs.connect.hubspot.find
1. In HubSpot, open **Marketing** and click **Forms**.
2. Open your newsletter form, click **Embed** or **Get embed code** in the top right, and copy the embed snippet containing your `portalId` and `formId`.

## docs.connect.hubspot.differs
Paste your HubSpot form embed code (or submission URL) into [Setup](/setup/) and Polite Pop extracts your `portalId` and `formId` automatically. Rather than loading an external marketing bundle and tracking cookies for every casual visitor, Polite Pop loads `async` in about 25 KB gzipped, waits for active reading and a pause, and posts the reader's email, optional first name, page URL, and page title straight to HubSpot's form submission API.

## docs.connect.any-form.title
Popup for any HTML newsletter signup form

## docs.connect.any-form.description
Connect AWeber, ActiveCampaign, or any plain HTML signup form to Polite Pop, or move an existing on page form with a captcha into the notice.

## docs.connect.any-form.h1
Connect any HTML signup form

## docs.connect.any-form.lede
If your email provider is not listed by name, paste its HTML embed `<form>` into [Setup](/setup/) and Polite Pop will post straight to it.

## docs.connect.any-form.steps.heading
Paste a standard HTML form

## docs.connect.any-form.steps.text
Providers such as AWeber, ActiveCampaign, and custom mailing list tools give you a plain HTML `<form>` snippet with an `action` URL. Paste that HTML into [Setup](/setup/). Polite Pop reads the form's `action`, HTTP method, email field name, optional first name and consent checkbox names, hidden inputs, and bot honeypot traps, then turns them into a clean configuration like the example below.

Because browsers block scripts from reading cross origin form replies, your reader sees "Sent. Check your inbox." once the form submits.

## docs.connect.any-form.limits.heading
Forms with a captcha or extra required fields

## docs.connect.any-form.limits.text
Polite Pop refuses to post blindly to a pasted form that contains a captcha, extra required fields beyond first name and consent, or anything that looks like a secret API key. Sending without a required captcha token would cause your provider to drop the signup silently.

For those forms, render your provider's own form element on your page (hidden if you prefer) and tell Polite Pop to move that element into the notice when your reader clicks yes, using `open.element` with `move: true` as shown below.

## docs.connect.webhook.title
Newsletter signup webhook and Zapier popup

## docs.connect.webhook.description
Send Polite Pop newsletter signups directly from the browser to a Zapier, Make, Pipedream, or Formspree webhook, or to your own HTTPS endpoint.

## docs.connect.webhook.h1
Connect a webhook or your own endpoint

## docs.connect.webhook.lede
Send signups straight from your reader's browser to Zapier, Make, Pipedream, Formspree, or an HTTPS route on your own server.

## docs.connect.webhook.hook.heading
Send signups to a webhook URL

## docs.connect.webhook.hook.text
Paste a webhook catch URL from Zapier, Make, Pipedream, or a form address from Formspree into [Setup](/setup/) or directly into `signup`. Polite Pop recognizes those addresses automatically and sends the signup straight from the browser with no secret API key in your page.

Formspree returns readable JSON so your reader sees real confirmation or error feedback. Automation webhooks accept the submission opaquely across origins, so Polite Pop shows "Sent. Check your inbox." as soon as the request is sent.

## docs.connect.webhook.fields.heading
Fields sent with each signup

## docs.connect.webhook.field.email
The email address your reader typed. Always included.

## docs.connect.webhook.field.name
Your reader's first name, included when the optional name field is enabled and filled.

## docs.connect.webhook.field.consent
The string `yes` when you set a `consent` checkbox label and the reader checks it.

## docs.connect.webhook.field.page
The full URL of the page where your reader signed up.

## docs.connect.webhook.endpoint.heading
Post to your own HTTPS endpoint

## docs.connect.webhook.endpoint.text
If you paste any other `https://` address (or configure `provider: 'endpoint'` as below), Polite Pop sends a JSON `POST` request containing the fields above with an `Accept: application/json` header.

Return a normal HTTP `200` JSON object (and allow your site's origin with CORS headers if your API lives on another domain) so Polite Pop can confirm the signup and stop asking that browser again. Return an error status or `{ ok: false, message }` to show a retry message. Never place a secret API key in client configuration.

## docs.install.h1-builder
{name}: Polite Pop setup

## docs.install.steps.heading
How to set it up

## docs.install.tag.heading
Which script tag to choose

## docs.install.tag.text
[Setup](/setup/) offers three ways to load Polite Pop. By default it copies a script tag pinned to one exact version with a subresource integrity hash, so the file running on your site never changes behind your back.

If you prefer automatic bug fixes without editing your template later, pick the self updating tag shown below (which carries no integrity hash). You can also download a zip archive to serve the files from your own domain. Every option loads `async` in about 25 KB gzipped and never blocks page rendering.

## docs.install.check.heading
Verify that it works

## docs.install.check.text
Before pasting the snippet, use **Send a test signup** in [Setup](/setup/) with your own email address to confirm your provider connection.

After publishing your site, open any article and add `?politepop=debug` to the end of the page address: if Polite Pop decides at start not to ask, it prints one console line with the reason (for example `Polite Pop: not asking (shown)`), and prints nothing while it waits or when it shows. Read for 20 seconds across half the post and pause to watch the notice arrive naturally, or run `PolitePop.show()` in the console to open it at once.

## docs.install.wordpress.intro
Add Polite Pop to WordPress in a couple of minutes by pasting one lightweight `async` script into your site header, with no heavy popup builder plugin.

## docs.install.wordpress.title
Add a newsletter popup to WordPress

## docs.install.wordpress.description
Add Polite Pop to your WordPress site in minutes by pasting one lightweight async script tag into your header with no heavy popup builder plugin.

## docs.install.wordpress.steps
1. Configure your notice in [Setup](/setup/) and copy the script snippet.
2. In your WordPress dashboard, open **Plugins**, click **Add New Plugin**, and install and activate the free **WPCode** plugin (formerly Insert Headers and Footers).
3. In the left sidebar, open **Code Snippets** and click **Header & Footer**.
4. Paste your Polite Pop snippet into the **Header** box and click **Save Changes**.

## docs.install.ghost.steps
1. Set up your notice in [Setup](/setup/) and copy the script snippet.
2. Sign in to **Ghost Admin** and click the **Settings** gear icon in the bottom left corner.
3. Scroll to the **Advanced** section and click **Code injection**.
4. Paste your Polite Pop snippet into the **Site footer** (or **Site header**) tab and click **Save**.

## docs.install.squarespace.intro
Add Polite Pop to Squarespace with site wide Code Injection so visitors see one quiet corner notice only after real reading and a pause.

## docs.install.squarespace.title
Squarespace newsletter popup with custom code

## docs.install.squarespace.description
Add Polite Pop to Squarespace through Website Tools Code Injection so visitors see one calm corner newsletter notice after real reading.

## docs.install.squarespace.steps
1. Build your notice in [Setup](/setup/) and copy the script snippet.
2. In your Squarespace dashboard, open **Website** and click **Pages** (or press `/` on your keyboard and search for **Code Injection**).
3. Scroll to the bottom of the side panel, click **Website Tools** (or **Custom Code**), and select **Code Injection**.
4. Paste your snippet into the **Header** field and click **Save**.

## docs.install.webflow.intro
Add Polite Pop to your Webflow blog post template or site settings so readers see a quiet corner signup ask only after they read and pause.

## docs.install.webflow.title
Webflow email popup setup with custom code

## docs.install.webflow.description
Add a quiet email signup notice to your Webflow blog template or site settings by pasting one async Polite Pop script inside the head tag.

## docs.install.webflow.steps
1. Configure your notice in [Setup](/setup/) and copy the script snippet.
2. Open your project in the Webflow Designer and click **Pages** in the left toolbar.
3. Hover over your blog post template (or use **Site settings** and **Custom code** for the whole site) and click the **Settings** gear icon.
4. Scroll to **Custom code**, paste the snippet into **Inside `<head>` tag**, click **Save**, and **Publish** your site.

## docs.install.blogger.intro
Add Polite Pop to your Blogger blog with an HTML and JavaScript gadget so visitors are asked to subscribe only after real reading and a pause.

## docs.install.blogger.title
Blogger email subscription popup setup

## docs.install.blogger.description
Add an email subscription notice to your Blogger blog using an HTML and JavaScript layout gadget that waits for real reading before asking.

## docs.install.blogger.steps
1. Build your notice in [Setup](/setup/) and copy the script snippet.
2. Sign in to Blogger and click **Layout** in the left menu.
3. Click **Add a Gadget** in your footer or sidebar section and choose **HTML/JavaScript**.
4. Leave the **Title** box empty, paste your snippet into **Content**, click **Save**, and click the **Save** icon at the bottom right of the Layout screen.

## docs.install.static-html.intro
Add Polite Pop to any hand coded HTML site or static site generator by pasting one `async` script tag into your layout or hosting the files yourself.

## docs.install.static-html.title
Newsletter popup for a static HTML site

## docs.install.static-html.description
Paste one async script tag into your static HTML layout or serve the files from your own domain for a cookie free newsletter signup notice.

## docs.install.static-html.steps
1. Set up your notice in [Setup](/setup/) and copy the script snippet (or download the zip file to host the bundle in your own repo).
2. Open your shared page layout or the HTML file for your articles.
3. Paste the snippet right before the closing `</head>` tag (or right before `</body>`).
4. Save and deploy your static files as usual.

## docs.install.other.intro
Install Polite Pop on Framer, Carrd, Wix, or any website builder that lets you paste custom script tags into your page header or footer.

## docs.install.other.title
Newsletter popup for Framer, Carrd, and Wix

## docs.install.other.description
Install Polite Pop on Framer, Carrd, Wix, or any site builder that supports custom header or footer scripts, with no account or cookies.

## docs.install.other.steps
1. Build your notice in [Setup](/setup/) and copy the script snippet.
2. Open your website builder's site settings and look for **Custom Code** or **Code Injection** (or search your builder's help center for custom code).
3. Paste the snippet into the site wide header or footer code field rather than a visual embed box inside the page body.
4. Save and publish your site.

## docs.install.substack.steps
1. In your Substack **Dashboard**, open **Settings** and click **Growth features** to copy your embed code (or your `substack.com` address).
2. Paste it into [Setup](/setup/) and copy the Polite Pop script snippet.
3. Open the website you own outside Substack (see [install guides](/docs/#platforms)) and paste the snippet into its header code.
4. Publish your site so engaged readers there can subscribe to your Substack.

## docs.ghost.title
Add a polite newsletter popup to Ghost

## docs.ghost.description
Install Polite Pop in Ghost Admin code injection and connect Ghost Portal or magic link signups, asking readers only after active reading.

## docs.ghost.h1
Set up Polite Pop with Ghost

## docs.ghost.lede
Ghost runs both your website and your newsletter. Paste the script into Ghost code injection, and connect Ghost signups to open Portal or send magic links.

## docs.ghost.install.heading
Install the script on Ghost

## docs.ghost.connect.heading
Connect Ghost newsletter signups

## docs.substack.title
Substack signup popup for a website you own

## docs.substack.description
Substack pages block custom scripts. Install Polite Pop on a website you own to open your Substack signup form after visitors read and pause.

## docs.substack.h1
Set up Polite Pop with Substack

## docs.substack.lede
Substack's own pages do not allow custom scripts. Run Polite Pop on a website you own to open your Substack signup form for engaged readers.

## docs.substack.install.heading
Install on a website you own

## docs.substack.connect.heading
Connect your Substack signup form

## docs.own.title
Show your own popup or banner politely

## docs.own.description
Use Polite Pop's reading time and pause rules to reveal your own HTML dialog or hidden banner, or fire a custom DOM event for your own code.

## docs.own.h1
Show your own popup politely

## docs.own.lede
Use Polite Pop's reading rules without its corner card. Reveal an element already on your page or dispatch a DOM event once a reader is engaged.

## docs.own.element.heading
Reveal your own HTML element

## docs.own.element.text
Set `show` to `{ element: { selector, how, modal } }`. By default, `how: "auto"` opens a `<dialog>` as a modal, shows a `[popover]`, or removes `hidden` from another element. Add `data-polite-yes` and `data-polite-no` to buttons inside it to report the reader's answer.

## docs.own.event.heading
Run code on a custom event

## docs.own.event.text
Set `show` to `{ event: "your-event" }` when a script builds your popup. Polite Pop draws nothing and dispatches that `CustomEvent` on `document` once asking is polite. Listen for the event on `document`, run your code, and call `PolitePop.record("dismissed")` or `PolitePop.record("signedUp")` so cooldowns apply.

## docs.own.rules.heading
Same reading rules and cooldowns

## docs.own.rules.text
Custom asks follow the same rules, waiting for 20 active reading seconds, half the article read, a scroll pause, and 3 days between asks. Pass `when` or `waitDays` to change them, and see [options](/docs/options/) for all triggers.

## docs.exit-intent.title
Exit intent alternative for desktop and mobile

## docs.exit-intent.description
Learn why exit intent popups misfire on phones and interrupt readers, and how waiting for real reading and a pause offers a calmer alternative.

## docs.exit-intent.h1
A calmer alternative to exit intent popups

## docs.exit-intent.lede
Exit intent popups try to catch people at the door, and on phones they guess wrong. Waiting for real reading and a pause treats visitors far better.

## docs.exit-intent.what.heading
What exit intent does and why it grates

## docs.exit-intent.what.text
An exit intent popup watches the mouse pointer and fires an overlay the moment the pointer moves toward the top of the browser window, as if the visitor is about to close the tab or click the address bar.

In practice, people reach toward the top of their browser for plenty of ordinary reasons: switching tabs to check a reference, bookmarking your essay to finish tonight, or copying the link to share with a colleague. Firing a screen blocking modal when a guest has barely read three lines feels less like an invitation and more like someone blocking the doorway. Even saying no forces the reader to stop and hunt for a close button.

## docs.exit-intent.phones.heading
Why exit intent fails on phones

## docs.exit-intent.phones.text
Phones have no hovering mouse pointer, so there is no cursor moving toward the top of a window to measure. Popup tools that promise mobile exit intent have to guess from other gestures instead, most often upward scrolling or back button behavior.

On a narrow phone screen, scrolling up a few paragraphs is how a careful reader rereads a sentence, checks a subheading, or looks back at a chart. Triggering a popup on an upward scroll punishes the exact people paying the closest attention to your writing. For that reason, Polite Pop never runs exit intent on phones. Phone readers only ever see a quiet bottom card after real reading and a pause.

## docs.exit-intent.instead.heading
Ask during a pause after real reading

## docs.exit-intent.instead.text
The best moment to invite someone to your newsletter is right after they have enjoyed a piece of your writing and paused to take it in, not while they are trying to leave. Polite Pop makes that its default rule ([see every detail in how it works](/how-it-works/)):

- Active reading clock: counts only while the tab is visible and the reader moved within the last 30 seconds.
- Real article depth: splits your writing into ten slices and requires half of them to stay in view for real reading time (20 seconds by default).
- A quiet pause: waits until scrolling stopped at least 0.7 seconds ago and nothing on the page is busy.
- Zero work to ignore: slides in a small corner card on desktop or a bottom card on phones without taking focus or blocking scrolling, and leaves on its own after resting if ignored.

## docs.exit-intent.use.heading
If you still want a desktop leaving rule

## docs.exit-intent.use.text
Sometimes a writer wants to ask engaged desktop readers who finish a quick read and reach for the tab bar before pausing long enough on the page. Polite Pop includes an optional `leaving` trigger designed without the usual bad habits.

It runs on desktop only, never on phones. More importantly, it does nothing at all until the reader has already logged 10 seconds of active reading time (you can raise `seconds` in [options](/docs/options/)). Someone who bounces right away is left in peace. Once 10 seconds of real reading have passed, moving the pointer out through the top of the window makes the ask polite for 1.5 seconds. Combine `reading` and `leaving` in [Setup](/setup/) or with the snippet below.

## docs.popups-and-seo.title
Do popups hurt SEO: intrusive interstitials

## docs.popups-and-seo.description
Read what Google Search Central says about intrusive interstitials, how a small corner notice after reading differs, and why page speed stays fast.

## docs.popups-and-seo.h1
Popups, search, and intrusive interstitials

## docs.popups-and-seo.lede
Search guidance targets popups that cover the writing people came to read, especially right after arriving on a phone. A small corner notice after reading is a different pattern.

## docs.popups-and-seo.rule.heading
What Google says about intrusive interstitials

## docs.popups-and-seo.rule.text
Google Search Central's guidance on intrusive interstitials and dialogs focuses on overlays that block a visitor's view of the primary content they clicked a search result to read. When someone taps a link on a phone and immediately hits a full screen promotional modal or a standalone gate they must dismiss before seeing the article, the page frustrates readers and makes the underlying content harder to access.

That guidance draws a clear line between blocking overlays that obscure main text on arrival and modest banners that use a small, reasonable share of the screen and stay easy to dismiss. No script can promise higher search rankings, and Google does not certify or approve third party popup libraries. What you control as a publisher is whether your site blocks readers or lets them read.

## docs.popups-and-seo.notice.heading
How a corner notice after reading differs

## docs.popups-and-seo.notice.text
An arrival interstitial interrupts every visitor at zero seconds and hides the main column. Polite Pop is built around the opposite behavior so a guest arriving from search reads your article right away without anything in front of the words:

- Nothing shows on arrival: by default a reader must spend 20 seconds actively reading across half of the writing and come to a 0.7 second pause before anything appears.
- Scrolling and focus stay free: on desktop a small card sits in a bottom corner; on phones (under 640 px) a card at least 76 px tall sits at the bottom of the screen, covering the bottom lines of text until the reader answers or it leaves, and tapping yes on a phone opens the signup form as a dialog over a light dimmed backdrop. It never takes keyboard focus and never blocks scrolling.
- Silence works as no: if the reader keeps reading and ignores the card, the character rests after 9 seconds and the notice leaves by itself 45 seconds later.

## docs.popups-and-seo.speed.heading
Page speed and zero layout shift

## docs.popups-and-seo.speed.text
Slow third party scripts and jumping layouts hurt readers as much as blocking modals do. Polite Pop stays light and out of your document's layout flow:

- Loads after content: the script tag uses `async`, so it never blocks HTML parsing or first paint.
- Small footprint: the default bundle is about 25 KB gzipped with every newsletter provider included, and a character loads separately, only on pages where Polite Pop may ask.
- Zero layout shift: the notice lives in its own shadow root outside normal page flow and slides in using CSS transforms only, so it never pushes paragraphs down the screen.
- Quiet on repeat visits: for readers already subscribed or inside a waiting period, Polite Pop does one `localStorage` read and builds no DOM at all, with no cookies and no calls to a Polite Pop server.

## docs.popups-and-seo.checklist.heading
A practical checklist before adding any signup ask

## docs.popups-and-seo.checklist.text
Whether you use Polite Pop or another tool on your site, running through six quick checks keeps your pages welcoming for readers arriving from search:

- Open your article from a phone browser and confirm the headline and opening paragraphs are completely uncovered on arrival.
- Scroll up a few lines on a phone to make sure rereading a paragraph does not trigger a fake exit popup.
- Verify the script loads `async` and shifts zero pixels of article text when the notice appears.
- Check that keyboard focus stays where the reader left it and that pressing Escape anywhere on the page closes the card while it shows, unless one of your site's own dialogs is open.
- Confirm dismissing or ignoring the ask keeps it away for days rather than firing again on the next post.
- Test our [reading rules](/how-it-works/) or build your own setup in [Setup](/setup/).

## docs.compare.checked
Checked against public docs and pricing on {date}.

## docs.compare.h1
Polite Pop compared with popup builders

## docs.compare.fair
Full marketing popup suites and WordPress popup builders are built for stores and growth teams that need coupon wheels, split testing dashboards, targeting rules, and server analytics. If you need a campaign suite, those tools exist for good reason. Polite Pop does one quiet job for writers and small publishers: wait until a guest has actually read your post and paused, show one corner notice with no cookies or account, and stay free under the [MIT license](/license/).

## docs.compare.title
Free popup builder alternative for writers

## docs.compare.description
Compare Polite Pop with full marketing popup suites and see when one free, cookie free corner notice after real reading fits your site better.

## docs.compare.lede
Honest comparisons between Polite Pop and traditional popup tools, with verified facts and clear reasons why you might pick either one.

## docs.changelog.title
Changelog: version 2.0 and earlier releases

## docs.changelog.description
See what changed in Polite Pop 2.0, including the MIT license, the reading and pause engine, animated characters, and the full version 1 history.

## docs.changelog.h1
Changelog

## docs.changelog.lede
Every release of Polite Pop, starting with version 2.0 going free and open source under the [MIT license](/license/).

## docs.changelog.v2
- Free for personal and commercial sites under the [MIT license](/license/), with source on GitHub and version 1 installs kept working unchanged.
- Rewritten [reading engine](/how-it-works/) with an active visible clock, ten article slices, and pause detection while nothing is busy.
- Shadow root notice (desktop corner, phone bottom) that steals no focus, blocks no scrolling, rests after 9 seconds, and leaves 45 seconds later, plus Peek first.
- Connects to the provider you already use (Kit, Mailchimp, beehiiv, Substack, and others; [guides](/docs/#providers) publish once a real test signup passes), [any HTML form](/docs/connect/any-form/), and [webhooks](/docs/connect/webhook/), with no cookies or server.
- Animated [characters](/docs/characters/) and a published prompt for making your own single file SVG character.
- Login free [Setup](/setup/) with version 1 import, test signups, integrity hashes, zip downloads, and [platform embedding](/docs/platforms/).
- About 25 KB gzipped `async` default bundle.

## docs.changelog.v1.heading
Version 1 release history

## docs.license.title
Polite Pop MIT license and version 1 installs

## docs.license.description
Read the Polite Pop MIT open source license for personal and commercial sites, plus details for version 1 customers whose installs keep working.

## docs.license.h1
License

## docs.license.lede
Starting with version 2.0, Polite Pop is free and open source for personal and commercial websites under the MIT license, with its source at `github.com/panphora/polite-pop`.

## docs.license.mit.heading
The MIT license

## docs.license.bought.heading
If you paid for version 1

## docs.license.bought.text
Thank you for supporting Polite Pop early on and helping shape what it became. Your existing version 1 install keeps working exactly as it is today: none of the files your website loads have changed or moved.

You can leave your current script untouched for as long as you like. Whenever you want the version 2 reading engine, characters, or new provider support, paste your old version 1 snippet into [Setup](/setup/) to carry your setup across for free.

## docs.index.title
Polite Pop documentation and setup guides

## docs.index.description
Find every Polite Pop install guide, email provider connection page, options table, character guide, and article on reading rules and search.

## docs.index.h1
Documentation

## docs.index.lede
Install Polite Pop where your posts live, connect where signups go, or trigger your own popup.

## docs.start.heading
Start here

## docs.start.setup.title
Build your snippet in Setup

## docs.start.setup.text
Open the Setup page, pick your options and character, and copy your script snippet.

## docs.start.install.title
Install it on your website

## docs.start.install.text
Paste the script snippet into the site builder or HTML where your posts live.

## docs.start.connect.title
Connect your newsletter provider

## docs.start.connect.text
Send signups straight from your reader's browser to the service that sends your emails.

## docs.start.own.title
Show your own popup politely

## docs.start.own.text
Trigger your own popup or custom code only when it is polite to ask.

## docs.platforms.grid.heading
Website platforms

## docs.platforms.grid.text
Pick the platform where your website runs to paste the Polite Pop script.

## docs.providers.grid.heading
Newsletter providers

## docs.providers.grid.text
Pick the newsletter provider where new subscribers' email addresses are sent.

## docs.reference.heading
Reference

## docs.learn.heading
Articles and comparisons

## docs.privacy.title
Privacy policy: what is stored and sent

## docs.privacy.description
Polite Pop sets no cookies and sends us nothing. Signups go straight to your email provider, and politepop.com counts visits without cookies.

## docs.privacy.h1
Privacy policy

## docs.privacy.lede
The Polite Pop script sets no cookies on your site and sends nothing to Polite Pop. Signups go straight to your email provider, and politepop.com counts visits without cookies.

## docs.privacy.library.heading
The script on your website

## docs.privacy.library.text
Polite Pop sets no cookies and sends us nothing, with no server, account, or database. In your reader's browser, localStorage under politepop saves shown, opened, closed, and signup times, waiting 3 days after showing, 14 after closing, and never asking after signup. Default settings also write POLITE_POP_LAST_SEEN_DATE so version 1 setups agree.

It checks the page address for newsletter marks like Kit's ck_subscriber_id or Mailchimp's mc_eid to skip subscribers, sending it nowhere. On signup, your reader's browser sends email, plus name or consent "yes" if asked, straight to your email provider under its terms and privacy policy. HubSpot, webhooks, and form endpoints also receive the page address. For a SendFox form with reCAPTCHA on, Polite Pop loads Google's reCAPTCHA script only when the reader clicks subscribe, under Google's privacy policy and terms. Google may set its own cookies then, and nothing from Google loads before that click or when reCAPTCHA is off.

Cloudflare Pages serves cdn.politepop.com like any web host. Host the file yourself or use npm and nothing loads from politepop.com.

## docs.privacy.site.heading
Visits to politepop.com

## docs.privacy.site.text
Hyperclay hosts politepop.com and www.politepop.com and counts visits on its own servers, with no other analytics company. Counting uses no cookies, surveys, session recordings, or profiles of people, and saves nothing in your browser unless you opt out. It records page views, referring base addresses, and utm or ref tags, never other address parts or # (including Setup share links). It also records device type, browser, operating system, country from time zone (not IP), scroll depth, visible tab time, sections reached, page speed, marked button clicks (copy, download, GitHub), unresponsive or repeated clicks (element position, no text), and grouped JavaScript errors without quoted text. Visitor codes combine IP address, browser name, and a daily secret deleted after 48 hours. IPs are discarded at once, so days cannot be linked. Data is deleted within a year.

Counting waits for interaction and skips automated browsers and Global Privacy Control. Visit [https://politepop.com/#clay-analytics-off](https://politepop.com/#clay-analytics-off) once and this browser is never counted again. [https://politepop.com/#clay-analytics-on](https://politepop.com/#clay-analytics-on) turns it back on.

This site sells nothing now. Orders made before Polite Pop went free were handled by LemonSqueezy, which keeps its own order records under its own privacy policy.

## docs.privacy.setup.heading
Setup

## docs.privacy.setup.text
[Setup](/setup/) saves your setup in this browser's localStorage under `politepop-setup`. Share links carry the setup after `#c=` in the address, and browsers never send that part to any server. The live preview uses a demo form and never sends a signup anywhere.

When you paste an old snippet into the "Coming from v1" box, it runs in a sealed frame on the page and only its settings come out. In embed mode inside the WordPress plugin, Setup loads from https://politepop.com/setup/embed/ and saves nothing in the browser. Visits to that address are counted like any other page, separately from visits to Setup on politepop.com.

## docs.privacy.wordpress.heading
The WordPress plugin

## docs.privacy.wordpress.text
The WordPress plugin ships the Polite Pop script inside the plugin itself, so your readers never contact politepop.com.

Setup loads from politepop.com only when the site owner clicks the button on the plugin's settings screen. That sends the site's origin address, for example https://example.com, so Setup can hand the setup back. The setup itself travels after # in the address.

## docs.privacy.contact.heading
Contact

## docs.privacy.contact.text
For questions about privacy or to report a problem, open an issue on [GitHub](https://github.com/panphora/polite-pop/issues).

## docs.not-found.title
Page not found

## docs.not-found.h1
Page not found

## docs.not-found.lede
If you followed an old link to the paid member area, it is gone because Polite Pop is free now. Everything you need is linked below.

## docs.not-found.links
- [Go to the homepage](/)
- [Open Setup](/setup/)
- [Read the docs](/docs/)
- [How it works](/how-it-works/)

## notes
Outside sources verified and read on 2026-12-14:
- Google Search Central, "Avoid intrusive interstitials and dialogs": https://developers.google.com/search/docs/appearance/avoid-intrusive-interstitials (read 2026-12-14)
- WPCode Documentation (WordPress), "Using the Global Header & Footer settings": https://wpcode.com/docs/using-the-global-header-footer-settings/ (read 2026-12-14)
- Ghost Tutorials, "How to use Code Injection": https://ghost.org/tutorials/code-injection/ (read 2026-12-14)
- Ghost Help Center, "Embeddable signup forms": https://ghost.org/help/embeddable-signup-forms/ (read 2026-12-14)
- Squarespace Help Center, "Using code injection" (updated menu path via Website > Pages > Website Tools / Custom Code > Code Injection, or `/` search): https://support.squarespace.com/hc/en-us/articles/205815908-Using-code-injection (read 2026-12-14)
- Webflow Help Center, "Custom code in head and body tags": https://help.webflow.com/hc/articles/115003282788-Custom-code-in-head-and-body-tags (read 2026-12-14)
- Google Blogger Help, "Change the design of your blog": https://support.google.com/blogger/answer/176290 (read 2026-12-14)
- Substack Support, "Can I embed a signup form for my Substack publication?": https://support.substack.com/hc/en-us/articles/360038472532-Can-I-embed-a-signup-form-for-my-Substack-publication- (read 2026-12-14)
- Substack Support Center (confirmed Substack publication pages do not accept custom JavaScript): https://support.substack.com/ (read 2026-12-14)
- Kit Help Center, "Form embedding basics": https://help.kit.com/en/articles/426002-form-embedding-basics (read 2026-12-14)
- beehiiv Help Center, "Creating an embedded subscribe form": https://support.beehiiv.com/hc/en-us/articles/14297880784919-Creating-an-embedded-subscribe-form (read 2026-12-14)
- Mailchimp Help Center, "Add an Embedded Signup Form to Your Website": https://mailchimp.com/help/add-an-embedded-signup-form-to-your-website/ (read 2026-12-14)
- Buttondown Docs, "Building your subscriber base" (Settings > Embedding): https://docs.buttondown.com/subscribers/building-your-subscriber-base (read 2026-12-14)
- MailerLite Help, "How to create an embedded form": https://www.mailerlite.com/help/how-to-create-an-embedded-form (read 2026-12-14)
- Brevo Help Center, "Create a sign-up form in Brevo": https://help.brevo.com/hc/en-us/articles/21013387697170-Create-a-sign-up-form-in-Brevo (read 2026-12-14)
- EmailOctopus Knowledge Base, "How to add form code to your website": https://help.emailoctopus.com/article/161-how-to-add-form-code-to-your-website (read 2026-12-14)
- SendFox Help, "How do I create and embed a SendFox signup form?": https://help.sendfox.com/article/117-how-do-i-create-and-embed-a-sendfox-signup-form (read 2026-12-14)
- Loops Documentation, "Custom form endpoint guide": https://loops.so/docs/forms/custom-form (read 2026-12-14)
- HubSpot Knowledge Base, "Style and embed HubSpot forms on an external site": https://knowledge.hubspot.com/forms/use-hubspot-forms-on-an-external-site (read 2026-12-14)

Cuts forced by limits:
- `docs.changelog.v2` (140 words at most): grouped the 2.0 additions into seven concise items so every major addition fits comfortably inside the 140 word cap.
- `docs.connect.<provider>.find` (60 words at most) and `docs.install.<builder>.steps` (80 words at most): kept menu navigation steps strictly to the path that yields the HTML/script snippet Polite Pop detects, omitting optional styling submenus.

Facts needed that were not in the brief:
- None beyond the external builder, provider, and Google Search Central documentation verified above.
