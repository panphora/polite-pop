=== Polite Pop ===
Contributors: psiph
Tags: newsletter, email signup, subscribe, mailing list, email list
Requires at least: 6.0
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 2.0.0
License: MIT
License URI: https://opensource.org/licenses/MIT

Polite Pop asks your readers to subscribe only after real reading and a pause. It asks once, then stays away. It is free and sets no cookies.

== Description ==

Your website is your home. If you're inviting someone into your home, you should be polite, especially before making an ask.

Most popups block the screen the moment a page opens. Polite Pop waits until your reader has really read and paused. Then it shows a small corner card and asks once. On yes, it can show a newsletter signup form, open a link, or show an element already on your page.

* It waits for real reading, 20 seconds at reading pace by default, so skims never count.
* It asks only after scrolling and movement stop, so it never breaks your reader's focus.
* It waits 3 days, 14 after dismissal, and never asks after signup, to respect your reader's answer.
* It remembers signups and recognizes clicks from your newsletter, so current subscribers read in peace.
* It sits in a corner without covering text or stealing focus, so your readers can keep reading.
* It closes on Escape and leaves by itself when ignored, because silence is already a clear answer.
* It skips exit intent on phones, because scrolling up on a small screen is normal reading.
* It uses no cookies and sends Polite Pop nothing, because signup scripts should not track your readers.

In WordPress, Polite Pop adds one screen under Settings, then Polite Pop. Design your notice right on that screen with a live preview, or open Advanced to edit the JSON or paste a script tag from politepop.com. Nothing runs on your site until you click Save Changes. The plugin then adds its local script and your setup to the footer of the posts and pages you choose.

Polite Pop works with Kit, Substack, beehiiv, Mailchimp, Ghost, Buttondown, MailerLite, Brevo, EmailOctopus, SendFox, Loops, HubSpot, Formspree, and any HTML form or webhook. Signups go straight from your reader's browser to your email provider, with no Polite Pop server or account in between.

= Source code and fonts =

This plugin ships the readable source of its scripts in `js/polite-pop.js`, `js/source/` and `setup/`. The minified files in `js/` are built from `js/source/` with esbuild. The project is developed at https://github.com/panphora/polite-pop

The settings screen uses the DM Sans font bundled locally in `setup/fonts/` under the SIL Open Font License 1.1 (`setup/fonts/OFL.txt`).

== External services ==

Setup and the front-end script run from local files inside this plugin. Neither your WordPress admin screen nor your visitors contact politepop.com automatically. Plain documentation links on the settings screen open politepop.com only if you click them, and the optional credit link in the signup card is off by default on WordPress.

When a reader submits Polite Pop's signup form on your site, or when an administrator clicks Send a test signup on the settings screen, the browser sends the email address (plus first name or consent choice if enabled, and the page address for HubSpot, Formspree, or webhooks) straight to the email provider configured in your setup. If you configure Substack or beehiiv, clicking Yes on the notice loads that publication's hosted embed frame from substack.com or beehiiv.com inside the card or dialog. Each provider's own terms and privacy policy apply.

If you configure a SendFox loader form, submitting the form fetches that form's public settings from sendfox.com. When that SendFox form has reCAPTCHA turned on at SendFox, the browser also loads Google reCAPTCHA from www.google.com/recaptcha/api.js to request a verification token, which sends browser and network signals such as the visitor's IP address to Google.

* Polite Pop terms and license: https://politepop.com/license/
* Polite Pop privacy policy: https://politepop.com/privacy/
* Kit terms and privacy policy: https://kit.com/terms and https://kit.com/privacy
* Substack terms and privacy policy: https://substack.com/tos and https://substack.com/privacy
* beehiiv terms and privacy policy: https://www.beehiiv.com/tou and https://www.beehiiv.com/privacy
* Mailchimp terms and privacy policy: https://mailchimp.com/legal/terms/ and https://www.intuit.com/privacy/statement/
* Ghost terms and privacy policy: https://ghost.org/terms/ and https://ghost.org/privacy/
* Buttondown terms and privacy policy: https://buttondown.com/legal/terms and https://buttondown.com/legal/privacy
* MailerLite terms and privacy policy: https://www.mailerlite.com/legal/terms-of-service and https://www.mailerlite.com/legal/privacy-policy
* Brevo terms and privacy policy: https://www.brevo.com/legal/termsofuse/ and https://www.brevo.com/legal/privacypolicy/
* EmailOctopus terms and privacy policy: https://emailoctopus.com/legal/terms and https://emailoctopus.com/legal/privacy
* SendFox terms and privacy policy: https://sendfox.com/tos and https://sendfox.com/privacy
* Loops terms and privacy policy: https://loops.so/terms and https://loops.so/privacy
* HubSpot terms and privacy policy: https://legal.hubspot.com/terms-of-service and https://legal.hubspot.com/privacy-policy
* Formspree terms and privacy policy: https://formspree.io/legal/terms-of-service/ and https://formspree.io/legal/privacy-policy/
* Google reCAPTCHA terms and privacy policy: https://policies.google.com/terms and https://policies.google.com/privacy

== Installation ==

1. Install Polite Pop from your WordPress Plugins screen and activate it.
2. Open Settings, then Polite Pop, in your WordPress admin menu.
3. Choose your character, question, timing, and newsletter form in Setup, or paste a script tag under Advanced.
4. Click Save Changes to add Polite Pop to your site.

== Frequently Asked Questions ==

= Is Polite Pop free? =

Yes. Polite Pop is free under the MIT license. The source code is public. You need no account, no login, and no payment.

= Does it slow my site down or load anything from other servers? =

No. The script files ship inside the plugin. Nothing loads from a CDN. Polite Pop loads in the footer and starts after the page loads. Neither your admin screen nor your readers contact politepop.com.

= What does it store about my readers? =

Polite Pop sets no cookies and uses no server. Your reader's browser remembers locally when an ask last appeared and whether they signed up. Signups go straight from your reader's browser to your email provider.

= How do I turn it off on some pages, or for a while? =

In section 0 (Where it goes) on the Polite Pop settings screen, toggle Show on all posts or Show on all pages separately, or turn both off and place the `[polite_pop]` shortcode on only the posts or pages you want. To turn Polite Pop off across your whole site while keeping your settings, turn on Turn Polite Pop off and click Save Changes.

== Screenshots ==

1. The Polite Pop settings screen with Setup and its live preview built in.
2. The Polite Pop notice in the corner of a blog post after reading.

== Changelog ==

= 2.0.0 =
* First release of the Polite Pop WordPress plugin.
