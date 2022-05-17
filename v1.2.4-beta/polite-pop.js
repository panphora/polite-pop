/*********************************************************
 * Copyright (C) 2022 David Miranda <david@storylog.com>
 * 
 * Polite Pop cannot be copied and/or distributed without
 * purchasing a license first.
 *
 * To purchase a license, go to https://politepop.com/
 *
 * v1.2.4-beta
 *********************************************************/
 (()=>{var Me=Object.create;var U=Object.defineProperty;var Te=Object.getOwnPropertyDescriptor;var Pe=Object.getOwnPropertyNames;var Le=Object.getPrototypeOf,we=Object.prototype.hasOwnProperty;var j=(a,e)=>()=>(e||a((e={exports:{}}).exports,e),e.exports);var Ie=(a,e,l,s)=>{if(e&&typeof e=="object"||typeof e=="function")for(let t of Pe(e))!we.call(a,t)&&t!==l&&U(a,t,{get:()=>e[t],enumerable:!(s=Te(e,t))||s.enumerable});return a};var xe=(a,e,l)=>(l=a!=null?Me(Le(a)):{},Ie(e||!a||!a.__esModule?U(l,"default",{value:a,enumerable:!0}):l,a));var Y=j(($e,Ae)=>{Ae.exports={builtin:{Array:!1,ArrayBuffer:!1,Atomics:!1,BigInt:!1,BigInt64Array:!1,BigUint64Array:!1,Boolean:!1,constructor:!1,DataView:!1,Date:!1,decodeURI:!1,decodeURIComponent:!1,encodeURI:!1,encodeURIComponent:!1,Error:!1,escape:!1,eval:!1,EvalError:!1,Float32Array:!1,Float64Array:!1,Function:!1,globalThis:!1,hasOwnProperty:!1,Infinity:!1,Int16Array:!1,Int32Array:!1,Int8Array:!1,isFinite:!1,isNaN:!1,isPrototypeOf:!1,JSON:!1,Map:!1,Math:!1,NaN:!1,Number:!1,Object:!1,parseFloat:!1,parseInt:!1,Promise:!1,propertyIsEnumerable:!1,Proxy:!1,RangeError:!1,ReferenceError:!1,Reflect:!1,RegExp:!1,Set:!1,SharedArrayBuffer:!1,String:!1,Symbol:!1,SyntaxError:!1,toLocaleString:!1,toString:!1,TypeError:!1,Uint16Array:!1,Uint32Array:!1,Uint8Array:!1,Uint8ClampedArray:!1,undefined:!1,unescape:!1,URIError:!1,valueOf:!1,WeakMap:!1,WeakSet:!1},es5:{Array:!1,Boolean:!1,constructor:!1,Date:!1,decodeURI:!1,decodeURIComponent:!1,encodeURI:!1,encodeURIComponent:!1,Error:!1,escape:!1,eval:!1,EvalError:!1,Function:!1,hasOwnProperty:!1,Infinity:!1,isFinite:!1,isNaN:!1,isPrototypeOf:!1,JSON:!1,Math:!1,NaN:!1,Number:!1,Object:!1,parseFloat:!1,parseInt:!1,propertyIsEnumerable:!1,RangeError:!1,ReferenceError:!1,RegExp:!1,String:!1,SyntaxError:!1,toLocaleString:!1,toString:!1,TypeError:!1,undefined:!1,unescape:!1,URIError:!1,valueOf:!1},es2015:{Array:!1,ArrayBuffer:!1,Boolean:!1,constructor:!1,DataView:!1,Date:!1,decodeURI:!1,decodeURIComponent:!1,encodeURI:!1,encodeURIComponent:!1,Error:!1,escape:!1,eval:!1,EvalError:!1,Float32Array:!1,Float64Array:!1,Function:!1,hasOwnProperty:!1,Infinity:!1,Int16Array:!1,Int32Array:!1,Int8Array:!1,isFinite:!1,isNaN:!1,isPrototypeOf:!1,JSON:!1,Map:!1,Math:!1,NaN:!1,Number:!1,Object:!1,parseFloat:!1,parseInt:!1,Promise:!1,propertyIsEnumerable:!1,Proxy:!1,RangeError:!1,ReferenceError:!1,Reflect:!1,RegExp:!1,Set:!1,String:!1,Symbol:!1,SyntaxError:!1,toLocaleString:!1,toString:!1,TypeError:!1,Uint16Array:!1,Uint32Array:!1,Uint8Array:!1,Uint8ClampedArray:!1,undefined:!1,unescape:!1,URIError:!1,valueOf:!1,WeakMap:!1,WeakSet:!1},es2017:{Array:!1,ArrayBuffer:!1,Atomics:!1,Boolean:!1,constructor:!1,DataView:!1,Date:!1,decodeURI:!1,decodeURIComponent:!1,encodeURI:!1,encodeURIComponent:!1,Error:!1,escape:!1,eval:!1,EvalError:!1,Float32Array:!1,Float64Array:!1,Function:!1,hasOwnProperty:!1,Infinity:!1,Int16Array:!1,Int32Array:!1,Int8Array:!1,isFinite:!1,isNaN:!1,isPrototypeOf:!1,JSON:!1,Map:!1,Math:!1,NaN:!1,Number:!1,Object:!1,parseFloat:!1,parseInt:!1,Promise:!1,propertyIsEnumerable:!1,Proxy:!1,RangeError:!1,ReferenceError:!1,Reflect:!1,RegExp:!1,Set:!1,SharedArrayBuffer:!1,String:!1,Symbol:!1,SyntaxError:!1,toLocaleString:!1,toString:!1,TypeError:!1,Uint16Array:!1,Uint32Array:!1,Uint8Array:!1,Uint8ClampedArray:!1,undefined:!1,unescape:!1,URIError:!1,valueOf:!1,WeakMap:!1,WeakSet:!1},browser:{AbortController:!1,AbortSignal:!1,addEventListener:!1,alert:!1,AnalyserNode:!1,Animation:!1,AnimationEffectReadOnly:!1,AnimationEffectTiming:!1,AnimationEffectTimingReadOnly:!1,AnimationEvent:!1,AnimationPlaybackEvent:!1,AnimationTimeline:!1,applicationCache:!1,ApplicationCache:!1,ApplicationCacheErrorEvent:!1,atob:!1,Attr:!1,Audio:!1,AudioBuffer:!1,AudioBufferSourceNode:!1,AudioContext:!1,AudioDestinationNode:!1,AudioListener:!1,AudioNode:!1,AudioParam:!1,AudioProcessingEvent:!1,AudioScheduledSourceNode:!1,"AudioWorkletGlobalScope ":!1,AudioWorkletNode:!1,AudioWorkletProcessor:!1,BarProp:!1,BaseAudioContext:!1,BatteryManager:!1,BeforeUnloadEvent:!1,BiquadFilterNode:!1,Blob:!1,BlobEvent:!1,blur:!1,BroadcastChannel:!1,btoa:!1,BudgetService:!1,ByteLengthQueuingStrategy:!1,Cache:!1,caches:!1,CacheStorage:!1,cancelAnimationFrame:!1,cancelIdleCallback:!1,CanvasCaptureMediaStreamTrack:!1,CanvasGradient:!1,CanvasPattern:!1,CanvasRenderingContext2D:!1,ChannelMergerNode:!1,ChannelSplitterNode:!1,CharacterData:!1,clearInterval:!1,clearTimeout:!1,clientInformation:!1,ClipboardEvent:!1,close:!1,closed:!1,CloseEvent:!1,Comment:!1,CompositionEvent:!1,confirm:!1,console:!1,ConstantSourceNode:!1,ConvolverNode:!1,CountQueuingStrategy:!1,createImageBitmap:!1,Credential:!1,CredentialsContainer:!1,crypto:!1,Crypto:!1,CryptoKey:!1,CSS:!1,CSSConditionRule:!1,CSSFontFaceRule:!1,CSSGroupingRule:!1,CSSImportRule:!1,CSSKeyframeRule:!1,CSSKeyframesRule:!1,CSSMediaRule:!1,CSSNamespaceRule:!1,CSSPageRule:!1,CSSRule:!1,CSSRuleList:!1,CSSStyleDeclaration:!1,CSSStyleRule:!1,CSSStyleSheet:!1,CSSSupportsRule:!1,CustomElementRegistry:!1,customElements:!1,CustomEvent:!1,DataTransfer:!1,DataTransferItem:!1,DataTransferItemList:!1,defaultstatus:!1,defaultStatus:!1,DelayNode:!1,DeviceMotionEvent:!1,DeviceOrientationEvent:!1,devicePixelRatio:!1,dispatchEvent:!1,document:!1,Document:!1,DocumentFragment:!1,DocumentType:!1,DOMError:!1,DOMException:!1,DOMImplementation:!1,DOMMatrix:!1,DOMMatrixReadOnly:!1,DOMParser:!1,DOMPoint:!1,DOMPointReadOnly:!1,DOMQuad:!1,DOMRect:!1,DOMRectReadOnly:!1,DOMStringList:!1,DOMStringMap:!1,DOMTokenList:!1,DragEvent:!1,DynamicsCompressorNode:!1,Element:!1,ErrorEvent:!1,event:!1,Event:!1,EventSource:!1,EventTarget:!1,external:!1,fetch:!1,File:!1,FileList:!1,FileReader:!1,find:!1,focus:!1,FocusEvent:!1,FontFace:!1,FontFaceSetLoadEvent:!1,FormData:!1,frameElement:!1,frames:!1,GainNode:!1,Gamepad:!1,GamepadButton:!1,GamepadEvent:!1,getComputedStyle:!1,getSelection:!1,HashChangeEvent:!1,Headers:!1,history:!1,History:!1,HTMLAllCollection:!1,HTMLAnchorElement:!1,HTMLAreaElement:!1,HTMLAudioElement:!1,HTMLBaseElement:!1,HTMLBodyElement:!1,HTMLBRElement:!1,HTMLButtonElement:!1,HTMLCanvasElement:!1,HTMLCollection:!1,HTMLContentElement:!1,HTMLDataElement:!1,HTMLDataListElement:!1,HTMLDetailsElement:!1,HTMLDialogElement:!1,HTMLDirectoryElement:!1,HTMLDivElement:!1,HTMLDListElement:!1,HTMLDocument:!1,HTMLElement:!1,HTMLEmbedElement:!1,HTMLFieldSetElement:!1,HTMLFontElement:!1,HTMLFormControlsCollection:!1,HTMLFormElement:!1,HTMLFrameElement:!1,HTMLFrameSetElement:!1,HTMLHeadElement:!1,HTMLHeadingElement:!1,HTMLHRElement:!1,HTMLHtmlElement:!1,HTMLIFrameElement:!1,HTMLImageElement:!1,HTMLInputElement:!1,HTMLLabelElement:!1,HTMLLegendElement:!1,HTMLLIElement:!1,HTMLLinkElement:!1,HTMLMapElement:!1,HTMLMarqueeElement:!1,HTMLMediaElement:!1,HTMLMenuElement:!1,HTMLMetaElement:!1,HTMLMeterElement:!1,HTMLModElement:!1,HTMLObjectElement:!1,HTMLOListElement:!1,HTMLOptGroupElement:!1,HTMLOptionElement:!1,HTMLOptionsCollection:!1,HTMLOutputElement:!1,HTMLParagraphElement:!1,HTMLParamElement:!1,HTMLPictureElement:!1,HTMLPreElement:!1,HTMLProgressElement:!1,HTMLQuoteElement:!1,HTMLScriptElement:!1,HTMLSelectElement:!1,HTMLShadowElement:!1,HTMLSlotElement:!1,HTMLSourceElement:!1,HTMLSpanElement:!1,HTMLStyleElement:!1,HTMLTableCaptionElement:!1,HTMLTableCellElement:!1,HTMLTableColElement:!1,HTMLTableElement:!1,HTMLTableRowElement:!1,HTMLTableSectionElement:!1,HTMLTemplateElement:!1,HTMLTextAreaElement:!1,HTMLTimeElement:!1,HTMLTitleElement:!1,HTMLTrackElement:!1,HTMLUListElement:!1,HTMLUnknownElement:!1,HTMLVideoElement:!1,IDBCursor:!1,IDBCursorWithValue:!1,IDBDatabase:!1,IDBFactory:!1,IDBIndex:!1,IDBKeyRange:!1,IDBObjectStore:!1,IDBOpenDBRequest:!1,IDBRequest:!1,IDBTransaction:!1,IDBVersionChangeEvent:!1,IdleDeadline:!1,IIRFilterNode:!1,Image:!1,ImageBitmap:!1,ImageBitmapRenderingContext:!1,ImageCapture:!1,ImageData:!1,indexedDB:!1,innerHeight:!1,innerWidth:!1,InputEvent:!1,IntersectionObserver:!1,IntersectionObserverEntry:!1,Intl:!1,isSecureContext:!1,KeyboardEvent:!1,KeyframeEffect:!1,KeyframeEffectReadOnly:!1,length:!1,localStorage:!1,location:!0,Location:!1,locationbar:!1,matchMedia:!1,MediaDeviceInfo:!1,MediaDevices:!1,MediaElementAudioSourceNode:!1,MediaEncryptedEvent:!1,MediaError:!1,MediaKeyMessageEvent:!1,MediaKeySession:!1,MediaKeyStatusMap:!1,MediaKeySystemAccess:!1,MediaList:!1,MediaQueryList:!1,MediaQueryListEvent:!1,MediaRecorder:!1,MediaSettingsRange:!1,MediaSource:!1,MediaStream:!1,MediaStreamAudioDestinationNode:!1,MediaStreamAudioSourceNode:!1,MediaStreamEvent:!1,MediaStreamTrack:!1,MediaStreamTrackEvent:!1,menubar:!1,MessageChannel:!1,MessageEvent:!1,MessagePort:!1,MIDIAccess:!1,MIDIConnectionEvent:!1,MIDIInput:!1,MIDIInputMap:!1,MIDIMessageEvent:!1,MIDIOutput:!1,MIDIOutputMap:!1,MIDIPort:!1,MimeType:!1,MimeTypeArray:!1,MouseEvent:!1,moveBy:!1,moveTo:!1,MutationEvent:!1,MutationObserver:!1,MutationRecord:!1,name:!1,NamedNodeMap:!1,NavigationPreloadManager:!1,navigator:!1,Navigator:!1,NetworkInformation:!1,Node:!1,NodeFilter:!1,NodeIterator:!1,NodeList:!1,Notification:!1,OfflineAudioCompletionEvent:!1,OfflineAudioContext:!1,offscreenBuffering:!1,OffscreenCanvas:!0,onabort:!0,onafterprint:!0,onanimationend:!0,onanimationiteration:!0,onanimationstart:!0,onappinstalled:!0,onauxclick:!0,onbeforeinstallprompt:!0,onbeforeprint:!0,onbeforeunload:!0,onblur:!0,oncancel:!0,oncanplay:!0,oncanplaythrough:!0,onchange:!0,onclick:!0,onclose:!0,oncontextmenu:!0,oncuechange:!0,ondblclick:!0,ondevicemotion:!0,ondeviceorientation:!0,ondeviceorientationabsolute:!0,ondrag:!0,ondragend:!0,ondragenter:!0,ondragleave:!0,ondragover:!0,ondragstart:!0,ondrop:!0,ondurationchange:!0,onemptied:!0,onended:!0,onerror:!0,onfocus:!0,ongotpointercapture:!0,onhashchange:!0,oninput:!0,oninvalid:!0,onkeydown:!0,onkeypress:!0,onkeyup:!0,onlanguagechange:!0,onload:!0,onloadeddata:!0,onloadedmetadata:!0,onloadstart:!0,onlostpointercapture:!0,onmessage:!0,onmessageerror:!0,onmousedown:!0,onmouseenter:!0,onmouseleave:!0,onmousemove:!0,onmouseout:!0,onmouseover:!0,onmouseup:!0,onmousewheel:!0,onoffline:!0,ononline:!0,onpagehide:!0,onpageshow:!0,onpause:!0,onplay:!0,onplaying:!0,onpointercancel:!0,onpointerdown:!0,onpointerenter:!0,onpointerleave:!0,onpointermove:!0,onpointerout:!0,onpointerover:!0,onpointerup:!0,onpopstate:!0,onprogress:!0,onratechange:!0,onrejectionhandled:!0,onreset:!0,onresize:!0,onscroll:!0,onsearch:!0,onseeked:!0,onseeking:!0,onselect:!0,onstalled:!0,onstorage:!0,onsubmit:!0,onsuspend:!0,ontimeupdate:!0,ontoggle:!0,ontransitionend:!0,onunhandledrejection:!0,onunload:!0,onvolumechange:!0,onwaiting:!0,onwheel:!0,open:!1,openDatabase:!1,opener:!1,Option:!1,origin:!1,OscillatorNode:!1,outerHeight:!1,outerWidth:!1,PageTransitionEvent:!1,pageXOffset:!1,pageYOffset:!1,PannerNode:!1,parent:!1,Path2D:!1,PaymentAddress:!1,PaymentRequest:!1,PaymentRequestUpdateEvent:!1,PaymentResponse:!1,performance:!1,Performance:!1,PerformanceEntry:!1,PerformanceLongTaskTiming:!1,PerformanceMark:!1,PerformanceMeasure:!1,PerformanceNavigation:!1,PerformanceNavigationTiming:!1,PerformanceObserver:!1,PerformanceObserverEntryList:!1,PerformancePaintTiming:!1,PerformanceResourceTiming:!1,PerformanceTiming:!1,PeriodicWave:!1,Permissions:!1,PermissionStatus:!1,personalbar:!1,PhotoCapabilities:!1,Plugin:!1,PluginArray:!1,PointerEvent:!1,PopStateEvent:!1,postMessage:!1,Presentation:!1,PresentationAvailability:!1,PresentationConnection:!1,PresentationConnectionAvailableEvent:!1,PresentationConnectionCloseEvent:!1,PresentationConnectionList:!1,PresentationReceiver:!1,PresentationRequest:!1,print:!1,ProcessingInstruction:!1,ProgressEvent:!1,PromiseRejectionEvent:!1,prompt:!1,PushManager:!1,PushSubscription:!1,PushSubscriptionOptions:!1,queueMicrotask:!1,RadioNodeList:!1,Range:!1,ReadableStream:!1,registerProcessor:!1,RemotePlayback:!1,removeEventListener:!1,Request:!1,requestAnimationFrame:!1,requestIdleCallback:!1,resizeBy:!1,ResizeObserver:!1,ResizeObserverEntry:!1,resizeTo:!1,Response:!1,RTCCertificate:!1,RTCDataChannel:!1,RTCDataChannelEvent:!1,RTCDtlsTransport:!1,RTCIceCandidate:!1,RTCIceGatherer:!1,RTCIceTransport:!1,RTCPeerConnection:!1,RTCPeerConnectionIceEvent:!1,RTCRtpContributingSource:!1,RTCRtpReceiver:!1,RTCRtpSender:!1,RTCSctpTransport:!1,RTCSessionDescription:!1,RTCStatsReport:!1,RTCTrackEvent:!1,screen:!1,Screen:!1,screenLeft:!1,ScreenOrientation:!1,screenTop:!1,screenX:!1,screenY:!1,ScriptProcessorNode:!1,scroll:!1,scrollbars:!1,scrollBy:!1,scrollTo:!1,scrollX:!1,scrollY:!1,SecurityPolicyViolationEvent:!1,Selection:!1,self:!1,ServiceWorker:!1,ServiceWorkerContainer:!1,ServiceWorkerRegistration:!1,sessionStorage:!1,setInterval:!1,setTimeout:!1,ShadowRoot:!1,SharedWorker:!1,SourceBuffer:!1,SourceBufferList:!1,speechSynthesis:!1,SpeechSynthesisEvent:!1,SpeechSynthesisUtterance:!1,StaticRange:!1,status:!1,statusbar:!1,StereoPannerNode:!1,stop:!1,Storage:!1,StorageEvent:!1,StorageManager:!1,styleMedia:!1,StyleSheet:!1,StyleSheetList:!1,SubtleCrypto:!1,SVGAElement:!1,SVGAngle:!1,SVGAnimatedAngle:!1,SVGAnimatedBoolean:!1,SVGAnimatedEnumeration:!1,SVGAnimatedInteger:!1,SVGAnimatedLength:!1,SVGAnimatedLengthList:!1,SVGAnimatedNumber:!1,SVGAnimatedNumberList:!1,SVGAnimatedPreserveAspectRatio:!1,SVGAnimatedRect:!1,SVGAnimatedString:!1,SVGAnimatedTransformList:!1,SVGAnimateElement:!1,SVGAnimateMotionElement:!1,SVGAnimateTransformElement:!1,SVGAnimationElement:!1,SVGCircleElement:!1,SVGClipPathElement:!1,SVGComponentTransferFunctionElement:!1,SVGDefsElement:!1,SVGDescElement:!1,SVGDiscardElement:!1,SVGElement:!1,SVGEllipseElement:!1,SVGFEBlendElement:!1,SVGFEColorMatrixElement:!1,SVGFEComponentTransferElement:!1,SVGFECompositeElement:!1,SVGFEConvolveMatrixElement:!1,SVGFEDiffuseLightingElement:!1,SVGFEDisplacementMapElement:!1,SVGFEDistantLightElement:!1,SVGFEDropShadowElement:!1,SVGFEFloodElement:!1,SVGFEFuncAElement:!1,SVGFEFuncBElement:!1,SVGFEFuncGElement:!1,SVGFEFuncRElement:!1,SVGFEGaussianBlurElement:!1,SVGFEImageElement:!1,SVGFEMergeElement:!1,SVGFEMergeNodeElement:!1,SVGFEMorphologyElement:!1,SVGFEOffsetElement:!1,SVGFEPointLightElement:!1,SVGFESpecularLightingElement:!1,SVGFESpotLightElement:!1,SVGFETileElement:!1,SVGFETurbulenceElement:!1,SVGFilterElement:!1,SVGForeignObjectElement:!1,SVGGElement:!1,SVGGeometryElement:!1,SVGGradientElement:!1,SVGGraphicsElement:!1,SVGImageElement:!1,SVGLength:!1,SVGLengthList:!1,SVGLinearGradientElement:!1,SVGLineElement:!1,SVGMarkerElement:!1,SVGMaskElement:!1,SVGMatrix:!1,SVGMetadataElement:!1,SVGMPathElement:!1,SVGNumber:!1,SVGNumberList:!1,SVGPathElement:!1,SVGPatternElement:!1,SVGPoint:!1,SVGPointList:!1,SVGPolygonElement:!1,SVGPolylineElement:!1,SVGPreserveAspectRatio:!1,SVGRadialGradientElement:!1,SVGRect:!1,SVGRectElement:!1,SVGScriptElement:!1,SVGSetElement:!1,SVGStopElement:!1,SVGStringList:!1,SVGStyleElement:!1,SVGSVGElement:!1,SVGSwitchElement:!1,SVGSymbolElement:!1,SVGTextContentElement:!1,SVGTextElement:!1,SVGTextPathElement:!1,SVGTextPositioningElement:!1,SVGTitleElement:!1,SVGTransform:!1,SVGTransformList:!1,SVGTSpanElement:!1,SVGUnitTypes:!1,SVGUseElement:!1,SVGViewElement:!1,TaskAttributionTiming:!1,Text:!1,TextDecoder:!1,TextEncoder:!1,TextEvent:!1,TextMetrics:!1,TextTrack:!1,TextTrackCue:!1,TextTrackCueList:!1,TextTrackList:!1,TimeRanges:!1,toolbar:!1,top:!1,Touch:!1,TouchEvent:!1,TouchList:!1,TrackEvent:!1,TransitionEvent:!1,TreeWalker:!1,UIEvent:!1,URL:!1,URLSearchParams:!1,ValidityState:!1,visualViewport:!1,VisualViewport:!1,VTTCue:!1,WaveShaperNode:!1,WebAssembly:!1,WebGL2RenderingContext:!1,WebGLActiveInfo:!1,WebGLBuffer:!1,WebGLContextEvent:!1,WebGLFramebuffer:!1,WebGLProgram:!1,WebGLQuery:!1,WebGLRenderbuffer:!1,WebGLRenderingContext:!1,WebGLSampler:!1,WebGLShader:!1,WebGLShaderPrecisionFormat:!1,WebGLSync:!1,WebGLTexture:!1,WebGLTransformFeedback:!1,WebGLUniformLocation:!1,WebGLVertexArrayObject:!1,WebSocket:!1,WheelEvent:!1,window:!1,Window:!1,Worker:!1,WritableStream:!1,XMLDocument:!1,XMLHttpRequest:!1,XMLHttpRequestEventTarget:!1,XMLHttpRequestUpload:!1,XMLSerializer:!1,XPathEvaluator:!1,XPathExpression:!1,XPathResult:!1,XSLTProcessor:!1},worker:{addEventListener:!1,applicationCache:!1,atob:!1,Blob:!1,BroadcastChannel:!1,btoa:!1,Cache:!1,caches:!1,clearInterval:!1,clearTimeout:!1,close:!0,console:!1,fetch:!1,FileReaderSync:!1,FormData:!1,Headers:!1,IDBCursor:!1,IDBCursorWithValue:!1,IDBDatabase:!1,IDBFactory:!1,IDBIndex:!1,IDBKeyRange:!1,IDBObjectStore:!1,IDBOpenDBRequest:!1,IDBRequest:!1,IDBTransaction:!1,IDBVersionChangeEvent:!1,ImageData:!1,importScripts:!0,indexedDB:!1,location:!1,MessageChannel:!1,MessagePort:!1,name:!1,navigator:!1,Notification:!1,onclose:!0,onconnect:!0,onerror:!0,onlanguagechange:!0,onmessage:!0,onoffline:!0,ononline:!0,onrejectionhandled:!0,onunhandledrejection:!0,performance:!1,Performance:!1,PerformanceEntry:!1,PerformanceMark:!1,PerformanceMeasure:!1,PerformanceNavigation:!1,PerformanceResourceTiming:!1,PerformanceTiming:!1,postMessage:!0,Promise:!1,queueMicrotask:!1,removeEventListener:!1,Request:!1,Response:!1,self:!0,ServiceWorkerRegistration:!1,setInterval:!1,setTimeout:!1,TextDecoder:!1,TextEncoder:!1,URL:!1,URLSearchParams:!1,WebSocket:!1,Worker:!1,WorkerGlobalScope:!1,XMLHttpRequest:!1},node:{__dirname:!1,__filename:!1,Buffer:!1,clearImmediate:!1,clearInterval:!1,clearTimeout:!1,console:!1,exports:!0,global:!1,Intl:!1,module:!1,process:!1,queueMicrotask:!1,require:!1,setImmediate:!1,setInterval:!1,setTimeout:!1,TextDecoder:!1,TextEncoder:!1,URL:!1,URLSearchParams:!1},commonjs:{exports:!0,global:!1,module:!1,require:!1},amd:{define:!1,require:!1},mocha:{after:!1,afterEach:!1,before:!1,beforeEach:!1,context:!1,describe:!1,it:!1,mocha:!1,run:!1,setup:!1,specify:!1,suite:!1,suiteSetup:!1,suiteTeardown:!1,teardown:!1,test:!1,xcontext:!1,xdescribe:!1,xit:!1,xspecify:!1},jasmine:{afterAll:!1,afterEach:!1,beforeAll:!1,beforeEach:!1,describe:!1,expect:!1,fail:!1,fdescribe:!1,fit:!1,it:!1,jasmine:!1,pending:!1,runs:!1,spyOn:!1,spyOnProperty:!1,waits:!1,waitsFor:!1,xdescribe:!1,xit:!1},jest:{afterAll:!1,afterEach:!1,beforeAll:!1,beforeEach:!1,describe:!1,expect:!1,fdescribe:!1,fit:!1,it:!1,jest:!1,pit:!1,require:!1,test:!1,xdescribe:!1,xit:!1,xtest:!1},qunit:{asyncTest:!1,deepEqual:!1,equal:!1,expect:!1,module:!1,notDeepEqual:!1,notEqual:!1,notOk:!1,notPropEqual:!1,notStrictEqual:!1,ok:!1,propEqual:!1,QUnit:!1,raises:!1,start:!1,stop:!1,strictEqual:!1,test:!1,throws:!1},phantomjs:{console:!0,exports:!0,phantom:!0,require:!0,WebPage:!0},couch:{emit:!1,exports:!1,getRow:!1,log:!1,module:!1,provides:!1,require:!1,respond:!1,send:!1,start:!1,sum:!1},rhino:{defineClass:!1,deserialize:!1,gc:!1,help:!1,importClass:!1,importPackage:!1,java:!1,load:!1,loadClass:!1,Packages:!1,print:!1,quit:!1,readFile:!1,readUrl:!1,runCommand:!1,seal:!1,serialize:!1,spawn:!1,sync:!1,toint32:!1,version:!1},nashorn:{__DIR__:!1,__FILE__:!1,__LINE__:!1,com:!1,edu:!1,exit:!1,java:!1,Java:!1,javafx:!1,JavaImporter:!1,javax:!1,JSAdapter:!1,load:!1,loadWithNewGlobal:!1,org:!1,Packages:!1,print:!1,quit:!1},wsh:{ActiveXObject:!0,Enumerator:!0,GetObject:!0,ScriptEngine:!0,ScriptEngineBuildVersion:!0,ScriptEngineMajorVersion:!0,ScriptEngineMinorVersion:!0,VBArray:!0,WScript:!0,WSH:!0,XDomainRequest:!0},jquery:{$:!1,jQuery:!1},yui:{YAHOO:!1,YAHOO_config:!1,YUI:!1,YUI_config:!1},shelljs:{cat:!1,cd:!1,chmod:!1,config:!1,cp:!1,dirs:!1,echo:!1,env:!1,error:!1,exec:!1,exit:!1,find:!1,grep:!1,ln:!1,ls:!1,mkdir:!1,mv:!1,popd:!1,pushd:!1,pwd:!1,rm:!1,sed:!1,set:!1,target:!1,tempdir:!1,test:!1,touch:!1,which:!1},prototypejs:{$:!1,$$:!1,$A:!1,$break:!1,$continue:!1,$F:!1,$H:!1,$R:!1,$w:!1,Abstract:!1,Ajax:!1,Autocompleter:!1,Builder:!1,Class:!1,Control:!1,Draggable:!1,Draggables:!1,Droppables:!1,Effect:!1,Element:!1,Enumerable:!1,Event:!1,Field:!1,Form:!1,Hash:!1,Insertion:!1,ObjectRange:!1,PeriodicalExecuter:!1,Position:!1,Prototype:!1,Scriptaculous:!1,Selector:!1,Sortable:!1,SortableObserver:!1,Sound:!1,Template:!1,Toggle:!1,Try:!1},meteor:{_:!1,$:!1,Accounts:!1,AccountsClient:!1,AccountsCommon:!1,AccountsServer:!1,App:!1,Assets:!1,Blaze:!1,check:!1,Cordova:!1,DDP:!1,DDPRateLimiter:!1,DDPServer:!1,Deps:!1,EJSON:!1,Email:!1,HTTP:!1,Log:!1,Match:!1,Meteor:!1,Mongo:!1,MongoInternals:!1,Npm:!1,Package:!1,Plugin:!1,process:!1,Random:!1,ReactiveDict:!1,ReactiveVar:!1,Router:!1,ServiceConfiguration:!1,Session:!1,share:!1,Spacebars:!1,Template:!1,Tinytest:!1,Tracker:!1,UI:!1,Utils:!1,WebApp:!1,WebAppInternals:!1},mongo:{_isWindows:!1,_rand:!1,BulkWriteResult:!1,cat:!1,cd:!1,connect:!1,db:!1,getHostName:!1,getMemInfo:!1,hostname:!1,ISODate:!1,listFiles:!1,load:!1,ls:!1,md5sumFile:!1,mkdir:!1,Mongo:!1,NumberInt:!1,NumberLong:!1,ObjectId:!1,PlanCache:!1,print:!1,printjson:!1,pwd:!1,quit:!1,removeFile:!1,rs:!1,sh:!1,UUID:!1,version:!1,WriteResult:!1},applescript:{$:!1,Application:!1,Automation:!1,console:!1,delay:!1,Library:!1,ObjC:!1,ObjectSpecifier:!1,Path:!1,Progress:!1,Ref:!1},serviceworker:{addEventListener:!1,applicationCache:!1,atob:!1,Blob:!1,BroadcastChannel:!1,btoa:!1,Cache:!1,caches:!1,CacheStorage:!1,clearInterval:!1,clearTimeout:!1,Client:!1,clients:!1,Clients:!1,close:!0,console:!1,ExtendableEvent:!1,ExtendableMessageEvent:!1,fetch:!1,FetchEvent:!1,FileReaderSync:!1,FormData:!1,Headers:!1,IDBCursor:!1,IDBCursorWithValue:!1,IDBDatabase:!1,IDBFactory:!1,IDBIndex:!1,IDBKeyRange:!1,IDBObjectStore:!1,IDBOpenDBRequest:!1,IDBRequest:!1,IDBTransaction:!1,IDBVersionChangeEvent:!1,ImageData:!1,importScripts:!1,indexedDB:!1,location:!1,MessageChannel:!1,MessagePort:!1,name:!1,navigator:!1,Notification:!1,onclose:!0,onconnect:!0,onerror:!0,onfetch:!0,oninstall:!0,onlanguagechange:!0,onmessage:!0,onmessageerror:!0,onnotificationclick:!0,onnotificationclose:!0,onoffline:!0,ononline:!0,onpush:!0,onpushsubscriptionchange:!0,onrejectionhandled:!0,onsync:!0,onunhandledrejection:!0,performance:!1,Performance:!1,PerformanceEntry:!1,PerformanceMark:!1,PerformanceMeasure:!1,PerformanceNavigation:!1,PerformanceResourceTiming:!1,PerformanceTiming:!1,postMessage:!0,Promise:!1,queueMicrotask:!1,registration:!1,removeEventListener:!1,Request:!1,Response:!1,self:!1,ServiceWorker:!1,ServiceWorkerContainer:!1,ServiceWorkerGlobalScope:!1,ServiceWorkerMessageEvent:!1,ServiceWorkerRegistration:!1,setInterval:!1,setTimeout:!1,skipWaiting:!1,TextDecoder:!1,TextEncoder:!1,URL:!1,URLSearchParams:!1,WebSocket:!1,WindowClient:!1,Worker:!1,WorkerGlobalScope:!1,XMLHttpRequest:!1},atomtest:{advanceClock:!1,fakeClearInterval:!1,fakeClearTimeout:!1,fakeSetInterval:!1,fakeSetTimeout:!1,resetTimeouts:!1,waitsForPromise:!1},embertest:{andThen:!1,click:!1,currentPath:!1,currentRouteName:!1,currentURL:!1,fillIn:!1,find:!1,findAll:!1,findWithAssert:!1,keyEvent:!1,pauseTest:!1,resumeTest:!1,triggerEvent:!1,visit:!1,wait:!1},protractor:{$:!1,$$:!1,browser:!1,by:!1,By:!1,DartObject:!1,element:!1,protractor:!1},"shared-node-browser":{clearInterval:!1,clearTimeout:!1,console:!1,setInterval:!1,setTimeout:!1,URL:!1,URLSearchParams:!1},webextensions:{browser:!1,chrome:!1,opr:!1},greasemonkey:{cloneInto:!1,createObjectIn:!1,exportFunction:!1,GM:!1,GM_addStyle:!1,GM_deleteValue:!1,GM_getResourceText:!1,GM_getResourceURL:!1,GM_getValue:!1,GM_info:!1,GM_listValues:!1,GM_log:!1,GM_openInTab:!1,GM_registerMenuCommand:!1,GM_setClipboard:!1,GM_setValue:!1,GM_xmlhttpRequest:!1,unsafeWindow:!1},devtools:{$:!1,$_:!1,$$:!1,$0:!1,$1:!1,$2:!1,$3:!1,$4:!1,$x:!1,chrome:!1,clear:!1,copy:!1,debug:!1,dir:!1,dirxml:!1,getEventListeners:!1,inspect:!1,keys:!1,monitor:!1,monitorEvents:!1,profile:!1,profileEnd:!1,queryObjects:!1,table:!1,undebug:!1,unmonitor:!1,unmonitorEvents:!1,values:!1}}});var J=j((Ke,z)=>{"use strict";z.exports=Y()});function S({modalHtml:a,modalSubscribeButtonText:e}){return`<div class="polite-pop polite-pop__modal" id="polite-modal" aria-hidden="true">
  <div class="polite-pop__modal-overlay" tabindex="-1" data-micromodal-close>
    <div class="polite-pop__modal-container" role="dialog" aria-modal="true">
      <div class="polite-pop__modal-hedgie">
        <img src="https://cdn.politepop.com/v1.2.4-beta/images/hedgie/hug.png">
      </div>
      <div class="polite-pop__modal-content">
        <button class="polite-pop__modal-close" aria-label="Close modal" data-micromodal-close></button>
        <div class="polite-pop__modal-text">
          ${a}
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
            <button class="polite-pop__modal-button">${e}</button>
          </div>
          <div class="polite-pop__modal-form-submission-note">This form won't subscribe you to anything</div>
        </form>
      </div>
      <div class="polite-pop__modal-empty-space"></div>
    </div>
  </div>
</div>`}function y({exitIntentPopHtml:a,exitIntentPopYesText:e,exitIntentPopNoText:l}){return`<div class="polite-pop polite-pop__pop polite-pop__pop--exit-intent polite-pop__pop--right">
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
    <div class="polite-pop__pop-bubble-text">${a}</div>
    <div class="polite-pop__pop-bubble-buttons">
      <button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--sure"
      >${e}</button>
      <button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--nope"
      >${l}</button>
    </div>
  </div>
</div>`}function M({politePopHtml:a,politePopYesText:e,politePopNoText:l}){return`<div class="polite-pop polite-pop__pop polite-pop__pop--main">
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
    <div class="polite-pop__pop-bubble-text">${a}</div>
    <div class="polite-pop__pop-bubble-buttons">
      <button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--sure"
      >${e}</button>
      <button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--nope"
      >${l}</button>
    </div>
  </div>
</div>`}var $={};var K={};var X={};var Fa=xe(J());function T(a){document.readyState!=="loading"?a():document.addEventListener("DOMContentLoaded",a)}window._globalEventEmitter||(window._globalEventEmitter={});function ke(a,e){window._globalEventEmitter[a]?window._globalEventEmitter[a].push(e):window._globalEventEmitter[a]=[e]}function De(a,...e){let l=window._globalEventEmitter[a];l&&l.forEach(s=>s(...e))}var u={on:ke,emit:De};function P({minScreenWidthInPixelsRequired:a}){return!window.matchMedia(`(min-width: ${a}px)`).matches}var L=!1;function Q(a,e){if(!L){L=!0;var l='<div class="crostini crostini--show"><div class="crostini__desc"><div class="crostini__desc-inner">'+a+'</div></div><div class="crostini__close-icon"></div></div>',s=document.createElement("div");s.innerHTML=l;var t=s.firstChild;if(e&&(e.type==="error"&&t.classList.add("crostini--error"),e.slideInFromTop&&t.classList.add("crostini--top"),e.backgroundColor&&(t.style.backgroundColor=e.backgroundColor),e.textColor&&(t.style.color=e.textColor),e.customCss)){var o=t.getAttribute("style")||"";t.setAttribute("style",o+e.customCss)}t.addEventListener("animationend",ee),document.body.appendChild(t)}}function Z(){var a=document.querySelector(".crostini");a&&(a.parentElement.removeChild(a),a.removeEventListener("animationend",ee)),L=!1}function ee(a){a.animationName!=="crostiniFadeout"&&a.animationName!=="crostiniFadeoutBottom"||Z()}document.querySelector(".crostini-styles")||document.body.insertAdjacentHTML("beforeend",`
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
`),document.body.addEventListener("click",function(a){a.target.closest(".crostini__close-icon")&&Z()});function m(a,e){Q(a,Object.assign({slideInFromTop:!0,backgroundColor:"#4f46e5",textColor:"#fff",customCss:"border: 3px solid #fff; border-radius: 8px;"},e))}var Ge={scrollRequirementMet:!1,timingRequirementMet:!1,exitIntentScrollRequirementMet:!1,exitIntentTimingRequirementMet:!1,wasMainPopPopped:!1,wasExitIntentPopPopped:!1},r=Ge;function ae(){let a=document.querySelector(".polite-pop__pop--main");r.wasMainPopPopped=!0,a.classList.add("animate"),u.emit("PolitePop: Popped!"),localStorage.setItem("POLITE_POP_LAST_SEEN_DATE",Date.now())}function h(){document.querySelector(".polite-pop__pop--main").classList.remove("animate"),u.emit("PolitePop: Popped!")}function te(){let a=document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right");r.wasExitIntentPopPopped=!0,a.classList.add("animate"),u.emit("PolitePop: Popped!"),localStorage.setItem("POLITE_POP_LAST_SEEN_DATE",Date.now())}function E(){document.querySelector(".polite-pop__pop--exit-intent.polite-pop__pop--right").classList.remove("animate"),u.emit("PolitePop: Popped!")}function le(a){function e(l){let s=l.clientY<20,t=l.relatedTarget===null,o=l.target.nodeName.toLowerCase()!=="select"&&l.target.nodeName.toLowerCase()!=="input";s&&t&&o&&a&&a()}document.addEventListener("mouseout",e)}var w=0;function se({totalActiveSecondsOnPage:a=0,politePopTimeInSecondsRequired:e,exitIntentPopTimeInSecondsRequired:l}){w=Math.min(1,a/e)*100;let s=Math.round(Math.max(0,e-a));u.emit("PolitePop: timingProgress",{percentageNum:w,text:s}),w===100&&(r.timingRequirementMet=!0),a>=l&&(r.exitIntentTimingRequirementMet=!0),ne()}function oe({scrollPercentageRelativeToRequirement:a=0,currentScrollPercentageRounded:e=0,politePopScrollPercentageRequired:l,exitIntentPopScrollPercentageRequired:s,minScrollDistanceInPixelsRequired:t}){u.emit("PolitePop: scrollProgress",{percentageNum:a,text:e});let o=window.scrollY>=t;e>=l&&o?r.scrollRequirementMet=!0:r.timingRequirementMet||(r.scrollRequirementMet=!1),e>=s&&o?r.exitIntentScrollRequirementMet=!0:r.exitIntentTimingRequirementMet||(r.exitIntentScrollRequirementMet=!1),ne()}le(function(){r.wasMainPopPopped||r.wasExitIntentPopPopped||r.exitIntentTimingRequirementMet&&r.exitIntentScrollRequirementMet&&te()});function ne(){r.wasMainPopPopped||r.wasExitIntentPopPopped||(r.scrollRequirementMet&&r.timingRequirementMet?ae():r.exitIntentTimingRequirementMet&&r.exitIntentScrollRequirementMet&&u.emit("PolitePop: exitIntentRequirementsMet"))}function g(a,e,l){var s,t,o,n=null,i=0;l||(l={});var f=function(){i=l.leading===!1?0:Date.now(),n=null,o=a.apply(s,t),n||(s=t=null)};return function(){var c=Date.now();!i&&l.leading===!1&&(i=c);var p=e-(c-i);return s=this,t=arguments,p<=0||p>e?(n&&(clearTimeout(n),n=null),i=c,o=a.apply(s,t),n||(s=t=null)):!n&&l.trailing!==!1&&(n=setTimeout(f,p)),o}}function I({politePopTimeInSecondsRequired:a,exitIntentPopTimeInSecondsRequired:e}){let l=!0,s=new Date().getTime(),t=0,o=setInterval(function(){l?(s&&(t+=(new Date().getTime()-s)/1e3,se({totalActiveSecondsOnPage:t,politePopTimeInSecondsRequired:a,exitIntentPopTimeInSecondsRequired:e})),s=new Date().getTime()):s=null,r.timingRequirementMet&&clearInterval(o)},200);function n(){let c,p;typeof document.hidden<"u"?(c="hidden",p="visibilitychange"):typeof document.msHidden<"u"?(c="msHidden",p="msvisibilitychange"):typeof document.webkitHidden<"u"&&(c="webkitHidden",p="webkitvisibilitychange"),document.addEventListener(p,function(G){document[c]?l=!1:l=!0})}n(),window.addEventListener("focus",function(){l=!0}),window.addEventListener("blur",function(){l=!1});function i(c){l=!0}let f=g(i,1e3,{trailing:!1});document.addEventListener("pointermove",f()),document.addEventListener("pointerdown",f()),document.addEventListener("pointerup",f()),document.addEventListener("keydown",f()),document.addEventListener("keyup",f()),window.addEventListener("scroll",f())}function ie(a,e){for(var l=0;l<e.length;l++){var s=e[l];s.enumerable=s.enumerable||!1,s.configurable=!0,"value"in s&&(s.writable=!0),Object.defineProperty(a,s.key,s)}}function b(a){return function(e){if(Array.isArray(e))return x(e)}(a)||function(e){if(typeof Symbol<"u"&&Symbol.iterator in Object(e))return Array.from(e)}(a)||function(e,l){if(!!e){if(typeof e=="string")return x(e,l);var s=Object.prototype.toString.call(e).slice(8,-1);if(s==="Object"&&e.constructor&&(s=e.constructor.name),s==="Map"||s==="Set")return Array.from(e);if(s==="Arguments"||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(s))return x(e,l)}}(a)||function(){throw new TypeError(`Invalid attempt to spread non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}()}function x(a,e){(e==null||e>a.length)&&(e=a.length);for(var l=0,s=new Array(e);l<e;l++)s[l]=a[l];return s}var re,C,d,R,fe,ce=(re=["a[href]","area[href]",'input:not([disabled]):not([type="hidden"]):not([aria-hidden])',"select:not([disabled]):not([aria-hidden])","textarea:not([disabled]):not([aria-hidden])","button:not([disabled]):not([aria-hidden])","iframe","object","embed","[contenteditable]",'[tabindex]:not([tabindex^="-"])'],C=function(){function a(t){var o=t.targetModal,n=t.triggers,i=n===void 0?[]:n,f=t.onShow,c=f===void 0?function(){}:f,p=t.onClose,G=p===void 0?function(){}:p,F=t.openTrigger,ue=F===void 0?"data-micromodal-trigger":F,V=t.closeTrigger,de=V===void 0?"data-micromodal-close":V,O=t.openClass,me=O===void 0?"is-open":O,H=t.disableScroll,ge=H!==void 0&&H,B=t.disableFocus,he=B!==void 0&&B,N=t.awaitCloseAnimation,Ee=N!==void 0&&N,q=t.awaitOpenAnimation,be=q!==void 0&&q,W=t.debugMode,ve=W!==void 0&&W;(function(Se,ye){if(!(Se instanceof ye))throw new TypeError("Cannot call a class as a function")})(this,a),this.modal=document.getElementById(o),this.config={debugMode:ve,disableScroll:ge,openTrigger:ue,closeTrigger:de,openClass:me,onShow:c,onClose:G,awaitCloseAnimation:Ee,awaitOpenAnimation:be,disableFocus:he},i.length>0&&this.registerTriggers.apply(this,b(i)),this.onClick=this.onClick.bind(this),this.onKeydown=this.onKeydown.bind(this)}var e,l,s;return e=a,(l=[{key:"registerTriggers",value:function(){for(var t=this,o=arguments.length,n=new Array(o),i=0;i<o;i++)n[i]=arguments[i];n.filter(Boolean).forEach(function(f){f.addEventListener("click",function(c){return t.showModal(c)})})}},{key:"showModal",value:function(){var t=this,o=arguments.length>0&&arguments[0]!==void 0?arguments[0]:null;if(this.activeElement=document.activeElement,this.modal.setAttribute("aria-hidden","false"),this.modal.classList.add(this.config.openClass),this.scrollBehaviour("disable"),this.addEventListeners(),this.config.awaitOpenAnimation){var n=function i(){t.modal.removeEventListener("animationend",i,!1),t.setFocusToFirstNode()};this.modal.addEventListener("animationend",n,!1)}else this.setFocusToFirstNode();this.config.onShow(this.modal,this.activeElement,o)}},{key:"closeModal",value:function(){var t=arguments.length>0&&arguments[0]!==void 0?arguments[0]:null,o=this.modal;if(this.modal.setAttribute("aria-hidden","true"),this.removeEventListeners(),this.scrollBehaviour("enable"),this.activeElement&&this.activeElement.focus&&this.activeElement.focus(),this.config.onClose(this.modal,this.activeElement,t),this.config.awaitCloseAnimation){var n=this.config.openClass;this.modal.addEventListener("animationend",function i(){o.classList.remove(n),o.removeEventListener("animationend",i,!1)},!1)}else o.classList.remove(this.config.openClass)}},{key:"closeModalById",value:function(t){this.modal=document.getElementById(t),this.modal&&this.closeModal()}},{key:"scrollBehaviour",value:function(t){if(this.config.disableScroll){var o=document.querySelector("body");switch(t){case"enable":Object.assign(o.style,{overflow:""});break;case"disable":Object.assign(o.style,{overflow:"hidden"})}}}},{key:"addEventListeners",value:function(){this.modal.addEventListener("touchstart",this.onClick),this.modal.addEventListener("click",this.onClick),document.addEventListener("keydown",this.onKeydown)}},{key:"removeEventListeners",value:function(){this.modal.removeEventListener("touchstart",this.onClick),this.modal.removeEventListener("click",this.onClick),document.removeEventListener("keydown",this.onKeydown)}},{key:"onClick",value:function(t){(t.target.hasAttribute(this.config.closeTrigger)||t.target.parentNode.hasAttribute(this.config.closeTrigger))&&(t.preventDefault(),t.stopPropagation(),this.closeModal(t))}},{key:"onKeydown",value:function(t){t.keyCode===27&&this.closeModal(t),t.keyCode===9&&this.retainFocus(t)}},{key:"getFocusableNodes",value:function(){var t=this.modal.querySelectorAll(re);return Array.apply(void 0,b(t))}},{key:"setFocusToFirstNode",value:function(){var t=this;if(!this.config.disableFocus){var o=this.getFocusableNodes();if(o.length!==0){var n=o.filter(function(i){return!i.hasAttribute(t.config.closeTrigger)});n.length>0&&n[0].focus(),n.length===0&&o[0].focus()}}}},{key:"retainFocus",value:function(t){var o=this.getFocusableNodes();if(o.length!==0)if(o=o.filter(function(i){return i.offsetParent!==null}),this.modal.contains(document.activeElement)){var n=o.indexOf(document.activeElement);t.shiftKey&&n===0&&(o[o.length-1].focus(),t.preventDefault()),!t.shiftKey&&o.length>0&&n===o.length-1&&(o[0].focus(),t.preventDefault())}else o[0].focus()}}])&&ie(e.prototype,l),s&&ie(e,s),a}(),d=null,R=function(a){if(!document.getElementById(a))return console.warn("MicroModal: \u2757Seems like you have missed %c'".concat(a,"'"),"background-color: #f8f9fa;color: #50596c;font-weight: bold;","ID somewhere in your code. Refer example below to resolve it."),console.warn("%cExample:","background-color: #f8f9fa;color: #50596c;font-weight: bold;",'<div class="modal" id="'.concat(a,'"></div>')),!1},fe=function(a,e){if(function(s){s.length<=0&&(console.warn("MicroModal: \u2757Please specify at least one %c'micromodal-trigger'","background-color: #f8f9fa;color: #50596c;font-weight: bold;","data attribute."),console.warn("%cExample:","background-color: #f8f9fa;color: #50596c;font-weight: bold;",'<a href="#" data-micromodal-trigger="my-modal"></a>'))}(a),!e)return!0;for(var l in e)R(l);return!0},{init:function(a){var e=Object.assign({},{openTrigger:"data-micromodal-trigger"},a),l=b(document.querySelectorAll("[".concat(e.openTrigger,"]"))),s=function(n,i){var f=[];return n.forEach(function(c){var p=c.attributes[i].value;f[p]===void 0&&(f[p]=[]),f[p].push(c)}),f}(l,e.openTrigger);if(e.debugMode!==!0||fe(l,s)!==!1)for(var t in s){var o=s[t];e.targetModal=t,e.triggers=b(o),d=new C(e)}},show:function(a,e){var l=e||{};l.targetModal=a,l.debugMode===!0&&R(a)===!1||(d&&d.removeEventListeners(),(d=new C(l)).showModal())},close:function(a){a?d.closeModalById(a):d.closeModal()}});typeof window<"u"&&(window.MicroModal=ce);var v=ce;function _(){let a={disableScroll:!0,onShow:e=>{let l=e.querySelector(".polite-pop__modal-container"),s=e.querySelectorAll(".polite-pop__modal-hedgie");l.scrollHeight>l.clientHeight?[].forEach.call(s,t=>t.style.display="none"):[].forEach.call(s,t=>t.style.display="block")}};[].forEach.call(document.querySelectorAll(".polite-pop__pop-bubble-button--sure"),function(e){e.addEventListener("click",function(l){v.show("polite-modal",a),h(),E()})}),[].forEach.call(document.querySelectorAll(".polite-pop__pop-bubble-button--nope"),function(e){e.addEventListener("click",function(l){h(),E()})}),document.addEventListener("keydown",e=>{e.key==="Escape"&&(h(),E())}),window.addEventListener("storage",e=>{e.key==="POLITE_POP_LAST_SEEN_DATE"&&window.PolitePop&&(r.wasMainPopPopped=!0,r.wasExitIntentPopPopped=!0)}),u.on("PolitePop: skipTimingRequirements",()=>{r.timingRequirementMet=!0,r.exitIntentTimingRequirementMet=!0})}function A({politePopScrollPercentageRequired:a,exitIntentPopScrollPercentageRequired:e,minScrollDistanceInPixelsRequired:l}){function s(){let o=window.scrollY,n=document.body.offsetHeight,i=window.innerHeight,f=n-o-i,c=o/(o+f),p=Math.round(c*100);return isNaN(p)?100:p}let t=g(function(){let o=Math.min(100,Math.round(s()/a*100)),n=Math.round(s());oe({scrollPercentageRelativeToRequirement:o,currentScrollPercentageRounded:n,politePopScrollPercentageRequired:a,exitIntentPopScrollPercentageRequired:e,minScrollDistanceInPixelsRequired:l}),r.scrollRequirementMet&&r.timingRequirementMet&&window.removeEventListener("scroll",t)},50);window.addEventListener("scroll",t),t()}var pe=[{urlIncludes:".convertkit.com/forms",subscribeFunction:Ve},{urlIncludes:".list-manage.com/subscribe",subscribeFunction:Oe}];function k({signupFormAction:a,newEmailSignup:e,newEmailSignupSuccessMessage:l,newEmailSignupErrorMessage:s,firstName:t,email:o}){let n=Fe(a);n&&n({firstName:t,email:o,signupFormAction:a,onSuccess:()=>{m(l),e({firstName:t,email:o,wasSuccessful:!0})},onError:()=>{m(s,{backgroundColor:"#c41f33"}),e({firstName:t,email:o,wasSuccessful:!1})}})}function Fe(a){for(let e=0;e<pe.length;e++){let l=pe[e];if(a.includes(l.urlIncludes))return l.subscribeFunction}}function Ve({firstName:a,email:e,signupFormAction:l,onSuccess:s,onError:t}){fetch(l,{method:"POST",body:JSON.stringify({first_name:a,email_address:e}),headers:{Accept:"application/json","Content-Type":"application/json"}}).then(o=>o.json()).then(o=>{o.status==="success"?s(o):t(o)}).catch(o=>{t(res)})}function Oe({firstName:a,email:e,signupFormAction:l,onSuccess:s,onError:t}){let o=(l||"").replace("/post?","/post-json?");o+=`&EMAIL=${encodeURIComponent(e)}&FNAME=${encodeURIComponent(a)}`;let n=document.createElement("script");n.src=o+"&c=politePopMailchimpCallback",document.body.appendChild(n);let i="politePopMailchimpCallback";window[i]=function(f){delete window[i],document.body.removeChild(n),f.result==="success"?s(f):t(f)}}function D({signupFormAction:a,newEmailSignup:e,newEmailSignupSuccessMessage:l,newEmailSignupErrorMessage:s}){document.querySelector(".polite-pop__modal-form").addEventListener("submit",function(t){t.preventDefault(),v.close("polite-modal");let o=t.currentTarget,n=o.querySelector("#polite-pop--first-name").value,i=o.querySelector("#polite-pop--email").value;typeof a=="string"&&a.length>4?k({signupFormAction:a,newEmailSignup:e,newEmailSignupSuccessMessage:l,newEmailSignupErrorMessage:s,firstName:n,email:i}):e({firstName:n,email:i,wasSuccessful:!1})})}window.PolitePop=function(a={}){let e=!Array.from;if(e){u.emit("PolitePop: isOldBrowser",e),a.debug&&console.warn("Polite Pop not supported on older browsers");return}let l={},s={debug:!1,character:"hedgehog",politePopEnabled:!0,politePopHtml:"<p>Hey, I've been cooking up something cool. Want to get a peek?</p>",politePopYesText:"Yeah sure!",politePopNoText:"No thanks",politePopPosition:"left",politePopScrollPercentageRequired:50,politePopTimeInSecondsRequired:10,exitIntentPopEnabled:!0,exitIntentPopHtml:"<p>Want to hear about the next awesome thing I\u2019m working on?</p>",exitIntentPopYesText:"Yeah sure!",exitIntentPopNoText:"No thanks",exitIntentPopPosition:"right",exitIntentPopScrollPercentageRequired:0,exitIntentPopTimeInSecondsRequired:10,modalHtml:"<p>Go beyond social newsfeeds and explore the wild, undiscovered web.</p><p>Join my weekly newsletter where you\u2019ll see:</p><ul><li>Evolving ideas in techno-spirituality</li><li>Life-affirming art that will help you grow</li><li>New ways of communicating on the web</li></ul><p>My mission is to make the web more fun<em>!</em> \u{1F92A}</p>",modalSubscribeButtonText:"Subscribe",signupFormAction:"",newEmailSignup:({wasSuccessful:i,email:f,firstName:c})=>{l.debug&&console.log(`${c} signed up with email ${f}`)},newEmailSignupSuccessMessage:"Success! You signed up! \u{1F389}",newEmailSignupErrorMessage:"Error. Signup failed.",daysToWaitBeforeDisplayingAgain:3,minScreenWidthInPixelsRequired:1e3,minScrollDistanceInPixelsRequired:500};Object.assign(l,s,a);let t=localStorage.getItem("POLITE_POP_LAST_SEEN_DATE");if(t){let i=parseInt(t),f=864e5,c=Date.now()-i<f*l.daysToWaitBeforeDisplayingAgain;if(c){u.emit("PolitePop: wasPolitePopSeenRecently",c),l.debug&&console.warn("Polite Pop won't display for "+l.daysToWaitBeforeDisplayingAgain+" more days");return}}if(P(l)){u.emit("PolitePop: isBelowMinScreenWidth"),l.debug&&console.warn("Polite Pop won't display because screen width is below "+l.minScreenWidthInPixelsRequired+"px");return}let o="<style class='polite-pop-css'>"+$+K+X+"</style>",n=S(l)+y(l)+M(l);return T(()=>{document.body.insertAdjacentHTML("beforeend",o+n),I(l),_(),A(l),D(l),u.emit("PolitePop: rendered")}),{toastNotification:m,defaultOptions:s}};})();
