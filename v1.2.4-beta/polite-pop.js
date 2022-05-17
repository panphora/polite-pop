/*!*******************************************************
 * Copyright (C) 2022 David Miranda <david@storylog.com>
 * 
 * Polite Pop cannot be copied and/or distributed without
 * purchasing a license first.
 *
 * To purchase a license, go to https://politepop.com/
 *
 * v1.2.4-beta
 *******************************************************!*/
 (() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target, mod));

  // node_modules/globals/globals.json
  var require_globals = __commonJS({
    "node_modules/globals/globals.json"(exports, module) {
      module.exports = {
        builtin: {
          Array: false,
          ArrayBuffer: false,
          Atomics: false,
          BigInt: false,
          BigInt64Array: false,
          BigUint64Array: false,
          Boolean: false,
          constructor: false,
          DataView: false,
          Date: false,
          decodeURI: false,
          decodeURIComponent: false,
          encodeURI: false,
          encodeURIComponent: false,
          Error: false,
          escape: false,
          eval: false,
          EvalError: false,
          Float32Array: false,
          Float64Array: false,
          Function: false,
          globalThis: false,
          hasOwnProperty: false,
          Infinity: false,
          Int16Array: false,
          Int32Array: false,
          Int8Array: false,
          isFinite: false,
          isNaN: false,
          isPrototypeOf: false,
          JSON: false,
          Map: false,
          Math: false,
          NaN: false,
          Number: false,
          Object: false,
          parseFloat: false,
          parseInt: false,
          Promise: false,
          propertyIsEnumerable: false,
          Proxy: false,
          RangeError: false,
          ReferenceError: false,
          Reflect: false,
          RegExp: false,
          Set: false,
          SharedArrayBuffer: false,
          String: false,
          Symbol: false,
          SyntaxError: false,
          toLocaleString: false,
          toString: false,
          TypeError: false,
          Uint16Array: false,
          Uint32Array: false,
          Uint8Array: false,
          Uint8ClampedArray: false,
          undefined: false,
          unescape: false,
          URIError: false,
          valueOf: false,
          WeakMap: false,
          WeakSet: false
        },
        es5: {
          Array: false,
          Boolean: false,
          constructor: false,
          Date: false,
          decodeURI: false,
          decodeURIComponent: false,
          encodeURI: false,
          encodeURIComponent: false,
          Error: false,
          escape: false,
          eval: false,
          EvalError: false,
          Function: false,
          hasOwnProperty: false,
          Infinity: false,
          isFinite: false,
          isNaN: false,
          isPrototypeOf: false,
          JSON: false,
          Math: false,
          NaN: false,
          Number: false,
          Object: false,
          parseFloat: false,
          parseInt: false,
          propertyIsEnumerable: false,
          RangeError: false,
          ReferenceError: false,
          RegExp: false,
          String: false,
          SyntaxError: false,
          toLocaleString: false,
          toString: false,
          TypeError: false,
          undefined: false,
          unescape: false,
          URIError: false,
          valueOf: false
        },
        es2015: {
          Array: false,
          ArrayBuffer: false,
          Boolean: false,
          constructor: false,
          DataView: false,
          Date: false,
          decodeURI: false,
          decodeURIComponent: false,
          encodeURI: false,
          encodeURIComponent: false,
          Error: false,
          escape: false,
          eval: false,
          EvalError: false,
          Float32Array: false,
          Float64Array: false,
          Function: false,
          hasOwnProperty: false,
          Infinity: false,
          Int16Array: false,
          Int32Array: false,
          Int8Array: false,
          isFinite: false,
          isNaN: false,
          isPrototypeOf: false,
          JSON: false,
          Map: false,
          Math: false,
          NaN: false,
          Number: false,
          Object: false,
          parseFloat: false,
          parseInt: false,
          Promise: false,
          propertyIsEnumerable: false,
          Proxy: false,
          RangeError: false,
          ReferenceError: false,
          Reflect: false,
          RegExp: false,
          Set: false,
          String: false,
          Symbol: false,
          SyntaxError: false,
          toLocaleString: false,
          toString: false,
          TypeError: false,
          Uint16Array: false,
          Uint32Array: false,
          Uint8Array: false,
          Uint8ClampedArray: false,
          undefined: false,
          unescape: false,
          URIError: false,
          valueOf: false,
          WeakMap: false,
          WeakSet: false
        },
        es2017: {
          Array: false,
          ArrayBuffer: false,
          Atomics: false,
          Boolean: false,
          constructor: false,
          DataView: false,
          Date: false,
          decodeURI: false,
          decodeURIComponent: false,
          encodeURI: false,
          encodeURIComponent: false,
          Error: false,
          escape: false,
          eval: false,
          EvalError: false,
          Float32Array: false,
          Float64Array: false,
          Function: false,
          hasOwnProperty: false,
          Infinity: false,
          Int16Array: false,
          Int32Array: false,
          Int8Array: false,
          isFinite: false,
          isNaN: false,
          isPrototypeOf: false,
          JSON: false,
          Map: false,
          Math: false,
          NaN: false,
          Number: false,
          Object: false,
          parseFloat: false,
          parseInt: false,
          Promise: false,
          propertyIsEnumerable: false,
          Proxy: false,
          RangeError: false,
          ReferenceError: false,
          Reflect: false,
          RegExp: false,
          Set: false,
          SharedArrayBuffer: false,
          String: false,
          Symbol: false,
          SyntaxError: false,
          toLocaleString: false,
          toString: false,
          TypeError: false,
          Uint16Array: false,
          Uint32Array: false,
          Uint8Array: false,
          Uint8ClampedArray: false,
          undefined: false,
          unescape: false,
          URIError: false,
          valueOf: false,
          WeakMap: false,
          WeakSet: false
        },
        browser: {
          AbortController: false,
          AbortSignal: false,
          addEventListener: false,
          alert: false,
          AnalyserNode: false,
          Animation: false,
          AnimationEffectReadOnly: false,
          AnimationEffectTiming: false,
          AnimationEffectTimingReadOnly: false,
          AnimationEvent: false,
          AnimationPlaybackEvent: false,
          AnimationTimeline: false,
          applicationCache: false,
          ApplicationCache: false,
          ApplicationCacheErrorEvent: false,
          atob: false,
          Attr: false,
          Audio: false,
          AudioBuffer: false,
          AudioBufferSourceNode: false,
          AudioContext: false,
          AudioDestinationNode: false,
          AudioListener: false,
          AudioNode: false,
          AudioParam: false,
          AudioProcessingEvent: false,
          AudioScheduledSourceNode: false,
          "AudioWorkletGlobalScope ": false,
          AudioWorkletNode: false,
          AudioWorkletProcessor: false,
          BarProp: false,
          BaseAudioContext: false,
          BatteryManager: false,
          BeforeUnloadEvent: false,
          BiquadFilterNode: false,
          Blob: false,
          BlobEvent: false,
          blur: false,
          BroadcastChannel: false,
          btoa: false,
          BudgetService: false,
          ByteLengthQueuingStrategy: false,
          Cache: false,
          caches: false,
          CacheStorage: false,
          cancelAnimationFrame: false,
          cancelIdleCallback: false,
          CanvasCaptureMediaStreamTrack: false,
          CanvasGradient: false,
          CanvasPattern: false,
          CanvasRenderingContext2D: false,
          ChannelMergerNode: false,
          ChannelSplitterNode: false,
          CharacterData: false,
          clearInterval: false,
          clearTimeout: false,
          clientInformation: false,
          ClipboardEvent: false,
          close: false,
          closed: false,
          CloseEvent: false,
          Comment: false,
          CompositionEvent: false,
          confirm: false,
          console: false,
          ConstantSourceNode: false,
          ConvolverNode: false,
          CountQueuingStrategy: false,
          createImageBitmap: false,
          Credential: false,
          CredentialsContainer: false,
          crypto: false,
          Crypto: false,
          CryptoKey: false,
          CSS: false,
          CSSConditionRule: false,
          CSSFontFaceRule: false,
          CSSGroupingRule: false,
          CSSImportRule: false,
          CSSKeyframeRule: false,
          CSSKeyframesRule: false,
          CSSMediaRule: false,
          CSSNamespaceRule: false,
          CSSPageRule: false,
          CSSRule: false,
          CSSRuleList: false,
          CSSStyleDeclaration: false,
          CSSStyleRule: false,
          CSSStyleSheet: false,
          CSSSupportsRule: false,
          CustomElementRegistry: false,
          customElements: false,
          CustomEvent: false,
          DataTransfer: false,
          DataTransferItem: false,
          DataTransferItemList: false,
          defaultstatus: false,
          defaultStatus: false,
          DelayNode: false,
          DeviceMotionEvent: false,
          DeviceOrientationEvent: false,
          devicePixelRatio: false,
          dispatchEvent: false,
          document: false,
          Document: false,
          DocumentFragment: false,
          DocumentType: false,
          DOMError: false,
          DOMException: false,
          DOMImplementation: false,
          DOMMatrix: false,
          DOMMatrixReadOnly: false,
          DOMParser: false,
          DOMPoint: false,
          DOMPointReadOnly: false,
          DOMQuad: false,
          DOMRect: false,
          DOMRectReadOnly: false,
          DOMStringList: false,
          DOMStringMap: false,
          DOMTokenList: false,
          DragEvent: false,
          DynamicsCompressorNode: false,
          Element: false,
          ErrorEvent: false,
          event: false,
          Event: false,
          EventSource: false,
          EventTarget: false,
          external: false,
          fetch: false,
          File: false,
          FileList: false,
          FileReader: false,
          find: false,
          focus: false,
          FocusEvent: false,
          FontFace: false,
          FontFaceSetLoadEvent: false,
          FormData: false,
          frameElement: false,
          frames: false,
          GainNode: false,
          Gamepad: false,
          GamepadButton: false,
          GamepadEvent: false,
          getComputedStyle: false,
          getSelection: false,
          HashChangeEvent: false,
          Headers: false,
          history: false,
          History: false,
          HTMLAllCollection: false,
          HTMLAnchorElement: false,
          HTMLAreaElement: false,
          HTMLAudioElement: false,
          HTMLBaseElement: false,
          HTMLBodyElement: false,
          HTMLBRElement: false,
          HTMLButtonElement: false,
          HTMLCanvasElement: false,
          HTMLCollection: false,
          HTMLContentElement: false,
          HTMLDataElement: false,
          HTMLDataListElement: false,
          HTMLDetailsElement: false,
          HTMLDialogElement: false,
          HTMLDirectoryElement: false,
          HTMLDivElement: false,
          HTMLDListElement: false,
          HTMLDocument: false,
          HTMLElement: false,
          HTMLEmbedElement: false,
          HTMLFieldSetElement: false,
          HTMLFontElement: false,
          HTMLFormControlsCollection: false,
          HTMLFormElement: false,
          HTMLFrameElement: false,
          HTMLFrameSetElement: false,
          HTMLHeadElement: false,
          HTMLHeadingElement: false,
          HTMLHRElement: false,
          HTMLHtmlElement: false,
          HTMLIFrameElement: false,
          HTMLImageElement: false,
          HTMLInputElement: false,
          HTMLLabelElement: false,
          HTMLLegendElement: false,
          HTMLLIElement: false,
          HTMLLinkElement: false,
          HTMLMapElement: false,
          HTMLMarqueeElement: false,
          HTMLMediaElement: false,
          HTMLMenuElement: false,
          HTMLMetaElement: false,
          HTMLMeterElement: false,
          HTMLModElement: false,
          HTMLObjectElement: false,
          HTMLOListElement: false,
          HTMLOptGroupElement: false,
          HTMLOptionElement: false,
          HTMLOptionsCollection: false,
          HTMLOutputElement: false,
          HTMLParagraphElement: false,
          HTMLParamElement: false,
          HTMLPictureElement: false,
          HTMLPreElement: false,
          HTMLProgressElement: false,
          HTMLQuoteElement: false,
          HTMLScriptElement: false,
          HTMLSelectElement: false,
          HTMLShadowElement: false,
          HTMLSlotElement: false,
          HTMLSourceElement: false,
          HTMLSpanElement: false,
          HTMLStyleElement: false,
          HTMLTableCaptionElement: false,
          HTMLTableCellElement: false,
          HTMLTableColElement: false,
          HTMLTableElement: false,
          HTMLTableRowElement: false,
          HTMLTableSectionElement: false,
          HTMLTemplateElement: false,
          HTMLTextAreaElement: false,
          HTMLTimeElement: false,
          HTMLTitleElement: false,
          HTMLTrackElement: false,
          HTMLUListElement: false,
          HTMLUnknownElement: false,
          HTMLVideoElement: false,
          IDBCursor: false,
          IDBCursorWithValue: false,
          IDBDatabase: false,
          IDBFactory: false,
          IDBIndex: false,
          IDBKeyRange: false,
          IDBObjectStore: false,
          IDBOpenDBRequest: false,
          IDBRequest: false,
          IDBTransaction: false,
          IDBVersionChangeEvent: false,
          IdleDeadline: false,
          IIRFilterNode: false,
          Image: false,
          ImageBitmap: false,
          ImageBitmapRenderingContext: false,
          ImageCapture: false,
          ImageData: false,
          indexedDB: false,
          innerHeight: false,
          innerWidth: false,
          InputEvent: false,
          IntersectionObserver: false,
          IntersectionObserverEntry: false,
          Intl: false,
          isSecureContext: false,
          KeyboardEvent: false,
          KeyframeEffect: false,
          KeyframeEffectReadOnly: false,
          length: false,
          localStorage: false,
          location: true,
          Location: false,
          locationbar: false,
          matchMedia: false,
          MediaDeviceInfo: false,
          MediaDevices: false,
          MediaElementAudioSourceNode: false,
          MediaEncryptedEvent: false,
          MediaError: false,
          MediaKeyMessageEvent: false,
          MediaKeySession: false,
          MediaKeyStatusMap: false,
          MediaKeySystemAccess: false,
          MediaList: false,
          MediaQueryList: false,
          MediaQueryListEvent: false,
          MediaRecorder: false,
          MediaSettingsRange: false,
          MediaSource: false,
          MediaStream: false,
          MediaStreamAudioDestinationNode: false,
          MediaStreamAudioSourceNode: false,
          MediaStreamEvent: false,
          MediaStreamTrack: false,
          MediaStreamTrackEvent: false,
          menubar: false,
          MessageChannel: false,
          MessageEvent: false,
          MessagePort: false,
          MIDIAccess: false,
          MIDIConnectionEvent: false,
          MIDIInput: false,
          MIDIInputMap: false,
          MIDIMessageEvent: false,
          MIDIOutput: false,
          MIDIOutputMap: false,
          MIDIPort: false,
          MimeType: false,
          MimeTypeArray: false,
          MouseEvent: false,
          moveBy: false,
          moveTo: false,
          MutationEvent: false,
          MutationObserver: false,
          MutationRecord: false,
          name: false,
          NamedNodeMap: false,
          NavigationPreloadManager: false,
          navigator: false,
          Navigator: false,
          NetworkInformation: false,
          Node: false,
          NodeFilter: false,
          NodeIterator: false,
          NodeList: false,
          Notification: false,
          OfflineAudioCompletionEvent: false,
          OfflineAudioContext: false,
          offscreenBuffering: false,
          OffscreenCanvas: true,
          onabort: true,
          onafterprint: true,
          onanimationend: true,
          onanimationiteration: true,
          onanimationstart: true,
          onappinstalled: true,
          onauxclick: true,
          onbeforeinstallprompt: true,
          onbeforeprint: true,
          onbeforeunload: true,
          onblur: true,
          oncancel: true,
          oncanplay: true,
          oncanplaythrough: true,
          onchange: true,
          onclick: true,
          onclose: true,
          oncontextmenu: true,
          oncuechange: true,
          ondblclick: true,
          ondevicemotion: true,
          ondeviceorientation: true,
          ondeviceorientationabsolute: true,
          ondrag: true,
          ondragend: true,
          ondragenter: true,
          ondragleave: true,
          ondragover: true,
          ondragstart: true,
          ondrop: true,
          ondurationchange: true,
          onemptied: true,
          onended: true,
          onerror: true,
          onfocus: true,
          ongotpointercapture: true,
          onhashchange: true,
          oninput: true,
          oninvalid: true,
          onkeydown: true,
          onkeypress: true,
          onkeyup: true,
          onlanguagechange: true,
          onload: true,
          onloadeddata: true,
          onloadedmetadata: true,
          onloadstart: true,
          onlostpointercapture: true,
          onmessage: true,
          onmessageerror: true,
          onmousedown: true,
          onmouseenter: true,
          onmouseleave: true,
          onmousemove: true,
          onmouseout: true,
          onmouseover: true,
          onmouseup: true,
          onmousewheel: true,
          onoffline: true,
          ononline: true,
          onpagehide: true,
          onpageshow: true,
          onpause: true,
          onplay: true,
          onplaying: true,
          onpointercancel: true,
          onpointerdown: true,
          onpointerenter: true,
          onpointerleave: true,
          onpointermove: true,
          onpointerout: true,
          onpointerover: true,
          onpointerup: true,
          onpopstate: true,
          onprogress: true,
          onratechange: true,
          onrejectionhandled: true,
          onreset: true,
          onresize: true,
          onscroll: true,
          onsearch: true,
          onseeked: true,
          onseeking: true,
          onselect: true,
          onstalled: true,
          onstorage: true,
          onsubmit: true,
          onsuspend: true,
          ontimeupdate: true,
          ontoggle: true,
          ontransitionend: true,
          onunhandledrejection: true,
          onunload: true,
          onvolumechange: true,
          onwaiting: true,
          onwheel: true,
          open: false,
          openDatabase: false,
          opener: false,
          Option: false,
          origin: false,
          OscillatorNode: false,
          outerHeight: false,
          outerWidth: false,
          PageTransitionEvent: false,
          pageXOffset: false,
          pageYOffset: false,
          PannerNode: false,
          parent: false,
          Path2D: false,
          PaymentAddress: false,
          PaymentRequest: false,
          PaymentRequestUpdateEvent: false,
          PaymentResponse: false,
          performance: false,
          Performance: false,
          PerformanceEntry: false,
          PerformanceLongTaskTiming: false,
          PerformanceMark: false,
          PerformanceMeasure: false,
          PerformanceNavigation: false,
          PerformanceNavigationTiming: false,
          PerformanceObserver: false,
          PerformanceObserverEntryList: false,
          PerformancePaintTiming: false,
          PerformanceResourceTiming: false,
          PerformanceTiming: false,
          PeriodicWave: false,
          Permissions: false,
          PermissionStatus: false,
          personalbar: false,
          PhotoCapabilities: false,
          Plugin: false,
          PluginArray: false,
          PointerEvent: false,
          PopStateEvent: false,
          postMessage: false,
          Presentation: false,
          PresentationAvailability: false,
          PresentationConnection: false,
          PresentationConnectionAvailableEvent: false,
          PresentationConnectionCloseEvent: false,
          PresentationConnectionList: false,
          PresentationReceiver: false,
          PresentationRequest: false,
          print: false,
          ProcessingInstruction: false,
          ProgressEvent: false,
          PromiseRejectionEvent: false,
          prompt: false,
          PushManager: false,
          PushSubscription: false,
          PushSubscriptionOptions: false,
          queueMicrotask: false,
          RadioNodeList: false,
          Range: false,
          ReadableStream: false,
          registerProcessor: false,
          RemotePlayback: false,
          removeEventListener: false,
          Request: false,
          requestAnimationFrame: false,
          requestIdleCallback: false,
          resizeBy: false,
          ResizeObserver: false,
          ResizeObserverEntry: false,
          resizeTo: false,
          Response: false,
          RTCCertificate: false,
          RTCDataChannel: false,
          RTCDataChannelEvent: false,
          RTCDtlsTransport: false,
          RTCIceCandidate: false,
          RTCIceGatherer: false,
          RTCIceTransport: false,
          RTCPeerConnection: false,
          RTCPeerConnectionIceEvent: false,
          RTCRtpContributingSource: false,
          RTCRtpReceiver: false,
          RTCRtpSender: false,
          RTCSctpTransport: false,
          RTCSessionDescription: false,
          RTCStatsReport: false,
          RTCTrackEvent: false,
          screen: false,
          Screen: false,
          screenLeft: false,
          ScreenOrientation: false,
          screenTop: false,
          screenX: false,
          screenY: false,
          ScriptProcessorNode: false,
          scroll: false,
          scrollbars: false,
          scrollBy: false,
          scrollTo: false,
          scrollX: false,
          scrollY: false,
          SecurityPolicyViolationEvent: false,
          Selection: false,
          self: false,
          ServiceWorker: false,
          ServiceWorkerContainer: false,
          ServiceWorkerRegistration: false,
          sessionStorage: false,
          setInterval: false,
          setTimeout: false,
          ShadowRoot: false,
          SharedWorker: false,
          SourceBuffer: false,
          SourceBufferList: false,
          speechSynthesis: false,
          SpeechSynthesisEvent: false,
          SpeechSynthesisUtterance: false,
          StaticRange: false,
          status: false,
          statusbar: false,
          StereoPannerNode: false,
          stop: false,
          Storage: false,
          StorageEvent: false,
          StorageManager: false,
          styleMedia: false,
          StyleSheet: false,
          StyleSheetList: false,
          SubtleCrypto: false,
          SVGAElement: false,
          SVGAngle: false,
          SVGAnimatedAngle: false,
          SVGAnimatedBoolean: false,
          SVGAnimatedEnumeration: false,
          SVGAnimatedInteger: false,
          SVGAnimatedLength: false,
          SVGAnimatedLengthList: false,
          SVGAnimatedNumber: false,
          SVGAnimatedNumberList: false,
          SVGAnimatedPreserveAspectRatio: false,
          SVGAnimatedRect: false,
          SVGAnimatedString: false,
          SVGAnimatedTransformList: false,
          SVGAnimateElement: false,
          SVGAnimateMotionElement: false,
          SVGAnimateTransformElement: false,
          SVGAnimationElement: false,
          SVGCircleElement: false,
          SVGClipPathElement: false,
          SVGComponentTransferFunctionElement: false,
          SVGDefsElement: false,
          SVGDescElement: false,
          SVGDiscardElement: false,
          SVGElement: false,
          SVGEllipseElement: false,
          SVGFEBlendElement: false,
          SVGFEColorMatrixElement: false,
          SVGFEComponentTransferElement: false,
          SVGFECompositeElement: false,
          SVGFEConvolveMatrixElement: false,
          SVGFEDiffuseLightingElement: false,
          SVGFEDisplacementMapElement: false,
          SVGFEDistantLightElement: false,
          SVGFEDropShadowElement: false,
          SVGFEFloodElement: false,
          SVGFEFuncAElement: false,
          SVGFEFuncBElement: false,
          SVGFEFuncGElement: false,
          SVGFEFuncRElement: false,
          SVGFEGaussianBlurElement: false,
          SVGFEImageElement: false,
          SVGFEMergeElement: false,
          SVGFEMergeNodeElement: false,
          SVGFEMorphologyElement: false,
          SVGFEOffsetElement: false,
          SVGFEPointLightElement: false,
          SVGFESpecularLightingElement: false,
          SVGFESpotLightElement: false,
          SVGFETileElement: false,
          SVGFETurbulenceElement: false,
          SVGFilterElement: false,
          SVGForeignObjectElement: false,
          SVGGElement: false,
          SVGGeometryElement: false,
          SVGGradientElement: false,
          SVGGraphicsElement: false,
          SVGImageElement: false,
          SVGLength: false,
          SVGLengthList: false,
          SVGLinearGradientElement: false,
          SVGLineElement: false,
          SVGMarkerElement: false,
          SVGMaskElement: false,
          SVGMatrix: false,
          SVGMetadataElement: false,
          SVGMPathElement: false,
          SVGNumber: false,
          SVGNumberList: false,
          SVGPathElement: false,
          SVGPatternElement: false,
          SVGPoint: false,
          SVGPointList: false,
          SVGPolygonElement: false,
          SVGPolylineElement: false,
          SVGPreserveAspectRatio: false,
          SVGRadialGradientElement: false,
          SVGRect: false,
          SVGRectElement: false,
          SVGScriptElement: false,
          SVGSetElement: false,
          SVGStopElement: false,
          SVGStringList: false,
          SVGStyleElement: false,
          SVGSVGElement: false,
          SVGSwitchElement: false,
          SVGSymbolElement: false,
          SVGTextContentElement: false,
          SVGTextElement: false,
          SVGTextPathElement: false,
          SVGTextPositioningElement: false,
          SVGTitleElement: false,
          SVGTransform: false,
          SVGTransformList: false,
          SVGTSpanElement: false,
          SVGUnitTypes: false,
          SVGUseElement: false,
          SVGViewElement: false,
          TaskAttributionTiming: false,
          Text: false,
          TextDecoder: false,
          TextEncoder: false,
          TextEvent: false,
          TextMetrics: false,
          TextTrack: false,
          TextTrackCue: false,
          TextTrackCueList: false,
          TextTrackList: false,
          TimeRanges: false,
          toolbar: false,
          top: false,
          Touch: false,
          TouchEvent: false,
          TouchList: false,
          TrackEvent: false,
          TransitionEvent: false,
          TreeWalker: false,
          UIEvent: false,
          URL: false,
          URLSearchParams: false,
          ValidityState: false,
          visualViewport: false,
          VisualViewport: false,
          VTTCue: false,
          WaveShaperNode: false,
          WebAssembly: false,
          WebGL2RenderingContext: false,
          WebGLActiveInfo: false,
          WebGLBuffer: false,
          WebGLContextEvent: false,
          WebGLFramebuffer: false,
          WebGLProgram: false,
          WebGLQuery: false,
          WebGLRenderbuffer: false,
          WebGLRenderingContext: false,
          WebGLSampler: false,
          WebGLShader: false,
          WebGLShaderPrecisionFormat: false,
          WebGLSync: false,
          WebGLTexture: false,
          WebGLTransformFeedback: false,
          WebGLUniformLocation: false,
          WebGLVertexArrayObject: false,
          WebSocket: false,
          WheelEvent: false,
          window: false,
          Window: false,
          Worker: false,
          WritableStream: false,
          XMLDocument: false,
          XMLHttpRequest: false,
          XMLHttpRequestEventTarget: false,
          XMLHttpRequestUpload: false,
          XMLSerializer: false,
          XPathEvaluator: false,
          XPathExpression: false,
          XPathResult: false,
          XSLTProcessor: false
        },
        worker: {
          addEventListener: false,
          applicationCache: false,
          atob: false,
          Blob: false,
          BroadcastChannel: false,
          btoa: false,
          Cache: false,
          caches: false,
          clearInterval: false,
          clearTimeout: false,
          close: true,
          console: false,
          fetch: false,
          FileReaderSync: false,
          FormData: false,
          Headers: false,
          IDBCursor: false,
          IDBCursorWithValue: false,
          IDBDatabase: false,
          IDBFactory: false,
          IDBIndex: false,
          IDBKeyRange: false,
          IDBObjectStore: false,
          IDBOpenDBRequest: false,
          IDBRequest: false,
          IDBTransaction: false,
          IDBVersionChangeEvent: false,
          ImageData: false,
          importScripts: true,
          indexedDB: false,
          location: false,
          MessageChannel: false,
          MessagePort: false,
          name: false,
          navigator: false,
          Notification: false,
          onclose: true,
          onconnect: true,
          onerror: true,
          onlanguagechange: true,
          onmessage: true,
          onoffline: true,
          ononline: true,
          onrejectionhandled: true,
          onunhandledrejection: true,
          performance: false,
          Performance: false,
          PerformanceEntry: false,
          PerformanceMark: false,
          PerformanceMeasure: false,
          PerformanceNavigation: false,
          PerformanceResourceTiming: false,
          PerformanceTiming: false,
          postMessage: true,
          Promise: false,
          queueMicrotask: false,
          removeEventListener: false,
          Request: false,
          Response: false,
          self: true,
          ServiceWorkerRegistration: false,
          setInterval: false,
          setTimeout: false,
          TextDecoder: false,
          TextEncoder: false,
          URL: false,
          URLSearchParams: false,
          WebSocket: false,
          Worker: false,
          WorkerGlobalScope: false,
          XMLHttpRequest: false
        },
        node: {
          __dirname: false,
          __filename: false,
          Buffer: false,
          clearImmediate: false,
          clearInterval: false,
          clearTimeout: false,
          console: false,
          exports: true,
          global: false,
          Intl: false,
          module: false,
          process: false,
          queueMicrotask: false,
          require: false,
          setImmediate: false,
          setInterval: false,
          setTimeout: false,
          TextDecoder: false,
          TextEncoder: false,
          URL: false,
          URLSearchParams: false
        },
        commonjs: {
          exports: true,
          global: false,
          module: false,
          require: false
        },
        amd: {
          define: false,
          require: false
        },
        mocha: {
          after: false,
          afterEach: false,
          before: false,
          beforeEach: false,
          context: false,
          describe: false,
          it: false,
          mocha: false,
          run: false,
          setup: false,
          specify: false,
          suite: false,
          suiteSetup: false,
          suiteTeardown: false,
          teardown: false,
          test: false,
          xcontext: false,
          xdescribe: false,
          xit: false,
          xspecify: false
        },
        jasmine: {
          afterAll: false,
          afterEach: false,
          beforeAll: false,
          beforeEach: false,
          describe: false,
          expect: false,
          fail: false,
          fdescribe: false,
          fit: false,
          it: false,
          jasmine: false,
          pending: false,
          runs: false,
          spyOn: false,
          spyOnProperty: false,
          waits: false,
          waitsFor: false,
          xdescribe: false,
          xit: false
        },
        jest: {
          afterAll: false,
          afterEach: false,
          beforeAll: false,
          beforeEach: false,
          describe: false,
          expect: false,
          fdescribe: false,
          fit: false,
          it: false,
          jest: false,
          pit: false,
          require: false,
          test: false,
          xdescribe: false,
          xit: false,
          xtest: false
        },
        qunit: {
          asyncTest: false,
          deepEqual: false,
          equal: false,
          expect: false,
          module: false,
          notDeepEqual: false,
          notEqual: false,
          notOk: false,
          notPropEqual: false,
          notStrictEqual: false,
          ok: false,
          propEqual: false,
          QUnit: false,
          raises: false,
          start: false,
          stop: false,
          strictEqual: false,
          test: false,
          throws: false
        },
        phantomjs: {
          console: true,
          exports: true,
          phantom: true,
          require: true,
          WebPage: true
        },
        couch: {
          emit: false,
          exports: false,
          getRow: false,
          log: false,
          module: false,
          provides: false,
          require: false,
          respond: false,
          send: false,
          start: false,
          sum: false
        },
        rhino: {
          defineClass: false,
          deserialize: false,
          gc: false,
          help: false,
          importClass: false,
          importPackage: false,
          java: false,
          load: false,
          loadClass: false,
          Packages: false,
          print: false,
          quit: false,
          readFile: false,
          readUrl: false,
          runCommand: false,
          seal: false,
          serialize: false,
          spawn: false,
          sync: false,
          toint32: false,
          version: false
        },
        nashorn: {
          __DIR__: false,
          __FILE__: false,
          __LINE__: false,
          com: false,
          edu: false,
          exit: false,
          java: false,
          Java: false,
          javafx: false,
          JavaImporter: false,
          javax: false,
          JSAdapter: false,
          load: false,
          loadWithNewGlobal: false,
          org: false,
          Packages: false,
          print: false,
          quit: false
        },
        wsh: {
          ActiveXObject: true,
          Enumerator: true,
          GetObject: true,
          ScriptEngine: true,
          ScriptEngineBuildVersion: true,
          ScriptEngineMajorVersion: true,
          ScriptEngineMinorVersion: true,
          VBArray: true,
          WScript: true,
          WSH: true,
          XDomainRequest: true
        },
        jquery: {
          $: false,
          jQuery: false
        },
        yui: {
          YAHOO: false,
          YAHOO_config: false,
          YUI: false,
          YUI_config: false
        },
        shelljs: {
          cat: false,
          cd: false,
          chmod: false,
          config: false,
          cp: false,
          dirs: false,
          echo: false,
          env: false,
          error: false,
          exec: false,
          exit: false,
          find: false,
          grep: false,
          ln: false,
          ls: false,
          mkdir: false,
          mv: false,
          popd: false,
          pushd: false,
          pwd: false,
          rm: false,
          sed: false,
          set: false,
          target: false,
          tempdir: false,
          test: false,
          touch: false,
          which: false
        },
        prototypejs: {
          $: false,
          $$: false,
          $A: false,
          $break: false,
          $continue: false,
          $F: false,
          $H: false,
          $R: false,
          $w: false,
          Abstract: false,
          Ajax: false,
          Autocompleter: false,
          Builder: false,
          Class: false,
          Control: false,
          Draggable: false,
          Draggables: false,
          Droppables: false,
          Effect: false,
          Element: false,
          Enumerable: false,
          Event: false,
          Field: false,
          Form: false,
          Hash: false,
          Insertion: false,
          ObjectRange: false,
          PeriodicalExecuter: false,
          Position: false,
          Prototype: false,
          Scriptaculous: false,
          Selector: false,
          Sortable: false,
          SortableObserver: false,
          Sound: false,
          Template: false,
          Toggle: false,
          Try: false
        },
        meteor: {
          _: false,
          $: false,
          Accounts: false,
          AccountsClient: false,
          AccountsCommon: false,
          AccountsServer: false,
          App: false,
          Assets: false,
          Blaze: false,
          check: false,
          Cordova: false,
          DDP: false,
          DDPRateLimiter: false,
          DDPServer: false,
          Deps: false,
          EJSON: false,
          Email: false,
          HTTP: false,
          Log: false,
          Match: false,
          Meteor: false,
          Mongo: false,
          MongoInternals: false,
          Npm: false,
          Package: false,
          Plugin: false,
          process: false,
          Random: false,
          ReactiveDict: false,
          ReactiveVar: false,
          Router: false,
          ServiceConfiguration: false,
          Session: false,
          share: false,
          Spacebars: false,
          Template: false,
          Tinytest: false,
          Tracker: false,
          UI: false,
          Utils: false,
          WebApp: false,
          WebAppInternals: false
        },
        mongo: {
          _isWindows: false,
          _rand: false,
          BulkWriteResult: false,
          cat: false,
          cd: false,
          connect: false,
          db: false,
          getHostName: false,
          getMemInfo: false,
          hostname: false,
          ISODate: false,
          listFiles: false,
          load: false,
          ls: false,
          md5sumFile: false,
          mkdir: false,
          Mongo: false,
          NumberInt: false,
          NumberLong: false,
          ObjectId: false,
          PlanCache: false,
          print: false,
          printjson: false,
          pwd: false,
          quit: false,
          removeFile: false,
          rs: false,
          sh: false,
          UUID: false,
          version: false,
          WriteResult: false
        },
        applescript: {
          $: false,
          Application: false,
          Automation: false,
          console: false,
          delay: false,
          Library: false,
          ObjC: false,
          ObjectSpecifier: false,
          Path: false,
          Progress: false,
          Ref: false
        },
        serviceworker: {
          addEventListener: false,
          applicationCache: false,
          atob: false,
          Blob: false,
          BroadcastChannel: false,
          btoa: false,
          Cache: false,
          caches: false,
          CacheStorage: false,
          clearInterval: false,
          clearTimeout: false,
          Client: false,
          clients: false,
          Clients: false,
          close: true,
          console: false,
          ExtendableEvent: false,
          ExtendableMessageEvent: false,
          fetch: false,
          FetchEvent: false,
          FileReaderSync: false,
          FormData: false,
          Headers: false,
          IDBCursor: false,
          IDBCursorWithValue: false,
          IDBDatabase: false,
          IDBFactory: false,
          IDBIndex: false,
          IDBKeyRange: false,
          IDBObjectStore: false,
          IDBOpenDBRequest: false,
          IDBRequest: false,
          IDBTransaction: false,
          IDBVersionChangeEvent: false,
          ImageData: false,
          importScripts: false,
          indexedDB: false,
          location: false,
          MessageChannel: false,
          MessagePort: false,
          name: false,
          navigator: false,
          Notification: false,
          onclose: true,
          onconnect: true,
          onerror: true,
          onfetch: true,
          oninstall: true,
          onlanguagechange: true,
          onmessage: true,
          onmessageerror: true,
          onnotificationclick: true,
          onnotificationclose: true,
          onoffline: true,
          ononline: true,
          onpush: true,
          onpushsubscriptionchange: true,
          onrejectionhandled: true,
          onsync: true,
          onunhandledrejection: true,
          performance: false,
          Performance: false,
          PerformanceEntry: false,
          PerformanceMark: false,
          PerformanceMeasure: false,
          PerformanceNavigation: false,
          PerformanceResourceTiming: false,
          PerformanceTiming: false,
          postMessage: true,
          Promise: false,
          queueMicrotask: false,
          registration: false,
          removeEventListener: false,
          Request: false,
          Response: false,
          self: false,
          ServiceWorker: false,
          ServiceWorkerContainer: false,
          ServiceWorkerGlobalScope: false,
          ServiceWorkerMessageEvent: false,
          ServiceWorkerRegistration: false,
          setInterval: false,
          setTimeout: false,
          skipWaiting: false,
          TextDecoder: false,
          TextEncoder: false,
          URL: false,
          URLSearchParams: false,
          WebSocket: false,
          WindowClient: false,
          Worker: false,
          WorkerGlobalScope: false,
          XMLHttpRequest: false
        },
        atomtest: {
          advanceClock: false,
          fakeClearInterval: false,
          fakeClearTimeout: false,
          fakeSetInterval: false,
          fakeSetTimeout: false,
          resetTimeouts: false,
          waitsForPromise: false
        },
        embertest: {
          andThen: false,
          click: false,
          currentPath: false,
          currentRouteName: false,
          currentURL: false,
          fillIn: false,
          find: false,
          findAll: false,
          findWithAssert: false,
          keyEvent: false,
          pauseTest: false,
          resumeTest: false,
          triggerEvent: false,
          visit: false,
          wait: false
        },
        protractor: {
          $: false,
          $$: false,
          browser: false,
          by: false,
          By: false,
          DartObject: false,
          element: false,
          protractor: false
        },
        "shared-node-browser": {
          clearInterval: false,
          clearTimeout: false,
          console: false,
          setInterval: false,
          setTimeout: false,
          URL: false,
          URLSearchParams: false
        },
        webextensions: {
          browser: false,
          chrome: false,
          opr: false
        },
        greasemonkey: {
          cloneInto: false,
          createObjectIn: false,
          exportFunction: false,
          GM: false,
          GM_addStyle: false,
          GM_deleteValue: false,
          GM_getResourceText: false,
          GM_getResourceURL: false,
          GM_getValue: false,
          GM_info: false,
          GM_listValues: false,
          GM_log: false,
          GM_openInTab: false,
          GM_registerMenuCommand: false,
          GM_setClipboard: false,
          GM_setValue: false,
          GM_xmlhttpRequest: false,
          unsafeWindow: false
        },
        devtools: {
          $: false,
          $_: false,
          $$: false,
          $0: false,
          $1: false,
          $2: false,
          $3: false,
          $4: false,
          $x: false,
          chrome: false,
          clear: false,
          copy: false,
          debug: false,
          dir: false,
          dirxml: false,
          getEventListeners: false,
          inspect: false,
          keys: false,
          monitor: false,
          monitorEvents: false,
          profile: false,
          profileEnd: false,
          queryObjects: false,
          table: false,
          undebug: false,
          unmonitor: false,
          unmonitorEvents: false,
          values: false
        }
      };
    }
  });

  // node_modules/globals/index.js
  var require_globals2 = __commonJS({
    "node_modules/globals/index.js"(exports, module) {
      "use strict";
      module.exports = require_globals();
    }
  });

  // src/html/modal.js
  function html({ modalHtml, modalSubscribeButtonText }) {
    return `<div class="polite-pop polite-pop__modal" id="polite-modal" aria-hidden="true">
  <div class="polite-pop__modal-overlay" tabindex="-1" data-micromodal-close>
    <div class="polite-pop__modal-container" role="dialog" aria-modal="true">
      <div class="polite-pop__modal-hedgie">
        <img src="https://cdn.politepop.com/v1.2.4-beta/images/hedgie/hug.png">
      </div>
      <div class="polite-pop__modal-content">
        <button class="polite-pop__modal-close" aria-label="Close modal" data-micromodal-close></button>
        <div class="polite-pop__modal-text">
          ${modalHtml}
        </div>
        <form class="polite-pop__modal-form">
          <div class="polite-pop__modal-inputs">
            <div class="polite-pop__modal-input-container polite-pop__modal-input-container--name">
              <input id="polite-pop--first-name" class="polite-pop__modal-input" type="text" placeholder="First name" spellcheck="false" required>
              <label for="polite-pop--first-name" class="polite-pop__modal-input-label">First name</label>
            </div>
            <div class="polite-pop__modal-input-container polite-pop__modal-input-container--email">
              <input id="polite-pop--email" class="polite-pop__modal-input" type="email" placeholder="Email" required>
              <label for="polite-pop--email" class="polite-pop__modal-input-label">Email</label>
            </div>
          </div>
          <div class="polite-pop__modal-button-container">
            <button class="polite-pop__modal-button">${modalSubscribeButtonText}</button>
          </div>
        </form>
      </div>
      <div class="polite-pop__modal-empty-space"></div>
    </div>
  </div>
</div>`;
  }

  // src/html/exit-intent-pop.js
  function html2({ exitIntentPopHtml, exitIntentPopYesText, exitIntentPopNoText }) {
    return `<div class="polite-pop polite-pop__pop polite-pop__pop--exit-intent polite-pop__pop--right">
  <div class="polite-pop__pop-hedgie-row">
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--plz-wait"
      src="https://cdn.politepop.com/v1.2.4-beta/images/hedgie/plz-wait-left-handed.png"
    />
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--got-bored"
      src="https://cdn.politepop.com/v1.2.4-beta/images/hedgie/got-bored-left-handed.png"
    />
  </div>
  <div class="polite-pop__pop-bubble">
    <div class="polite-pop__pop-bubble-text">${exitIntentPopHtml}</div>
    <div class="polite-pop__pop-bubble-buttons">
      <button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--sure"
      >${exitIntentPopYesText}</button>
      <button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--nope"
      >${exitIntentPopNoText}</button>
    </div>
  </div>
</div>`;
  }

  // src/html/main-pop.js
  function html3({ politePopHtml, politePopYesText, politePopNoText }) {
    return `<div class="polite-pop polite-pop__pop polite-pop__pop--main">
  <div class="polite-pop__pop-hedgie-row">
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--i-be-rolling"
      src="https://cdn.politepop.com/v1.2.4-beta/images/hedgie/i-be-rolling.png"
    />
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--hey-whats-that"
      src="https://cdn.politepop.com/v1.2.4-beta/images/hedgie/hey-whats-that.png"
    />
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--hi-there-waving-up"
      src="https://cdn.politepop.com/v1.2.4-beta/images/hedgie/hi-there-waving-up.png"
    />
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--hi-there-waving-down"
      src="https://cdn.politepop.com/v1.2.4-beta/images/hedgie/hi-there-waving-down.png"
    />
  </div>
  <div class="polite-pop__pop-bubble">
    <div class="polite-pop__pop-bubble-text">${politePopHtml}</div>
    <div class="polite-pop__pop-bubble-buttons">
      <button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--sure"
      >${politePopYesText}</button>
      <button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--nope"
      >${politePopNoText}</button>
    </div>
  </div>
</div>`;
  }

  // src/polite-pop.js
  var import_globals6 = __toESM(require_globals2());

  // src/utils/dom-ready.js
  function domReady(callback) {
    if (document.readyState !== "loading") {
      callback();
    } else {
      document.addEventListener("DOMContentLoaded", callback);
    }
  }

  // src/utils/event-emitter.js
  if (!window._globalEventEmitter) {
    window._globalEventEmitter = {};
  }
  function on(namespace, callback) {
    if (window._globalEventEmitter[namespace]) {
      window._globalEventEmitter[namespace].push(callback);
    } else {
      window._globalEventEmitter[namespace] = [callback];
    }
  }
  function emit(namespace, ...args) {
    let callbacks = window._globalEventEmitter[namespace];
    if (callbacks) {
      callbacks.forEach((callback) => callback(...args));
    }
  }
  var event_emitter_default = {
    on,
    emit
  };

  // src/utils/is-below-min-screen-width.js
  function isBelowMinScreenWidth({ minScreenWidthInPixelsRequired }) {
    return !window.matchMedia(`(min-width: ${minScreenWidthInPixelsRequired}px)`).matches;
  }

  // node_modules/crostini/dist/crostini.module.js
  var n = false;
  function i(i3, o3) {
    if (!n) {
      n = true;
      var r2 = '<div class="crostini crostini--show"><div class="crostini__desc"><div class="crostini__desc-inner">' + i3 + '</div></div><div class="crostini__close-icon"></div></div>', e2 = document.createElement("div");
      e2.innerHTML = r2;
      var s2 = e2.firstChild;
      if (o3 && (o3.type === "error" && s2.classList.add("crostini--error"), o3.slideInFromTop && s2.classList.add("crostini--top"), o3.backgroundColor && (s2.style.backgroundColor = o3.backgroundColor), o3.textColor && (s2.style.color = o3.textColor), o3.customCss)) {
        var c = s2.getAttribute("style") || "";
        s2.setAttribute("style", c + o3.customCss);
      }
      s2.addEventListener("animationend", t), document.body.appendChild(s2);
    }
  }
  function o() {
    var i3 = document.querySelector(".crostini");
    i3 && (i3.parentElement.removeChild(i3), i3.removeEventListener("animationend", t)), n = false;
  }
  function t(n3) {
    n3.animationName !== "crostiniFadeout" && n3.animationName !== "crostiniFadeoutBottom" || o();
  }
  document.querySelector(".crostini-styles") || document.body.insertAdjacentHTML("beforeend", `
<style class="crostini-styles">
.crostini, .crostini * {
  box-sizing: border-box;
}

.crostini {
  position: fixed;
  z-index: 1;
  left: 0;
  right:0;
  bottom: 30px;
  visibility: hidden;
  display: flex;
  height: 50px;
  margin: auto;
  max-width: 50px;
  background-color: #222;
  color: #fff;
  text-align: center;
  border-radius: 2px;
  font-size: 18px;
  font-weight: 500;
  white-space: nowrap;
  line-height: 1;
}

.crostini--top {
  top: 30px;
  bottom: auto;
}

.crostini.crostini--show.crostini--top {
  visibility: visible;
  animation: crostiniFadeinTop 0.5s, crostiniExpand 0.5s 0.5s, crostiniStay 5s 1s, crostiniShrink 0.5s 6s, crostiniFadeoutBottom 0.5s 6.5s;
}

.crostini .crostini__close-icon {
  position: relative;
  width: 50px;
  height: 100%;
  margin-left: auto;
  cursor: pointer;
  border-left: 1px solid rgba(255,255,255,.18);
  animation: crostiniSimpleFadein 1s, crostiniSimpleFadeout 1.5s 5.5s;
}

.crostini .crostini__close-icon:hover {
  background-color: rgba(255,255,255,.15);
}

.crostini .crostini__close-icon:before {
  position: absolute;
  content: '';
  top: 50%;
  left: 50%;
  width: 26px;
  height: 2px;
  margin: -1px 0 0 -13px;
  transform: rotate(-45deg);
  background-color: rgba(255,255,255,.85);
}

.crostini .crostini__close-icon:after {
  position: absolute;
  content: '';
  top: 50%;
  left: 50%;
  width: 26px;
  height: 2px;
  margin: -1px 0 0 -13px;
  transform: rotate(45deg);
  background-color: rgba(255,255,255,.85);
}

.crostini .crostini__close-icon:hover:before, .crostini .crostini__close-icon:hover:after {
  background-color: #fff;
}

.crostini .crostini__desc {
  display: flex;
  align-items: center;
  max-width: calc(100% - 50px);
  overflow: hidden;
  white-space: nowrap;
  padding: 0px 16px;
  animation: crostiniSimpleFadein 1s;
}

.crostini .crostini__desc-inner {
  position: relative;
  top: -1px;
}

.crostini.crostini--show {
  visibility: visible;
  animation: crostiniFadein 0.5s, crostiniExpand 0.5s 0.5s, crostiniStay 5s 1s, crostiniShrink 0.5s 6s, crostiniFadeout 0.5s 6.5s;
}

/* ERROR STYLES */

.crostini.crostini--error {
  background-color: #c41f33;
}

.crostini.crostini--error .crostini__close-icon:hover:before, .crostini.crostini--error .crostini__close-icon:hover:after {
  opacity: 1;
}

@keyframes crostiniSimpleFadein {
  0% {opacity: 0;}
  90% {opacity: 0;}
  100% {opacity: 1;}
}

@keyframes crostiniSimpleFadeout {
  0% {opacity: 1;}
  70% {opacity: 0;}
  100% {opacity: 0;}
}

@keyframes crostiniFadein {
  from {bottom: 0; opacity: 0;}
  to {bottom: 30px; opacity: 1;}
}

@keyframes crostiniFadeinTop {
  from {top: 0; opacity: 0;}
  to {top: 30px; opacity: 1;}
}

@keyframes crostiniExpand {
  from {min-width: 50px}
  to {min-width: 360px}
}

@keyframes crostiniStay {
  from {min-width: 360px}
  to {min-width: 360px}
}

@keyframes crostiniShrink {
  from {min-width: 360px;} 
  to {min-width: 50px;}
}

@keyframes crostiniFadeout {
  from {bottom: 30px; opacity: 1;}
  to {bottom: 60px; opacity: 0;}
}

@keyframes crostiniFadeoutBottom {
  from {top: 30px; opacity: 1;}
  to {top: 60px; opacity: 0;}
}
</style>
`), document.body.addEventListener("click", function(n3) {
    n3.target.closest(".crostini__close-icon") && o();
  });

  // src/utils/toast-notification.js
  function toastNotification(msg, options) {
    let defaultOptions = {
      slideInFromTop: true,
      backgroundColor: "#4f46e5",
      textColor: "#fff",
      customCss: "border: 3px solid #fff; border-radius: 8px;"
    };
    i(msg, Object.assign(defaultOptions, options));
  }

  // src/utils/reset.js
  function reset() {
    localStorage.removeItem("POLITE_POP_LAST_SEEN_DATE");
    window.location.reload();
  }

  // src/globals.js
  var globals = {
    scrollRequirementMet: false,
    timingRequirementMet: false,
    exitIntentScrollRequirementMet: false,
    exitIntentTimingRequirementMet: false,
    wasMainPopPopped: false,
    wasExitIntentPopPopped: false
  };
  var globals_default = globals;

  // src/utils/show-hide.js
  function showMainPop() {
    let mainPopElem = document.querySelector(".polite-pop__pop--main");
    globals_default.wasMainPopPopped = true;
    mainPopElem.classList.add("animate");
    event_emitter_default.emit("PolitePop: Popped!");
    localStorage.setItem("POLITE_POP_LAST_SEEN_DATE", Date.now());
  }
  function hideMainPop() {
    let mainPopElem = document.querySelector(".polite-pop__pop--main");
    mainPopElem.classList.remove("animate");
    event_emitter_default.emit("PolitePop: Popped!");
  }
  function showExitIntentPop() {
    let exitIntentPopElem = document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right");
    globals_default.wasExitIntentPopPopped = true;
    exitIntentPopElem.classList.add("animate");
    event_emitter_default.emit("PolitePop: Popped!");
    localStorage.setItem("POLITE_POP_LAST_SEEN_DATE", Date.now());
  }
  function hideExitIntentPop() {
    let exitIntentPopElem = document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right");
    exitIntentPopElem.classList.remove("animate");
    event_emitter_default.emit("PolitePop: Popped!");
  }

  // src/utils/exit-intent.js
  function exit_intent_default(exitIntentCallback) {
    function onMouseOut(event) {
      let mouseNearTopOfPage = event.clientY < 20;
      let mouseDidntEnterAnotherElement = event.relatedTarget === null;
      let mouseEventIsNotInsideAnInputElement = event.target.nodeName.toLowerCase() !== "select" && event.target.nodeName.toLowerCase() !== "input";
      if (mouseNearTopOfPage && mouseDidntEnterAnotherElement && mouseEventIsNotInsideAnInputElement) {
        if (exitIntentCallback) {
          exitIntentCallback();
        }
      }
    }
    document.addEventListener("mouseout", onMouseOut);
  }

  // src/utils/update-loop.js
  var timingPercentageProgress = 0;
  function updateTimingProgress({ totalActiveSecondsOnPage = 0, politePopTimeInSecondsRequired, exitIntentPopTimeInSecondsRequired }) {
    timingPercentageProgress = Math.min(1, totalActiveSecondsOnPage / politePopTimeInSecondsRequired) * 100;
    let secondsProgress = Math.round(Math.max(0, politePopTimeInSecondsRequired - totalActiveSecondsOnPage));
    event_emitter_default.emit("PolitePop: timingProgress", { percentageNum: timingPercentageProgress, text: secondsProgress });
    if (timingPercentageProgress === 100) {
      globals_default.timingRequirementMet = true;
    }
    if (totalActiveSecondsOnPage >= exitIntentPopTimeInSecondsRequired) {
      globals_default.exitIntentTimingRequirementMet = true;
    }
    popMainPopIfRequirementsMet();
  }
  function updateScrollPercentage({
    scrollPercentageRelativeToRequirement = 0,
    currentScrollPercentageRounded = 0,
    politePopScrollPercentageRequired,
    exitIntentPopScrollPercentageRequired,
    minScrollDistanceInPixelsRequired
  }) {
    event_emitter_default.emit("PolitePop: scrollProgress", { percentageNum: scrollPercentageRelativeToRequirement, text: currentScrollPercentageRounded });
    let isScrollDistanceInPixelsRequirementMet = window.scrollY >= minScrollDistanceInPixelsRequired;
    let isMainScrollRequirementMet = currentScrollPercentageRounded >= politePopScrollPercentageRequired;
    if (isMainScrollRequirementMet && isScrollDistanceInPixelsRequirementMet) {
      globals_default.scrollRequirementMet = true;
    } else if (!globals_default.timingRequirementMet) {
      globals_default.scrollRequirementMet = false;
    }
    let isExitIntentScrollRequirementMet = currentScrollPercentageRounded >= exitIntentPopScrollPercentageRequired;
    if (isExitIntentScrollRequirementMet && isScrollDistanceInPixelsRequirementMet) {
      globals_default.exitIntentScrollRequirementMet = true;
    } else if (!globals_default.exitIntentTimingRequirementMet) {
      globals_default.exitIntentScrollRequirementMet = false;
    }
    popMainPopIfRequirementsMet();
  }
  exit_intent_default(function() {
    if (globals_default.wasMainPopPopped || globals_default.wasExitIntentPopPopped) {
      return;
    }
    if (globals_default.exitIntentTimingRequirementMet && globals_default.exitIntentScrollRequirementMet) {
      showExitIntentPop();
    }
  });
  function popMainPopIfRequirementsMet() {
    if (globals_default.wasMainPopPopped || globals_default.wasExitIntentPopPopped) {
      return;
    }
    if (globals_default.scrollRequirementMet && globals_default.timingRequirementMet) {
      showMainPop();
    } else if (globals_default.exitIntentTimingRequirementMet && globals_default.exitIntentScrollRequirementMet) {
      event_emitter_default.emit("PolitePop: exitIntentRequirementsMet");
    }
  }

  // src/utils/throttle.js
  function throttle(func, wait, options) {
    var context, args, result;
    var timeout = null;
    var previous = 0;
    if (!options)
      options = {};
    var later = function() {
      previous = options.leading === false ? 0 : Date.now();
      timeout = null;
      result = func.apply(context, args);
      if (!timeout)
        context = args = null;
    };
    return function() {
      var now = Date.now();
      if (!previous && options.leading === false)
        previous = now;
      var remaining = wait - (now - previous);
      context = this;
      args = arguments;
      if (remaining <= 0 || remaining > wait) {
        if (timeout) {
          clearTimeout(timeout);
          timeout = null;
        }
        previous = now;
        result = func.apply(context, args);
        if (!timeout)
          context = args = null;
      } else if (!timeout && options.trailing !== false) {
        timeout = setTimeout(later, remaining);
      }
      return result;
    };
  }

  // src/core/watch-timing.js
  function init({ politePopTimeInSecondsRequired, exitIntentPopTimeInSecondsRequired }) {
    let isPageActive = true;
    let lastPageActiveTime = new Date().getTime();
    let totalActiveSecondsOnPage = 0;
    let updateTimingIntervalTimer = setInterval(function() {
      if (isPageActive) {
        if (lastPageActiveTime) {
          let secondsSincePageLastActive = (new Date().getTime() - lastPageActiveTime) / 1e3;
          totalActiveSecondsOnPage += secondsSincePageLastActive;
          updateTimingProgress({ totalActiveSecondsOnPage, politePopTimeInSecondsRequired, exitIntentPopTimeInSecondsRequired });
        }
        lastPageActiveTime = new Date().getTime();
      } else {
        lastPageActiveTime = null;
      }
      if (globals_default.timingRequirementMet) {
        clearInterval(updateTimingIntervalTimer);
      }
    }, 200);
    function initVisibilityChangeListener() {
      let hiddenProp, visibilityChangeEventName;
      if (typeof document.hidden !== "undefined") {
        hiddenProp = "hidden";
        visibilityChangeEventName = "visibilitychange";
      } else if (typeof document.msHidden !== "undefined") {
        hiddenProp = "msHidden";
        visibilityChangeEventName = "msvisibilitychange";
      } else if (typeof document.webkitHidden !== "undefined") {
        hiddenProp = "webkitHidden";
        visibilityChangeEventName = "webkitvisibilitychange";
      }
      document.addEventListener(visibilityChangeEventName, function(event) {
        if (document[hiddenProp]) {
          isPageActive = false;
        } else {
          isPageActive = true;
        }
      });
    }
    initVisibilityChangeListener();
    window.addEventListener("focus", function() {
      isPageActive = true;
    });
    window.addEventListener("blur", function() {
      isPageActive = false;
    });
    function userEvent(eventName) {
      isPageActive = true;
    }
    let userEventThrottled = throttle(userEvent, 1e3, { trailing: false });
    document.addEventListener("pointermove", userEventThrottled());
    document.addEventListener("pointerdown", userEventThrottled());
    document.addEventListener("pointerup", userEventThrottled());
    document.addEventListener("keydown", userEventThrottled());
    document.addEventListener("keyup", userEventThrottled());
    window.addEventListener("scroll", userEventThrottled());
  }

  // node_modules/micromodal/dist/micromodal.es.js
  function e(e2, t3) {
    for (var o3 = 0; o3 < t3.length; o3++) {
      var n3 = t3[o3];
      n3.enumerable = n3.enumerable || false, n3.configurable = true, "value" in n3 && (n3.writable = true), Object.defineProperty(e2, n3.key, n3);
    }
  }
  function t2(e2) {
    return function(e3) {
      if (Array.isArray(e3))
        return o2(e3);
    }(e2) || function(e3) {
      if (typeof Symbol != "undefined" && Symbol.iterator in Object(e3))
        return Array.from(e3);
    }(e2) || function(e3, t3) {
      if (!e3)
        return;
      if (typeof e3 == "string")
        return o2(e3, t3);
      var n3 = Object.prototype.toString.call(e3).slice(8, -1);
      n3 === "Object" && e3.constructor && (n3 = e3.constructor.name);
      if (n3 === "Map" || n3 === "Set")
        return Array.from(e3);
      if (n3 === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n3))
        return o2(e3, t3);
    }(e2) || function() {
      throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
    }();
  }
  function o2(e2, t3) {
    (t3 == null || t3 > e2.length) && (t3 = e2.length);
    for (var o3 = 0, n3 = new Array(t3); o3 < t3; o3++)
      n3[o3] = e2[o3];
    return n3;
  }
  var n2;
  var i2;
  var a;
  var r;
  var s;
  var l = (n2 = ["a[href]", "area[href]", 'input:not([disabled]):not([type="hidden"]):not([aria-hidden])', "select:not([disabled]):not([aria-hidden])", "textarea:not([disabled]):not([aria-hidden])", "button:not([disabled]):not([aria-hidden])", "iframe", "object", "embed", "[contenteditable]", '[tabindex]:not([tabindex^="-"])'], i2 = function() {
    function o3(e2) {
      var n3 = e2.targetModal, i4 = e2.triggers, a3 = i4 === void 0 ? [] : i4, r3 = e2.onShow, s2 = r3 === void 0 ? function() {
      } : r3, l2 = e2.onClose, c = l2 === void 0 ? function() {
      } : l2, d = e2.openTrigger, u = d === void 0 ? "data-micromodal-trigger" : d, f = e2.closeTrigger, h = f === void 0 ? "data-micromodal-close" : f, v = e2.openClass, g = v === void 0 ? "is-open" : v, m = e2.disableScroll, b = m !== void 0 && m, y = e2.disableFocus, p = y !== void 0 && y, w = e2.awaitCloseAnimation, E = w !== void 0 && w, k = e2.awaitOpenAnimation, M = k !== void 0 && k, A = e2.debugMode, C = A !== void 0 && A;
      !function(e3, t3) {
        if (!(e3 instanceof t3))
          throw new TypeError("Cannot call a class as a function");
      }(this, o3), this.modal = document.getElementById(n3), this.config = { debugMode: C, disableScroll: b, openTrigger: u, closeTrigger: h, openClass: g, onShow: s2, onClose: c, awaitCloseAnimation: E, awaitOpenAnimation: M, disableFocus: p }, a3.length > 0 && this.registerTriggers.apply(this, t2(a3)), this.onClick = this.onClick.bind(this), this.onKeydown = this.onKeydown.bind(this);
    }
    var i3, a2, r2;
    return i3 = o3, (a2 = [{ key: "registerTriggers", value: function() {
      for (var e2 = this, t3 = arguments.length, o4 = new Array(t3), n3 = 0; n3 < t3; n3++)
        o4[n3] = arguments[n3];
      o4.filter(Boolean).forEach(function(t4) {
        t4.addEventListener("click", function(t5) {
          return e2.showModal(t5);
        });
      });
    } }, { key: "showModal", value: function() {
      var e2 = this, t3 = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : null;
      if (this.activeElement = document.activeElement, this.modal.setAttribute("aria-hidden", "false"), this.modal.classList.add(this.config.openClass), this.scrollBehaviour("disable"), this.addEventListeners(), this.config.awaitOpenAnimation) {
        var o4 = function t4() {
          e2.modal.removeEventListener("animationend", t4, false), e2.setFocusToFirstNode();
        };
        this.modal.addEventListener("animationend", o4, false);
      } else
        this.setFocusToFirstNode();
      this.config.onShow(this.modal, this.activeElement, t3);
    } }, { key: "closeModal", value: function() {
      var e2 = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : null, t3 = this.modal;
      if (this.modal.setAttribute("aria-hidden", "true"), this.removeEventListeners(), this.scrollBehaviour("enable"), this.activeElement && this.activeElement.focus && this.activeElement.focus(), this.config.onClose(this.modal, this.activeElement, e2), this.config.awaitCloseAnimation) {
        var o4 = this.config.openClass;
        this.modal.addEventListener("animationend", function e3() {
          t3.classList.remove(o4), t3.removeEventListener("animationend", e3, false);
        }, false);
      } else
        t3.classList.remove(this.config.openClass);
    } }, { key: "closeModalById", value: function(e2) {
      this.modal = document.getElementById(e2), this.modal && this.closeModal();
    } }, { key: "scrollBehaviour", value: function(e2) {
      if (this.config.disableScroll) {
        var t3 = document.querySelector("body");
        switch (e2) {
          case "enable":
            Object.assign(t3.style, { overflow: "" });
            break;
          case "disable":
            Object.assign(t3.style, { overflow: "hidden" });
        }
      }
    } }, { key: "addEventListeners", value: function() {
      this.modal.addEventListener("touchstart", this.onClick), this.modal.addEventListener("click", this.onClick), document.addEventListener("keydown", this.onKeydown);
    } }, { key: "removeEventListeners", value: function() {
      this.modal.removeEventListener("touchstart", this.onClick), this.modal.removeEventListener("click", this.onClick), document.removeEventListener("keydown", this.onKeydown);
    } }, { key: "onClick", value: function(e2) {
      (e2.target.hasAttribute(this.config.closeTrigger) || e2.target.parentNode.hasAttribute(this.config.closeTrigger)) && (e2.preventDefault(), e2.stopPropagation(), this.closeModal(e2));
    } }, { key: "onKeydown", value: function(e2) {
      e2.keyCode === 27 && this.closeModal(e2), e2.keyCode === 9 && this.retainFocus(e2);
    } }, { key: "getFocusableNodes", value: function() {
      var e2 = this.modal.querySelectorAll(n2);
      return Array.apply(void 0, t2(e2));
    } }, { key: "setFocusToFirstNode", value: function() {
      var e2 = this;
      if (!this.config.disableFocus) {
        var t3 = this.getFocusableNodes();
        if (t3.length !== 0) {
          var o4 = t3.filter(function(t4) {
            return !t4.hasAttribute(e2.config.closeTrigger);
          });
          o4.length > 0 && o4[0].focus(), o4.length === 0 && t3[0].focus();
        }
      }
    } }, { key: "retainFocus", value: function(e2) {
      var t3 = this.getFocusableNodes();
      if (t3.length !== 0)
        if (t3 = t3.filter(function(e3) {
          return e3.offsetParent !== null;
        }), this.modal.contains(document.activeElement)) {
          var o4 = t3.indexOf(document.activeElement);
          e2.shiftKey && o4 === 0 && (t3[t3.length - 1].focus(), e2.preventDefault()), !e2.shiftKey && t3.length > 0 && o4 === t3.length - 1 && (t3[0].focus(), e2.preventDefault());
        } else
          t3[0].focus();
    } }]) && e(i3.prototype, a2), r2 && e(i3, r2), o3;
  }(), a = null, r = function(e2) {
    if (!document.getElementById(e2))
      return console.warn("MicroModal: \u2757Seems like you have missed %c'".concat(e2, "'"), "background-color: #f8f9fa;color: #50596c;font-weight: bold;", "ID somewhere in your code. Refer example below to resolve it."), console.warn("%cExample:", "background-color: #f8f9fa;color: #50596c;font-weight: bold;", '<div class="modal" id="'.concat(e2, '"></div>')), false;
  }, s = function(e2, t3) {
    if (function(e3) {
      e3.length <= 0 && (console.warn("MicroModal: \u2757Please specify at least one %c'micromodal-trigger'", "background-color: #f8f9fa;color: #50596c;font-weight: bold;", "data attribute."), console.warn("%cExample:", "background-color: #f8f9fa;color: #50596c;font-weight: bold;", '<a href="#" data-micromodal-trigger="my-modal"></a>'));
    }(e2), !t3)
      return true;
    for (var o3 in t3)
      r(o3);
    return true;
  }, { init: function(e2) {
    var o3 = Object.assign({}, { openTrigger: "data-micromodal-trigger" }, e2), n3 = t2(document.querySelectorAll("[".concat(o3.openTrigger, "]"))), r2 = function(e3, t3) {
      var o4 = [];
      return e3.forEach(function(e4) {
        var n4 = e4.attributes[t3].value;
        o4[n4] === void 0 && (o4[n4] = []), o4[n4].push(e4);
      }), o4;
    }(n3, o3.openTrigger);
    if (o3.debugMode !== true || s(n3, r2) !== false)
      for (var l2 in r2) {
        var c = r2[l2];
        o3.targetModal = l2, o3.triggers = t2(c), a = new i2(o3);
      }
  }, show: function(e2, t3) {
    var o3 = t3 || {};
    o3.targetModal = e2, o3.debugMode === true && r(e2) === false || (a && a.removeEventListeners(), (a = new i2(o3)).showModal());
  }, close: function(e2) {
    e2 ? a.closeModalById(e2) : a.closeModal();
  } });
  typeof window != "undefined" && (window.MicroModal = l);
  var micromodal_es_default = l;

  // src/core/watch-pop-events.js
  function init2() {
    let modalOptions = {
      disableScroll: true,
      onShow: (modal) => {
        let modalContainer = modal.querySelector(".polite-pop__modal-container");
        let hedgieElems = modal.querySelectorAll(".polite-pop__modal-hedgie");
        if (modalContainer.scrollHeight > modalContainer.clientHeight) {
          [].forEach.call(hedgieElems, (hedgie) => hedgie.style.display = "none");
        } else {
          [].forEach.call(hedgieElems, (hedgie) => hedgie.style.display = "block");
        }
      }
    };
    [].forEach.call(document.querySelectorAll(".polite-pop__pop-bubble-button--sure"), function(sureButtonElem) {
      sureButtonElem.addEventListener("click", function(event) {
        micromodal_es_default.show("polite-modal", modalOptions);
        hideMainPop();
        hideExitIntentPop();
      });
    });
    [].forEach.call(document.querySelectorAll(".polite-pop__pop-bubble-button--nope"), function(nopeButtonElem) {
      nopeButtonElem.addEventListener("click", function(event) {
        hideMainPop();
        hideExitIntentPop();
      });
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        hideMainPop();
        hideExitIntentPop();
      }
    });
    window.addEventListener("storage", (e2) => {
      if (e2.key === "POLITE_POP_LAST_SEEN_DATE" && window.PolitePop) {
        globals_default.wasMainPopPopped = true;
        globals_default.wasExitIntentPopPopped = true;
      }
    });
    event_emitter_default.on("PolitePop: skipTimingRequirements", () => {
      globals_default.timingRequirementMet = true;
      globals_default.exitIntentTimingRequirementMet = true;
    });
  }

  // src/core/watch-scroll.js
  function init3({ politePopScrollPercentageRequired, exitIntentPopScrollPercentageRequired, minScrollDistanceInPixelsRequired }) {
    function getCurrentScrollPercentage() {
      let scrollTop = window.scrollY;
      let docHeight = document.body.offsetHeight;
      let winHeight = window.innerHeight;
      let pageBelowViewport = docHeight - scrollTop - winHeight;
      let scrollPercent = scrollTop / (scrollTop + pageBelowViewport);
      let scrollPercentRounded = Math.round(scrollPercent * 100);
      if (isNaN(scrollPercentRounded)) {
        return 100;
      } else {
        return scrollPercentRounded;
      }
    }
    let getCurrentScrollPercentageThrottled = throttle(function() {
      let scrollPercentageRelativeToRequirement = Math.min(100, Math.round(getCurrentScrollPercentage() / politePopScrollPercentageRequired * 100));
      let currentScrollPercentageRounded = Math.round(getCurrentScrollPercentage());
      updateScrollPercentage({
        scrollPercentageRelativeToRequirement,
        currentScrollPercentageRounded,
        politePopScrollPercentageRequired,
        exitIntentPopScrollPercentageRequired,
        minScrollDistanceInPixelsRequired
      });
      if (globals_default.scrollRequirementMet && globals_default.timingRequirementMet) {
        window.removeEventListener("scroll", getCurrentScrollPercentageThrottled);
      }
    }, 50);
    window.addEventListener("scroll", getCurrentScrollPercentageThrottled);
    getCurrentScrollPercentageThrottled();
  }

  // src/utils/email-platform.js
  var emailPlatforms = [
    {
      urlIncludes: ".convertkit.com/forms",
      subscribeFunction: addSubscriberToConvertKit
    },
    {
      urlIncludes: ".list-manage.com/subscribe",
      subscribeFunction: addSubscriberToMailChimp
    }
  ];
  function sendToEmailPlatform({
    signupFormAction,
    newEmailSignup,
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
          newEmailSignup({
            firstName,
            email,
            wasSuccessful: true
          });
        },
        onError: () => {
          toastNotification(newEmailSignupErrorMessage, { backgroundColor: "#c41f33" });
          newEmailSignup({
            firstName,
            email,
            wasSuccessful: false
          });
        }
      });
    }
  }
  function getSubscribeFunction(signupFormAction) {
    for (let i3 = 0; i3 < emailPlatforms.length; i3++) {
      let emailPlatform = emailPlatforms[i3];
      if (signupFormAction.includes(emailPlatform.urlIncludes)) {
        return emailPlatform.subscribeFunction;
      }
    }
  }
  function addSubscriberToConvertKit({ firstName, email, signupFormAction, onSuccess, onError }) {
    fetch(signupFormAction, {
      method: "POST",
      body: JSON.stringify({
        "first_name": firstName,
        "email_address": email
      }),
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json"
      }
    }).then((res2) => res2.json()).then((res2) => {
      if (res2.status === "success") {
        onSuccess(res2);
      } else {
        onError(res2);
      }
    }).catch((err) => {
      onError(res);
    });
  }
  function addSubscriberToMailChimp({ firstName, email, signupFormAction, onSuccess, onError }) {
    let url = (signupFormAction || "").replace("/post?", "/post-json?");
    url += `&EMAIL=${encodeURIComponent(email)}&FNAME=${encodeURIComponent(firstName)}`;
    let script = document.createElement("script");
    script.src = url + "&c=politePopMailchimpCallback";
    document.body.appendChild(script);
    let callback = "politePopMailchimpCallback";
    window[callback] = function(res2) {
      delete window[callback];
      document.body.removeChild(script);
      if (res2.result === "success") {
        onSuccess(res2);
      } else {
        onError(res2);
      }
    };
  }

  // src/core/watch-submit-modal-form.js
  function init4({
    signupFormAction,
    newEmailSignup,
    newEmailSignupSuccessMessage,
    newEmailSignupErrorMessage
  }) {
    document.querySelector(".polite-pop__modal-form").addEventListener("submit", function(event) {
      event.preventDefault();
      micromodal_es_default.close("polite-modal");
      let formElem = event.currentTarget;
      let firstName = formElem.querySelector("#polite-pop--first-name").value;
      let email = formElem.querySelector("#polite-pop--email").value;
      if (typeof signupFormAction === "string" && signupFormAction.length > 4) {
        sendToEmailPlatform({
          signupFormAction,
          newEmailSignup,
          newEmailSignupSuccessMessage,
          newEmailSignupErrorMessage,
          firstName,
          email
        });
      } else {
        newEmailSignup({ firstName, email, wasSuccessful: false });
      }
    });
  }

  // src/polite-pop.js
  window.PolitePop = function(options = {}) {
    let isOldBrowser = !Array.from;
    if (isOldBrowser) {
      event_emitter_default.emit("PolitePop: isOldBrowser", isOldBrowser);
      if (options.debug) {
        console.warn("Polite Pop not supported on older browsers");
      }
      return;
    }
    let politePopOptions = {};
    let defaultOptions = {
      debug: false,
      character: "hedgehog",
      politePopEnabled: true,
      politePopHtml: "<p>Hey, I've been cooking up something cool. Want to get a peek?</p>",
      politePopYesText: "Yeah sure!",
      politePopNoText: "No thanks",
      politePopPosition: "left",
      politePopScrollPercentageRequired: 50,
      politePopTimeInSecondsRequired: 10,
      exitIntentPopEnabled: true,
      exitIntentPopHtml: "<p>Want to hear about the next awesome thing I\u2019m working on?</p>",
      exitIntentPopYesText: "Yeah sure!",
      exitIntentPopNoText: "No thanks",
      exitIntentPopPosition: "right",
      exitIntentPopScrollPercentageRequired: 0,
      exitIntentPopTimeInSecondsRequired: 10,
      modalHtml: "<p>Go beyond social newsfeeds and explore the wild, undiscovered web.</p><p>Join my weekly newsletter where you\u2019ll see:</p><ul><li>Evolving ideas in techno-spirituality</li><li>Life-affirming art that will help you grow</li><li>New ways of communicating on the web</li></ul><p>My mission is to make the web more fun<em>!</em> \u{1F92A}</p>",
      modalSubscribeButtonText: "Subscribe",
      signupFormAction: "",
      newEmailSignup: ({ wasSuccessful, email, firstName }) => {
        if (politePopOptions.debug) {
          console.log(`${firstName} signed up with email ${email}`);
        }
      },
      newEmailSignupSuccessMessage: "Success! You signed up! \u{1F389}",
      newEmailSignupErrorMessage: "Error. Signup failed.",
      daysToWaitBeforeDisplayingAgain: 3,
      minScreenWidthInPixelsRequired: 1e3,
      minScrollDistanceInPixelsRequired: 500
    };
    Object.assign(politePopOptions, defaultOptions, options);
    let politePopLastSeenString = localStorage.getItem("POLITE_POP_LAST_SEEN_DATE");
    if (politePopLastSeenString) {
      let politePopLastSeenMs = parseInt(politePopLastSeenString);
      let dayMs = 864e5;
      let wasPolitePopSeenRecently = Date.now() - politePopLastSeenMs < dayMs * politePopOptions.daysToWaitBeforeDisplayingAgain;
      if (wasPolitePopSeenRecently) {
        event_emitter_default.emit("PolitePop: wasPolitePopSeenRecently", wasPolitePopSeenRecently);
        if (politePopOptions.debug) {
          console.warn(`Polite Pop won't display for ${politePopOptions.daysToWaitBeforeDisplayingAgain} more days

Run PolitePop.reset() to reset it.`);
        }
        return;
      }
    }
    if (isBelowMinScreenWidth(politePopOptions)) {
      event_emitter_default.emit("PolitePop: isBelowMinScreenWidth");
      if (politePopOptions.debug) {
        console.warn("Polite Pop won't display because screen width is below " + politePopOptions.minScreenWidthInPixelsRequired + "px");
      }
      return;
    }
    let politePopFullHtml = html(politePopOptions) + html2(politePopOptions) + html3(politePopOptions);
    domReady(() => {
      document.body.insertAdjacentHTML("beforeend", politePopFullHtml);
      init(politePopOptions);
      init2();
      init3(politePopOptions);
      init4(politePopOptions);
      event_emitter_default.emit("PolitePop: rendered");
    });
    return {
      toastNotification,
      options: politePopOptions,
      defaultOptions,
      reset
    };
  };
  window.PolitePop.reset = reset;
})();
