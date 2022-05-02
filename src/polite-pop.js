var utilsShowHide = require("./utils/show-hide");

var circularProgressHtml = require("./html/circular-progress");
var modalHtml = require("./html/modal");
var exitIntentPopHtml = require("./html/exit-intent-pop");
var mainPolitePopHtml = require("./html/main-pop");

var politePopSharedCss = require("./css/polite-pop-shared");
var circularProgressCss = require("./css/circular-progress");
var modalCss = require("./css/modal");
var popCss = require("./css/pop");

var politePopFullCss = "<style class='polite-pop-css'>" + politePopSharedCss.css + circularProgressCss.css + modalCss.css + popCss.css + "</style>";
var politePopFullHtml = circularProgressHtml.html + modalHtml.html + exitIntentPopHtml.html + mainPolitePopHtml.html;
document.body.insertAdjacentHTML("beforeend", politePopFullCss + politePopFullHtml);