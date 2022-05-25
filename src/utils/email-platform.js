import toastNotification from "./toast-notification";
import {callEventCallbacks} from "./event-callbacks";

let emailPlatforms = [
  {
    urlIncludes: ".convertkit.com/forms",
    subscribeFunction: addSubscriberToConvertKit
  },
  {
    urlIncludes: ".list-manage.com/subscribe",
    subscribeFunction: addSubscriberToMailChimp
  }
];

export default function sendToEmailPlatform ({
  signupFormAction,
  newEmailSignupSuccessMessage,
  newEmailSignupErrorMessage,
  firstName, 
  email
}) {
  let subscribeFunction = getSubscribeFunction(signupFormAction);
  if (subscribeFunction) {
    subscribeFunction({
      firstName, 
      email, 
      signupFormAction, 
      onSuccess: () => {
        toastNotification(newEmailSignupSuccessMessage);
        callEventCallbacks("onNewEmailSignup", {
          firstName,
          email,
          wasSuccessful: true
        });
      }, 
      onError: () => {
        toastNotification(newEmailSignupErrorMessage, {backgroundColor: "#c41f33"});
        callEventCallbacks("onNewEmailSignup", {
          firstName,
          email,
          wasSuccessful: false
        });
      }
    });
  }
}

function getSubscribeFunction (signupFormAction) {
  for (let i = 0; i < emailPlatforms.length; i++) {
    let emailPlatform = emailPlatforms[i];
    if (signupFormAction.includes(emailPlatform.urlIncludes)) {
      return emailPlatform.subscribeFunction;
    }
  }
}

function addSubscriberToConvertKit ({firstName, email, signupFormAction, onSuccess, onError}) {
  let subscriberData = {};

  if (firstName) {
    subscriberData["first_name"] = firstName;
  }

  if (email) {
    subscriberData["email_address"] = email;
  } else {
    onError({error: "No email"});
    return;
  }

  fetch(signupFormAction, {
    method: "POST",
    body: JSON.stringify(subscriberData),
    headers: {
      "Accept": "application/json",
      "Content-Type": "application/json"
    }
  })
  .then(res => res.json())
  .then(res => {
    if (res.status === "success") {
      onSuccess(res);
    } else {
      // TIP for ConvertKit: 
      // trigger an "invalid email" error if res.errors.fields.includes("email_address")
      onError(res); 
    }
  })
  .catch(err => {
    onError(err);
  });
}

function addSubscriberToMailChimp ({firstName, email, signupFormAction, onSuccess, onError}) {
  // Get url for mailchimp
  let url = (signupFormAction || "").replace('/post?', '/post-json?');

  // add first name
  if (firstName) {
    url += `&FNAME=${encodeURIComponent(firstName)}`;
  }

  // add email
  if (email) {
    url += `&EMAIL=${encodeURIComponent(email)}`;
  } else {
    onError({error: "No email"});
    return;
  }

  // Create & add post script to the DOM
  let script = document.createElement('script');
  script.src = url + "&c=politePopMailchimpCallback";
  document.body.appendChild(script);

  // Callback function
  let callback = 'politePopMailchimpCallback';
  window[callback] = function(res) {

    // Remove script from the DOM after it's called
    delete window[callback];
    document.body.removeChild(script);

    // Display notices
    if (res.result === "success") {
      onSuccess(res);
    } else {
      onError(res);
    } 
  };
}

