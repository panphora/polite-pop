# Changelog

## 2.0.0

- Polite Pop is now free and open source under the MIT license at https://github.com/panphora/polite-pop, with no account or member login, and installs from npm with `npm install polite-pop`.
- Setup at https://politepop.com/setup/ runs with no account and a live preview, where you copy one script tag or download the files.
- By default Polite Pop waits for 20 seconds of active reading while the tab is visible and the article is on screen, then waits for a pause before asking. Slow scrolling at reading pace counts, and fast skimming past about two screen heights a second counts nothing.
- Notices wait 3 days after being shown, 14 days after a no, and never appear again after a signup. Readers who arrive from a link marked by your Kit or Mailchimp newsletter count as already subscribed.
- The notice sits as a small card in a corner on desktop and at the bottom on phones, never covers the article or steals keyboard focus, closes on Escape, and leaves on its own when ignored. It uses no exit intent on phones and weighs about 25 KB gzipped.
- Signups go straight from the reader's browser with no cookies and no Polite Pop server to Kit, Mailchimp, beehiiv, Substack, Ghost, Buttondown, MailerLite, Brevo, EmailOctopus, SendFox, Loops, HubSpot, any HTML form, or webhooks. On "Yes" the notice can also open a link, your own popup, or any element on the page.
- A character animated from real video can sit on the notice (a waving hand by default, a cat, a dog, a hedgehog, a robin, or a slug), and a published prompt lets you draw your own.
- The small Polite Pop credit link appears only in the signup step, on by default, and anyone can switch it off in Setup. Every v1 file on cdn.politepop.com stays byte for byte as it is, checked before every release, and v1 download links keep working.

## v1.4.17

- demo doesn't overlap content any more
- paid subscribers
  - adding getting started section
  - instructions for website platforms: webflow, wordpress, blogger, etc.
- configurator for paid subscribers
  - saves previous values and reloads them
  - can edit styles in a sidebar and see them live update
  - ability to hide "name" field
  - ability to turn off hedgehog
- ability to self-host polite pop
- ability to show the full demo on ANY site polite pop is embedded on
- made it harder for host site to interfere with polite pop styles
- license agreement

#### Updated 6/21/22

- support for MailerLite's email platform (with documentation)
- support for ConvertKit's quarantined status
- support for loading Polite Pop only on certain pages (URL matcher)
- created this changelog

#### Updated 6/25/22

- ability to render Polite Pop's elements where you want (instead of just into `document.body`) using `renderMainPopInto`, `renderExitIntentPopInto`, and `renderModalInto`
- fixed bug: now you're able to change a pop's text color
- new `staticRenderMode` option, which prevents Polite Pop's default behavior and just renders its elements as unchanging HTML &mdash; useful for customers who've purchased the Platform License
- allow PolitePop to be called more than once (will simply re-render with new options) &mdash; useful for customers who've purchased the Platform License

#### Updated 7/7/22

- support for SendFox's email platform (with documentation)
- support for EmailOctopus' email platform (with documentation)

#### Updated 8/8/22

- ability to make popover's YES button open a URL instead of triggering the signup modal: pass in URL(s) to `politePopYesLink` and/or `exitIntentPopYesLink`

#### Updated 10/9/22

- ability to load Polite Pop only when on a certain page or group of pages
  - `loadWhenPageIs`
    - use when you want to use Polite Pop on a certain page and all of its descendent pages
    - e.g. `loadWhenPageIs: "blog"` will cause Polite Pop to load whenever `blog` is part of the url
      - ❌ `https://example.com/about`
      - ✅ `https://example.com/blog`
      - ✅ `https://example.com/blog/my-first-post`
      - ✅ `https://example.com/blog/my-second-post`
  - `loadWhenPageIsInside`
    - use when you want to use Polite Pop only on a page's descendent pages
    - e.g. `loadWhenPageIsInside: "blog"` will cause Polite Pop to load ONLY WHEN then current page is inside the `blog` part of the url
      - ❌ `https://example.com/about`
      - ❌ `https://example.com/blog`
      - ✅ `https://example.com/blog/my-first-post`
      - ✅ `https://example.com/blog/my-second-post`


## v1.2.4-beta

- paid subscribers
  - instructions for getting your form's action attribute
- configurator
  - can edit basic styles
  - can edit content of pops
  - ability to copy code and paste it into your website
- support for email platforms
  - convertkit (ajax)
  - mailchimp (jsonp)


## v1.0.0-beta

- support for pops
- support for modal
- keeps track of scroll percentage (relative to requirement)
- keeps track of time percentage (relative to requirement)
- toast notification when subscribed successfully
- started creating the configurator
  - editing basic options
  - copyable code
  - synax highlighting code
- CDN setup
