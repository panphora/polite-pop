√ design
√ console.log("is mobile")
  √ should be dynamic, allow resizing of page
√ console.log("mobile pop popped")
  √ trigger rules are the same as desktop pop
√ console.log("mobile exit intent popped")
  √ except exit intent event, which can be combined into a single event
     √ add new watcher to exit intent that watches scroll as well as the screen width
√ don't allow desktop pop to trigger if mobile pop has
√ research how .polite-pop and .polite-pop__pop classes are used
√ improve classes so they work with mobile
  √ classes 
    √ make .polite-pop__pop generic
    √ add .polite-pop__pop--desktop
    √ add .polite-pop__pop--mobile
  √ add classes to existing html
√ build HTML and CSS for mobile pop based on design
  √ use classes
    √ .polite-pop
    √ .polite-pop__pop
    √ .polite-pop__pop--main
    √ .polite-pop__pop--mobile
√ animate HTML and CSS in on correct event
√ get exit intent working
√ hook up yes, no buttons
√ hook up close button

√ change polite pop bubble on homepage to:
  √ bait: "In this age where it's become socially acceptible to manipulate mass psychology in order to √ scale profits, human experience has lost some of its meaning."
    √ "Tell me more" / "Dismiss"
  √ cincher: "What does a more human world look like?"
    √ "The default on the web is to treat each visitor as an impersonal opportunity, optimizing our needs over theirs: more time on page, more clicks, more items in the shopping cart."
    √ "What if the default was caring about each individual's experience and needs instead?"
    √ "In my newsletter, I explore ways the web is becoming more human, allowing space for people to be messy and figure things out for themselves, instead of pressuring them into actions that don't serve them."

√ add shadow to mobile bubble (all offset, no x/y)


√ DESIGN: bubble on homepage
  √ arrow pointing to bubble: this is polite pop
  √ arrow pointing to hedgehog: you can remove this
  √ little red (X) next to hedgehog, when pressed removed hedgehog
√ hide intro items before relavant pop appears
  √ opacity 0 -> opacity 1


√ clicking little red (X) removes hedgehog
√ stop animating hedgehog wave because it causes flashing...
  √ used a gif
√ switch backend to formspree

√ make reponsive: modal
  √ smaller padding
  √ smaller close button
  √ smaller text
  √ remove hedgehog
  √ smaller button text
  √ smaller button padding


# feedback
❌ exit intent rules for mobile
  use main rules instead (scroll + timing)

❌ click backdrop closes modal
  disable this

❌ wait 3 days before it can pop again
  same day is fine, even 0 seconds later

❌ pops take up too much space
  it should always be out of the way

✅ demo should be on the front page

✅ demo should be mobile responsive




add same lead generator to demo page (and personal site, and animatize, and freelance rate)
  WRITE 1 PAGE GUIDE, split into 4 emails (intro idealistic, practical, practical soft sell, hard sell)
    selling the mission of polite marketing, not polite pop
    theory: treating visitors like people makes them more likely to treat you like a person
      1. organic traffic is the most valuable, viral traffic is spawned from generosity
      2. how to be consistent & win: long term success comes from assembling a tribe and serving them
      3. how to build great content: get in touch with your truth, that thing you're embarassed of, then share it trusting other people will connect to it too
      4. polite marketing is knowing other people browse the web like you do: looking for something real, something authentic, something not auto-generated, with real care put into it
record demo for v1.5 polite pop launch
send email to current customers asking for feedback
  (convertkit-export-2022-12-24-2791169.csv AND LemonSqueezy)
  (consider reaching out to platform customers too, ask if they got it integrated)
  show mobile demo


test to make sure timing/events feel right
get style options working
get other options working
  `character: null` option working
  + all NEW OPTIONS

⭐️ disable mobile pop from popping on configurator page



customizations
  mobilePolitePopHtml: defaults to pop html
  mobileExitIntentPopHtml: defaults to exit intent pop html
  ✋ mobilePolitePopPosition: defaults to top
  ✋ mobileExitIntentPosition: defaults to top

  screenWidthWhereMobileBecomesDesktop: defaults to 850
  showPopCloseButtonOnMobile: defaults to true
  renderMainMobilePopInto: defaults to body
  renderExitIntentMobilePopInto: defaults to body
  disableOnMobile

  √ REMOVE: minScreenWidthInPixelsRequired

  styles
    mobilePopTextColor
    mobilePopBackgroundColor
    ❌ mobilePopBorder
    ❌ mobilePopRoundedCorners

    mobilePopYesButtonTextColor
    mobilePopYesButtonHoverTextColor
    mobilePopYesButtonBackgroundColor
    mobilePopYesButtonHoverBackgroundColor
    mobilePopYesButtonBorder
    mobilePopYesButtonHoverBorder

    mobilePopNoButtonTextColor
    mobilePopNoButtonHoverTextColor
    mobilePopNoButtonBackgroundColor
    mobilePopNoButtonHoverBackgroundColor
    mobilePopNoButtonBorder
    mobilePopNoButtonHoverBorder

√ behavior
  √ mobile exit intent pop triggers when
    √ scrolled at least `exitIntentPopScrollPercentageRequired`
    √ time elapsed at least `exitIntentPopTimeInSecondsRequired`
    √ if they scroll up fast NEED TESTING ON THIS
      √ -100y in 300ms?

  √ hedgehog
    √ no hedgehog animation
    √ uses hedgehog picture if hedgehog enabled
  √ regular pop can't trigger except on desktop
  √ mobile pop counts as a pop
    √ mobile pop popping makes it so regular pop can't pop for 3 days
    √ desktop pop popping makes it so mobile pop can't pop for 3 days
  √ mobile pop uses same scroll/timing rules

configurator
  INSTEAD OF NEW TABS
    layer desktop and mobile previews on top of each other
    add two sections to options:
      desktop
        w/ styles button
      then mobile
        w/ styles button

docs
  remove `minScreenWidthInPixelsRequired`
  remove `onBelowMinScreenWidth`
  add ALL NEW OPTIONS

demo
  if mobile, show different flow...

secret menu
  add support for triggering mobile pops

FIX: hedgehog flashes while waving


consider next
  add support for beehiv/substack/ghost, maybe by triggering their popup after a user clicks "sure"
  allow replacing content inside modal
    would need good default styles for modal (instead of current styles)
      should be able to swap in tailwind typography, blank canvas/reset, or use the default
  allow switching off exit intent










