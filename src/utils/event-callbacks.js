import globalVariables from "../global-variables";

// made specifically for options passed in to Polite Pop
// returns a function that, when called, adds the passed in function
// to the array of callbacks
export function getEventCallbackCreator (name) {
  if (!globalVariables["eventCallbacks"][name]) {
    globalVariables["eventCallbacks"][name] = [];
  }
  
  return function (fn) {
    globalVariables["eventCallbacks"][name].push(fn);
  }
}

// a simple way to use getEventCallbackCreator
export function onEvent (name, fn) {
  let callbackCreator = getEventCallbackCreator(name);
  callbackCreator(fn);
}

// call all the callbacks in the named array of callbacks and pass in some args
// uses setTimeout to wait a tick so user functions can be passed in
export function callEventCallbacks (name, args) {
  setTimeout(() => {
    let callbacksArray = globalVariables["eventCallbacks"][name];

    if (callbacksArray) {
      callbacksArray.forEach(fn => fn(args));
    }
  });
}









