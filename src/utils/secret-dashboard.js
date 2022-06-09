export default function watchSecretKeyboardPhrase (callback) {
  let secretPhrase = "/!politepop";
  let secretPhraseIndex = 0;
  document.addEventListener('keydown', event => {
    let keyPressed = event.key.toLowerCase();

    // ignore some keys
    if (["shift", "control", "alt", "meta"].includes(keyPressed)) {
      return;
    }

    if (keyPressed === secretPhrase[secretPhraseIndex]) {
      secretPhraseIndex++;
    } else {
      secretPhraseIndex = 0;
    }

    if (secretPhraseIndex === secretPhrase.length) {
      callback();
      secretPhraseIndex = 0;
    }
  });
}