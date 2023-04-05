/*!*******************************************************
 *
 * Polite Pop v1.4.17
 * Copyright (C) 2022 David Miranda <david@storylog.com>
 * 
 * Polite Pop cannot be copied and/or distributed without
 * purchasing a license first.
 *
 * To purchase a license, go to https://politepop.com
 *
 * 
 * MIT LICENSE (Micromodal):
 * Indrashish Ghosh
 *
 * MIT LICENSE (underscore.js):
 * Jeremy Ashkenas, Julian Gonggrijp, and DocumentCloud 
 * and Investigative Reporters & Editors
 *
 * MIT LICENSE (lodash):
 * JS Foundation and other contributors 
 * <https://js.foundation/>
 *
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

  // node_modules/lodash.merge/index.js
  var require_lodash = __commonJS({
    "node_modules/lodash.merge/index.js"(exports, module) {
      var LARGE_ARRAY_SIZE = 200;
      var HASH_UNDEFINED = "__lodash_hash_undefined__";
      var HOT_COUNT = 800;
      var HOT_SPAN = 16;
      var MAX_SAFE_INTEGER = 9007199254740991;
      var argsTag = "[object Arguments]";
      var arrayTag = "[object Array]";
      var asyncTag = "[object AsyncFunction]";
      var boolTag = "[object Boolean]";
      var dateTag = "[object Date]";
      var errorTag = "[object Error]";
      var funcTag = "[object Function]";
      var genTag = "[object GeneratorFunction]";
      var mapTag = "[object Map]";
      var numberTag = "[object Number]";
      var nullTag = "[object Null]";
      var objectTag = "[object Object]";
      var proxyTag = "[object Proxy]";
      var regexpTag = "[object RegExp]";
      var setTag = "[object Set]";
      var stringTag = "[object String]";
      var undefinedTag = "[object Undefined]";
      var weakMapTag = "[object WeakMap]";
      var arrayBufferTag = "[object ArrayBuffer]";
      var dataViewTag = "[object DataView]";
      var float32Tag = "[object Float32Array]";
      var float64Tag = "[object Float64Array]";
      var int8Tag = "[object Int8Array]";
      var int16Tag = "[object Int16Array]";
      var int32Tag = "[object Int32Array]";
      var uint8Tag = "[object Uint8Array]";
      var uint8ClampedTag = "[object Uint8ClampedArray]";
      var uint16Tag = "[object Uint16Array]";
      var uint32Tag = "[object Uint32Array]";
      var reRegExpChar = /[\\^$.*+?()[\]{}|]/g;
      var reIsHostCtor = /^\[object .+?Constructor\]$/;
      var reIsUint = /^(?:0|[1-9]\d*)$/;
      var typedArrayTags = {};
      typedArrayTags[float32Tag] = typedArrayTags[float64Tag] = typedArrayTags[int8Tag] = typedArrayTags[int16Tag] = typedArrayTags[int32Tag] = typedArrayTags[uint8Tag] = typedArrayTags[uint8ClampedTag] = typedArrayTags[uint16Tag] = typedArrayTags[uint32Tag] = true;
      typedArrayTags[argsTag] = typedArrayTags[arrayTag] = typedArrayTags[arrayBufferTag] = typedArrayTags[boolTag] = typedArrayTags[dataViewTag] = typedArrayTags[dateTag] = typedArrayTags[errorTag] = typedArrayTags[funcTag] = typedArrayTags[mapTag] = typedArrayTags[numberTag] = typedArrayTags[objectTag] = typedArrayTags[regexpTag] = typedArrayTags[setTag] = typedArrayTags[stringTag] = typedArrayTags[weakMapTag] = false;
      var freeGlobal = typeof global == "object" && global && global.Object === Object && global;
      var freeSelf = typeof self == "object" && self && self.Object === Object && self;
      var root = freeGlobal || freeSelf || Function("return this")();
      var freeExports = typeof exports == "object" && exports && !exports.nodeType && exports;
      var freeModule = freeExports && typeof module == "object" && module && !module.nodeType && module;
      var moduleExports = freeModule && freeModule.exports === freeExports;
      var freeProcess = moduleExports && freeGlobal.process;
      var nodeUtil = function() {
        try {
          var types = freeModule && freeModule.require && freeModule.require("util").types;
          if (types) {
            return types;
          }
          return freeProcess && freeProcess.binding && freeProcess.binding("util");
        } catch (e2) {
        }
      }();
      var nodeIsTypedArray = nodeUtil && nodeUtil.isTypedArray;
      function apply(func, thisArg, args) {
        switch (args.length) {
          case 0:
            return func.call(thisArg);
          case 1:
            return func.call(thisArg, args[0]);
          case 2:
            return func.call(thisArg, args[0], args[1]);
          case 3:
            return func.call(thisArg, args[0], args[1], args[2]);
        }
        return func.apply(thisArg, args);
      }
      function baseTimes(n3, iteratee) {
        var index = -1, result = Array(n3);
        while (++index < n3) {
          result[index] = iteratee(index);
        }
        return result;
      }
      function baseUnary(func) {
        return function(value) {
          return func(value);
        };
      }
      function getValue(object, key) {
        return object == null ? void 0 : object[key];
      }
      function overArg(func, transform) {
        return function(arg) {
          return func(transform(arg));
        };
      }
      var arrayProto = Array.prototype;
      var funcProto = Function.prototype;
      var objectProto = Object.prototype;
      var coreJsData = root["__core-js_shared__"];
      var funcToString = funcProto.toString;
      var hasOwnProperty = objectProto.hasOwnProperty;
      var maskSrcKey = function() {
        var uid = /[^.]+$/.exec(coreJsData && coreJsData.keys && coreJsData.keys.IE_PROTO || "");
        return uid ? "Symbol(src)_1." + uid : "";
      }();
      var nativeObjectToString = objectProto.toString;
      var objectCtorString = funcToString.call(Object);
      var reIsNative = RegExp("^" + funcToString.call(hasOwnProperty).replace(reRegExpChar, "\\$&").replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g, "$1.*?") + "$");
      var Buffer2 = moduleExports ? root.Buffer : void 0;
      var Symbol2 = root.Symbol;
      var Uint8Array2 = root.Uint8Array;
      var allocUnsafe = Buffer2 ? Buffer2.allocUnsafe : void 0;
      var getPrototype = overArg(Object.getPrototypeOf, Object);
      var objectCreate = Object.create;
      var propertyIsEnumerable = objectProto.propertyIsEnumerable;
      var splice = arrayProto.splice;
      var symToStringTag = Symbol2 ? Symbol2.toStringTag : void 0;
      var defineProperty = function() {
        try {
          var func = getNative(Object, "defineProperty");
          func({}, "", {});
          return func;
        } catch (e2) {
        }
      }();
      var nativeIsBuffer = Buffer2 ? Buffer2.isBuffer : void 0;
      var nativeMax = Math.max;
      var nativeNow = Date.now;
      var Map = getNative(root, "Map");
      var nativeCreate = getNative(Object, "create");
      var baseCreate = function() {
        function object() {
        }
        return function(proto) {
          if (!isObject(proto)) {
            return {};
          }
          if (objectCreate) {
            return objectCreate(proto);
          }
          object.prototype = proto;
          var result = new object();
          object.prototype = void 0;
          return result;
        };
      }();
      function Hash(entries) {
        var index = -1, length = entries == null ? 0 : entries.length;
        this.clear();
        while (++index < length) {
          var entry = entries[index];
          this.set(entry[0], entry[1]);
        }
      }
      function hashClear() {
        this.__data__ = nativeCreate ? nativeCreate(null) : {};
        this.size = 0;
      }
      function hashDelete(key) {
        var result = this.has(key) && delete this.__data__[key];
        this.size -= result ? 1 : 0;
        return result;
      }
      function hashGet(key) {
        var data = this.__data__;
        if (nativeCreate) {
          var result = data[key];
          return result === HASH_UNDEFINED ? void 0 : result;
        }
        return hasOwnProperty.call(data, key) ? data[key] : void 0;
      }
      function hashHas(key) {
        var data = this.__data__;
        return nativeCreate ? data[key] !== void 0 : hasOwnProperty.call(data, key);
      }
      function hashSet(key, value) {
        var data = this.__data__;
        this.size += this.has(key) ? 0 : 1;
        data[key] = nativeCreate && value === void 0 ? HASH_UNDEFINED : value;
        return this;
      }
      Hash.prototype.clear = hashClear;
      Hash.prototype["delete"] = hashDelete;
      Hash.prototype.get = hashGet;
      Hash.prototype.has = hashHas;
      Hash.prototype.set = hashSet;
      function ListCache(entries) {
        var index = -1, length = entries == null ? 0 : entries.length;
        this.clear();
        while (++index < length) {
          var entry = entries[index];
          this.set(entry[0], entry[1]);
        }
      }
      function listCacheClear() {
        this.__data__ = [];
        this.size = 0;
      }
      function listCacheDelete(key) {
        var data = this.__data__, index = assocIndexOf(data, key);
        if (index < 0) {
          return false;
        }
        var lastIndex = data.length - 1;
        if (index == lastIndex) {
          data.pop();
        } else {
          splice.call(data, index, 1);
        }
        --this.size;
        return true;
      }
      function listCacheGet(key) {
        var data = this.__data__, index = assocIndexOf(data, key);
        return index < 0 ? void 0 : data[index][1];
      }
      function listCacheHas(key) {
        return assocIndexOf(this.__data__, key) > -1;
      }
      function listCacheSet(key, value) {
        var data = this.__data__, index = assocIndexOf(data, key);
        if (index < 0) {
          ++this.size;
          data.push([key, value]);
        } else {
          data[index][1] = value;
        }
        return this;
      }
      ListCache.prototype.clear = listCacheClear;
      ListCache.prototype["delete"] = listCacheDelete;
      ListCache.prototype.get = listCacheGet;
      ListCache.prototype.has = listCacheHas;
      ListCache.prototype.set = listCacheSet;
      function MapCache(entries) {
        var index = -1, length = entries == null ? 0 : entries.length;
        this.clear();
        while (++index < length) {
          var entry = entries[index];
          this.set(entry[0], entry[1]);
        }
      }
      function mapCacheClear() {
        this.size = 0;
        this.__data__ = {
          "hash": new Hash(),
          "map": new (Map || ListCache)(),
          "string": new Hash()
        };
      }
      function mapCacheDelete(key) {
        var result = getMapData(this, key)["delete"](key);
        this.size -= result ? 1 : 0;
        return result;
      }
      function mapCacheGet(key) {
        return getMapData(this, key).get(key);
      }
      function mapCacheHas(key) {
        return getMapData(this, key).has(key);
      }
      function mapCacheSet(key, value) {
        var data = getMapData(this, key), size = data.size;
        data.set(key, value);
        this.size += data.size == size ? 0 : 1;
        return this;
      }
      MapCache.prototype.clear = mapCacheClear;
      MapCache.prototype["delete"] = mapCacheDelete;
      MapCache.prototype.get = mapCacheGet;
      MapCache.prototype.has = mapCacheHas;
      MapCache.prototype.set = mapCacheSet;
      function Stack(entries) {
        var data = this.__data__ = new ListCache(entries);
        this.size = data.size;
      }
      function stackClear() {
        this.__data__ = new ListCache();
        this.size = 0;
      }
      function stackDelete(key) {
        var data = this.__data__, result = data["delete"](key);
        this.size = data.size;
        return result;
      }
      function stackGet(key) {
        return this.__data__.get(key);
      }
      function stackHas(key) {
        return this.__data__.has(key);
      }
      function stackSet(key, value) {
        var data = this.__data__;
        if (data instanceof ListCache) {
          var pairs = data.__data__;
          if (!Map || pairs.length < LARGE_ARRAY_SIZE - 1) {
            pairs.push([key, value]);
            this.size = ++data.size;
            return this;
          }
          data = this.__data__ = new MapCache(pairs);
        }
        data.set(key, value);
        this.size = data.size;
        return this;
      }
      Stack.prototype.clear = stackClear;
      Stack.prototype["delete"] = stackDelete;
      Stack.prototype.get = stackGet;
      Stack.prototype.has = stackHas;
      Stack.prototype.set = stackSet;
      function arrayLikeKeys(value, inherited) {
        var isArr = isArray(value), isArg = !isArr && isArguments(value), isBuff = !isArr && !isArg && isBuffer(value), isType = !isArr && !isArg && !isBuff && isTypedArray(value), skipIndexes = isArr || isArg || isBuff || isType, result = skipIndexes ? baseTimes(value.length, String) : [], length = result.length;
        for (var key in value) {
          if ((inherited || hasOwnProperty.call(value, key)) && !(skipIndexes && (key == "length" || isBuff && (key == "offset" || key == "parent") || isType && (key == "buffer" || key == "byteLength" || key == "byteOffset") || isIndex(key, length)))) {
            result.push(key);
          }
        }
        return result;
      }
      function assignMergeValue(object, key, value) {
        if (value !== void 0 && !eq(object[key], value) || value === void 0 && !(key in object)) {
          baseAssignValue(object, key, value);
        }
      }
      function assignValue(object, key, value) {
        var objValue = object[key];
        if (!(hasOwnProperty.call(object, key) && eq(objValue, value)) || value === void 0 && !(key in object)) {
          baseAssignValue(object, key, value);
        }
      }
      function assocIndexOf(array, key) {
        var length = array.length;
        while (length--) {
          if (eq(array[length][0], key)) {
            return length;
          }
        }
        return -1;
      }
      function baseAssignValue(object, key, value) {
        if (key == "__proto__" && defineProperty) {
          defineProperty(object, key, {
            "configurable": true,
            "enumerable": true,
            "value": value,
            "writable": true
          });
        } else {
          object[key] = value;
        }
      }
      var baseFor = createBaseFor();
      function baseGetTag(value) {
        if (value == null) {
          return value === void 0 ? undefinedTag : nullTag;
        }
        return symToStringTag && symToStringTag in Object(value) ? getRawTag(value) : objectToString(value);
      }
      function baseIsArguments(value) {
        return isObjectLike(value) && baseGetTag(value) == argsTag;
      }
      function baseIsNative(value) {
        if (!isObject(value) || isMasked(value)) {
          return false;
        }
        var pattern = isFunction(value) ? reIsNative : reIsHostCtor;
        return pattern.test(toSource(value));
      }
      function baseIsTypedArray(value) {
        return isObjectLike(value) && isLength(value.length) && !!typedArrayTags[baseGetTag(value)];
      }
      function baseKeysIn(object) {
        if (!isObject(object)) {
          return nativeKeysIn(object);
        }
        var isProto = isPrototype(object), result = [];
        for (var key in object) {
          if (!(key == "constructor" && (isProto || !hasOwnProperty.call(object, key)))) {
            result.push(key);
          }
        }
        return result;
      }
      function baseMerge(object, source, srcIndex, customizer, stack) {
        if (object === source) {
          return;
        }
        baseFor(source, function(srcValue, key) {
          stack || (stack = new Stack());
          if (isObject(srcValue)) {
            baseMergeDeep(object, source, key, srcIndex, baseMerge, customizer, stack);
          } else {
            var newValue = customizer ? customizer(safeGet(object, key), srcValue, key + "", object, source, stack) : void 0;
            if (newValue === void 0) {
              newValue = srcValue;
            }
            assignMergeValue(object, key, newValue);
          }
        }, keysIn);
      }
      function baseMergeDeep(object, source, key, srcIndex, mergeFunc, customizer, stack) {
        var objValue = safeGet(object, key), srcValue = safeGet(source, key), stacked = stack.get(srcValue);
        if (stacked) {
          assignMergeValue(object, key, stacked);
          return;
        }
        var newValue = customizer ? customizer(objValue, srcValue, key + "", object, source, stack) : void 0;
        var isCommon = newValue === void 0;
        if (isCommon) {
          var isArr = isArray(srcValue), isBuff = !isArr && isBuffer(srcValue), isTyped = !isArr && !isBuff && isTypedArray(srcValue);
          newValue = srcValue;
          if (isArr || isBuff || isTyped) {
            if (isArray(objValue)) {
              newValue = objValue;
            } else if (isArrayLikeObject(objValue)) {
              newValue = copyArray(objValue);
            } else if (isBuff) {
              isCommon = false;
              newValue = cloneBuffer(srcValue, true);
            } else if (isTyped) {
              isCommon = false;
              newValue = cloneTypedArray(srcValue, true);
            } else {
              newValue = [];
            }
          } else if (isPlainObject(srcValue) || isArguments(srcValue)) {
            newValue = objValue;
            if (isArguments(objValue)) {
              newValue = toPlainObject(objValue);
            } else if (!isObject(objValue) || isFunction(objValue)) {
              newValue = initCloneObject(srcValue);
            }
          } else {
            isCommon = false;
          }
        }
        if (isCommon) {
          stack.set(srcValue, newValue);
          mergeFunc(newValue, srcValue, srcIndex, customizer, stack);
          stack["delete"](srcValue);
        }
        assignMergeValue(object, key, newValue);
      }
      function baseRest(func, start) {
        return setToString(overRest(func, start, identity), func + "");
      }
      var baseSetToString = !defineProperty ? identity : function(func, string) {
        return defineProperty(func, "toString", {
          "configurable": true,
          "enumerable": false,
          "value": constant(string),
          "writable": true
        });
      };
      function cloneBuffer(buffer, isDeep) {
        if (isDeep) {
          return buffer.slice();
        }
        var length = buffer.length, result = allocUnsafe ? allocUnsafe(length) : new buffer.constructor(length);
        buffer.copy(result);
        return result;
      }
      function cloneArrayBuffer(arrayBuffer) {
        var result = new arrayBuffer.constructor(arrayBuffer.byteLength);
        new Uint8Array2(result).set(new Uint8Array2(arrayBuffer));
        return result;
      }
      function cloneTypedArray(typedArray, isDeep) {
        var buffer = isDeep ? cloneArrayBuffer(typedArray.buffer) : typedArray.buffer;
        return new typedArray.constructor(buffer, typedArray.byteOffset, typedArray.length);
      }
      function copyArray(source, array) {
        var index = -1, length = source.length;
        array || (array = Array(length));
        while (++index < length) {
          array[index] = source[index];
        }
        return array;
      }
      function copyObject(source, props, object, customizer) {
        var isNew = !object;
        object || (object = {});
        var index = -1, length = props.length;
        while (++index < length) {
          var key = props[index];
          var newValue = customizer ? customizer(object[key], source[key], key, object, source) : void 0;
          if (newValue === void 0) {
            newValue = source[key];
          }
          if (isNew) {
            baseAssignValue(object, key, newValue);
          } else {
            assignValue(object, key, newValue);
          }
        }
        return object;
      }
      function createAssigner(assigner) {
        return baseRest(function(object, sources) {
          var index = -1, length = sources.length, customizer = length > 1 ? sources[length - 1] : void 0, guard = length > 2 ? sources[2] : void 0;
          customizer = assigner.length > 3 && typeof customizer == "function" ? (length--, customizer) : void 0;
          if (guard && isIterateeCall(sources[0], sources[1], guard)) {
            customizer = length < 3 ? void 0 : customizer;
            length = 1;
          }
          object = Object(object);
          while (++index < length) {
            var source = sources[index];
            if (source) {
              assigner(object, source, index, customizer);
            }
          }
          return object;
        });
      }
      function createBaseFor(fromRight) {
        return function(object, iteratee, keysFunc) {
          var index = -1, iterable = Object(object), props = keysFunc(object), length = props.length;
          while (length--) {
            var key = props[fromRight ? length : ++index];
            if (iteratee(iterable[key], key, iterable) === false) {
              break;
            }
          }
          return object;
        };
      }
      function getMapData(map, key) {
        var data = map.__data__;
        return isKeyable(key) ? data[typeof key == "string" ? "string" : "hash"] : data.map;
      }
      function getNative(object, key) {
        var value = getValue(object, key);
        return baseIsNative(value) ? value : void 0;
      }
      function getRawTag(value) {
        var isOwn = hasOwnProperty.call(value, symToStringTag), tag = value[symToStringTag];
        try {
          value[symToStringTag] = void 0;
          var unmasked = true;
        } catch (e2) {
        }
        var result = nativeObjectToString.call(value);
        if (unmasked) {
          if (isOwn) {
            value[symToStringTag] = tag;
          } else {
            delete value[symToStringTag];
          }
        }
        return result;
      }
      function initCloneObject(object) {
        return typeof object.constructor == "function" && !isPrototype(object) ? baseCreate(getPrototype(object)) : {};
      }
      function isIndex(value, length) {
        var type = typeof value;
        length = length == null ? MAX_SAFE_INTEGER : length;
        return !!length && (type == "number" || type != "symbol" && reIsUint.test(value)) && (value > -1 && value % 1 == 0 && value < length);
      }
      function isIterateeCall(value, index, object) {
        if (!isObject(object)) {
          return false;
        }
        var type = typeof index;
        if (type == "number" ? isArrayLike(object) && isIndex(index, object.length) : type == "string" && index in object) {
          return eq(object[index], value);
        }
        return false;
      }
      function isKeyable(value) {
        var type = typeof value;
        return type == "string" || type == "number" || type == "symbol" || type == "boolean" ? value !== "__proto__" : value === null;
      }
      function isMasked(func) {
        return !!maskSrcKey && maskSrcKey in func;
      }
      function isPrototype(value) {
        var Ctor = value && value.constructor, proto = typeof Ctor == "function" && Ctor.prototype || objectProto;
        return value === proto;
      }
      function nativeKeysIn(object) {
        var result = [];
        if (object != null) {
          for (var key in Object(object)) {
            result.push(key);
          }
        }
        return result;
      }
      function objectToString(value) {
        return nativeObjectToString.call(value);
      }
      function overRest(func, start, transform) {
        start = nativeMax(start === void 0 ? func.length - 1 : start, 0);
        return function() {
          var args = arguments, index = -1, length = nativeMax(args.length - start, 0), array = Array(length);
          while (++index < length) {
            array[index] = args[start + index];
          }
          index = -1;
          var otherArgs = Array(start + 1);
          while (++index < start) {
            otherArgs[index] = args[index];
          }
          otherArgs[start] = transform(array);
          return apply(func, this, otherArgs);
        };
      }
      function safeGet(object, key) {
        if (key === "constructor" && typeof object[key] === "function") {
          return;
        }
        if (key == "__proto__") {
          return;
        }
        return object[key];
      }
      var setToString = shortOut(baseSetToString);
      function shortOut(func) {
        var count = 0, lastCalled = 0;
        return function() {
          var stamp = nativeNow(), remaining = HOT_SPAN - (stamp - lastCalled);
          lastCalled = stamp;
          if (remaining > 0) {
            if (++count >= HOT_COUNT) {
              return arguments[0];
            }
          } else {
            count = 0;
          }
          return func.apply(void 0, arguments);
        };
      }
      function toSource(func) {
        if (func != null) {
          try {
            return funcToString.call(func);
          } catch (e2) {
          }
          try {
            return func + "";
          } catch (e2) {
          }
        }
        return "";
      }
      function eq(value, other) {
        return value === other || value !== value && other !== other;
      }
      var isArguments = baseIsArguments(function() {
        return arguments;
      }()) ? baseIsArguments : function(value) {
        return isObjectLike(value) && hasOwnProperty.call(value, "callee") && !propertyIsEnumerable.call(value, "callee");
      };
      var isArray = Array.isArray;
      function isArrayLike(value) {
        return value != null && isLength(value.length) && !isFunction(value);
      }
      function isArrayLikeObject(value) {
        return isObjectLike(value) && isArrayLike(value);
      }
      var isBuffer = nativeIsBuffer || stubFalse;
      function isFunction(value) {
        if (!isObject(value)) {
          return false;
        }
        var tag = baseGetTag(value);
        return tag == funcTag || tag == genTag || tag == asyncTag || tag == proxyTag;
      }
      function isLength(value) {
        return typeof value == "number" && value > -1 && value % 1 == 0 && value <= MAX_SAFE_INTEGER;
      }
      function isObject(value) {
        var type = typeof value;
        return value != null && (type == "object" || type == "function");
      }
      function isObjectLike(value) {
        return value != null && typeof value == "object";
      }
      function isPlainObject(value) {
        if (!isObjectLike(value) || baseGetTag(value) != objectTag) {
          return false;
        }
        var proto = getPrototype(value);
        if (proto === null) {
          return true;
        }
        var Ctor = hasOwnProperty.call(proto, "constructor") && proto.constructor;
        return typeof Ctor == "function" && Ctor instanceof Ctor && funcToString.call(Ctor) == objectCtorString;
      }
      var isTypedArray = nodeIsTypedArray ? baseUnary(nodeIsTypedArray) : baseIsTypedArray;
      function toPlainObject(value) {
        return copyObject(value, keysIn(value));
      }
      function keysIn(object) {
        return isArrayLike(object) ? arrayLikeKeys(object, true) : baseKeysIn(object);
      }
      var merge2 = createAssigner(function(object, source, srcIndex) {
        baseMerge(object, source, srcIndex);
      });
      function constant(value) {
        return function() {
          return value;
        };
      }
      function identity(value) {
        return value;
      }
      function stubFalse() {
        return false;
      }
      module.exports = merge2;
    }
  });

  // src/polite-pop.js
  var import_lodash = __toESM(require_lodash());

  // src/html/modal.js
  function html({ useLocalUrls, staticRenderMode, modalHtml, modalSubscribeButtonText, modalShowNameField }) {
    return `<div class="polite-pop polite-pop__modal ${modalShowNameField ? "" : "polite-pop__modal--no-name-field"} ${staticRenderMode ? "polite-pop--static-render-mode" : ""}" id="polite-modal" aria-hidden="true">
  <div class="polite-pop__modal-overlay" tabindex="-1" data-micromodal-close>
    <div class="polite-pop__modal-container" role="dialog" aria-modal="true">
      <div class="polite-pop__modal-hedgie">
        <img src="${useLocalUrls ? "/polite-pop-v1.5.0/images/hedgie/hug.png" : "https://cdn.politepop.com/polite-pop-v1.5.0/images/hedgie/hug.png"}">
      </div>
      <div class="polite-pop__modal-content">
        <button class="polite-pop__modal-close" aria-label="Close modal" data-micromodal-close></button>
        <div class="polite-pop__modal-text">
          ${modalHtml}
        </div>
        <form class="polite-pop__modal-form">
          <div class="polite-pop__modal-inputs">
            ${modalShowNameField ? `<div class="polite-pop__modal-input-container polite-pop__modal-input-container--name">
              <input id="polite-pop--first-name" class="polite-pop__modal-input" type="text" placeholder="First name" spellcheck="false" required>
              <label for="polite-pop--first-name" class="polite-pop__modal-input-label">First name</label>
            </div>` : ""}
            <div class="polite-pop__modal-input-container polite-pop__modal-input-container--email">
              <input id="polite-pop--email" class="polite-pop__modal-input" type="email" placeholder="${modalShowNameField ? "Email" : "Your Email"}" required>
              <label for="polite-pop--email" class="polite-pop__modal-input-label">${modalShowNameField ? "Email" : "Your Email"}</label>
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

  // src/html/main-pop.js
  function html2({ useLocalUrls, staticRenderMode, politePopHtml, politePopYesText, politePopNoText, politePopYesLink }) {
    return `<div class="polite-pop polite-pop__pop polite-pop__pop--desktop polite-pop__pop--main  ${staticRenderMode ? "polite-pop--static-render-mode" : ""}">
  <div class="show-if-hedgie-enabled polite-pop__pop-hedgie-row">
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--i-be-rolling"
      src="${useLocalUrls ? "/polite-pop-v1.5.0/images/hedgie/i-be-rolling.png" : "https://cdn.politepop.com/polite-pop-v1.5.0/images/hedgie/i-be-rolling.png"}"
    />
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--hey-whats-that"
      src="${useLocalUrls ? "/polite-pop-v1.5.0/images/hedgie/hey-whats-that.png" : "https://cdn.politepop.com/polite-pop-v1.5.0/images/hedgie/hey-whats-that.png"}"
    />
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--hi-there-waving-up"
      src="${useLocalUrls ? "/polite-pop-v1.5.0/images/hedgie/hi-there-waving-up.png" : "https://cdn.politepop.com/polite-pop-v1.5.0/images/hedgie/hi-there-waving-up.png"}"
    />
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--hi-there-waving-down"
      src="${useLocalUrls ? "/polite-pop-v1.5.0/images/hedgie/hi-there-waving-down.png" : "https://cdn.politepop.com/polite-pop-v1.5.0/images/hedgie/hi-there-waving-down.png"}"
    />
  </div>
  <div class="polite-pop__pop-bubble">
    <div class="polite-pop__pop-bubble-text">${politePopHtml}</div>
    <div class="polite-pop__pop-bubble-buttons">
      ${politePopYesLink ? `<a
        href="${politePopYesLink}"
        target="_blank"
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--sure"
      >${politePopYesText}</a>` : `<button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--sure"
      >${politePopYesText}</button>`}
      <button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--nope"
      >${politePopNoText}</button>
    </div>
  </div>
</div>`;
  }

  // src/html/main-pop--mobile.js
  function html3({ useLocalUrls, staticRenderMode, mobilePolitePopHtml, politePopHtml, politePopYesText, politePopNoText, politePopYesLink }) {
    let contentHTML = mobilePolitePopHtml || politePopHtml;
    return `<div class="polite-pop polite-pop__pop polite-pop__pop--mobile polite-pop__pop--main  ${staticRenderMode ? "polite-pop--static-render-mode" : ""}">
  <div class="polite-pop__pop-bubble">
    <div class="show-if-hedgie-enabled polite-pop__pop-bubble-image-container">
      <img
        class="polite-pop__pop-bubble-image"
        src="${useLocalUrls ? "/polite-pop-v1.5.0/images/hedgie/hi-there-waving-up.png" : "https://cdn.politepop.com/polite-pop-v1.5.0/images/hedgie/hi-there-waving-up.png"}"
      />
    </div>
    <div class="polite-pop__pop-bubble-content">
      <div class="polite-pop__pop-bubble-text">${contentHTML}</div>
      <div class="polite-pop__pop-bubble-buttons">
        ${politePopYesLink ? `<a
          href="${politePopYesLink}"
          target="_blank"
          class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--sure"
        >${politePopYesText}</a>` : `<button
          class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--sure"
        >${politePopYesText}</button>`}
        <button
          class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--nope"
        >${politePopNoText}</button>
      </div>
    </div>
    <button class="polite-pop__pop-bubble-close-button"></button>
  </div>
</div>`;
  }

  // src/html/exit-intent-pop.js
  function html4({ useLocalUrls, staticRenderMode, exitIntentPopHtml, exitIntentPopYesText, exitIntentPopNoText, exitIntentPopYesLink }) {
    return `<div class="polite-pop polite-pop__pop polite-pop__pop--desktop polite-pop__pop--exit-intent polite-pop__pop--right ${staticRenderMode ? "polite-pop--static-render-mode" : ""}">
  <div class="show-if-hedgie-enabled polite-pop__pop-hedgie-row">
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--plz-wait"
      src="${useLocalUrls ? "/polite-pop-v1.5.0/images/hedgie/plz-wait-left-handed.png" : "https://cdn.politepop.com/polite-pop-v1.5.0/images/hedgie/plz-wait-left-handed.png"}"
    />
    <img
      class="polite-pop__pop-hedgie polite-pop__pop-hedgie--got-bored"
      src="${useLocalUrls ? "/polite-pop-v1.5.0/images/hedgie/got-bored-left-handed.png" : "https://cdn.politepop.com/polite-pop-v1.5.0/images/hedgie/got-bored-left-handed.png"}"
    />
  </div>
  <div class="polite-pop__pop-bubble">
    <div class="polite-pop__pop-bubble-text">${exitIntentPopHtml}</div>
    <div class="polite-pop__pop-bubble-buttons">
      ${exitIntentPopYesLink ? `<a
        href="${exitIntentPopYesLink}"
        target="_blank"
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--sure"
      >${exitIntentPopYesText}</a>` : `<button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--sure"
      >${exitIntentPopYesText}</button>`}
      <button
        class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--nope"
      >${exitIntentPopNoText}</button>
    </div>
  </div>
</div>`;
  }

  // src/html/exit-intent-pop--mobile.js
  function html5({ useLocalUrls, staticRenderMode, mobileExitIntentPopHtml, exitIntentPopHtml, politePopYesText, politePopNoText, politePopYesLink }) {
    let contentHTML = mobileExitIntentPopHtml || exitIntentPopHtml;
    return `<div class="polite-pop polite-pop__pop polite-pop__pop--mobile polite-pop__pop--exit-intent  ${staticRenderMode ? "polite-pop--static-render-mode" : ""}">
  <div class="polite-pop__pop-bubble">
    <div class="show-if-hedgie-enabled polite-pop__pop-bubble-image-container">
      <img
        class="polite-pop__pop-bubble-image"
        src="${useLocalUrls ? "/polite-pop-v1.5.0/images/hedgie/hi-there-waving-up.png" : "https://cdn.politepop.com/polite-pop-v1.5.0/images/hedgie/hi-there-waving-up.png"}"
      />
    </div>
    <div class="polite-pop__pop-bubble-content">
      <div class="polite-pop__pop-bubble-text">${contentHTML}</div>
      <div class="polite-pop__pop-bubble-buttons">
        ${politePopYesLink ? `<a
          href="${politePopYesLink}"
          target="_blank"
          class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--sure"
        >${politePopYesText}</a>` : `<button
          class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--sure"
        >${politePopYesText}</button>`}
        <button
          class="polite-pop__pop-bubble-button polite-pop__pop-bubble-button--nope"
        >${politePopNoText}</button>
      </div>
    </div>
    <button class="polite-pop__pop-bubble-close-button"></button>
  </div>
</div>`;
  }

  // src/global-variables.js
  var globalVariables = {
    scrollRequirementMet: false,
    timingRequirementMet: false,
    exitIntentScrollRequirementMet: false,
    exitIntentTimingRequirementMet: false,
    wasMainPopPopped: false,
    wasExitIntentPopPopped: false,
    scrollDistanceInPixelsRequirementMet: false,
    isMobile: false,
    validCharacters: ["hedgehog"],
    eventCallbacks: {}
  };
  var global_variables_default = globalVariables;

  // src/utils/set-styles.js
  var previousStylesString = "";
  function setStyles({ styles }) {
    let stylesString = "";
    Object.entries(styles).forEach(([optionName, value]) => {
      let propName = "--polite-pop-" + dashCase(optionName);
      stylesString += propName + ": " + value + ";";
    });
    if (stylesString !== previousStylesString) {
      let stylesElem = document.querySelector(".polite-pop--css-variables");
      let htmlString = ":root {" + stylesString + "}";
      if (stylesElem) {
        stylesElem.innerHTML = htmlString;
      } else {
        document.head.insertAdjacentHTML("beforeend", "<style class='polite-pop--css-variables'>" + htmlString + "</style>");
      }
    }
    previousStylesString = stylesString;
  }
  function dashCase(camelCaseText) {
    return camelCaseText.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
  }

  // src/utils/dom-ready.js
  function domReady(callback) {
    if (document.readyState !== "loading") {
      callback();
    } else {
      document.addEventListener("DOMContentLoaded", callback);
    }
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
  z-index: 999999;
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
    let defaultOptions2 = {
      slideInFromTop: true,
      backgroundColor: "#4f46e5",
      textColor: "#fff",
      customCss: "border: 3px solid #fff; border-radius: 8px; font-family: -apple-system, BlinkMacSystemFont, avenir next, avenir, segoe ui, helvetica neue, helvetica, Ubuntu, roboto, noto, arial, sans-serif;"
    };
    i(msg, Object.assign(defaultOptions2, options));
  }

  // src/utils/reset.js
  function reset() {
    localStorage.removeItem("POLITE_POP_LAST_SEEN_DATE");
    window.location.reload();
  }

  // src/utils/event-callbacks.js
  function getEventCallbackCreator(name) {
    if (!global_variables_default["eventCallbacks"][name]) {
      global_variables_default["eventCallbacks"][name] = [];
    }
    return function(fn) {
      global_variables_default["eventCallbacks"][name].push(fn);
    };
  }
  function onEvent(name, fn) {
    let callbackCreator = getEventCallbackCreator(name);
    callbackCreator(fn);
  }
  function callEventCallbacks(name, args) {
    setTimeout(() => {
      let callbacksArray = global_variables_default["eventCallbacks"][name];
      if (callbacksArray) {
        callbacksArray.forEach((fn) => fn(args));
      }
    });
  }

  // src/utils/async-assets.js
  function loadAssets({ links, debug }) {
    return Promise.all(links.map((link) => loadAsset({ link, debug })));
  }
  function loadAsset({ link, debug }) {
    if (link.endsWith(".js")) {
      return loadScript({ link, debug });
    } else if (link.endsWith(".css")) {
      return loadStylesheet({ link, debug });
    } else {
      if (debug) {
        console.error("Asset doesn't end with .js or .css:", link);
      }
    }
  }
  function loadStylesheet({ link, debug }) {
    return new Promise((resolve, reject) => {
      let stylesheetElem = document.createElement("link");
      let randomQueryParam = debug ? "?d=" + Date.now() : "";
      stylesheetElem.rel = "stylesheet";
      stylesheetElem.href = link + randomQueryParam;
      document.head.appendChild(stylesheetElem);
      stylesheetElem.addEventListener("load", () => {
        resolve();
      });
    });
  }
  function loadScript({ link, debug }) {
    return new Promise((resolve, reject) => {
      let scriptElem = document.createElement("script");
      let randomQueryParam = debug ? "?d=" + Date.now() : "";
      scriptElem.setAttribute("src", link + randomQueryParam);
      document.head.appendChild(scriptElem);
      scriptElem.addEventListener("load", () => {
        resolve();
      });
    });
  }

  // src/utils/show-hide.js
  var modalOptions = {
    disableScroll: true,
    onShow: (modal) => {
      let modalContainer = modal.querySelector(".polite-pop__modal-container");
      let hedgieElems = modal.querySelectorAll(".polite-pop__modal-hedgie");
      if (modalContainer.scrollHeight > modalContainer.clientHeight) {
        hedgieElems.forEach((hedgie) => hedgie.style.display = "none");
      }
    }
  };
  function showMainPop() {
    if (global_variables_default.isMobile) {
      let mainMobilePopElem = document.querySelector(".polite-pop__pop--mobile.polite-pop__pop--main");
      mainMobilePopElem.classList.add("animate");
    } else {
      let mainPopElem = document.querySelector(".polite-pop__pop--desktop.polite-pop__pop--main");
      mainPopElem.classList.add("animate");
    }
    global_variables_default.wasMainPopPopped = true;
    callEventCallbacks("onPopped");
    localStorage.setItem("POLITE_POP_LAST_SEEN_DATE", Date.now());
  }
  function hideMainPop() {
    let mainPopElems = document.querySelectorAll(".polite-pop__pop--main");
    mainPopElems.forEach((el) => el.classList.remove("animate"));
  }
  function showExitIntentPop() {
    if (global_variables_default.isMobile) {
      let exitIntentMobilePopElem = document.querySelector(".polite-pop__pop--mobile.polite-pop__pop--exit-intent");
      exitIntentMobilePopElem.classList.add("animate");
    } else {
      let exitIntentPopElem = document.querySelector(".polite-pop__pop--desktop.polite-pop__pop--exit-intent");
      exitIntentPopElem.classList.add("animate");
    }
    global_variables_default.wasExitIntentPopPopped = true;
    callEventCallbacks("onPopped");
    localStorage.setItem("POLITE_POP_LAST_SEEN_DATE", Date.now());
  }
  function hideExitIntentPop() {
    let exitIntentPopElems = document.querySelectorAll(".polite-pop__pop--exit-intent");
    exitIntentPopElems.forEach((el) => el.classList.remove("animate"));
  }
  function showModal() {
    MicroModal.show("polite-modal", modalOptions);
  }
  function hideAllPops() {
    hideMainPop();
    hideExitIntentPop();
  }

  // src/utils/secret-dashboard.js
  function watchSecretKeyboardPhrase(callback) {
    let secretPhrase = "/!politepop";
    let secretPhraseIndex = 0;
    document.addEventListener("keydown", (event) => {
      let keyPressed = event.key.toLowerCase();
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

  // src/utils/watch-and-set-is-mobile.js
  function watchAndSetIsMobile({ debug, screenWidthWhereMobileBecomesDesktop }) {
    let desktopViewportMatcher = window.matchMedia(`(min-width: ${screenWidthWhereMobileBecomesDesktop}px)`);
    if (!desktopViewportMatcher.matches) {
      global_variables_default.isMobile = true;
    }
    if (debug) {
      console.log("Mobile viewport:", global_variables_default.isMobile);
    }
    desktopViewportMatcher.addEventListener("change", (event) => {
      if (desktopViewportMatcher.matches) {
        global_variables_default.isMobile = false;
      } else {
        global_variables_default.isMobile = true;
      }
      if (debug) {
        console.log("Mobile viewport:", global_variables_default.isMobile);
      }
    });
  }

  // src/utils/seen-recently.js
  function getSeenRecentlyInfo({ daysToWaitBeforeDisplayingAgain }) {
    let wasSeenRecently = false;
    let timeBeforeCanAppearAgainMs = void 0;
    let hoursBeforeCanAppearAgain = void 0;
    let daysBeforeCanAppearAgain = void 0;
    let politePopLastSeenString = localStorage.getItem("POLITE_POP_LAST_SEEN_DATE");
    if (politePopLastSeenString) {
      let politePopLastSeenMs = parseInt(politePopLastSeenString);
      let dayMs = 864e5;
      let daysToWaitMs = dayMs * daysToWaitBeforeDisplayingAgain;
      let timeSinceLastSeenMs = Date.now() - politePopLastSeenMs;
      wasSeenRecently = timeSinceLastSeenMs < daysToWaitMs;
      if (wasSeenRecently) {
        timeBeforeCanAppearAgainMs = daysToWaitMs - timeSinceLastSeenMs;
        hoursBeforeCanAppearAgain = Math.ceil(timeBeforeCanAppearAgainMs / 36e5);
        daysBeforeCanAppearAgain = Math.ceil(hoursBeforeCanAppearAgain / 24);
      }
    }
    return {
      wasSeenRecently,
      timeBeforeCanAppearAgainMs,
      hoursBeforeCanAppearAgain,
      daysBeforeCanAppearAgain
    };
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

  // src/utils/update-loop.js
  function updateTimingProgress({
    totalActiveSecondsOnPage = 0,
    politePopTimeInSecondsRequired,
    exitIntentPopTimeInSecondsRequired
  }) {
    let timingPercentageProgress = 100;
    if (politePopTimeInSecondsRequired !== 0) {
      timingPercentageProgress = Math.min(1, totalActiveSecondsOnPage / politePopTimeInSecondsRequired) * 100;
    }
    let secondsProgress = Math.round(Math.max(0, politePopTimeInSecondsRequired - totalActiveSecondsOnPage));
    callEventCallbacks("onTimingProgress", {
      percentageNum: timingPercentageProgress,
      text: secondsProgress
    });
    let timingPercentageProgressExitIntent = 100;
    if (exitIntentPopTimeInSecondsRequired !== 0) {
      timingPercentageProgressExitIntent = Math.min(1, totalActiveSecondsOnPage / exitIntentPopTimeInSecondsRequired) * 100;
    }
    callEventCallbacks("onExitIntentTimingProgress", { percentageNum: timingPercentageProgressExitIntent });
    if (timingPercentageProgress === 100) {
      global_variables_default.timingRequirementMet = true;
    }
    if (totalActiveSecondsOnPage >= exitIntentPopTimeInSecondsRequired) {
      global_variables_default.exitIntentTimingRequirementMet = true;
    }
    popMainPopIfRequirementsMet();
  }
  function updateScrollPercentage({
    scrollPercentageRelativeToRequirement = 0,
    scrollPercentageRelativeToExitIntentRequirement = 0,
    currentScrollPercentageRounded = 0,
    politePopScrollPercentageRequired,
    exitIntentPopScrollPercentageRequired,
    minScrollDistanceInPixelsRequired
  }) {
    callEventCallbacks("onScrollProgress", {
      percentageNum: scrollPercentageRelativeToRequirement,
      text: currentScrollPercentageRounded
    });
    callEventCallbacks("onExitIntentScrollProgress", { percentageNum: scrollPercentageRelativeToExitIntentRequirement });
    let isScrollDistanceInPixelsRequirementMet = window.scrollY >= minScrollDistanceInPixelsRequired;
    if (isScrollDistanceInPixelsRequirementMet && !global_variables_default.scrollDistanceInPixelsRequirementMet) {
      global_variables_default.scrollDistanceInPixelsRequirementMet = true;
      callEventCallbacks("onScrollDistanceInPixelsRequirementMet");
    }
    let isMainScrollRequirementMet = currentScrollPercentageRounded >= politePopScrollPercentageRequired;
    if (isMainScrollRequirementMet && global_variables_default.scrollDistanceInPixelsRequirementMet) {
      global_variables_default.scrollRequirementMet = true;
    } else if (!global_variables_default.timingRequirementMet) {
      global_variables_default.scrollRequirementMet = false;
    }
    let isExitIntentScrollRequirementMet = currentScrollPercentageRounded >= exitIntentPopScrollPercentageRequired;
    if (isExitIntentScrollRequirementMet && global_variables_default.scrollDistanceInPixelsRequirementMet) {
      global_variables_default.exitIntentScrollRequirementMet = true;
    } else if (!global_variables_default.exitIntentTimingRequirementMet) {
      global_variables_default.exitIntentScrollRequirementMet = false;
    }
    popMainPopIfRequirementsMet();
  }
  function popMainPopIfRequirementsMet() {
    if (global_variables_default.wasMainPopPopped || global_variables_default.wasExitIntentPopPopped) {
      return;
    }
    if (global_variables_default.scrollRequirementMet && global_variables_default.timingRequirementMet) {
      showMainPop();
    } else if (global_variables_default.exitIntentTimingRequirementMet && global_variables_default.exitIntentScrollRequirementMet) {
      callEventCallbacks("onExitIntentRequirementsMet");
    }
  }

  // src/core/watch-timing.js
  function init({
    politePopTimeInSecondsRequired,
    exitIntentPopTimeInSecondsRequired
  }) {
    let isPageActive = true;
    let lastPageActiveTime = new Date().getTime();
    let totalActiveSecondsOnPage = 0;
    let updateTimingIntervalTimer = setInterval(function() {
      if (isPageActive) {
        if (lastPageActiveTime) {
          let secondsSincePageLastActive = (new Date().getTime() - lastPageActiveTime) / 1e3;
          totalActiveSecondsOnPage += secondsSincePageLastActive;
          updateTimingProgress({
            totalActiveSecondsOnPage,
            politePopTimeInSecondsRequired,
            exitIntentPopTimeInSecondsRequired
          });
        }
        lastPageActiveTime = new Date().getTime();
      } else {
        lastPageActiveTime = null;
      }
      if (global_variables_default.timingRequirementMet) {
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

  // src/utils/exit-intent.js
  function exit_intent_default(exitIntentCallback) {
    function onMouseOut(event) {
      let mouseNearTopOfPage = event.clientY < 20;
      let mouseDidntEnterAnotherElement = event.relatedTarget === null;
      let mouseEventIsNotInsideAnInputElement = event.target.nodeName.toLowerCase() !== "select" && event.target.nodeName.toLowerCase() !== "input";
      if (mouseNearTopOfPage && mouseDidntEnterAnotherElement && mouseEventIsNotInsideAnInputElement) {
        if (!global_variables_default.isMobile && exitIntentCallback) {
          exitIntentCallback();
        }
      }
    }
    document.addEventListener("mouseout", onMouseOut);
    let previousScrollY = 0;
    function trackScroll() {
      let newScrollY = window.scrollY;
      let isFastScrollUp = previousScrollY - newScrollY > 100;
      if (global_variables_default.isMobile && isFastScrollUp) {
        exitIntentCallback();
      }
      previousScrollY = newScrollY;
    }
    let trackScrollThrottled = throttle(trackScroll, 300);
    document.addEventListener("scroll", trackScrollThrottled);
  }

  // src/core/watch-pop-events.js
  function init2({ politePopYesLink, exitIntentPopYesLink }) {
    document.addEventListener("click", (event) => {
      let clickedSureElem = event.target.closest(".polite-pop__pop-bubble-button--sure");
      let clickedNopeElem = event.target.closest(".polite-pop__pop-bubble-button--nope");
      let clickedCloseElem = event.target.closest(".polite-pop__pop-bubble-close-button");
      if (clickedSureElem || clickedNopeElem || clickedCloseElem) {
        hideAllPops();
      }
      if (clickedSureElem && clickedSureElem.nodeName !== "A") {
        showModal();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        hideAllPops();
      }
    });
    window.addEventListener("storage", (e2) => {
      if (e2.key === "POLITE_POP_LAST_SEEN_DATE" && window.PolitePop) {
        global_variables_default.wasMainPopPopped = true;
        global_variables_default.wasExitIntentPopPopped = true;
      }
    });
    exit_intent_default(() => {
      if (global_variables_default.wasMainPopPopped || global_variables_default.wasExitIntentPopPopped) {
        return;
      }
      if (global_variables_default.exitIntentTimingRequirementMet && global_variables_default.exitIntentScrollRequirementMet && global_variables_default.scrollDistanceInPixelsRequirementMet) {
        showExitIntentPop();
      }
    });
  }

  // src/core/watch-scroll.js
  function init3({
    politePopScrollPercentageRequired,
    exitIntentPopScrollPercentageRequired,
    minScrollDistanceInPixelsRequired
  }) {
    let getCurrentScrollPercentageThrottled = throttle(function() {
      let currentScrollPercentage = getCurrentScrollPercentage();
      let scrollPercentageRelativeToRequirement = 100;
      if (politePopScrollPercentageRequired !== 0) {
        scrollPercentageRelativeToRequirement = Math.min(100, Math.round(currentScrollPercentage / politePopScrollPercentageRequired * 100));
      }
      let scrollPercentageRelativeToExitIntentRequirement = 100;
      if (exitIntentPopScrollPercentageRequired !== 0) {
        scrollPercentageRelativeToExitIntentRequirement = Math.min(100, Math.round(currentScrollPercentage / exitIntentPopScrollPercentageRequired * 100));
      }
      let currentScrollPercentageRounded = Math.round(currentScrollPercentage);
      updateScrollPercentage({
        politePopScrollPercentageRequired,
        exitIntentPopScrollPercentageRequired,
        minScrollDistanceInPixelsRequired,
        scrollPercentageRelativeToRequirement,
        scrollPercentageRelativeToExitIntentRequirement,
        currentScrollPercentageRounded
      });
      if (global_variables_default.scrollRequirementMet && global_variables_default.timingRequirementMet) {
        window.removeEventListener("scroll", getCurrentScrollPercentageThrottled);
      }
    }, 50);
    window.addEventListener("scroll", getCurrentScrollPercentageThrottled);
    getCurrentScrollPercentageThrottled();
  }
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

  // src/utils/email-platform.js
  var emailPlatforms = [
    {
      urlIncludes: ".convertkit.com/forms",
      subscribeFunction: addSubscriberToConvertKit
    },
    {
      urlIncludes: ".list-manage.com/subscribe",
      subscribeFunction: addSubscriberToMailChimp
    },
    {
      urlIncludes: ".mailerlite.com/webforms",
      subscribeFunction: addSubscriberToMailerLite
    },
    {
      urlIncludes: "sendfox.com/form",
      subscribeFunction: addSubscriberToSendFox
    },
    {
      urlIncludes: "eocampaign1.com/form",
      subscribeFunction: addSubscriberToEmailOctopus
    }
  ];
  function sendToEmailPlatform({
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
          toastNotification(newEmailSignupErrorMessage, { backgroundColor: "#c41f33" });
          callEventCallbacks("onNewEmailSignup", {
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
    let subscriberData = {};
    if (firstName) {
      subscriberData["first_name"] = firstName;
    }
    if (email) {
      subscriberData["email_address"] = email;
    } else {
      onError({ error: "No email" });
      return;
    }
    fetch(signupFormAction, {
      method: "POST",
      body: JSON.stringify(subscriberData),
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json"
      }
    }).then((res) => res.json()).then((res) => {
      if (res.status === "success") {
        onSuccess(res);
      } else if (res.status === "quarantined") {
        window.open(res.url, "_blank");
      } else {
        onError(res);
      }
    }).catch((err) => {
      onError(err);
    });
  }
  function addSubscriberToSendFox({ firstName, email, signupFormAction, onSuccess, onError }) {
    var formData = new FormData();
    if (firstName) {
      formData.append("first_name", firstName);
    }
    if (email) {
      formData.append("email", email);
    } else {
      onError({ error: "No email" });
      return;
    }
    formData.append("a_password", "");
    fetch(signupFormAction, {
      method: "POST",
      body: formData,
      headers: {
        "X-Requested-With": "XMLHttpRequest"
      }
    }).then((res) => res.json()).then((res) => {
      if (!res.errors) {
        if (res.redirect_url) {
          window.location.href = res.redirect_url;
        } else {
          onSuccess(res);
        }
      } else {
        onError(res);
      }
    }).catch((err) => {
      onError(err);
    });
  }
  function addSubscriberToEmailOctopus({ firstName, email, signupFormAction, onSuccess, onError }) {
    signupFormAction = (signupFormAction || "").replace(/\.js$/, "");
    let data = "";
    if (email) {
      data += `field_0=${encodeURIComponent(email)}`;
    } else {
      onError({ error: "No email" });
      return;
    }
    if (firstName) {
      data += `&field_1=${encodeURIComponent(firstName)}`;
    }
    fetch(signupFormAction, {
      method: "POST",
      body: data,
      headers: {
        "content-type": "application/x-www-form-urlencoded"
      }
    }).then((res) => res.json()).then((res) => {
      if (res.success) {
        onSuccess(res);
      } else {
        onError(res);
      }
    }).catch((err) => {
      onError(err);
    });
  }
  function addSubscriberToMailChimp({ firstName, email, signupFormAction, onSuccess, onError }) {
    let url = (signupFormAction || "").replace("/post?", "/post-json?");
    if (firstName) {
      url += `&FNAME=${encodeURIComponent(firstName)}`;
    }
    if (email) {
      url += `&EMAIL=${encodeURIComponent(email)}`;
    } else {
      onError({ error: "No email" });
      return;
    }
    jsonp(url, "c", (res) => {
      if (res.result === "success") {
        onSuccess(res);
      } else {
        onError(res);
      }
    });
  }
  function addSubscriberToMailerLite({ firstName, email, signupFormAction, onSuccess, onError }) {
    let url = "https://static.mailerlite.com/webforms/submit/a1p0p0?&fields%5Bemail%5D=sammy%40storylog.com&fields%5Bname%5D=sammy&ml-submit=1&anticsrf=true&ajax=1&guid=a6da0574-d30a-c521-74a3-40c611af0853";
    if (firstName) {
      url += `&fields%5Bname%5D=${encodeURIComponent(firstName)}`;
    }
    if (email) {
      url += `&fields%5Bemail%5D=${encodeURIComponent(email)}`;
    } else {
      onError({ error: "No email" });
      return;
    }
    url += `&ml-submit=1&anticsrf=true&ajax=1&guid=${guid()}`;
    jsonp(url, "callback", (res) => {
      if (res.success === true) {
        onSuccess(res);
      } else {
        onError(res);
      }
    });
  }
  function jsonp(url, callbackName = "callback", callback) {
    let emailSubscriberScript = document.createElement("script");
    emailSubscriberScript.src = url + `&${callbackName}=politePopEmailSubscriberCallback`;
    document.body.appendChild(emailSubscriberScript);
    let emailSubscriberCallback = "politePopEmailSubscriberCallback";
    window[emailSubscriberCallback] = function(res) {
      delete window[emailSubscriberCallback];
      document.body.removeChild(emailSubscriberScript);
      callback(res);
    };
  }
  function guid() {
    function a2() {
      return Math.floor(65536 * (1 + Math.random())).toString(16).substring(1);
    }
    return a2() + a2() + "-" + a2() + "-" + a2() + "-" + a2() + "-" + a2() + a2() + a2();
  }

  // src/core/watch-submit-modal-form.js
  function init4({
    signupFormAction,
    newEmailSignupSuccessMessage,
    newEmailSignupErrorMessage
  }) {
    document.addEventListener("submit", (event) => {
      let formElem = event.target.closest(".polite-pop__modal-form");
      if (formElem) {
        event.preventDefault();
        micromodal_es_default.close("polite-modal");
        let firstNameInputElem = formElem.querySelector("#polite-pop--first-name");
        let emailInputElem = formElem.querySelector("#polite-pop--email");
        let firstName = firstNameInputElem ? firstNameInputElem.value : "";
        let email = emailInputElem ? emailInputElem.value : "";
        if (typeof signupFormAction === "string" && signupFormAction.length > 4) {
          sendToEmailPlatform({
            signupFormAction,
            newEmailSignupSuccessMessage,
            newEmailSignupErrorMessage,
            firstName,
            email
          });
        } else {
          toastNotification(newEmailSignupSuccessMessage);
          callEventCallbacks("onNewEmailSignup", {
            firstName,
            email,
            wasSuccessful: false
          });
        }
      }
    });
  }

  // src/polite-pop.js
  var politePopOptions = {};
  var defaultOptions = {
    debug: false,
    useLocalUrls: false,
    character: "hedgehog",
    staticRenderMode: false,
    renderMainPopInto: "body",
    renderMainMobilePopInto: "body",
    renderExitIntentPopInto: "body",
    renderExitIntentMobilePopInto: "body",
    renderModalInto: "body",
    politePopHtml: "<p>Hey, I've been cooking up something cool. Want to get a peek?</p>",
    politePopYesText: "Yeah sure!",
    politePopYesLink: null,
    politePopNoText: "No thanks",
    politePopScrollPercentageRequired: 50,
    politePopTimeInSecondsRequired: 10,
    exitIntentPopHtml: "<p>Want to hear about the next awesome thing I\u2019m working on?</p>",
    exitIntentPopYesText: "Yeah sure!",
    exitIntentPopYesLink: null,
    exitIntentPopNoText: "No thanks",
    exitIntentPopScrollPercentageRequired: 0,
    exitIntentPopTimeInSecondsRequired: 10,
    modalHtml: "<p>Go beyond social newsfeeds and explore the wild, undiscovered web.</p><p>Join my weekly newsletter where you\u2019ll see:</p><ul><li>Evolving ideas in techno-spirituality</li><li>Life-affirming art that will help you grow</li><li>New ways of communicating on the web</li></ul><p>My mission is to make the web more fun<em>!</em> \u{1F92A}</p>",
    modalShowNameField: true,
    modalSubscribeButtonText: "Subscribe",
    signupFormAction: "",
    newEmailSignupSuccessMessage: "Success! You signed up! \u{1F389}",
    newEmailSignupErrorMessage: "Error. Signup failed.",
    daysToWaitBeforeDisplayingAgain: 3,
    minScrollDistanceInPixelsRequired: 500,
    loadWhenPageIs: null,
    loadWhenPageIsInside: null,
    mobilePolitePopHtml: null,
    mobileExitIntentPopHtml: null,
    screenWidthWhereMobileBecomesDesktop: 850,
    showPopCloseButtonOnMobile: true,
    disableOnMobile: false,
    styles: {
      popTextColor: "#111827",
      popBackgroundColor: "#ffffff",
      popBorder: "0px solid #ffffff",
      popRoundedCorners: "20px",
      popYesButtonTextColor: "#2563eb",
      popYesButtonHoverTextColor: "#2563eb",
      popYesButtonBackgroundColor: "#ffffff",
      popYesButtonHoverBackgroundColor: "#eff6ff",
      popNoButtonTextColor: "#111827",
      popNoButtonHoverTextColor: "#111827",
      popNoButtonBackgroundColor: "#ffffff",
      popNoButtonHoverBackgroundColor: "#f3f4f6",
      modalTextColor: "#ffffff",
      modalBackgroundColor: "#1E3A8A",
      modalBorder: "5px solid #BFD0FF",
      modalRoundedCorners: "18px",
      modalTextShadow: "0 1px 1px rgba(5, 21, 66, .75)",
      modalSubscribeButtonTextColor: "#ffffff",
      modalSubscribeButtonHoverTextColor: "#ffffff",
      modalSubscribeButtonBackground: "linear-gradient(180deg, #F261A9 0%, #EB3D93 15.55%, #EB3D93 100%)",
      modalSubscribeButtonHoverBackground: "linear-gradient(180deg, #F768AF 0%, #F2499C 15.55%, #F2499C 100%)",
      modalSubscribeButtonTextShadow: "0 1px 2px rgba(156, 21, 88, .75)",
      modalOverlayBackground: "rgba(0,0,0,0.65)"
    },
    loadFullStatsDisplay: false,
    fullStatsDisplayOptions: {}
  };
  window.PolitePop = async function(options = {}) {
    (0, import_lodash.default)(politePopOptions, defaultOptions, options);
    setStyles(politePopOptions);
    if (!window.__PolitePopInitialized) {
      let mainStylesheetUrl = politePopOptions.useLocalUrls ? "/polite-pop-v1.5.0/polite-pop.min.css" : "https://cdn.politepop.com/polite-pop-v1.5.0/polite-pop.min.css";
      let circularProgressStylesheet = politePopOptions.useLocalUrls ? "/demo/circular-progress.css" : "https://cdn.politepop.com/demo/circular-progress.css";
      let fullStatsScript = politePopOptions.useLocalUrls ? "/demo/demo.js" : "https://cdn.politepop.com/demo/demo.js";
      let assetsToLoad;
      if (politePopOptions.loadFullStatsDisplay) {
        assetsToLoad = [mainStylesheetUrl, circularProgressStylesheet, fullStatsScript];
      } else {
        assetsToLoad = [mainStylesheetUrl];
      }
      await loadAssets({ links: assetsToLoad, debug: politePopOptions.debug });
      if (politePopOptions.loadFullStatsDisplay) {
        callEventCallbacks("onFullStatsScriptLoaded");
      }
    }
    finishPolitePopInit({ politePopOptions });
  };
  Object.assign(window.PolitePop, {
    toastNotification,
    options: politePopOptions,
    defaultOptions,
    reset,
    globalVariables: global_variables_default,
    skipTimingRequirements: () => {
      global_variables_default.timingRequirementMet = true;
      global_variables_default.exitIntentTimingRequirementMet = true;
    },
    onNewEmailSignup: getEventCallbackCreator("onNewEmailSignup"),
    onPopSeenRecently: getEventCallbackCreator("onPopSeenRecently"),
    onRendered: getEventCallbackCreator("onRendered"),
    onInitialized: getEventCallbackCreator("onInitialized"),
    onTimingProgress: getEventCallbackCreator("onTimingProgress"),
    onScrollProgress: getEventCallbackCreator("onScrollProgress"),
    onExitIntentTimingProgress: getEventCallbackCreator("onExitIntentTimingProgress"),
    onExitIntentScrollProgress: getEventCallbackCreator("onExitIntentScrollProgress"),
    onExitIntentRequirementsMet: getEventCallbackCreator("onExitIntentRequirementsMet"),
    onScrollDistanceInPixelsRequirementMet: getEventCallbackCreator("onScrollDistanceInPixelsRequirementMet"),
    onPopped: getEventCallbackCreator("onPopped"),
    onFullStatsScriptLoaded: getEventCallbackCreator("onFullStatsScriptLoaded"),
    onSecretKeyboardPhrase: getEventCallbackCreator("onSecretKeyboardPhrase"),
    showMainPop,
    showExitIntentPop,
    showModal,
    getSeenRecentlyInfo,
    throttle
  });
  var previousModalHtmlString = "";
  var previousMainPolitePopHtmlString = "";
  var previousMainMobilePolitePopHtmlString = "";
  var previousExitIntentPopHtmlString = "";
  var previousExitIntentMobilePopHtmlString = "";
  async function finishPolitePopInit({ politePopOptions: politePopOptions2 }) {
    if (!window.__PolitePopInitialized) {
      let isSecretDashboardScriptLoaded = false;
      watchSecretKeyboardPhrase(() => {
        if (!isSecretDashboardScriptLoaded) {
          let secretDashboardScript = politePopOptions2.useLocalUrls ? "/secret/dashboard.js" : "https://cdn.politepop.com/secret/dashboard.js";
          isSecretDashboardScriptLoaded = true;
          loadAsset({ link: secretDashboardScript });
        }
        callEventCallbacks("onSecretKeyboardPhrase");
      });
    }
    let { wasSeenRecently, hoursBeforeCanAppearAgain } = getSeenRecentlyInfo(politePopOptions2);
    if (wasSeenRecently) {
      callEventCallbacks("onPopSeenRecently");
      if (politePopOptions2.debug) {
        console.warn(`Polite Pop won't display for ${hoursBeforeCanAppearAgain} more hours

Run PolitePop.reset() to reset it.`);
      }
      return;
    }
    if (politePopOptions2.loadWhenPageIs || politePopOptions2.loadWhenPageIsInside) {
      let pathname = window.location.pathname;
      let pathSegmentRegex;
      if (politePopOptions2.loadWhenPageIs) {
        pathSegmentRegex = new RegExp(`/${politePopOptions2.loadWhenPageIs}/|/${politePopOptions2.loadWhenPageIs}`, "i");
      } else {
        pathSegmentRegex = new RegExp(`/${politePopOptions2.loadWhenPageIsInside}/.+`, "i");
      }
      let isPathValid = pathSegmentRegex.test(pathname);
      if (!isPathValid) {
        if (politePopOptions2.debug) {
          console.warn("Polite Pop won't display because page doesn't match url segment option: " + (politePopOptions2.loadWhenPageIs || politePopOptions2.loadWhenPageIsInside));
        }
        return;
      }
    }
    if (politePopOptions2.debug && !window.__PolitePopInitialized) {
      onEvent("onNewEmailSignup", ({ wasSuccessful, email, firstName }) => {
        if (politePopOptions2.debug) {
          console.log(`${firstName ? firstName + " signed up" : "New sign up"} with email ${email}`);
        }
      });
    }
    if (politePopOptions2.character && politePopOptions2.character.toLowerCase() === "hedgehog") {
      let hedgieStylesheet = politePopOptions2.useLocalUrls ? "/polite-pop-v1.5.0/hedgehog.min.css" : "https://cdn.politepop.com/polite-pop-v1.5.0/hedgehog.min.css";
      loadAsset({ link: hedgieStylesheet });
      if (politePopOptions2.debug) {
        console.log("Hedgehog character enabled! \u{1F994}");
      }
    } else {
      let hedgieStylesheet = document.querySelector("link[href*='/polite-pop-v1.5.0/hedgehog.min.css']");
      if (hedgieStylesheet) {
        hedgieStylesheet.remove();
      }
      if (politePopOptions2.debug) {
        console.warn("No character enabled");
      }
    }
    watchAndSetIsMobile(politePopOptions2);
    let modalHtmlString = html(politePopOptions2);
    let mainPolitePopHtmlString = html2(politePopOptions2);
    let mainMobilePolitePopHtmlString = html3(politePopOptions2);
    let exitIntentPopHtmlString = html4(politePopOptions2);
    let exitIntentMobilePopHtmlString = html5(politePopOptions2);
    domReady(() => {
      if (modalHtmlString !== previousModalHtmlString) {
        let modalElem = document.querySelector(".polite-pop__modal");
        if (modalElem) {
          modalElem.outerHTML = modalHtmlString;
        } else {
          document.querySelector(politePopOptions2.renderModalInto).insertAdjacentHTML("beforeend", modalHtmlString);
        }
      }
      if (mainPolitePopHtmlString !== previousMainPolitePopHtmlString) {
        let mainPopElem = document.querySelector(".polite-pop__pop--desktop.polite-pop__pop--main");
        if (mainPopElem) {
          mainPopElem.outerHTML = mainPolitePopHtmlString;
        } else {
          document.querySelector(politePopOptions2.renderMainPopInto).insertAdjacentHTML("beforeend", mainPolitePopHtmlString);
        }
      }
      if (mainMobilePolitePopHtmlString !== previousMainMobilePolitePopHtmlString) {
        let mainMobilePopElem = document.querySelector(".polite-pop__pop--mobile.polite-pop__pop--main");
        if (mainMobilePopElem) {
          mainMobilePopElem.outerHTML = mainMobilePolitePopHtmlString;
        } else {
          document.querySelector(politePopOptions2.renderMainMobilePopInto).insertAdjacentHTML("beforeend", mainMobilePolitePopHtmlString);
        }
      }
      if (exitIntentPopHtmlString !== previousExitIntentPopHtmlString) {
        let exitIntentPopElem = document.querySelector(".polite-pop__pop--desktop.polite-pop__pop--exit-intent");
        if (exitIntentPopElem) {
          exitIntentPopElem.outerHTML = exitIntentPopHtmlString;
        } else {
          document.querySelector(politePopOptions2.renderExitIntentPopInto).insertAdjacentHTML("beforeend", exitIntentPopHtmlString);
        }
      }
      if (exitIntentMobilePopHtmlString !== previousExitIntentMobilePopHtmlString) {
        let exitIntentMobilePopElem = document.querySelector(".polite-pop__pop--mobile.polite-pop__pop--exit-intent");
        if (exitIntentMobilePopElem) {
          exitIntentMobilePopElem.outerHTML = exitIntentMobilePopHtmlString;
        } else {
          document.querySelector(politePopOptions2.renderExitIntentMobilePopInto).insertAdjacentHTML("beforeend", exitIntentMobilePopHtmlString);
        }
      }
      if (!politePopOptions2.staticRenderMode && !window.__PolitePopInitialized) {
        init(politePopOptions2);
        init2(politePopOptions2);
        init3(politePopOptions2);
        init4(politePopOptions2);
      }
      let alreadyInitialized = window.__PolitePopInitialized;
      window.__PolitePopInitialized = true;
      callEventCallbacks("onRendered");
      if (!alreadyInitialized) {
        callEventCallbacks("onInitialized");
      }
    });
  }
})();
