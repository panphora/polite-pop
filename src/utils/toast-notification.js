import crostini from "crostini";

export default function toastNotification (msg, options) {
  let defaultOptions = { 
    slideInFromTop: true,
    backgroundColor: "#4f46e5",
    textColor: "#fff",
    customCss: "border: 3px solid #fff; border-radius: 8px; font-family: -apple-system, BlinkMacSystemFont, avenir next, avenir, segoe ui, helvetica neue, helvetica, Ubuntu, roboto, noto, arial, sans-serif;"
  };

  crostini(msg, Object.assign(defaultOptions, options));
}