if (!window._globalEventEmitter) {
  window._globalEventEmitter = {};
}

function on (namespace, callback) {
  if (window._globalEventEmitter[namespace]) {
    window._globalEventEmitter[namespace].push(callback);
  } else {
    window._globalEventEmitter[namespace] = [callback];
  }
}

function emit (namespace, ...args) {
  let callbacks = window._globalEventEmitter[namespace];
  if (callbacks) {
    callbacks.forEach(callback => callback(...args));
  }
}

export default {
  on,
  emit
};