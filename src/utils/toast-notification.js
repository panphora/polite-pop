import crostini from "crostini";

export default function toastNotification (msg, options) {
  let defaultOptions = { 
    slideInFromTop: true,
    backgroundColor: "#4f46e5",
    textColor: "#fff",
    customCss: "border: 3px solid #fff; border-radius: 8px;"
  };

  crostini(msg, Object.assign(defaultOptions, options));
}