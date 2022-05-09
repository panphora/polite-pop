/*********************************************************
 * Copyright (C) 2022 David Miranda <david@storylog.com>
 * 
 * Polite Pop cannot be copied and/or distributed without
 * purchasing a license first.
 *
 * To purchase a license, go to https://politepop.com/
 *********************************************************/
 var x = `If you want caches to always check for content updates while reusing stored content, no-cache is the directive to use. It does this by requiring caches to revalidate each request with the origin server.

Note that no-cache does not mean "don't cache". no-cache allows caches to store a response but requires them to revalidate it before reuse. If the sense of "don't cache" that you want is actually "don't store", then no-store is the directive to use.

must-revalidate
The must-revalidate response directive indicates that the response can be stored in caches and can be reused while fresh. If the response becomes stale, it must be validated with the origin server before reuse.

Typically, must-revalidate is used with max-age.`;
 if (window) {
   console.log(x);
 }
 (()=>{var Pe=Object.create;var X=Object.defineProperty;var ke=Object.getOwnPropertyDescriptor;var Le=Object.getOwnPropertyNames;var Ie=Object.getPrototypeOf,Ce=Object.prototype.hasOwnProperty;var Y=(e,t)=>()=>(t||e((t={exports:{}}).exports,t),t.exports);var Re=(e,t,o,l)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of Le(t))!Ce.call(e,a)&&a!==o&&X(e,a,{get:()=>t[a],enumerable:!(l=ke(t,a))||l.enumerable});return e};var Ae=(e,t,o)=>(o=e!=null?Pe(Ie(e)):{},Re(t||!e||!e.__esModule?X(o,"default",{value:e,enumerable:!0}):o,e));var ee=Y((je,De)=>{De.exports={builtin:{Array:!1,ArrayBuffer:!1,Atomics:!1,BigInt:!1,BigInt64Array:!1,BigUint64Array:!1,Boolean:!1,constructor:!1,DataView:!1,Date:!1,decodeURI:!1,decodeURIComponent:!1,encodeURI:!1,encodeURIComponent:!1,Error:!1,escape:!1,eval:!1,EvalError:!1,Float32Array:!1,Float64Array:!1,Function:!1,globalThis:!1,hasOwnProperty:!1,Infinity:!1,Int16Array:!1,Int32Array:!1,Int8Array:!1,isFinite:!1,isNaN:!1,isPrototypeOf:!1,JSON:!1,Map:!1,Math:!1,NaN:!1,Number:!1,Object:!1,parseFloat:!1,parseInt:!1,Promise:!1,propertyIsEnumerable:!1,Proxy:!1,RangeError:!1,ReferenceError:!1,Reflect:!1,RegExp:!1,Set:!1,SharedArrayBuffer:!1,String:!1,Symbol:!1,SyntaxError:!1,toLocaleString:!1,toString:!1,TypeError:!1,Uint16Array:!1,Uint32Array:!1,Uint8Array:!1,Uint8ClampedArray:!1,undefined:!1,unescape:!1,URIError:!1,valueOf:!1,WeakMap:!1,WeakSet:!1},es5:{Array:!1,Boolean:!1,constructor:!1,Date:!1,decodeURI:!1,decodeURIComponent:!1,encodeURI:!1,encodeURIComponent:!1,Error:!1,escape:!1,eval:!1,EvalError:!1,Function:!1,hasOwnProperty:!1,Infinity:!1,isFinite:!1,isNaN:!1,isPrototypeOf:!1,JSON:!1,Math:!1,NaN:!1,Number:!1,Object:!1,parseFloat:!1,parseInt:!1,propertyIsEnumerable:!1,RangeError:!1,ReferenceError:!1,RegExp:!1,String:!1,SyntaxError:!1,toLocaleString:!1,toString:!1,TypeError:!1,undefined:!1,unescape:!1,URIError:!1,valueOf:!1},es2015:{Array:!1,ArrayBuffer:!1,Boolean:!1,constructor:!1,DataView:!1,Date:!1,decodeURI:!1,decodeURIComponent:!1,encodeURI:!1,encodeURIComponent:!1,Error:!1,escape:!1,eval:!1,EvalError:!1,Float32Array:!1,Float64Array:!1,Function:!1,hasOwnProperty:!1,Infinity:!1,Int16Array:!1,Int32Array:!1,Int8Array:!1,isFinite:!1,isNaN:!1,isPrototypeOf:!1,JSON:!1,Map:!1,Math:!1,NaN:!1,Number:!1,Object:!1,parseFloat:!1,parseInt:!1,Promise:!1,propertyIsEnumerable:!1,Proxy:!1,RangeError:!1,ReferenceError:!1,Reflect:!1,RegExp:!1,Set:!1,String:!1,Symbol:!1,SyntaxError:!1,toLocaleString:!1,toString:!1,TypeError:!1,Uint16Array:!1,Uint32Array:!1,Uint8Array:!1,Uint8ClampedArray:!1,undefined:!1,unescape:!1,URIError:!1,valueOf:!1,WeakMap:!1,WeakSet:!1},es2017:{Array:!1,ArrayBuffer:!1,Atomics:!1,Boolean:!1,constructor:!1,DataView:!1,Date:!1,decodeURI:!1,decodeURIComponent:!1,encodeURI:!1,encodeURIComponent:!1,Error:!1,escape:!1,eval:!1,EvalError:!1,Float32Array:!1,Float64Array:!1,Function:!1,hasOwnProperty:!1,Infinity:!1,Int16Array:!1,Int32Array:!1,Int8Array:!1,isFinite:!1,isNaN:!1,isPrototypeOf:!1,JSON:!1,Map:!1,Math:!1,NaN:!1,Number:!1,Object:!1,parseFloat:!1,parseInt:!1,Promise:!1,propertyIsEnumerable:!1,Proxy:!1,RangeError:!1,ReferenceError:!1,Reflect:!1,RegExp:!1,Set:!1,SharedArrayBuffer:!1,String:!1,Symbol:!1,SyntaxError:!1,toLocaleString:!1,toString:!1,TypeError:!1,Uint16Array:!1,Uint32Array:!1,Uint8Array:!1,Uint8ClampedArray:!1,undefined:!1,unescape:!1,URIError:!1,valueOf:!1,WeakMap:!1,WeakSet:!1},browser:{AbortController:!1,AbortSignal:!1,addEventListener:!1,alert:!1,AnalyserNode:!1,Animation:!1,AnimationEffectReadOnly:!1,AnimationEffectTiming:!1,AnimationEffectTimingReadOnly:!1,AnimationEvent:!1,AnimationPlaybackEvent:!1,AnimationTimeline:!1,applicationCache:!1,ApplicationCache:!1,ApplicationCacheErrorEvent:!1,atob:!1,Attr:!1,Audio:!1,AudioBuffer:!1,AudioBufferSourceNode:!1,AudioContext:!1,AudioDestinationNode:!1,AudioListener:!1,AudioNode:!1,AudioParam:!1,AudioProcessingEvent:!1,AudioScheduledSourceNode:!1,"AudioWorkletGlobalScope ":!1,AudioWorkletNode:!1,AudioWorkletProcessor:!1,BarProp:!1,BaseAudioContext:!1,BatteryManager:!1,BeforeUnloadEvent:!1,BiquadFilterNode:!1,Blob:!1,BlobEvent:!1,blur:!1,BroadcastChannel:!1,btoa:!1,BudgetService:!1,ByteLengthQueuingStrategy:!1,Cache:!1,caches:!1,CacheStorage:!1,cancelAnimationFrame:!1,cancelIdleCallback:!1,CanvasCaptureMediaStreamTrack:!1,CanvasGradient:!1,CanvasPattern:!1,CanvasRenderingContext2D:!1,ChannelMergerNode:!1,ChannelSplitterNode:!1,CharacterData:!1,clearInterval:!1,clearTimeout:!1,clientInformation:!1,ClipboardEvent:!1,close:!1,closed:!1,CloseEvent:!1,Comment:!1,CompositionEvent:!1,confirm:!1,console:!1,ConstantSourceNode:!1,ConvolverNode:!1,CountQueuingStrategy:!1,createImageBitmap:!1,Credential:!1,CredentialsContainer:!1,crypto:!1,Crypto:!1,CryptoKey:!1,CSS:!1,CSSConditionRule:!1,CSSFontFaceRule:!1,CSSGroupingRule:!1,CSSImportRule:!1,CSSKeyframeRule:!1,CSSKeyframesRule:!1,CSSMediaRule:!1,CSSNamespaceRule:!1,CSSPageRule:!1,CSSRule:!1,CSSRuleList:!1,CSSStyleDeclaration:!1,CSSStyleRule:!1,CSSStyleSheet:!1,CSSSupportsRule:!1,CustomElementRegistry:!1,customElements:!1,CustomEvent:!1,DataTransfer:!1,DataTransferItem:!1,DataTransferItemList:!1,defaultstatus:!1,defaultStatus:!1,DelayNode:!1,DeviceMotionEvent:!1,DeviceOrientationEvent:!1,devicePixelRatio:!1,dispatchEvent:!1,document:!1,Document:!1,DocumentFragment:!1,DocumentType:!1,DOMError:!1,DOMException:!1,DOMImplementation:!1,DOMMatrix:!1,DOMMatrixReadOnly:!1,DOMParser:!1,DOMPoint:!1,DOMPointReadOnly:!1,DOMQuad:!1,DOMRect:!1,DOMRectReadOnly:!1,DOMStringList:!1,DOMStringMap:!1,DOMTokenList:!1,DragEvent:!1,DynamicsCompressorNode:!1,Element:!1,ErrorEvent:!1,event:!1,Event:!1,EventSource:!1,EventTarget:!1,external:!1,fetch:!1,File:!1,FileList:!1,FileReader:!1,find:!1,focus:!1,FocusEvent:!1,FontFace:!1,FontFaceSetLoadEvent:!1,FormData:!1,frameElement:!1,frames:!1,GainNode:!1,Gamepad:!1,GamepadButton:!1,GamepadEvent:!1,getComputedStyle:!1,getSelection:!1,HashChangeEvent:!1,Headers:!1,history:!1,History:!1,HTMLAllCollection:!1,HTMLAnchorElement:!1,HTMLAreaElement:!1,HTMLAudioElement:!1,HTMLBaseElement:!1,HTMLBodyElement:!1,HTMLBRElement:!1,HTMLButtonElement:!1,HTMLCanvasElement:!1,HTMLCollection:!1,HTMLContentElement:!1,HTMLDataElement:!1,HTMLDataListElement:!1,HTMLDetailsElement:!1,HTMLDialogElement:!1,HTMLDirectoryElement:!1,HTMLDivElement:!1,HTMLDListElement:!1,HTMLDocument:!1,HTMLElement:!1,HTMLEmbedElement:!1,HTMLFieldSetElement:!1,HTMLFontElement:!1,HTMLFormControlsCollection:!1,HTMLFormElement:!1,HTMLFrameElement:!1,HTMLFrameSetElement:!1,HTMLHeadElement:!1,HTMLHeadingElement:!1,HTMLHRElement:!1,HTMLHtmlElement:!1,HTMLIFrameElement:!1,HTMLImageElement:!1,HTMLInputElement:!1,HTMLLabelElement:!1,HTMLLegendElement:!1,HTMLLIElement:!1,HTMLLinkElement:!1,HTMLMapElement:!1,HTMLMarqueeElement:!1,HTMLMediaElement:!1,HTMLMenuElement:!1,HTMLMetaElement:!1,HTMLMeterElement:!1,HTMLModElement:!1,HTMLObjectElement:!1,HTMLOListElement:!1,HTMLOptGroupElement:!1,HTMLOptionElement:!1,HTMLOptionsCollection:!1,HTMLOutputElement:!1,HTMLParagraphElement:!1,HTMLParamElement:!1,HTMLPictureElement:!1,HTMLPreElement:!1,HTMLProgressElement:!1,HTMLQuoteElement:!1,HTMLScriptElement:!1,HTMLSelectElement:!1,HTMLShadowElement:!1,HTMLSlotElement:!1,HTMLSourceElement:!1,HTMLSpanElement:!1,HTMLStyleElement:!1,HTMLTableCaptionElement:!1,HTMLTableCellElement:!1,HTMLTableColElement:!1,HTMLTableElement:!1,HTMLTableRowElement:!1,HTMLTableSectionElement:!1,HTMLTemplateElement:!1,HTMLTextAreaElement:!1,HTMLTimeElement:!1,HTMLTitleElement:!1,HTMLTrackElement:!1,HTMLUListElement:!1,HTMLUnknownElement:!1,HTMLVideoElement:!1,IDBCursor:!1,IDBCursorWithValue:!1,IDBDatabase:!1,IDBFactory:!1,IDBIndex:!1,IDBKeyRange:!1,IDBObjectStore:!1,IDBOpenDBRequest:!1,IDBRequest:!1,IDBTransaction:!1,IDBVersionChangeEvent:!1,IdleDeadline:!1,IIRFilterNode:!1,Image:!1,ImageBitmap:!1,ImageBitmapRenderingContext:!1,ImageCapture:!1,ImageData:!1,indexedDB:!1,innerHeight:!1,innerWidth:!1,InputEvent:!1,IntersectionObserver:!1,IntersectionObserverEntry:!1,Intl:!1,isSecureContext:!1,KeyboardEvent:!1,KeyframeEffect:!1,KeyframeEffectReadOnly:!1,length:!1,localStorage:!1,location:!0,Location:!1,locationbar:!1,matchMedia:!1,MediaDeviceInfo:!1,MediaDevices:!1,MediaElementAudioSourceNode:!1,MediaEncryptedEvent:!1,MediaError:!1,MediaKeyMessageEvent:!1,MediaKeySession:!1,MediaKeyStatusMap:!1,MediaKeySystemAccess:!1,MediaList:!1,MediaQueryList:!1,MediaQueryListEvent:!1,MediaRecorder:!1,MediaSettingsRange:!1,MediaSource:!1,MediaStream:!1,MediaStreamAudioDestinationNode:!1,MediaStreamAudioSourceNode:!1,MediaStreamEvent:!1,MediaStreamTrack:!1,MediaStreamTrackEvent:!1,menubar:!1,MessageChannel:!1,MessageEvent:!1,MessagePort:!1,MIDIAccess:!1,MIDIConnectionEvent:!1,MIDIInput:!1,MIDIInputMap:!1,MIDIMessageEvent:!1,MIDIOutput:!1,MIDIOutputMap:!1,MIDIPort:!1,MimeType:!1,MimeTypeArray:!1,MouseEvent:!1,moveBy:!1,moveTo:!1,MutationEvent:!1,MutationObserver:!1,MutationRecord:!1,name:!1,NamedNodeMap:!1,NavigationPreloadManager:!1,navigator:!1,Navigator:!1,NetworkInformation:!1,Node:!1,NodeFilter:!1,NodeIterator:!1,NodeList:!1,Notification:!1,OfflineAudioCompletionEvent:!1,OfflineAudioContext:!1,offscreenBuffering:!1,OffscreenCanvas:!0,onabort:!0,onafterprint:!0,onanimationend:!0,onanimationiteration:!0,onanimationstart:!0,onappinstalled:!0,onauxclick:!0,onbeforeinstallprompt:!0,onbeforeprint:!0,onbeforeunload:!0,onblur:!0,oncancel:!0,oncanplay:!0,oncanplaythrough:!0,onchange:!0,onclick:!0,onclose:!0,oncontextmenu:!0,oncuechange:!0,ondblclick:!0,ondevicemotion:!0,ondeviceorientation:!0,ondeviceorientationabsolute:!0,ondrag:!0,ondragend:!0,ondragenter:!0,ondragleave:!0,ondragover:!0,ondragstart:!0,ondrop:!0,ondurationchange:!0,onemptied:!0,onended:!0,onerror:!0,onfocus:!0,ongotpointercapture:!0,onhashchange:!0,oninput:!0,oninvalid:!0,onkeydown:!0,onkeypress:!0,onkeyup:!0,onlanguagechange:!0,onload:!0,onloadeddata:!0,onloadedmetadata:!0,onloadstart:!0,onlostpointercapture:!0,onmessage:!0,onmessageerror:!0,onmousedown:!0,onmouseenter:!0,onmouseleave:!0,onmousemove:!0,onmouseout:!0,onmouseover:!0,onmouseup:!0,onmousewheel:!0,onoffline:!0,ononline:!0,onpagehide:!0,onpageshow:!0,onpause:!0,onplay:!0,onplaying:!0,onpointercancel:!0,onpointerdown:!0,onpointerenter:!0,onpointerleave:!0,onpointermove:!0,onpointerout:!0,onpointerover:!0,onpointerup:!0,onpopstate:!0,onprogress:!0,onratechange:!0,onrejectionhandled:!0,onreset:!0,onresize:!0,onscroll:!0,onsearch:!0,onseeked:!0,onseeking:!0,onselect:!0,onstalled:!0,onstorage:!0,onsubmit:!0,onsuspend:!0,ontimeupdate:!0,ontoggle:!0,ontransitionend:!0,onunhandledrejection:!0,onunload:!0,onvolumechange:!0,onwaiting:!0,onwheel:!0,open:!1,openDatabase:!1,opener:!1,Option:!1,origin:!1,OscillatorNode:!1,outerHeight:!1,outerWidth:!1,PageTransitionEvent:!1,pageXOffset:!1,pageYOffset:!1,PannerNode:!1,parent:!1,Path2D:!1,PaymentAddress:!1,PaymentRequest:!1,PaymentRequestUpdateEvent:!1,PaymentResponse:!1,performance:!1,Performance:!1,PerformanceEntry:!1,PerformanceLongTaskTiming:!1,PerformanceMark:!1,PerformanceMeasure:!1,PerformanceNavigation:!1,PerformanceNavigationTiming:!1,PerformanceObserver:!1,PerformanceObserverEntryList:!1,PerformancePaintTiming:!1,PerformanceResourceTiming:!1,PerformanceTiming:!1,PeriodicWave:!1,Permissions:!1,PermissionStatus:!1,personalbar:!1,PhotoCapabilities:!1,Plugin:!1,PluginArray:!1,PointerEvent:!1,PopStateEvent:!1,postMessage:!1,Presentation:!1,PresentationAvailability:!1,PresentationConnection:!1,PresentationConnectionAvailableEvent:!1,PresentationConnectionCloseEvent:!1,PresentationConnectionList:!1,PresentationReceiver:!1,PresentationRequest:!1,print:!1,ProcessingInstruction:!1,ProgressEvent:!1,PromiseRejectionEvent:!1,prompt:!1,PushManager:!1,PushSubscription:!1,PushSubscriptionOptions:!1,queueMicrotask:!1,RadioNodeList:!1,Range:!1,ReadableStream:!1,registerProcessor:!1,RemotePlayback:!1,removeEventListener:!1,Request:!1,requestAnimationFrame:!1,requestIdleCallback:!1,resizeBy:!1,ResizeObserver:!1,ResizeObserverEntry:!1,resizeTo:!1,Response:!1,RTCCertificate:!1,RTCDataChannel:!1,RTCDataChannelEvent:!1,RTCDtlsTransport:!1,RTCIceCandidate:!1,RTCIceGatherer:!1,RTCIceTransport:!1,RTCPeerConnection:!1,RTCPeerConnectionIceEvent:!1,RTCRtpContributingSource:!1,RTCRtpReceiver:!1,RTCRtpSender:!1,RTCSctpTransport:!1,RTCSessionDescription:!1,RTCStatsReport:!1,RTCTrackEvent:!1,screen:!1,Screen:!1,screenLeft:!1,ScreenOrientation:!1,screenTop:!1,screenX:!1,screenY:!1,ScriptProcessorNode:!1,scroll:!1,scrollbars:!1,scrollBy:!1,scrollTo:!1,scrollX:!1,scrollY:!1,SecurityPolicyViolationEvent:!1,Selection:!1,self:!1,ServiceWorker:!1,ServiceWorkerContainer:!1,ServiceWorkerRegistration:!1,sessionStorage:!1,setInterval:!1,setTimeout:!1,ShadowRoot:!1,SharedWorker:!1,SourceBuffer:!1,SourceBufferList:!1,speechSynthesis:!1,SpeechSynthesisEvent:!1,SpeechSynthesisUtterance:!1,StaticRange:!1,status:!1,statusbar:!1,StereoPannerNode:!1,stop:!1,Storage:!1,StorageEvent:!1,StorageManager:!1,styleMedia:!1,StyleSheet:!1,StyleSheetList:!1,SubtleCrypto:!1,SVGAElement:!1,SVGAngle:!1,SVGAnimatedAngle:!1,SVGAnimatedBoolean:!1,SVGAnimatedEnumeration:!1,SVGAnimatedInteger:!1,SVGAnimatedLength:!1,SVGAnimatedLengthList:!1,SVGAnimatedNumber:!1,SVGAnimatedNumberList:!1,SVGAnimatedPreserveAspectRatio:!1,SVGAnimatedRect:!1,SVGAnimatedString:!1,SVGAnimatedTransformList:!1,SVGAnimateElement:!1,SVGAnimateMotionElement:!1,SVGAnimateTransformElement:!1,SVGAnimationElement:!1,SVGCircleElement:!1,SVGClipPathElement:!1,SVGComponentTransferFunctionElement:!1,SVGDefsElement:!1,SVGDescElement:!1,SVGDiscardElement:!1,SVGElement:!1,SVGEllipseElement:!1,SVGFEBlendElement:!1,SVGFEColorMatrixElement:!1,SVGFEComponentTransferElement:!1,SVGFECompositeElement:!1,SVGFEConvolveMatrixElement:!1,SVGFEDiffuseLightingElement:!1,SVGFEDisplacementMapElement:!1,SVGFEDistantLightElement:!1,SVGFEDropShadowElement:!1,SVGFEFloodElement:!1,SVGFEFuncAElement:!1,SVGFEFuncBElement:!1,SVGFEFuncGElement:!1,SVGFEFuncRElement:!1,SVGFEGaussianBlurElement:!1,SVGFEImageElement:!1,SVGFEMergeElement:!1,SVGFEMergeNodeElement:!1,SVGFEMorphologyElement:!1,SVGFEOffsetElement:!1,SVGFEPointLightElement:!1,SVGFESpecularLightingElement:!1,SVGFESpotLightElement:!1,SVGFETileElement:!1,SVGFETurbulenceElement:!1,SVGFilterElement:!1,SVGForeignObjectElement:!1,SVGGElement:!1,SVGGeometryElement:!1,SVGGradientElement:!1,SVGGraphicsElement:!1,SVGImageElement:!1,SVGLength:!1,SVGLengthList:!1,SVGLinearGradientElement:!1,SVGLineElement:!1,SVGMarkerElement:!1,SVGMaskElement:!1,SVGMatrix:!1,SVGMetadataElement:!1,SVGMPathElement:!1,SVGNumber:!1,SVGNumberList:!1,SVGPathElement:!1,SVGPatternElement:!1,SVGPoint:!1,SVGPointList:!1,SVGPolygonElement:!1,SVGPolylineElement:!1,SVGPreserveAspectRatio:!1,SVGRadialGradientElement:!1,SVGRect:!1,SVGRectElement:!1,SVGScriptElement:!1,SVGSetElement:!1,SVGStopElement:!1,SVGStringList:!1,SVGStyleElement:!1,SVGSVGElement:!1,SVGSwitchElement:!1,SVGSymbolElement:!1,SVGTextContentElement:!1,SVGTextElement:!1,SVGTextPathElement:!1,SVGTextPositioningElement:!1,SVGTitleElement:!1,SVGTransform:!1,SVGTransformList:!1,SVGTSpanElement:!1,SVGUnitTypes:!1,SVGUseElement:!1,SVGViewElement:!1,TaskAttributionTiming:!1,Text:!1,TextDecoder:!1,TextEncoder:!1,TextEvent:!1,TextMetrics:!1,TextTrack:!1,TextTrackCue:!1,TextTrackCueList:!1,TextTrackList:!1,TimeRanges:!1,toolbar:!1,top:!1,Touch:!1,TouchEvent:!1,TouchList:!1,TrackEvent:!1,TransitionEvent:!1,TreeWalker:!1,UIEvent:!1,URL:!1,URLSearchParams:!1,ValidityState:!1,visualViewport:!1,VisualViewport:!1,VTTCue:!1,WaveShaperNode:!1,WebAssembly:!1,WebGL2RenderingContext:!1,WebGLActiveInfo:!1,WebGLBuffer:!1,WebGLContextEvent:!1,WebGLFramebuffer:!1,WebGLProgram:!1,WebGLQuery:!1,WebGLRenderbuffer:!1,WebGLRenderingContext:!1,WebGLSampler:!1,WebGLShader:!1,WebGLShaderPrecisionFormat:!1,WebGLSync:!1,WebGLTexture:!1,WebGLTransformFeedback:!1,WebGLUniformLocation:!1,WebGLVertexArrayObject:!1,WebSocket:!1,WheelEvent:!1,window:!1,Window:!1,Worker:!1,WritableStream:!1,XMLDocument:!1,XMLHttpRequest:!1,XMLHttpRequestEventTarget:!1,XMLHttpRequestUpload:!1,XMLSerializer:!1,XPathEvaluator:!1,XPathExpression:!1,XPathResult:!1,XSLTProcessor:!1},worker:{addEventListener:!1,applicationCache:!1,atob:!1,Blob:!1,BroadcastChannel:!1,btoa:!1,Cache:!1,caches:!1,clearInterval:!1,clearTimeout:!1,close:!0,console:!1,fetch:!1,FileReaderSync:!1,FormData:!1,Headers:!1,IDBCursor:!1,IDBCursorWithValue:!1,IDBDatabase:!1,IDBFactory:!1,IDBIndex:!1,IDBKeyRange:!1,IDBObjectStore:!1,IDBOpenDBRequest:!1,IDBRequest:!1,IDBTransaction:!1,IDBVersionChangeEvent:!1,ImageData:!1,importScripts:!0,indexedDB:!1,location:!1,MessageChannel:!1,MessagePort:!1,name:!1,navigator:!1,Notification:!1,onclose:!0,onconnect:!0,onerror:!0,onlanguagechange:!0,onmessage:!0,onoffline:!0,ononline:!0,onrejectionhandled:!0,onunhandledrejection:!0,performance:!1,Performance:!1,PerformanceEntry:!1,PerformanceMark:!1,PerformanceMeasure:!1,PerformanceNavigation:!1,PerformanceResourceTiming:!1,PerformanceTiming:!1,postMessage:!0,Promise:!1,queueMicrotask:!1,removeEventListener:!1,Request:!1,Response:!1,self:!0,ServiceWorkerRegistration:!1,setInterval:!1,setTimeout:!1,TextDecoder:!1,TextEncoder:!1,URL:!1,URLSearchParams:!1,WebSocket:!1,Worker:!1,WorkerGlobalScope:!1,XMLHttpRequest:!1},node:{__dirname:!1,__filename:!1,Buffer:!1,clearImmediate:!1,clearInterval:!1,clearTimeout:!1,console:!1,exports:!0,global:!1,Intl:!1,module:!1,process:!1,queueMicrotask:!1,require:!1,setImmediate:!1,setInterval:!1,setTimeout:!1,TextDecoder:!1,TextEncoder:!1,URL:!1,URLSearchParams:!1},commonjs:{exports:!0,global:!1,module:!1,require:!1},amd:{define:!1,require:!1},mocha:{after:!1,afterEach:!1,before:!1,beforeEach:!1,context:!1,describe:!1,it:!1,mocha:!1,run:!1,setup:!1,specify:!1,suite:!1,suiteSetup:!1,suiteTeardown:!1,teardown:!1,test:!1,xcontext:!1,xdescribe:!1,xit:!1,xspecify:!1},jasmine:{afterAll:!1,afterEach:!1,beforeAll:!1,beforeEach:!1,describe:!1,expect:!1,fail:!1,fdescribe:!1,fit:!1,it:!1,jasmine:!1,pending:!1,runs:!1,spyOn:!1,spyOnProperty:!1,waits:!1,waitsFor:!1,xdescribe:!1,xit:!1},jest:{afterAll:!1,afterEach:!1,beforeAll:!1,beforeEach:!1,describe:!1,expect:!1,fdescribe:!1,fit:!1,it:!1,jest:!1,pit:!1,require:!1,test:!1,xdescribe:!1,xit:!1,xtest:!1},qunit:{asyncTest:!1,deepEqual:!1,equal:!1,expect:!1,module:!1,notDeepEqual:!1,notEqual:!1,notOk:!1,notPropEqual:!1,notStrictEqual:!1,ok:!1,propEqual:!1,QUnit:!1,raises:!1,start:!1,stop:!1,strictEqual:!1,test:!1,throws:!1},phantomjs:{console:!0,exports:!0,phantom:!0,require:!0,WebPage:!0},couch:{emit:!1,exports:!1,getRow:!1,log:!1,module:!1,provides:!1,require:!1,respond:!1,send:!1,start:!1,sum:!1},rhino:{defineClass:!1,deserialize:!1,gc:!1,help:!1,importClass:!1,importPackage:!1,java:!1,load:!1,loadClass:!1,Packages:!1,print:!1,quit:!1,readFile:!1,readUrl:!1,runCommand:!1,seal:!1,serialize:!1,spawn:!1,sync:!1,toint32:!1,version:!1},nashorn:{__DIR__:!1,__FILE__:!1,__LINE__:!1,com:!1,edu:!1,exit:!1,java:!1,Java:!1,javafx:!1,JavaImporter:!1,javax:!1,JSAdapter:!1,load:!1,loadWithNewGlobal:!1,org:!1,Packages:!1,print:!1,quit:!1},wsh:{ActiveXObject:!0,Enumerator:!0,GetObject:!0,ScriptEngine:!0,ScriptEngineBuildVersion:!0,ScriptEngineMajorVersion:!0,ScriptEngineMinorVersion:!0,VBArray:!0,WScript:!0,WSH:!0,XDomainRequest:!0},jquery:{$:!1,jQuery:!1},yui:{YAHOO:!1,YAHOO_config:!1,YUI:!1,YUI_config:!1},shelljs:{cat:!1,cd:!1,chmod:!1,config:!1,cp:!1,dirs:!1,echo:!1,env:!1,error:!1,exec:!1,exit:!1,find:!1,grep:!1,ln:!1,ls:!1,mkdir:!1,mv:!1,popd:!1,pushd:!1,pwd:!1,rm:!1,sed:!1,set:!1,target:!1,tempdir:!1,test:!1,touch:!1,which:!1},prototypejs:{$:!1,$$:!1,$A:!1,$break:!1,$continue:!1,$F:!1,$H:!1,$R:!1,$w:!1,Abstract:!1,Ajax:!1,Autocompleter:!1,Builder:!1,Class:!1,Control:!1,Draggable:!1,Draggables:!1,Droppables:!1,Effect:!1,Element:!1,Enumerable:!1,Event:!1,Field:!1,Form:!1,Hash:!1,Insertion:!1,ObjectRange:!1,PeriodicalExecuter:!1,Position:!1,Prototype:!1,Scriptaculous:!1,Selector:!1,Sortable:!1,SortableObserver:!1,Sound:!1,Template:!1,Toggle:!1,Try:!1},meteor:{_:!1,$:!1,Accounts:!1,AccountsClient:!1,AccountsCommon:!1,AccountsServer:!1,App:!1,Assets:!1,Blaze:!1,check:!1,Cordova:!1,DDP:!1,DDPRateLimiter:!1,DDPServer:!1,Deps:!1,EJSON:!1,Email:!1,HTTP:!1,Log:!1,Match:!1,Meteor:!1,Mongo:!1,MongoInternals:!1,Npm:!1,Package:!1,Plugin:!1,process:!1,Random:!1,ReactiveDict:!1,ReactiveVar:!1,Router:!1,ServiceConfiguration:!1,Session:!1,share:!1,Spacebars:!1,Template:!1,Tinytest:!1,Tracker:!1,UI:!1,Utils:!1,WebApp:!1,WebAppInternals:!1},mongo:{_isWindows:!1,_rand:!1,BulkWriteResult:!1,cat:!1,cd:!1,connect:!1,db:!1,getHostName:!1,getMemInfo:!1,hostname:!1,ISODate:!1,listFiles:!1,load:!1,ls:!1,md5sumFile:!1,mkdir:!1,Mongo:!1,NumberInt:!1,NumberLong:!1,ObjectId:!1,PlanCache:!1,print:!1,printjson:!1,pwd:!1,quit:!1,removeFile:!1,rs:!1,sh:!1,UUID:!1,version:!1,WriteResult:!1},applescript:{$:!1,Application:!1,Automation:!1,console:!1,delay:!1,Library:!1,ObjC:!1,ObjectSpecifier:!1,Path:!1,Progress:!1,Ref:!1},serviceworker:{addEventListener:!1,applicationCache:!1,atob:!1,Blob:!1,BroadcastChannel:!1,btoa:!1,Cache:!1,caches:!1,CacheStorage:!1,clearInterval:!1,clearTimeout:!1,Client:!1,clients:!1,Clients:!1,close:!0,console:!1,ExtendableEvent:!1,ExtendableMessageEvent:!1,fetch:!1,FetchEvent:!1,FileReaderSync:!1,FormData:!1,Headers:!1,IDBCursor:!1,IDBCursorWithValue:!1,IDBDatabase:!1,IDBFactory:!1,IDBIndex:!1,IDBKeyRange:!1,IDBObjectStore:!1,IDBOpenDBRequest:!1,IDBRequest:!1,IDBTransaction:!1,IDBVersionChangeEvent:!1,ImageData:!1,importScripts:!1,indexedDB:!1,location:!1,MessageChannel:!1,MessagePort:!1,name:!1,navigator:!1,Notification:!1,onclose:!0,onconnect:!0,onerror:!0,onfetch:!0,oninstall:!0,onlanguagechange:!0,onmessage:!0,onmessageerror:!0,onnotificationclick:!0,onnotificationclose:!0,onoffline:!0,ononline:!0,onpush:!0,onpushsubscriptionchange:!0,onrejectionhandled:!0,onsync:!0,onunhandledrejection:!0,performance:!1,Performance:!1,PerformanceEntry:!1,PerformanceMark:!1,PerformanceMeasure:!1,PerformanceNavigation:!1,PerformanceResourceTiming:!1,PerformanceTiming:!1,postMessage:!0,Promise:!1,queueMicrotask:!1,registration:!1,removeEventListener:!1,Request:!1,Response:!1,self:!1,ServiceWorker:!1,ServiceWorkerContainer:!1,ServiceWorkerGlobalScope:!1,ServiceWorkerMessageEvent:!1,ServiceWorkerRegistration:!1,setInterval:!1,setTimeout:!1,skipWaiting:!1,TextDecoder:!1,TextEncoder:!1,URL:!1,URLSearchParams:!1,WebSocket:!1,WindowClient:!1,Worker:!1,WorkerGlobalScope:!1,XMLHttpRequest:!1},atomtest:{advanceClock:!1,fakeClearInterval:!1,fakeClearTimeout:!1,fakeSetInterval:!1,fakeSetTimeout:!1,resetTimeouts:!1,waitsForPromise:!1},embertest:{andThen:!1,click:!1,currentPath:!1,currentRouteName:!1,currentURL:!1,fillIn:!1,find:!1,findAll:!1,findWithAssert:!1,keyEvent:!1,pauseTest:!1,resumeTest:!1,triggerEvent:!1,visit:!1,wait:!1},protractor:{$:!1,$$:!1,browser:!1,by:!1,By:!1,DartObject:!1,element:!1,protractor:!1},"shared-node-browser":{clearInterval:!1,clearTimeout:!1,console:!1,setInterval:!1,setTimeout:!1,URL:!1,URLSearchParams:!1},webextensions:{browser:!1,chrome:!1,opr:!1},greasemonkey:{cloneInto:!1,createObjectIn:!1,exportFunction:!1,GM:!1,GM_addStyle:!1,GM_deleteValue:!1,GM_getResourceText:!1,GM_getResourceURL:!1,GM_getValue:!1,GM_info:!1,GM_listValues:!1,GM_log:!1,GM_openInTab:!1,GM_registerMenuCommand:!1,GM_setClipboard:!1,GM_setValue:!1,GM_xmlhttpRequest:!1,unsafeWindow:!1},devtools:{$:!1,$_:!1,$$:!1,$0:!1,$1:!1,$2:!1,$3:!1,$4:!1,$x:!1,chrome:!1,clear:!1,copy:!1,debug:!1,dir:!1,dirxml:!1,getEventListeners:!1,inspect:!1,keys:!1,monitor:!1,monitorEvents:!1,profile:!1,profileEnd:!1,queryObjects:!1,table:!1,undebug:!1,unmonitor:!1,unmonitorEvents:!1,values:!1}}});var ae=Y((ze,te)=>{"use strict";te.exports=ee()});function _(e,t){return`<div class="circular-progress">
  <div class="circular-progress__heading">
    <img src="https://cdn.politepop.com/v1.0.0-beta/images/demo-logo.png?v=11">
  </div>
  <div class="circular-progress__main-container">
    <div class="circular-progress__note">
      <div class="circular-progress__note-heading"><i>Start scrolling!</i></div>
      <div class="circular-progress__note-text">Polite Pop will open when:</div>
    </div>
    <div class="circular-progress__circles-container">
      <div class="circular-progress__circle circular-progress__circle--scroll">
        <svg class="circular-progress__circle-svg" style="transform: rotate(90deg)" height="100%" viewBox="0 0 110 110" width="100%" style="overflow: visible;">
          <!-- gray dashed -->
          <circle cx="50%" cy="50%" fill="none" stroke-width="20" r="40" stroke="#334D80" stroke-dasharray="1.4137,1.4137"></circle>
          <!-- green solid -->
          <circle class="circular-progress__progress-bar" cx="50%" cy="50%" fill="none" stroke-width="20" r="40" stroke="#77D845" style="stroke-dashoffset: 251.3274; stroke-dasharray: 251.3274;"></circle>
          <!-- inner black stroke -->
          <circle class="circular-progress__progress-border" cx="50%" cy="50%" fill="none" stroke-width="1" r="27.5" stroke="#6591E7"></circle>
          <!-- outer black stroke -->
          <circle class="circular-progress__progress-border" cx="50%" cy="50%" fill="none" stroke-width="1" r="52.5" stroke="#6591E7"></circle>
          <g class="circular-progress__success" style="display:none;">
            <!-- inner solid green success -->
            <circle cx="50%" cy="50%" fill="#62CF2A" r="50"></circle>
            <!-- checkmark line -->
            <polyline points="52 74, 65 60, 40 36" stroke="#fff" fill="none" stroke-width="10" />
          </g>
        </svg>
        <div class="circular-progress__text-container">
          <div class="circular-progress__text">
            <span class="circular-progress__text-inner">0</span><span class="circular-progress__text-percent">%</span>
          </div>
        </div>
        <div class="circular-progress__label-container">
          <div class="circular-progress__label">scroll:</div>
          <div class="circular-progress__label-note">${e}% of page</div>
        </div>
      </div>
      <div class="circular-progress__circle circular-progress__circle--timing">
        <svg class="circular-progress__circle-svg" style="transform: rotate(90deg)" height="100%" viewBox="0 0 110 110" width="100%" style="overflow: visible;">
          <!-- gray dashed -->
          <circle cx="50%" cy="50%" fill="none" stroke-width="20" r="40" stroke="#334D80" stroke-dasharray="1.4137,1.4137"></circle>
          <!-- green solid -->
          <circle class="circular-progress__progress-bar" cx="50%" cy="50%" fill="none" stroke-width="20" r="40" stroke="#77D845" style="stroke-dashoffset: 251.3274; stroke-dasharray: 251.3274;"></circle>
          <!-- inner black stroke -->
          <circle class="circular-progress__progress-border" cx="50%" cy="50%" fill="none" stroke-width="1" r="27.5" stroke="#6591E7"></circle>
          <!-- outer black stroke -->
          <circle class="circular-progress__progress-border" cx="50%" cy="50%" fill="none" stroke-width="1" r="52.5" stroke="#6591E7"></circle>
          <g class="circular-progress__success" style="display:none;">
            <!-- inner solid green success -->
            <circle cx="50%" cy="50%" fill="#62CF2A" r="50"></circle>
            <!-- checkmark line -->
            <polyline points="52 74, 65 60, 40 36" stroke="#fff" fill="none" stroke-width="10" />
          </g>
        </svg>
        <div class="circular-progress__text-container">
          <div class="circular-progress__text">
            <span class="circular-progress__text-inner">${t}</span><span class="circular-progress__text-percent">s</span>
          </div>
        </div>
        <div class="circular-progress__label-container">
          <div class="circular-progress__label">time:</div>
          <div class="circular-progress__label-note">${t}s on page</div>
        </div>
      </div>
    </div>
  </div>
  <div class="circular-progress__pop-description-note"><span class="circular-progress__pop-description-note-heading">GET POLITE POP TO POP!</span> Get the <b class="circular-progress__mini-text">scroll</b> and <b class="circular-progress__mini-text">time</b> progress bars to completion!</div>
  <div class="circular-progress__pop-exit-description-note"><span class="circular-progress__pop-exit-description-note-heading"><span style="color: #6b94e5;">(BONUS)</span> EXIT INTENT POP</span> Fill up just the <b class="circular-progress__mini-text">time</b> progress bar to activate the exit intent pop</div>
  <div class="circular-progress__exit-intent-note"><span class="circular-progress__exit-intent-note-heading">EXIT INTENT ACTIVATED</span> Move your mouse to the tab bar to see the exit-intent pop!</div>
  <div class="circular-progress__pop-popped-note"><span class="circular-progress__pop-popped-note-heading">YOU GOT POLITE POP TO POP!</span> You've experienced the magic of Polite Pop!</div>
  <div class="circular-progress__pop-disabled-note"><span class="circular-progress__pop-disabled-note-heading">NO MORE POPS!</span> Since you've already seen a pop, no more will appear for 3 days. <button class="reset-demo-button"><svg xmlns="http://www.w3.org/2000/svg" height="20" width="20" fill="none" viewBox="0 0 24 24" stroke="#ffffff" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>RESTART DEMO</button></div>
</div>`}function M({modalHtml:e,modalSubscribeButtonText:t}){return`<div class="polite-pop polite-pop__modal" id="polite-modal" aria-hidden="true">
  <div class="polite-pop__modal-overlay" tabindex="-1" data-micromodal-close>
    <div class="polite-pop__modal-container" role="dialog" aria-modal="true">
      <div class="polite-pop__modal-hedgie">
        <img src="https://cdn.politepop.com/v1.0.0-beta/images/hedgie/hug.png">
      </div>
      <div class="polite-pop__modal-content">
        <button class="polite-pop__modal-close" aria-label="Close modal" data-micromodal-close></button>
        <div class="polite-pop__modal-text">
          ${e}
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
            <button class="polite-pop__modal-button">${t}</button>
          </div>
          <div class="polite-pop__modal-form-submission-note">Submitting this form won't subscribe you to anything</div>
        </form>
      </div>
      <div class="polite-pop__modal-empty-space"></div>
    </div>
  </div>
</div>`}function P({exitIntentPopHtml:e,exitIntentPopYesText:t,exitIntentPopNoText:o}){return`<div class="polite-pop polite-pop__pop polite-pop__pop--exit-intent polite-pop__pop--right">
  <div class="polite-pop__pop-hedgie-row">
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--plz-wait"
      src="https://cdn.politepop.com/v1.0.0-beta/images/hedgie/plz-wait-left-handed.png"
    />
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--got-bored"
      src="https://cdn.politepop.com/v1.0.0-beta/images/hedgie/got-bored-left-handed.png"
    />
  </div>
  <div class="polite-pop__pop-bubble">
    <div class="polite-pop__pop-bubble-text">${e}</div>
    <div class="polite-pop__pop-bubble-buttons">
      <button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--sure"
      >${t}</button>
      <button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--nope"
      >${o}</button>
    </div>
  </div>
</div>`}function k({politePopHtml:e,politePopYesText:t,politePopNoText:o}){return`<div class="polite-pop polite-pop__pop polite-pop__pop--main">
  <div class="polite-pop__pop-hedgie-row">
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--i-be-rolling"
      src="https://cdn.politepop.com/v1.0.0-beta/images/hedgie/i-be-rolling.png"
    />
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--hey-whats-that"
      src="https://cdn.politepop.com/v1.0.0-beta/images/hedgie/hey-whats-that.png"
    />
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--hi-there-waving-up"
      src="https://cdn.politepop.com/v1.0.0-beta/images/hedgie/hi-there-waving-up.png"
    />
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--hi-there-waving-down"
      src="https://cdn.politepop.com/v1.0.0-beta/images/hedgie/hi-there-waving-down.png"
    />
  </div>
  <div class="polite-pop__pop-bubble">
    <div class="polite-pop__pop-bubble-text">${e}</div>
    <div class="polite-pop__pop-bubble-buttons">
      <button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--sure"
      >${t}</button>
      <button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--nope"
      >${o}</button>
    </div>
  </div>
</div>`}var J=`.polite-pop {
  line-height: 1.44;
  font-family: -apple-system, BlinkMacSystemFont, avenir next, avenir, segoe ui, helvetica neue, helvetica, Ubuntu, roboto, noto, arial, sans-serif;
}

.polite-pop * {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

.polite-pop img {
  max-width: 100%;
}

.polite-pop button {
  border: none;
  margin: 0;
  padding: 0;
  width: auto;
  overflow: visible;
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: normal;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  cursor: pointer;
}

.polite-pop button::-moz-focus-inner {
  border: 0;
  padding: 0;
}`;var L=`.circular-progress {
  position: fixed;
  z-index: 10;
  top: 1rem;
  left: 1rem;
  max-width: 284px;
}

.circular-progress__main-container {
  height: 234px;
  margin-bottom: .75rem;
  padding: 1rem;
  border: 1px solid rgba(255,255,255,.14);
  background-color: #121B2D;
  border-radius: 16px;
  box-shadow:
    0px 0px 2.7px rgba(0, 0, 0, 0.022),
    0px 0px 6.9px rgba(0, 0, 0, 0.031),
    0px 0px 14.2px rgba(0, 0, 0, 0.039),
    0px 0px 29.2px rgba(0, 0, 0, 0.048),
    0px 0px 80px rgba(0, 0, 0, 0.07);
}

.circular-progress__heading {
  margin-bottom: .75rem;
  padding: .75rem 1.35rem .5rem;
  font-size: 19px;
  border: 1px solid rgba(255,255,255,.14);
  color: #fff;
  background-color: #121B2D;
  border-radius: 16px;
  box-shadow:
    0px 0px 2.7px rgba(0, 0, 0, 0.022),
    0px 0px 6.9px rgba(0, 0, 0, 0.031),
    0px 0px 14.2px rgba(0, 0, 0, 0.039),
    0px 0px 29.2px rgba(0, 0, 0, 0.048),
    0px 0px 80px rgba(0, 0, 0, 0.07);
}

.circular-progress__heading img {
  max-width: 100%;
}

.circular-progress__note {
  font-weight: bold;
}

.circular-progress__note-heading {
  margin-bottom: .25em;
  font-size: 21px;
  color: #fff;
}

.circular-progress__note-text {
  margin-bottom: 1em;
  font-size: 18px;
  color: #A4BFF4;
}

.circular-progress__circles-container {
  display: flex;
}

.circular-progress__circle {
  position: relative;
  width: 110px;
  height: 110px;
}

.circular-progress__circle--scroll {
  margin-right: 2rem;
}

.circular-progress__circle--timing {
  
}

.circular-progress__circle--complete .circular-progress__progress-border {
  stroke: #C5D8FA;
}

.circular-progress__text-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 110px;
  height: 117px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 19px;
  font-weight: 600;
  color: #27272A;
}

.circular-progress__text {
  position: relative;
  top: -3px;
  right: -2px;
  color: #fff;
}

.circular-progress__text-inner {
  
}

.circular-progress__text-percent {
  font-size: 17px;
}

.circular-progress__label-container {
  position: absolute;
  top: 117px;
  left: 0;
  width: 100%;
  text-align: center;
}

.circular-progress__label {
  margin-bottom: 3px;
  font-size: 20px;
  font-weight: bold;
  color: #F0F4FF;
}

.circular-progress__label-note {
  color: #A4BFF4;
  font-size: 17px;
}

.circular-progress__pop-description-note,
.circular-progress__pop-exit-description-note,
.circular-progress__exit-intent-note,
.circular-progress__pop-disabled-note,
.circular-progress__pop-popped-note {
  display: none;
  margin-bottom: .75rem;
  padding: .75rem 1rem;
  font-size: 19px;
  border: 1px solid rgba(255,255,255,.14);
  color: #fff;
  background-color: #121B2D;
  border-radius: 16px;
  box-shadow:
    0px 0px 2.7px rgba(0, 0, 0, 0.022),
    0px 0px 6.9px rgba(0, 0, 0, 0.031),
    0px 0px 14.2px rgba(0, 0, 0, 0.039),
    0px 0px 29.2px rgba(0, 0, 0, 0.048),
    0px 0px 80px rgba(0, 0, 0, 0.07);
}

.circular-progress__pop-description-note, .circular-progress__pop-exit-description-note {
  display: block;
}

.circular-progress__pop-description-note-heading,
.circular-progress__pop-exit-description-note-heading,
.circular-progress__exit-intent-note-heading,
.circular-progress__pop-disabled-note-heading,
.circular-progress__pop-popped-note-heading {
  position: relative;
  top: -1px;
  font-weight: bold; 
  font-size: 15px; 
  color: #ff4ecf; /* purplish pink */
}

.circular-progress__pop-disabled-note-heading,
.circular-progress__pop-popped-note-heading {
  color: #7CED41; /* green */
}

.circular-progress__exit-intent-note-heading {
  color: #fcd34d;
}

.circular-progress__mini-text {
  padding: 1px 3px 2px;
  background-color: #314670; 
  font-size: 15px;
  font-weight: bold;
  border-radius: 3px;
}

/* --- */

.circular-progress button {
  border: none;
  margin: 0;
  padding: 0;
  width: auto;
  overflow: visible;
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: normal;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  cursor: pointer;
}

.circular-progress button::-moz-focus-inner {
  border: 0;
  padding: 0;
}

.circular-progress .reset-demo-button {
  position: relative;
  display: inline-block;
  margin-top: 10px;
  margin-bottom: 4px;
  padding: 5px 12px 7px 28px;
  line-height: 1;
  font-size: 15px;
  font-weight: bold;
  color: #fff;
  background-color: #1a73e8;
  background: linear-gradient(180deg, #2e81ed, #0c66dc);
  box-shadow: 1px 1px 3px rgb(0 0 0 / 40%);
  border-radius: 5px;
}

.circular-progress .reset-demo-button:hover {
  background-color: #185abc;
  background: linear-gradient(180deg, #1353B1, #0C48A0);
}

.circular-progress .reset-demo-button svg {
  position: absolute;
  top: 3px;
  left: 6px;
}`;var Q=`.polite-pop__modal, .polite-pop__modal * {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  line-height: 1.44;
  font-size: 21px;
  font-family: -apple-system, BlinkMacSystemFont, avenir next, avenir, segoe ui, helvetica neue, helvetica, Ubuntu, roboto, noto, arial, sans-serif;
  font-weight: 500;
  color: #fff;
  text-shadow: 0 1px 1px rgba(5, 21, 66, .75);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.polite-pop__modal {
  display: none;
}

.polite-pop__modal.is-open {
  display: block;
}

.polite-pop__modal-overlay {
  position: fixed;
  z-index: 9999;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  background: rgba(0,0,0,0.65);
}

.polite-pop__modal-container {
  max-width: 518px;
  max-height: 100vh;
  overflow-y: auto;
}

.polite-pop__modal-content {
  padding: 32px 32px 34px 32px;
  border: 5px solid #BFD0FF;
  box-shadow: 0 3px 3px rgba(5, 21, 66, .25);
  background-color: #1E3A8A;
  border-radius: 18px;
}

.polite-pop__modal-hedgie, .polite-pop__modal-empty-space {
  width: 72px;
  height: 72px;
}

.polite-pop__modal-hedgie {
  position: relative;
  left: 4px;
  bottom: -4px;
}

.polite-pop__modal .polite-pop__modal-close {
  position: relative;
  top: -18px;
  right: -18px;
  float: right;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 6px;
  margin-bottom: 6px;
  width: 38px;
  height: 38px;
  background-color: #fff;
  border-radius: 999px;
  box-shadow: 0 2px 3px rgba(5, 21, 66, .5);
}

.polite-pop__modal .polite-pop__modal-close::before, .polite-pop__modal .polite-pop__modal-close::after {
  position: absolute;
  height: 55%;
  width: 3px;
  background-color: #1b2644;
  content: "";
  transform: rotate(-45deg);
  border-radius: 1px;
}

.polite-pop__modal .polite-pop__modal-close::after {
  transform: rotate(45deg);
}

.polite-pop__modal .polite-pop__modal-close:hover {
  opacity: .8;
}

.polite-pop__modal-close > img {
  width: 18px;
  height: 18px;
}

.polite-pop__modal-text {

}

.polite-pop__modal-text ul, .polite-pop__modal-text ol, .polite-pop__modal-text p {
  margin-bottom: 1em;
}

.polite-pop__modal-text ul, .polite-pop__modal-text ol {
  margin-left: 1.5em;
}

.polite-pop__modal-text li {
  margin-bottom: .25rem;
}

.polite-pop__modal-form {
  padding-top: .25rem;
}

.polite-pop__modal-inputs {
  display: flex;
  margin-bottom: 1.5rem;
}

.polite-pop__modal-input-container {
  position: relative;
}

.polite-pop__modal-input-container--name {
  width: calc(40% - 7px);
  margin-right: 14px;
}

.polite-pop__modal-input-container--email {
  width: calc(60% - 7px);
}

.polite-pop__modal-input {
  width: 100%;
  padding: 16px 0px 17px 15px;
  font-size: 17px;
  color: #111827;
  border: none;
  border-radius: 8px;
  text-shadow: none;
  box-shadow: 0 2px 3px rgba(5, 21, 66, .6);
}

.polite-pop__modal-input:not(:placeholder-shown) {
  padding: 24px 0px 9px 15px;
}

.polite-pop__modal-input:not(:placeholder-shown) + .polite-pop__modal-input-label {
  pointer-events: none;
  opacity: .65;
  transform: translate(0, -55%);
}

.polite-pop__modal-input-label {
  position: absolute;
  left: 15px;
  top: 16px;
  opacity: 0;
  font-size: 14px;
  font-weight: 400;
  transition: transform 200ms;
  cursor: text;
  color: #000;
  text-shadow: none;
}

.polite-pop__modal-input-label::after {
  content: ":";
}

.polite-pop__modal-button-container {

}

.polite-pop__modal .polite-pop__modal-button {
  width: 100%;
  height: 58px;
  line-height: 58px;
  font-weight: bold;
  background-color: #EB3D93;
  background: linear-gradient(180deg, #F261A9 0%, #EB3D93 15.55%, #EB3D93 100%);
  text-shadow: 0 1px 2px rgba(156, 21, 88, .75);
  box-shadow: 0px 2px 3px rgba(5, 21, 66, 0.5);
  border-radius: 9999px;
}

.polite-pop__modal .polite-pop__modal-button:hover {
  background-color: #F2499C;
  background: linear-gradient(180deg, #F768AF 0%, #F2499C 15.55%, #F2499C 100%);
}

.polite-pop__modal[aria-hidden="false"] .polite-pop__modal-overlay {
  animation: modalFadeIn .2s cubic-bezier(0.0, 0.0, 0.2, 1);
}

.polite-pop__modal[aria-hidden="false"] .polite-pop__modal-container {
  animation: modalSlideIn .2s cubic-bezier(0, 0, .2, 1);
}

.micromodal .polite-pop__modal-container,
.micromodal .polite-pop__modal-overlay {
  will-change: transform;
}

@keyframes modalFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes modalSlideIn {
  from { transform: translateY(15%); }
  to { transform: translateY(0); }
}

.polite-pop__modal-form-submission-note {
  background-color: #fcd34d;
  color: #552409;
  text-shadow: none;
  margin-top: 18px;
  border-radius: 12px;
  padding: 6px 8px;
  font-size: 17px;
  text-align: center;
}`;var Z=`.polite-pop__pop {
  position: fixed;
  left: 0;
  width: 360px;
  transform: translateX(-380px);
  z-index: 1000;
  font-size: 18px;
  will-change: transform, opacity;
}

.polite-pop__pop--main {
  bottom: 128px;
}

.polite-pop__pop-hedgie-row {
  position: relative;
  height: 72px;
}

.polite-pop__pop--exit-intent .polite-pop__pop-hedgie-row {
  transform: translate(0px, 60px);
}

.polite-pop__pop-hedgie {
  position: absolute;
  bottom: 2px;
  right: 10px;
  width: 64px;
  height: 64px;
  will-change: transform, opacity;
}

.polite-pop__pop--exit-intent .polite-pop__pop-hedgie {
  bottom: 4px;
}

.polite-pop__pop-hedgie--i-be-rolling {
  transform: rotate(180deg);
}

.polite-pop__pop-hedgie--hey-whats-that {
  opacity: 0;
  right: 0px;
}

.polite-pop__pop-hedgie--hi-there-waving-up {
  opacity: 0;
}

.polite-pop__pop-hedgie--hi-there-waving-down {
  opacity: 0;
}

/* -- exit intent -- */

.polite-pop__pop-hedgie--plz-wait {
  width: 80px;
  height: 121px;
  transform: rotate(25deg);
  transform-origin: 42.77% 59.21%;
}

.polite-pop__pop-hedgie--got-bored {
  opacity: 0;
  width: 152.09px;
  height: 121px;
}


.polite-pop__pop-bubble {
  padding: 1.5rem 1.75rem .85rem 1.75rem;
  background-color: #fff;
  border-radius: 20px;
  /* https://shadows.brumm.af/ */
  box-shadow:
    0px 0px 0.8px rgba(0, 0, 0, 0.02),
    0px 0px 2px rgba(0, 0, 0, 0.028),
    0px 0px 3.8px rgba(0, 0, 0, 0.035),
    0px 0px 6.7px rgba(0, 0, 0, 0.042),
    0px 0px 12.5px rgba(0, 0, 0, 0.05),
    0px 0px 30px rgba(0, 0, 0, 0.07);

}

.polite-pop__pop-bubble-text {
  margin-bottom: 1rem;
}

.polite-pop__pop-bubble-buttons {
  margin-left: -1rem;
}

.polite-pop__pop .polite-pop__pop-bubble-button {
  display: inline-block;
  padding: 14px 17px;
  border-radius: 16px;
  font-weight: bold;
  font-size: 16px;
}

.polite-pop__pop .polite-pop__pop-bubble-button--sure {
  margin-right: .5rem;
  color: #2563eb;
}

.polite-pop__pop .polite-pop__pop-bubble-button--sure:hover {
  background-color: #eff6ff;
}

.polite-pop__pop .polite-pop__pop-bubble-button--nope {
  
}

.polite-pop__pop .polite-pop__pop-bubble-button--nope:hover {
  background-color: #f3f4f6;
}

.polite-pop__pop--exit-intent {
  top: 128px;
}

/* right main popover */

.polite-pop__pop--right {
  left: auto;
  right: 0;
  transform: translateX(380px);
}

.polite-pop__pop--right .polite-pop__pop-hedgie {
  right: auto;
  left: 4px;
}

.polite-pop__pop--right .polite-pop__pop-hedgie--i-be-rolling {
  transform: rotate(-180deg);
}

.polite-pop__pop--right .polite-pop__pop-hedgie--hey-whats-that {
  opacity: 0;
  right: auto;
  left: 0px;
}

/* right exit intent popover */

.polite-pop__pop--right .polite-pop__pop-hedgie--plz-wait {
  width: 80px;
  height: 121px;
  transform: rotate(-25deg);
  transform-origin: 57.23% 59.21%;
}

/* -- animations -- */

.animate.polite-pop__pop {
  animation-name: slideIn;
  animation-duration: 1.3s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

.animate .polite-pop__pop-hedgie--i-be-rolling {
  animation-name: rotate;
  animation-duration: 1.3s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

.animate .polite-pop__pop-hedgie--hey-whats-that {
  animation-name: look;
  animation-delay: 1.299s;
  animation-duration: .75s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

.animate .polite-pop__pop-hedgie--hi-there-waving-up {
  animation-name: wave1;
  animation-delay: 2.0499s;
  animation-duration: .75s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
  animation-iteration-count: infinite;
}

.animate .polite-pop__pop-hedgie--hi-there-waving-down {
  animation-name: wave2;
  animation-delay: 2.0499s;
  animation-duration: .75s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
  animation-iteration-count: infinite;
}

/* -- main: right side -- */

.animate.polite-pop__pop--right {
  animation-name: slideInReverse;
  animation-duration: 1.3s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

.animate.polite-pop__pop--right .polite-pop__pop-hedgie--i-be-rolling {
  animation-name: rotateReverse;
  animation-duration: 1.3s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

.animate.polite-pop__pop--right .polite-pop__pop-hedgie--hey-whats-that {
  animation-name: look;
  animation-delay: 1.299s;
  animation-duration: .75s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

.animate.polite-pop__pop--right .polite-pop__pop-hedgie--hi-there-waving-up {
  animation-name: wave1;
  animation-delay: 2.0499s;
  animation-duration: .75s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
  animation-iteration-count: infinite;
}

.animate.polite-pop__pop--right .polite-pop__pop-hedgie--hi-there-waving-down {
  animation-name: wave2;
  animation-delay: 2.0499s;
  animation-duration: .75s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
  animation-iteration-count: infinite;
}

/* -- exit intent -- */

.animate.polite-pop__pop--exit-intent {
  animation-duration: 1.3s;
  animation-timing-function: cubic-bezier(0.445, 0.130, 0.560, 0.845);
}

.animate.polite-pop__pop--right.polite-pop__pop--exit-intent {
  animation-name: slideInReverse;
  animation-duration: 1.3s;
  animation-timing-function: cubic-bezier(0.445, 0.130, 0.560, 0.845);
  animation-fill-mode: forwards;
}

/* 1.3 seconds for initial jump and land animation, then additional 5 seconds of rest, then disappears */
.animate.polite-pop__pop--exit-intent .polite-pop__pop-hedgie--plz-wait {
  animation-name: rotatingJump;
  animation-duration: 10s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

.animate.polite-pop__pop--exit-intent.polite-pop__pop--right .polite-pop__pop-hedgie--plz-wait {
  animation-name: rotatingJumpReverse;
  animation-duration: 10s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

.animate.polite-pop__pop--exit-intent .polite-pop__pop-hedgie-row {
  animation-name: upAndDown;
  animation-duration: 10s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

.animate.polite-pop__pop--exit-intent .polite-pop__pop-hedgie--got-bored {
  animation-name: gotBored;
  animation-duration: 10s;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}

/*

  ANIMATION SUMMARY

  transform only
    slideIn
    slideInReverse
    upAndDown

  opacity only
    look
    wave1
    wave2
    gotBored

  transform and opacity
    rotate
    rotateReverse
    rotatingJump
    rotatingJumpReverse

*/

@keyframes slideIn {
  0% {
    transform: translate(-380px);
  }

  100% {
    transform: translate(20px);
  }
}

@keyframes rotate {
  0% {
    transform: rotate(180deg);
  }

  99.99% {
    opacity: 1;
  }

  100% {
    transform: rotate(1060deg);
    opacity: 0;
  }
}

@keyframes look {
  0% {
    opacity: 1;
  }

  99.99% {
    opacity: 1;
  }

  100% {
    opacity: 0;
  }
}

@keyframes wave1 {
  0% {
    opacity: 1;
  }

  50% {
    opacity: 1;
  }

  50.99% {
    opacity: 0;
  }

  100% {
    opacity: 0;
  }
}

@keyframes wave2 {
  0% {
    opacity: 0;
  }

  50% {
    opacity: 0;
  }

  50.99% {
    opacity: 1;
  }

  100% {
    opacity: 1;
  }
}


/* -- reverse for right side -- */

@keyframes slideInReverse {
  0% {
    transform: translate(380px);
  }

  100% {
    transform: translate(-20px);
  }
}

@keyframes rotateReverse {
  0% {
    transform: rotate(-180deg);
  }

  99.99% {
    opacity: 1;
  }

  100% {
    transform: rotate(-1060deg);
    opacity: 0;
  }
}

/* -- exit intent -- */

@keyframes rotatingJump {
  0% {
    transform: rotate(25deg);
  }

  8% {
    transform: rotate(60deg);
  }

  9% {
    transform: rotate(85deg);
  }

  10.5% {
    transform: rotate(180deg);
  }

  13% {
    transform: rotate(360deg);
  }

  79.99% {
    opacity: 1;
  }

  80% {
    opacity: 0;
  }

  100% {
    transform: rotate(360deg);
    opacity: 0;
  }
}

@keyframes rotatingJumpReverse {
  0% {
    transform: rotate(-25deg);
  }

  8% {
    transform: rotate(-60deg);
  }

  9% {
    transform: rotate(-85deg);
  }

  10.5% {
    transform: rotate(-180deg);
  }

  13% {
    transform: rotate(-360deg);
  }

  79.99% {
    opacity: 1;
  }

  80% {
    opacity: 0;
  }

  100% {
    transform: rotate(-360deg);
    opacity: 0;
  }
}

@keyframes upAndDown {
  0% {
    transform: translate(0px, 60px);
  }

  8.5% {
    transform: translate(0px, -85px);
  }

  13% {
    transform: translate(0px, 0px);
  }

  62.99% {
    transform: translate(0px, 0px);
  }

  63% {
    transform: translate(0px, 0px);
  }

  100% {
    transform: translate(0px, 0px);
  }
}

@keyframes gotBored {
  0% {
    opacity: 0;
  }

  79.99% {
    opacity: 0;
  }

  80% {
    opacity: 1;
  }

  100% {
    opacity: 1;
  }
}`;var It=Ae(ae());function I(e){document.readyState!=="loading"?e():document.addEventListener("DOMContentLoaded",e)}var Fe={scrollRequirementMet:!1,timingRequirementMet:!1,exitIntentScrollRequirementMet:!1,exitIntentTimingRequirementMet:!1,wasMainPopPopped:!1,wasExitIntentPopPopped:!1},f=Fe;function oe(){let e=document.querySelector(".polite-pop__pop--main");f.wasMainPopPopped=!0,e.classList.add("animate"),y(),g(),d(),h(),localStorage.setItem("POLITE_POP_LAST_SEEN_DATE",Date.now())}function v(){document.querySelector(".polite-pop__pop--main").classList.remove("animate"),y(),g(),d(),h()}function le(){let e=document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right");f.wasExitIntentPopPopped=!0,e.classList.add("animate"),y(),g(),d(),h(),localStorage.setItem("POLITE_POP_LAST_SEEN_DATE",Date.now())}function x(){document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right").classList.remove("animate"),y(),g(),d(),h()}function g(){document.querySelector(".circular-progress__pop-description-note").style.display="none"}function d(){document.querySelector(".circular-progress__pop-exit-description-note").style.display="none"}function se(){document.querySelector(".circular-progress__exit-intent-note").style.display="block"}function y(){document.querySelector(".circular-progress__exit-intent-note").style.display="none"}function h(){document.querySelector(".circular-progress__pop-popped-note").style.display="block",document.querySelector(".circular-progress__pop-disabled-note").style.display="block"}function E(e){let t=e.querySelector(".circular-progress__circle-svg"),o=e.querySelector(".circular-progress__progress-bar"),l=e.querySelector(".circular-progress__success"),a=e.querySelector(".circular-progress__text-container"),s=e.querySelector(".circular-progress__text-inner"),n=251.3274;function i(r=0,p){p=typeof p>"u"?r:p;let c=n/100,u=n-r*c;r!==100&&(o.style.strokeDashoffset=u,s.innerText=p,e.classList.contains("circular-progress__circle--complete")&&(a.style.display="",l.style.display="none",e.classList.remove("circular-progress__circle--complete"))),r===100&&(o.style.strokeDashoffset=0,a.style.display="none",l.style.display="",e.classList.add("circular-progress__circle--complete"))}return i}function ne(e){function t(o){let l=o.clientY<20,a=o.relatedTarget===null,s=o.target.nodeName.toLowerCase()!=="select"&&o.target.nodeName.toLowerCase()!=="input";l&&a&&s&&e&&e()}document.addEventListener("mouseout",t)}var C=0,R;function ie({totalActiveSecondsOnPage:e=0,politePopTimeInSecondsRequired:t,exitIntentPopTimeInSecondsRequired:o}){R||(R=E(document.querySelector(".circular-progress__circle--timing"))),C=Math.min(1,e/t)*100;let l=Math.round(Math.max(0,t-e));R(C,l),C===100&&(f.timingRequirementMet=!0),e>=o&&(f.exitIntentTimingRequirementMet=!0),fe()}var A;function re({scrollPercentage:e=0,scrollPercentageText:t=0}){A||(A=E(document.querySelector(".circular-progress__circle--scroll"))),A(e,t),e===100?f.scrollRequirementMet=!0:f.scrollRequirementMet=!1,fe()}ne(function(){f.wasMainPopPopped||f.wasExitIntentPopPopped||f.exitIntentTimingRequirementMet&&le()});function fe(){f.wasMainPopPopped||f.wasExitIntentPopPopped||(f.scrollRequirementMet&&f.timingRequirementMet?oe():f.exitIntentTimingRequirementMet&&(d(),se()))}function b(e,t,o){var l,a,s,n=null,i=0;o||(o={});var r=function(){i=o.leading===!1?0:Date.now(),n=null,s=e.apply(l,a),n||(l=a=null)};return function(){var p=Date.now();!i&&o.leading===!1&&(i=p);var c=t-(p-i);return l=this,a=arguments,c<=0||c>t?(n&&(clearTimeout(n),n=null),i=p,s=e.apply(l,a),n||(l=a=null)):!n&&o.trailing!==!1&&(n=setTimeout(r,c)),s}}function D({politePopTimeInSecondsRequired:e,exitIntentPopTimeInSecondsRequired:t}){let o=!0,l=new Date().getTime(),a=0,s=setInterval(function(){o?(l&&(a+=(new Date().getTime()-l)/1e3,ie({totalActiveSecondsOnPage:a,politePopTimeInSecondsRequired:e,exitIntentPopTimeInSecondsRequired:t})),l=new Date().getTime()):l=null,f.timingRequirementMet&&clearInterval(s)},200);function n(){let p,c;typeof document.hidden<"u"?(p="hidden",c="visibilitychange"):typeof document.msHidden<"u"?(p="msHidden",c="msvisibilitychange"):typeof document.webkitHidden<"u"&&(p="webkitHidden",c="webkitvisibilitychange"),document.addEventListener(c,function(u){document[p]?o=!1:o=!0})}n(),window.addEventListener("focus",function(){o=!0}),window.addEventListener("blur",function(){o=!1});function i(p){o=!0}let r=b(i,1e3,{trailing:!1});document.addEventListener("pointermove",r()),document.addEventListener("pointerdown",r()),document.addEventListener("pointerup",r()),document.addEventListener("keydown",r()),document.addEventListener("keyup",r()),window.addEventListener("scroll",r())}function pe(e,t){for(var o=0;o<t.length;o++){var l=t[o];l.enumerable=l.enumerable||!1,l.configurable=!0,"value"in l&&(l.writable=!0),Object.defineProperty(e,l.key,l)}}function S(e){return function(t){if(Array.isArray(t))return F(t)}(e)||function(t){if(typeof Symbol<"u"&&Symbol.iterator in Object(t))return Array.from(t)}(e)||function(t,o){if(!!t){if(typeof t=="string")return F(t,o);var l=Object.prototype.toString.call(t).slice(8,-1);if(l==="Object"&&t.constructor&&(l=t.constructor.name),l==="Map"||l==="Set")return Array.from(t);if(l==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(l))return F(t,o)}}(e)||function(){throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}()}function F(e,t){(t==null||t>e.length)&&(t=e.length);for(var o=0,l=new Array(t);o<t;o++)l[o]=e[o];return l}var ce,G,m,O,de,me=(ce=["a[href]","area[href]",'input:not([disabled]):not([type="hidden"]):not([aria-hidden])',"select:not([disabled]):not([aria-hidden])","textarea:not([disabled]):not([aria-hidden])","button:not([disabled]):not([aria-hidden])","iframe","object","embed","[contenteditable]",'[tabindex]:not([tabindex^="-"])'],G=function(){function e(a){var s=a.targetModal,n=a.triggers,i=n===void 0?[]:n,r=a.onShow,p=r===void 0?function(){}:r,c=a.onClose,u=c===void 0?function(){}:c,T=a.openTrigger,be=T===void 0?"data-micromodal-trigger":T,q=a.closeTrigger,_e=q===void 0?"data-micromodal-close":q,W=a.openClass,ve=W===void 0?"is-open":W,U=a.disableScroll,xe=U!==void 0&&U,j=a.disableFocus,ye=j!==void 0&&j,z=a.awaitCloseAnimation,Ee=z!==void 0&&z,$=a.awaitOpenAnimation,Se=$!==void 0&&$,K=a.debugMode,we=K!==void 0&&K;(function(Te,Me){if(!(Te instanceof Me))throw new TypeError("Cannot call a class as a function")})(this,e),this.modal=document.getElementById(s),this.config={debugMode:we,disableScroll:xe,openTrigger:be,closeTrigger:_e,openClass:ve,onShow:p,onClose:u,awaitCloseAnimation:Ee,awaitOpenAnimation:Se,disableFocus:ye},i.length>0&&this.registerTriggers.apply(this,S(i)),this.onClick=this.onClick.bind(this),this.onKeydown=this.onKeydown.bind(this)}var t,o,l;return t=e,(o=[{key:"registerTriggers",value:function(){for(var a=this,s=arguments.length,n=new Array(s),i=0;i<s;i++)n[i]=arguments[i];n.filter(Boolean).forEach(function(r){r.addEventListener("click",function(p){return a.showModal(p)})})}},{key:"showModal",value:function(){var a=this,s=arguments.length>0&&arguments[0]!==void 0?arguments[0]:null;if(this.activeElement=document.activeElement,this.modal.setAttribute("aria-hidden","false"),this.modal.classList.add(this.config.openClass),this.scrollBehaviour("disable"),this.addEventListeners(),this.config.awaitOpenAnimation){var n=function i(){a.modal.removeEventListener("animationend",i,!1),a.setFocusToFirstNode()};this.modal.addEventListener("animationend",n,!1)}else this.setFocusToFirstNode();this.config.onShow(this.modal,this.activeElement,s)}},{key:"closeModal",value:function(){var a=arguments.length>0&&arguments[0]!==void 0?arguments[0]:null,s=this.modal;if(this.modal.setAttribute("aria-hidden","true"),this.removeEventListeners(),this.scrollBehaviour("enable"),this.activeElement&&this.activeElement.focus&&this.activeElement.focus(),this.config.onClose(this.modal,this.activeElement,a),this.config.awaitCloseAnimation){var n=this.config.openClass;this.modal.addEventListener("animationend",function i(){s.classList.remove(n),s.removeEventListener("animationend",i,!1)},!1)}else s.classList.remove(this.config.openClass)}},{key:"closeModalById",value:function(a){this.modal=document.getElementById(a),this.modal&&this.closeModal()}},{key:"scrollBehaviour",value:function(a){if(this.config.disableScroll){var s=document.querySelector("body");switch(a){case"enable":Object.assign(s.style,{overflow:""});break;case"disable":Object.assign(s.style,{overflow:"hidden"})}}}},{key:"addEventListeners",value:function(){this.modal.addEventListener("touchstart",this.onClick),this.modal.addEventListener("click",this.onClick),document.addEventListener("keydown",this.onKeydown)}},{key:"removeEventListeners",value:function(){this.modal.removeEventListener("touchstart",this.onClick),this.modal.removeEventListener("click",this.onClick),document.removeEventListener("keydown",this.onKeydown)}},{key:"onClick",value:function(a){(a.target.hasAttribute(this.config.closeTrigger)||a.target.parentNode.hasAttribute(this.config.closeTrigger))&&(a.preventDefault(),a.stopPropagation(),this.closeModal(a))}},{key:"onKeydown",value:function(a){a.keyCode===27&&this.closeModal(a),a.keyCode===9&&this.retainFocus(a)}},{key:"getFocusableNodes",value:function(){var a=this.modal.querySelectorAll(ce);return Array.apply(void 0,S(a))}},{key:"setFocusToFirstNode",value:function(){var a=this;if(!this.config.disableFocus){var s=this.getFocusableNodes();if(s.length!==0){var n=s.filter(function(i){return!i.hasAttribute(a.config.closeTrigger)});n.length>0&&n[0].focus(),n.length===0&&s[0].focus()}}}},{key:"retainFocus",value:function(a){var s=this.getFocusableNodes();if(s.length!==0)if(s=s.filter(function(i){return i.offsetParent!==null}),this.modal.contains(document.activeElement)){var n=s.indexOf(document.activeElement);a.shiftKey&&n===0&&(s[s.length-1].focus(),a.preventDefault()),!a.shiftKey&&s.length>0&&n===s.length-1&&(s[0].focus(),a.preventDefault())}else s[0].focus()}}])&&pe(t.prototype,o),l&&pe(t,l),e}(),m=null,O=function(e){if(!document.getElementById(e))return console.warn("MicroModal: \u2757Seems like you have missed %c'".concat(e,"'"),"background-color: #f8f9fa;color: #50596c;font-weight: bold;","ID somewhere in your code. Refer example below to resolve it."),console.warn("%cExample:","background-color: #f8f9fa;color: #50596c;font-weight: bold;",'<div class="modal" id="'.concat(e,'"></div>')),!1},de=function(e,t){if(function(l){l.length<=0&&(console.warn("MicroModal: \u2757Please specify at least one %c'micromodal-trigger'","background-color: #f8f9fa;color: #50596c;font-weight: bold;","data attribute."),console.warn("%cExample:","background-color: #f8f9fa;color: #50596c;font-weight: bold;",'<a href="#" data-micromodal-trigger="my-modal"></a>'))}(e),!t)return!0;for(var o in t)O(o);return!0},{init:function(e){var t=Object.assign({},{openTrigger:"data-micromodal-trigger"},e),o=S(document.querySelectorAll("[".concat(t.openTrigger,"]"))),l=function(n,i){var r=[];return n.forEach(function(p){var c=p.attributes[i].value;r[c]===void 0&&(r[c]=[]),r[c].push(p)}),r}(o,t.openTrigger);if(t.debugMode!==!0||de(o,l)!==!1)for(var a in l){var s=l[a];t.targetModal=a,t.triggers=S(s),m=new G(t)}},show:function(e,t){var o=t||{};o.targetModal=e,o.debugMode===!0&&O(e)===!1||(m&&m.removeEventListeners(),(m=new G(o)).showModal())},close:function(e){e?m.closeModalById(e):m.closeModal()}});typeof window<"u"&&(window.MicroModal=me);var w=me;function B(){let e={disableScroll:!0,onShow:o=>{let l=o.querySelector(".polite-pop__modal-container"),a=o.querySelectorAll(".polite-pop__modal-hedgie");l.scrollHeight>l.clientHeight?[].forEach.call(a,s=>s.style.display="none"):[].forEach.call(a,s=>s.style.display="block")}};[].forEach.call(document.querySelectorAll(".polite-pop__pop-bubble-button--sure"),function(o){o.addEventListener("click",function(l){w.show("polite-modal",e),v(),x()})}),[].forEach.call(document.querySelectorAll(".polite-pop__pop-bubble-button--nope"),function(o){o.addEventListener("click",function(l){v(),x()})}),document.addEventListener("keydown",o=>{o.key==="Escape"&&(v(),x())}),window.addEventListener("storage",o=>{o.key==="POLITE_POP_LAST_SEEN_DATE"&&window.PolitePop&&(f.wasMainPopPopped=!0,f.wasExitIntentPopPopped=!0)}),document.querySelector(".circular-progress .reset-demo-button").addEventListener("click",function(o){localStorage.removeItem("POLITE_POP_LAST_SEEN_DATE"),window.location.reload()});let t="";document.addEventListener("keydown",o=>{o.key==="ArrowLeft"||o.key==="ArrowRight"?(t+=o.key,t==="ArrowLeftArrowRightArrowLeftArrowRight"&&(f.timingRequirementMet=!0,f.exitIntentTimingRequirementMet=!0)):t=""})}function V({politePopScrollPercentageRequired:e}){function t(){let l=window.scrollY,a=document.body.offsetHeight,s=window.innerHeight,n=a-l-s,i=l/(l+n),r=Math.round(i*100);return isNaN(r)?100:r}let o=b(function(){let l=Math.min(100,Math.round(t()/e*100)),a=Math.round(t());re({scrollPercentage:l,scrollPercentageText:a}),f.scrollRequirementMet&&f.timingRequirementMet&&window.removeEventListener("scroll",o)},50);window.addEventListener("scroll",o),o()}var H=!1;function ue(e,t){if(!H){H=!0;var o='<div class="crostini crostini--show"><div class="crostini__desc"><div class="crostini__desc-inner">'+e+'</div></div><div class="crostini__close-icon"></div></div>',l=document.createElement("div");l.innerHTML=o;var a=l.firstChild;if(t&&(t.type==="error"&&a.classList.add("crostini--error"),t.slideInFromTop&&a.classList.add("crostini--top"),t.backgroundColor&&(a.style.backgroundColor=t.backgroundColor),t.textColor&&(a.style.color=t.textColor),t.customCss)){var s=a.getAttribute("style")||"";a.setAttribute("style",s+t.customCss)}a.addEventListener("animationend",he),document.body.appendChild(a)}}function ge(){var e=document.querySelector(".crostini");e&&(e.parentElement.removeChild(e),e.removeEventListener("animationend",he)),H=!1}function he(e){e.animationName!=="crostiniFadeout"&&e.animationName!=="crostiniFadeoutBottom"||ge()}document.querySelector(".crostini-styles")||document.body.insertAdjacentHTML("beforeend",`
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
`),document.body.addEventListener("click",function(e){e.target.closest(".crostini__close-icon")&&ge()});function N({modalFormSubmittedSuccessMessage:e}){document.querySelector(".polite-pop__modal-form").addEventListener("submit",function(t){t.preventDefault(),w.close("polite-modal"),ue(e,{slideInFromTop:!0,backgroundColor:"#4f46e5",textColor:"#fff",customCss:"border: 3px solid #fff; border-radius: 8px;"})})}window.PolitePop=function(e={}){if(window.matchMedia("(max-width: 1000px)").matches){e.debug&&console.warn("Polite Pop not supported on mobile (yet!)");return}if(!Array.from){e.debug&&console.warn("Polite Pop not supported on older browsers");return}let l={};Object.assign(l,{debug:!1,showDemoStats:!1,animal:"hedgehog",politePopEnabled:!0,politePopHtml:"Hey, I've been cooking up something cool. Want to get a peek?",politePopYesText:"Yeah sure!",politePopNoText:"No thanks",politePopPosition:"left",politePopScrollPercentageRequired:50,politePopTimeInSecondsRequired:10,exitIntentPopEnabled:!0,exitIntentPopHtml:"Want to hear about the next awesome thing I\u2019m working on?",exitIntentPopYesText:"Yeah sure!",exitIntentPopNoText:"No thanks",exitIntentPopPosition:"right",exitIntentPopScrollPercentageRequired:0,exitIntentPopTimeInSecondsRequired:10,modalHtml:"<p>Go beyond social newsfeeds and explore the wild, undiscovered web.</p><p>Join my weekly newsletter where you\u2019ll see:</p><ul><li>Evolving ideas in techno-spirituality</li><li>Life-affirming art that will help you grow</li><li>New ways of communicating on the web</li></ul><p>My mission is to make the web more fun<i>!</i> \u{1F92A}</p>",modalSubscribeButtonText:"Subscribe",modalFormSubmittedSuccessMessage:"Successfully signed up! \u{1F389}",daysToWaitBeforeDisplayingAgain:3},e);let a=localStorage.getItem("POLITE_POP_LAST_SEEN_DATE");if(a){let i=parseInt(a),r=864e5;if(Date.now()-i<r*l.daysToWaitBeforeDisplayingAgain){let c="<style class='polite-pop-css'>"+L+"</style>",u=_(l.politePopScrollPercentageRequired,l.politePopTimeInSecondsRequired);document.body.insertAdjacentHTML("beforeend",c+u),document.querySelector(".circular-progress__main-container").style.display="none",g(),d(),h(),document.querySelector(".circular-progress .reset-demo-button").addEventListener("click",function(T){localStorage.removeItem("POLITE_POP_LAST_SEEN_DATE"),window.location.reload()}),l.debug&&console.warn("Polite Pop won't display for "+l.daysToWaitBeforeDisplayingAgain+"more days");return}}let s="<style class='polite-pop-css'>"+J+L+Q+Z+"</style>",n=_(l.politePopScrollPercentageRequired,l.politePopTimeInSecondsRequired)+M(l)+P(l)+k(l);I(()=>{document.body.insertAdjacentHTML("beforeend",s+n),D(l),B(),V(l),N(l)})};})();
