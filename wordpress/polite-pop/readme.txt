=== Polite Pop ===
Contributors: {{fact.wporgUsername}}
Tags: newsletter, email signup, subscribe, mailing list, email list
Requires at least: 6.0
Tested up to: {{fact.testedUpTo}}
Requires PHP: 7.4
Stable tag: 2.0.0
License: MIT
License URI: https://opensource.org/licenses/MIT

Polite Pop asks your readers to subscribe only after real reading and a pause. It asks once, then stays away. It is free and sets no cookies.

== Description ==

Your website is your home. If you're inviting someone into your home, you should be polite, especially before making an ask.\n\nMost popups block the screen the moment a page opens. Polite Pop waits until your reader has really read and paused. Then it shows a small corner card and asks once. On yes, it can show a newsletter signup form, open a link, or show an element already on your page.

* It waits for real reading, 20 seconds and half the article by default, so skims never count.\n* It asks only after scrolling and movement stop, so it never breaks your reader's focus.\n* It waits 3 days, 14 after dismissal, and never asks after signup, to respect your reader's answer.\n* It remembers signups and recognizes clicks from your newsletter, so current subscribers read in peace.\n* It sits in a corner without covering text or stealing focus, so your readers can keep reading.\n* It closes on Escape and leaves by itself when ignored, because silence is already a clear answer.\n* It skips exit intent on phones, because scrolling up on a small screen is normal reading.\n* It uses no cookies and sends Polite Pop nothing, because signup scripts should not track your readers.

In WordPress, Polite Pop adds one screen under Settings, then Polite Pop. Open the configurator with a live preview inside that screen, or paste a script tag from politepop.com. Nothing runs on your site until you click Save Changes. The plugin then adds its local script and your setup to the footer of every page.

Polite Pop works with Kit, Substack, beehiiv, Mailchimp, Ghost, Buttondown, MailerLite, Brevo, EmailOctopus, SendFox, Loops, HubSpot, and any form or webhook. Signups go straight from your reader's browser to your email provider, with no Polite Pop server or account in between.

= Source code =

This plugin ships a readable copy of the script, and the full source and build tools are public: {{fact.sourceUrl}}

== External services ==

The configurator loads from politepop.com only when you click the button on the settings screen. Loading it sends your site's origin address, such as https://example.com, to politepop.com so the configurator can hand your setup back to that page. Your saved setup travels in the part of the address after "#", which browsers do not send to the server. Your readers never contact politepop.com.\n\nWhen one of your readers signs up, their browser sends their email address, and their name if the form asks for it, straight to the email provider you chose in your setup. That provider's own terms and privacy policy apply.

* Polite Pop terms and license: https://politepop.com/license/
* Polite Pop privacy policy: {{fact.privacyUrl}}

== Installation ==

1. Install Polite Pop from your WordPress Plugins screen and activate it.\n2. Open Settings, then Polite Pop, in your WordPress admin menu.\n3. Click Open configurator to design your notice, or paste the script tag from politepop.com.\n4. Click Save Changes to add Polite Pop to your site.

== Frequently Asked Questions ==

= Is Polite Pop free? =

Yes. Polite Pop is free under the MIT license. The source code is public. You need no account, no login, and no payment.

= Does it slow my site down or load anything from other servers? =

No. The script files ship inside the plugin. Nothing loads from a CDN. Polite Pop loads in the footer and starts after the page loads. Your readers never contact politepop.com.

= What does it store about my readers? =

Polite Pop sets no cookies and uses no server. Your reader's browser remembers locally when an ask last appeared and whether they signed up. Signups go straight from your reader's browser to your email provider.

= How do I turn it off on some pages, or for a while? =

Use the page rules in the configurator to choose which pages show an ask. To turn Polite Pop off for a while, empty the setup box and click Save Changes. You can leave the plugin active.

== Screenshots ==

1. The Polite Pop settings screen with the configurator and live preview open.
2. The Polite Pop notice in the corner of a blog post after reading.

== Changelog ==

= 2.0.0 =
* First release of the Polite Pop WordPress plugin.
