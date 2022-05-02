var showHideUtils = require("./utils/show-hide");
var objectUtils = require("./utils/extend");

var circularProgressHtml = require("./html/circular-progress");
var modalHtml = require("./html/modal");
var exitIntentPopHtml = require("./html/exit-intent-pop");
var mainPolitePopHtml = require("./html/main-pop");

var politePopSharedCss = require("./css/polite-pop-shared");
var circularProgressCss = require("./css/circular-progress");
var modalCss = require("./css/modal");
var popCss = require("./css/pop");

window.PolitePop = function (options) {
  var politePopOptions = {};

  objectUtils.extend(politePopOptions, {
    animal: "hedgehog", // more coming soon!
    politePopEnabled: true,
    politePopHtml: "Hey, I've been cooking up something cool. Want to get a peek?",
    politePopYesText: "Yeah sure!",
    politePopNoText: "No thanks",
    politePopPosition: "left",
    politePopScrollPercentage: 50,
    politePopTimeInSeconds: 10,
    exitIntentPopEnabled: true,
    exitIntentPopHtml: "Want to hear about the next awesome thing I’m working on?",
    exitIntentPopYesText: "Yeah sure!",
    exitIntentPopNoText: "No thanks",
    exitIntentPopPosition: "right",
    exitIntentPopScrollPercentage: 0,
    exitIntentPopTimeInSeconds: 10,
    modalHtml: "<p>Go beyond social newsfeeds and explore the wild, undiscovered web.</p><p>Join my weekly newsletter where you’ll see:</p><ul><li>Evolving ideas in techno-spirituality</li><li>Life-affirming art that will help you grow</li><li>New ways of communicating on the web</li></ul><p>My mission is to make the web more fun<i>!</i> 🤪</p>",
    modalSubscribeButtonText: "Subscribe",
    daysToWaitBeforeDisplayingAgain: 3
  }, options)

  var politePopFullCss = "<style class='polite-pop-css'>" + politePopSharedCss.css + circularProgressCss.css + modalCss.css + popCss.css + "</style>";
  var politePopFullHtml = 
    circularProgressHtml.html() 
    + modalHtml.html(politePopOptions.modalHtml) 
    + exitIntentPopHtml.html(politePopOptions.exitIntentPopHtml) 
    + mainPolitePopHtml.html(politePopOptions.politePopHtml);
    
  document.body.insertAdjacentHTML("beforeend", politePopFullCss + politePopFullHtml);
}












