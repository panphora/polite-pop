<?php
defined( 'ABSPATH' ) || exit;
?>
<div class="cfg"><noscript><p class="cfg-noscript">Setup needs JavaScript to run in this browser.</p></noscript>
      <div class="cfg-layout">
        <form class="cfg-steps" data-form="" autocomplete="off" novalidate=""><section class="step" id="step-where" aria-labelledby="step-where-title">
      <h2 id="step-where-title"><span class="step-number" aria-hidden="true">0</span>Where it goes</h2>
      <label class="switch">
        <input type="checkbox" role="switch" data-placement="off">
        <span class="switch-track" aria-hidden="true"></span>
        <span>Turn Polite Pop off</span>
      </label>
      <p class="help">Turns Polite Pop off across your whole site while keeping your settings below.</p>
      <fieldset class="where-controls" data-where-fieldset="">
        <legend class="sr-only">Where Polite Pop appears</legend>
        <label class="switch">
          <input type="checkbox" role="switch" data-placement="posts" checked="">
          <span class="switch-track" aria-hidden="true"></span>
          <span>Show on all posts</span>
        </label>
        <label class="switch">
          <input type="checkbox" role="switch" data-placement="pages">
          <span class="switch-track" aria-hidden="true"></span>
          <span>Show on all pages</span>
        </label>
        <div class="field">
          <span class="field-name">Or place this shortcode on individual posts and pages</span>
          <div class="shortcode-row">
            <code class="shortcode-code" data-shortcode="">[polite_pop]</code>
            <button type="button" class="plain-button" data-action="copy-shortcode">Copy shortcode</button>
            <span class="shortcode-copied" data-shortcode-result="" role="status"></span>
          </div>
        </div>
        <p class="help">Works on any post or page that contains it, even with both switches above turned off.</p>
        <details class="advanced" data-where-more="">
          <summary>More settings</summary>
        
                <label class="field">
                  <span class="field-name">Where the article is</span>
                  <input type="text" data-field="content" spellcheck="false" placeholder="For example article">
                </label>
                <p class="help">Enter a CSS selector for your post text, or leave it empty so Polite Pop finds it automatically.</p>
                <label class="field">
                  <span class="field-name">Wait until this element comes into view <span class="tag" data-tag="reached">Extra polite</span></span>
                  <input type="text" data-field="reached" spellcheck="false" placeholder="For example #comments">
                </label>
                <p class="help">Give a CSS selector near the end of the post so Polite Pop waits until your reader reaches it.</p>
                <div class="pair">
                  <label class="field">
                    <span class="field-name">Ask on these pages</span>
                    <textarea data-field="include" rows="3" spellcheck="false"></textarea>
                  </label>
                  <label class="field">
                    <span class="field-name">Never on these pages</span>
                    <textarea data-field="exclude" rows="3" spellcheck="false"></textarea>
                  </label>
                </div>
                <p class="help">Write one page address per line. A single * matches one part and ** matches any number, so /blog/** covers every post under /blog/.</p>
              </details>
      </fieldset>
    </section><fieldset class="steps-controls" data-steps-fieldset=""><legend class="sr-only">Notice settings</legend><section class="step" id="step-who" aria-labelledby="step-who-title">
            <h2 id="step-who-title"><span class="step-number" aria-hidden="true">1</span>Who asks</h2>
            <p class="help">Pick an illustrated character that reacts, the subtle waving hand, or none for a plain card.</p>
            <fieldset class="picks">
              <legend class="sr-only">Notice character</legend>
              <div class="pick-list" data-characters=""><p class="help">Loading the characters.</p></div>
            </fieldset>
            <fieldset class="segmented">
              <legend class="field-name">Which corner</legend>
              <label><input type="radio" name="side" value="left" data-field="side"><span>Left</span></label>
              <label><input type="radio" name="side" value="right" data-field="side"><span>Right</span></label>
            </fieldset>
            <fieldset class="segmented">
              <legend class="field-name">Notice style</legend>
              <label><input type="radio" name="style" value="card" data-field="style"><span>Plain card</span></label>
              <label><input type="radio" name="style" value="storybook" data-field="style"><span>Wooden shelf</span></label>
            </fieldset>
            <label class="switch">
                <input type="checkbox" role="switch" data-field="peek">
                <span class="switch-track" aria-hidden="true"></span>
                <span>Peek first</span>
                <span class="tag" data-tag="peek">Extra polite</span>
              </label>
            <p class="help">Only the character appears at first, and the card opens only if your reader clicks it.</p>
          </section><section class="step" id="step-say" aria-labelledby="step-say-title">
            <h2 id="step-say-title"><span class="step-number" aria-hidden="true">2</span>What it says</h2>
            <label class="field">
              <span class="field-name">The question</span>
              <textarea data-field="text" rows="3"></textarea>
            </label>
            <div class="pair">
              <label class="field">
                <span class="field-name">Yes button</span>
                <input type="text" data-field="yes">
              </label>
              <label class="field">
                <span class="field-name">No button</span>
                <input type="text" data-field="no">
              </label>
            </div>
            <p class="help">Leave the no button empty to show only the small close button.</p>
            <div data-when-opens="signup" data-when-form="ours">
              <div class="pair">
                <label class="field">
                  <span class="field-name">Signup button</span>
                  <input type="text" data-field="button">
                </label>
                <label class="field">
                  <span class="field-name">After a signup</span>
                  <input type="text" data-field="success" placeholder="Leave empty for the default thank you">
                </label>
              </div>
              <label class="switch">
                <input type="checkbox" role="switch" data-field="askName">
                <span class="switch-track" aria-hidden="true"></span>
                <span>Ask for first name too</span>
              </label>
              <label class="switch">
                <input type="checkbox" role="switch" data-field="consentOn">
                <span class="switch-track" aria-hidden="true"></span>
                <span>Add a consent checkbox</span>
              </label>
              <label class="field" data-consent-label="">
                <span class="field-name">Checkbox text</span>
                <input type="text" data-field="consent">
              </label>
              <label class="switch">
                <input type="checkbox" role="switch" data-field="credit">
                <span class="switch-track" aria-hidden="true"></span>
                <span>Show a Polite Pop link</span>
              </label>
              <p class="help">It helps other writers find Polite Pop, and turning it off is fine and free.</p>
            </div>
          </section><section class="step" id="step-when" aria-labelledby="step-when-title">
            <h2 id="step-when-title"><span class="step-number" aria-hidden="true">3</span>When it asks</h2>
            <p class="help">Polite Pop waits until your reader has read for this long, then waits for a quiet pause. Higher numbers ask later.</p>
            <p class="help" data-when-custom="" hidden="">This setup uses its own rule in code, which the reading time field cannot show. Changing this field replaces that rule with its value.</p>
            <label class="control">
              <span>Reading time</span>
              <span class="tag" data-tag="seconds">Extra polite</span>
              <span class="control-value"><b data-out="seconds">20</b> s</span>
              <input type="range" data-field="seconds" min="5" max="120" step="1">
            </label>
            <label class="switch">
                <input type="checkbox" role="switch" data-field="leaving">
                <span class="switch-track" aria-hidden="true"></span>
                <span>Also ask when they are about to leave (desktop)</span>
              </label>
            <details class="advanced">
              <summary>More settings</summary>
              
              <div class="pair">
                <label class="field">
                  <span class="field-name">Wait after showing the ask <span class="tag" data-tag="shownDays">Extra polite</span></span>
                  <select data-field="shownDays">
                    <option value="0">Do not wait</option>
                    <option value="1">1 day</option>
                    <option value="3">3 days</option>
                    <option value="7">7 days</option>
                    <option value="14">14 days</option>
                    <option value="30">30 days</option>
                    <option value="never">Never ask again</option>
                  </select>
                </label>
                <label class="field">
                  <span class="field-name">Wait after a no <span class="tag" data-tag="dismissedDays">Extra polite</span></span>
                  <select data-field="dismissedDays">
                    <option value="7">7 days</option>
                    <option value="14">14 days</option>
                    <option value="30">30 days</option>
                    <option value="60">60 days</option>
                    <option value="90">90 days</option>
                    <option value="never">Never ask again</option>
                  </select>
                </label>
              </div>
              <label class="switch">
                <input type="checkbox" role="switch" data-field="phones">
                <span class="switch-track" aria-hidden="true"></span>
                <span>Ask on phones too</span>
              </label>
            </details>
          </section><section class="step" id="step-opens" aria-labelledby="step-opens-title">
            <h2 id="step-opens-title"><span class="step-number" aria-hidden="true">4</span>What yes opens</h2>
            <fieldset class="choices">
              <legend class="sr-only">What yes opens</legend>
              <label><input type="radio" name="yesOpens" value="ours" data-field="yesOpens"><span>Polite Pop's signup form</span></label>
              <label data-own-only="" hidden=""><input type="radio" name="yesOpens" value="embed" data-field="yesOpens"><span>Your platform's own signup form</span></label>
              <label data-own-only="" hidden=""><input type="radio" name="yesOpens" value="code" data-field="yesOpens"><span>Your own signup code</span></label>
              <label><input type="radio" name="yesOpens" value="link" data-field="yesOpens"><span>A link to another page</span></label>
              <label><input type="radio" name="yesOpens" value="element" data-field="yesOpens"><span>Something already on the page</span></label>
            </fieldset>
            <p class="help" data-compare-hint="" hidden="">Switch between the first two choices to compare both forms in the preview.</p>
            <p class="help" data-when-opens="signup" data-when-form="ours">Paste your signup form, its address, or your newsletter page, and this page works out your provider. Secret API keys never go here.</p>
            <p class="help" data-when-opens="signup" data-when-form="embed">Paste the embed code from your newsletter platform. Your readers see that form inside the card, just as your platform made it.</p>
            <p class="help" data-when-opens="signup" data-when-form="code">Polite Pop still waits for a polite moment. When your reader says yes, it runs your code, so your own signup form opens.</p>
            <div class="paste">
              <div class="paste-code">
                <div class="paste-input" data-when-opens="signup" data-when-form="ours embed">
                  <label class="field">
                    <span class="field-name" data-when-form="ours">Embed code from your newsletter service</span>
                    <span class="field-name" data-when-form="embed">Your platform's embed code</span>
                    <textarea data-field="paste" rows="3" spellcheck="false" placeholder="&lt;form action=&quot;https://...&quot;&gt;"></textarea>
                  </label>
                  <p class="help">Polite Pop uses this code to show your signup form when your reader says yes.</p>
                  <p class="found" data-found="" role="status"></p>
                </div>
                <fieldset class="segmented" data-when-opens="signup" data-when-form="ours">
                  <legend class="field-name">Where the form opens</legend>
                  <label><input type="radio" name="signupIn" value="auto" data-field="signupIn"><span>In card</span></label>
                  <label><input type="radio" name="signupIn" value="dialog" data-field="signupIn"><span>In dialog</span></label>
                </fieldset>
                <label class="field" data-when-opens="signup" data-when-form="code">
                  <span class="field-name">What yes runs</span>
                  <input type="text" data-field="call" spellcheck="false" placeholder="For example openSignupForm()">
                </label>
                <div data-when-opens="link">
                  <label class="field">
                    <span class="field-name">Page address</span>
                    <input type="url" data-field="link" spellcheck="false" placeholder="https://">
                  </label>
                  <label class="switch">
                    <input type="checkbox" role="switch" data-field="newTab">
                    <span class="switch-track" aria-hidden="true"></span>
                    <span>Open in a new tab</span>
                  </label>
                </div>
                <div data-when-opens="element">
                  <label class="field">
                    <span class="field-name">Which element</span>
                    <input type="text" data-field="selector" spellcheck="false" placeholder="For example #signup-form">
                  </label>
                  <label class="switch">
                    <input type="checkbox" role="switch" data-field="move">
                    <span class="switch-track" aria-hidden="true"></span>
                    <span>Move it into the card</span>
                  </label>
                  <p class="help">Enter a CSS selector for a form or box on your page. Off scrolls to it, and on moves it into the card.</p>
                </div>
              </div>
              <div class="yes-preview">
                <span class="field-name" aria-hidden="true" data-yes-preview-name=""></span>
                <iframe data-yes-preview="" sandbox="allow-scripts"></iframe>
                <div class="yes-preview-host" data-yes-preview-host="" hidden=""></div>
              </div>
            </div>
            <div class="own-code" data-when-opens="signup" data-when-form="code">
              <p class="field-name" id="own-code-name">Code for your page</p>
              <pre class="code" aria-labelledby="own-code-name"><code data-code=""></code></pre>
              <p class="help">The last step adds this code under the script tag for you.</p>
            </div>
            <div class="test-signup" data-test-signup="" hidden="">
              <label class="field">
                <span class="field-name">Try a real signup</span>
                <span class="inline">
                  <input type="email" data-field="testEmail" autocomplete="email" inputmode="email" placeholder="you@yourdomain.com">
                  <button type="button" class="plain-button" data-action="test-signup">Send a test signup</button>
                </span>
              </label>
              <p class="help">Pressing the button sends only this address straight to your provider, and nothing goes to Polite Pop.</p>
              <p class="result" data-test-result="" role="status"></p>
            </div>
          </section></fieldset>
          

          

          

          

          
        </form>

        
        
      </div></div>
<template id="setup-copy">
    <p data-copy="found.provider">Found your {name} form, and signups go straight to it.</p>
    <p data-copy="found.kitScript">Kit's JavaScript embed hides the form's address, so Polite Pop cannot use it. Copy from the "HTML" tab in the same Kit embed dialog instead.</p>
    <p data-copy="found.mailerliteScript">MailerLite's JavaScript snippet hides the form's address, so Polite Pop cannot use it. Copy from the "HTML code" tab on the same MailerLite embed page instead.</p>
    <p data-copy="found.frame">Found {name}. Its form opens in its own small window, so a test signup is not offered here.</p>
    <p data-copy="found.endpoint">Found a signup address, and Polite Pop will send each email straight to it.</p>
    <p data-copy="found.any-form">Found a signup form, and Polite Pop will send to its address with the same fields.</p>
    <p data-copy="found.secret">This looks like a secret API key, which must never sit on a public web page. Paste your public signup form or its address instead.</p>
    <p data-copy="found.captcha">This form uses a captcha, which only works on your provider's page. Use a form without one, or choose a link to your signup page above.</p>
    <p data-copy="found.fields">This form requires more than an email and a name. Make the extra fields optional at your provider, or choose a link to the form above.</p>
    <p data-copy="found.tryEmbed">Or choose your platform's own signup form above, which shows this form as it is.</p>
    <p data-copy="found.embed">Your embed code is ready, and your readers see this form inside the card.</p>
    <p data-copy="found.embedAddress">This is a web address. Copy the HTML embed code from your platform and paste it here.</p>
    <p data-copy="found.linkNoSignup">This setup link left out where signups go, for safety. Paste your signup form or address above.</p>
    <p data-copy="found.unknown">Polite Pop could not find a signup form or address here. The provider guides show what to paste for each service.</p>
    <p data-copy="consent.default">Yes, send me new posts by email.</p>
    <p data-copy="who.wave">Wave</p>
    <p data-copy="who.nobody">None</p>
    <p data-copy="who.failed">The characters could not load. Reload the page to try again.</p>
    <p data-copy="test.needEmail">Type an email address for the test signup.</p>
    <p data-copy="test.sending">Sending.</p>
    <p data-copy="test.pending">It worked. Your provider sent a confirmation email, and the signup counts once you confirm it.</p>
    <p data-copy="test.done">It worked, and that address is now on your list.</p>
    <p data-copy="test.sent">Sent. Your provider does not report back to the browser, so check your subscriber list to confirm it arrived.</p>
    <p data-copy="test.failed">The test signup did not go through.</p>
    <p data-copy="test.cannot">This setup cannot send a test signup from this page.</p>
    <p data-copy="yesPreview.name.ours">Preview form</p>
    <p data-copy="yesPreview.name.embed">Preview embed</p>
    <p data-copy="yesPreview.name.code">Preview code</p>
    <p data-copy="yesPreview.name.link">Preview link</p>
    <p data-copy="yesPreview.name.element">Preview element</p>
    <p data-copy="yesPreview.frame">{name} shows its own signup form here.</p>
    <p data-copy="yesPreview.opens">Your signup form opens here.</p>
    <p data-copy="yesPreview.runs">Yes runs</p>
    <p data-copy="yesPreview.newTab">Yes opens this address in a new tab.</p>
    <p data-copy="yesPreview.sameTab">Yes opens this address in the same tab.</p>
    <p data-copy="yesPreview.moves">Yes moves this element into the card.</p>
    <p data-copy="yesPreview.scrolls">Yes scrolls the page to this element.</p>
    <p data-copy="get.missing.signup">Yes opens the signup form, but step 4 has no newsletter yet. Your readers would have nowhere to sign up.</p>
    <p data-copy="get.missing.embed">Yes opens your platform's form, but step 4 has no embed code yet. Paste the embed code from your platform.</p>
    <p data-copy="get.missing.link">Yes opens a link, but the address in step 4 is empty or not a valid web address.</p>
    <p data-copy="get.missing.selector">Yes opens something on the page, but step 4 does not name an element yet.</p>
    <p data-copy="get.missing.reached">The "Wait until this element comes into view" field in step 3 is not a valid CSS selector, so Polite Pop would never ask.</p>
    <p data-copy="get.loading">Preparing your snippet.</p>
    <p data-copy="get.failed">The snippet could not be built because the release list did not load. Reload to try again.</p>
    <p data-copy="get.copied">Copied. Paste it into your site.</p>
    <p data-copy="get.copiedLatest">Copied the self-updating tag.</p>
    <p data-copy="get.copyFailed">Copying was blocked, so copy the selected code by hand.</p>
    <p data-copy="get.preparing">Building the zip.</p>
    <p data-copy="get.downloaded">Your zip is in your downloads, so open example.html to try it.</p>
    <p data-copy="get.downloadFailed">The download did not finish, so reload the page and try again.</p>
    <p data-copy="reset.confirm">Clear this setup and start over from the defaults?</p>
    <p data-copy="exampleTitle">Polite Pop example</p>
    <p data-copy="exampleHeading">Try your own Polite Pop setup</p>
    <p data-copy="exampleBody">Read down this page and pause for a moment, just as a reader on your website would. Polite Pop watches active tab time and reading pace as you scroll. Your notice will appear in the corner after the reading time you chose.

This page loads your own polite-pop-config.js file rather than a demo form. Any signup you send from here is real and goes straight to your email provider.

Once Polite Pop has asked, this browser remembers locally and waits before asking again. Press the button below to clear that memory and test the notice again right away.</p>
    <p data-copy="exampleAgain">Start again</p>
    <p data-copy="readmeTitle">Polite Pop, your files</p>
    <p data-copy="readmeIntro">This folder holds the Polite Pop script, your setup in polite-pop-config.js, and an example page you can open from disk.</p>
    <p data-copy="readmeUpload">Upload the polite-pop folder to the top of your website.</p>
    <p data-copy="readmePaste">Paste these two lines before &lt;/body&gt; on every page.</p>
    <p data-copy="readmeOwn">Then add this code on the same pages.</p>
    <p data-copy="readmeTry">Open example.html in your browser to try your setup from disk first.</p>
    <p data-copy="readmeChange">To change your setup later, open this address in your browser:</p>
    <p data-copy="readmeLicense">Free under the MIT license, and LICENSE.txt has the full text.</p>
  </template>
