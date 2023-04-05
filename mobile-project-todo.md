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



if viewport changes after bubble pops, display the correct pop: mobile vs desktop
  move `.animate` up to `body` and have a specific class
    `.polite-popped-active--main` and `.polite-popped-active--exit-intent`
    display the right one depending on the breakpoint
generate breakpoint variable for css when `screenWidthWhereMobileBecomesDesktop` is passed in


build HTML and CSS for mobile pop based on design
  use classes
    .polite-pop
    .polite-pop__pop
    .polite-pop__pop--main
    .polite-pop__pop--mobile
animate HTML and CSS in on correct event

change polite pop bubble on homepage to:
  bait: "In the age of AI, automation, and manipulation, I'm working on making the world more human."
    "I'm interested" / "No, thanks"
  cincher: "A more human world"
    "So many businesses are focused on raw numbers: conversion rates, page views, keyword rankings, cost per acquisition."
    "They lose sight of the bigger picture."
    "Human beings are browsing your sites. And human beings cannot be captured by numbers. Let's explore what a more human world looks like together:"
bubble on homepage
  arrow pointing to bubble: this is polite pop
  arrow pointing to hedgehog: you can remove this
  little red (X) next to hedgehog, when pressed removed hedgehog
switch backend of it to formspree
add same bubble to demo page (and personal site, and animatize, and freelance rate)
record demo
send email to current customers asking for feedback
  (convertkit-export-2022-12-24-2791169.csv AND LemonSqueezy)
  show demo
  (consider reaching out to platform customers too, ask if they got it integrated)
  
test to make sure timing/events feel right
hook up yes, no buttons
hook up close button
get style options working
get other options working
  without hedgehog
  + all NEW OPTIONS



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
    mobilePopNoButtonTextColor
    mobilePopNoButtonHoverTextColor
    mobilePopNoButtonBackgroundColor
    mobilePopNoButtonHoverBackgroundColor

behavior
  mobile exit intent pop triggers when
    scrolled at least `exitIntentPopScrollPercentageRequired`
    time elapsed at least `exitIntentPopTimeInSecondsRequired`
    if they scroll up fast NEED TESTING ON THIS
      -100y in 300ms?


  hedgehog
    no hedgehog animation
    uses hedgehog picture if hedgehog enabled
  regular pop can't trigger except on desktop
  mobile pop counts as a pop
    mobile pop popping makes it so regular pop can't pop for 3 days
    desktop pop popping makes it so mobile pop can't pop for 3 days
  mobile pop uses same scroll/timing rules
  mobile exit intent is defined as

configurator
  add new tabs: Main Pop mobile tab
    switch desktop pop and inputs for mobile when mobile tab selected
    MOBILE POP TEXT
    add mobile styles to sidebar
      (two sections: Desktop, Mobile)
  add new tabs: Exit Intent Pop mobile tab
    switch desktop pop and inputs for mobile when mobile tab selected
    MOBILE POP TEXT
    add mobile styles to sidebar
      (two sections: Desktop, Mobile)

docs
  remove `minScreenWidthInPixelsRequired`
  remove `onBelowMinScreenWidth`
  add ALL NEW OPTIONS


✋ modal
  ✋ smaller padding
  ✋ smaller close button
  ✋ smaller text
  ✋ smaller hedgehog
  ✋ smaller inputs
  ✋ smaller button text
  ✋ smaller button padding



consider next
  add support for beehiv/substack/ghost, maybe by triggering their popup after a user clicks "sure"
  allow replacing content inside modal
    would need good default styles for modal (instead of current styles)
      should be able to swap in tailwind typography, blank canvas/reset, or use the default
  allow switching off exit intent










