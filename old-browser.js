var isOldBrowser = !Array.from;
if (isOldBrowser) {
  throw new Error("Polite Pop not supported on older browsers");
}