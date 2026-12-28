(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // node_modules/@capacitor/core/dist/index.js
  var ExceptionCode, CapacitorException, getPlatformId, createCapacitor, initCapacitorGlobal, Capacitor, registerPlugin, WebPlugin, encode, decode, CapacitorCookiesPluginWeb, CapacitorCookies, readBlobAsBase64, normalizeHttpHeaders, buildUrlParams, buildRequestInit, CapacitorHttpPluginWeb, CapacitorHttp, SystemBarsStyle, SystemBarType, SystemBarsPluginWeb, SystemBars;
  var init_dist = __esm({
    "node_modules/@capacitor/core/dist/index.js"() {
      (function(ExceptionCode2) {
        ExceptionCode2["Unimplemented"] = "UNIMPLEMENTED";
        ExceptionCode2["Unavailable"] = "UNAVAILABLE";
      })(ExceptionCode || (ExceptionCode = {}));
      CapacitorException = class extends Error {
        constructor(message, code, data) {
          super(message);
          this.message = message;
          this.code = code;
          this.data = data;
        }
      };
      getPlatformId = (win) => {
        var _a, _b;
        if (win === null || win === void 0 ? void 0 : win.androidBridge) {
          return "android";
        } else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) {
          return "ios";
        } else {
          return "web";
        }
      };
      createCapacitor = (win) => {
        const capCustomPlatform = win.CapacitorCustomPlatform || null;
        const cap = win.Capacitor || {};
        const Plugins = cap.Plugins = cap.Plugins || {};
        const getPlatform = () => {
          return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
        };
        const isNativePlatform = () => getPlatform() !== "web";
        const isPluginAvailable = (pluginName) => {
          const plugin = registeredPlugins.get(pluginName);
          if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) {
            return true;
          }
          if (getPluginHeader(pluginName)) {
            return true;
          }
          return false;
        };
        const getPluginHeader = (pluginName) => {
          var _a;
          return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h) => h.name === pluginName);
        };
        const handleError = (err) => win.console.error(err);
        const registeredPlugins = /* @__PURE__ */ new Map();
        const registerPlugin2 = (pluginName, jsImplementations = {}) => {
          const registeredPlugin = registeredPlugins.get(pluginName);
          if (registeredPlugin) {
            console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
            return registeredPlugin.proxy;
          }
          const platform = getPlatform();
          const pluginHeader = getPluginHeader(pluginName);
          let jsImplementation;
          const loadPluginImplementation = async () => {
            if (!jsImplementation && platform in jsImplementations) {
              jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
            } else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) {
              jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
            }
            return jsImplementation;
          };
          const createPluginMethod = (impl, prop) => {
            var _a, _b;
            if (pluginHeader) {
              const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
              if (methodHeader) {
                if (methodHeader.rtype === "promise") {
                  return (options) => cap.nativePromise(pluginName, prop.toString(), options);
                } else {
                  return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
                }
              } else if (impl) {
                return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
              }
            } else if (impl) {
              return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
            } else {
              throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
            }
          };
          const createPluginMethodWrapper = (prop) => {
            let remove;
            const wrapper = (...args) => {
              const p = loadPluginImplementation().then((impl) => {
                const fn = createPluginMethod(impl, prop);
                if (fn) {
                  const p2 = fn(...args);
                  remove = p2 === null || p2 === void 0 ? void 0 : p2.remove;
                  return p2;
                } else {
                  throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
                }
              });
              if (prop === "addListener") {
                p.remove = async () => remove();
              }
              return p;
            };
            wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
            Object.defineProperty(wrapper, "name", {
              value: prop,
              writable: false,
              configurable: false
            });
            return wrapper;
          };
          const addListener = createPluginMethodWrapper("addListener");
          const removeListener = createPluginMethodWrapper("removeListener");
          const addListenerNative = (eventName, callback) => {
            const call2 = addListener({ eventName }, callback).then((callbackId) => callbackId);
            const remove = async () => {
              const callbackId = await call2;
              await removeListener({
                eventName,
                callbackId
              });
            };
            const p = new Promise((resolve) => call2.then(() => resolve({ remove })));
            p.remove = async () => {
              console.warn(`Using addListener() without 'await' is deprecated.`);
              await remove();
            };
            return p;
          };
          const proxy = new Proxy({}, {
            get(_, prop) {
              switch (prop) {
                // https://github.com/facebook/react/issues/20030
                case "$$typeof":
                  return void 0;
                case "toJSON":
                  return () => ({});
                case "addListener":
                  return pluginHeader ? addListenerNative : addListener;
                case "removeListener":
                  return removeListener;
                default:
                  return createPluginMethodWrapper(prop);
              }
            }
          });
          Plugins[pluginName] = proxy;
          registeredPlugins.set(pluginName, {
            name: pluginName,
            proxy,
            platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
          });
          return proxy;
        };
        if (!cap.convertFileSrc) {
          cap.convertFileSrc = (filePath) => filePath;
        }
        cap.getPlatform = getPlatform;
        cap.handleError = handleError;
        cap.isNativePlatform = isNativePlatform;
        cap.isPluginAvailable = isPluginAvailable;
        cap.registerPlugin = registerPlugin2;
        cap.Exception = CapacitorException;
        cap.DEBUG = !!cap.DEBUG;
        cap.isLoggingEnabled = !!cap.isLoggingEnabled;
        return cap;
      };
      initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
      Capacitor = /* @__PURE__ */ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
      registerPlugin = Capacitor.registerPlugin;
      WebPlugin = class {
        constructor() {
          this.listeners = {};
          this.retainedEventArguments = {};
          this.windowListeners = {};
        }
        addListener(eventName, listenerFunc) {
          let firstListener = false;
          const listeners2 = this.listeners[eventName];
          if (!listeners2) {
            this.listeners[eventName] = [];
            firstListener = true;
          }
          this.listeners[eventName].push(listenerFunc);
          const windowListener = this.windowListeners[eventName];
          if (windowListener && !windowListener.registered) {
            this.addWindowListener(windowListener);
          }
          if (firstListener) {
            this.sendRetainedArgumentsForEvent(eventName);
          }
          const remove = async () => this.removeListener(eventName, listenerFunc);
          const p = Promise.resolve({ remove });
          return p;
        }
        async removeAllListeners() {
          this.listeners = {};
          for (const listener in this.windowListeners) {
            this.removeWindowListener(this.windowListeners[listener]);
          }
          this.windowListeners = {};
        }
        notifyListeners(eventName, data, retainUntilConsumed) {
          const listeners2 = this.listeners[eventName];
          if (!listeners2) {
            if (retainUntilConsumed) {
              let args = this.retainedEventArguments[eventName];
              if (!args) {
                args = [];
              }
              args.push(data);
              this.retainedEventArguments[eventName] = args;
            }
            return;
          }
          listeners2.forEach((listener) => listener(data));
        }
        hasListeners(eventName) {
          var _a;
          return !!((_a = this.listeners[eventName]) === null || _a === void 0 ? void 0 : _a.length);
        }
        registerWindowListener(windowEventName, pluginEventName) {
          this.windowListeners[pluginEventName] = {
            registered: false,
            windowEventName,
            pluginEventName,
            handler: (event) => {
              this.notifyListeners(pluginEventName, event);
            }
          };
        }
        unimplemented(msg = "not implemented") {
          return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
        }
        unavailable(msg = "not available") {
          return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
        }
        async removeListener(eventName, listenerFunc) {
          const listeners2 = this.listeners[eventName];
          if (!listeners2) {
            return;
          }
          const index = listeners2.indexOf(listenerFunc);
          if (index !== -1) {
            this.listeners[eventName].splice(index, 1);
          }
          if (!this.listeners[eventName].length) {
            this.removeWindowListener(this.windowListeners[eventName]);
          }
        }
        addWindowListener(handle) {
          window.addEventListener(handle.windowEventName, handle.handler);
          handle.registered = true;
        }
        removeWindowListener(handle) {
          if (!handle) {
            return;
          }
          window.removeEventListener(handle.windowEventName, handle.handler);
          handle.registered = false;
        }
        sendRetainedArgumentsForEvent(eventName) {
          const args = this.retainedEventArguments[eventName];
          if (!args) {
            return;
          }
          delete this.retainedEventArguments[eventName];
          args.forEach((arg) => {
            this.notifyListeners(eventName, arg);
          });
        }
      };
      encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
      decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
      CapacitorCookiesPluginWeb = class extends WebPlugin {
        async getCookies() {
          const cookies = document.cookie;
          const cookieMap = {};
          cookies.split(";").forEach((cookie) => {
            if (cookie.length <= 0)
              return;
            let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
            key = decode(key).trim();
            value = decode(value).trim();
            cookieMap[key] = value;
          });
          return cookieMap;
        }
        async setCookie(options) {
          try {
            const encodedKey = encode(options.key);
            const encodedValue = encode(options.value);
            const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
            const path = (options.path || "/").replace("path=", "");
            const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
            document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async deleteCookie(options) {
          try {
            document.cookie = `${options.key}=; Max-Age=0`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearCookies() {
          try {
            const cookies = document.cookie.split(";") || [];
            for (const cookie of cookies) {
              document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
            }
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearAllCookies() {
          try {
            await this.clearCookies();
          } catch (error) {
            return Promise.reject(error);
          }
        }
      };
      CapacitorCookies = registerPlugin("CapacitorCookies", {
        web: () => new CapacitorCookiesPluginWeb()
      });
      readBlobAsBase64 = async (blob) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64String = reader.result;
          resolve(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(blob);
      });
      normalizeHttpHeaders = (headers = {}) => {
        const originalKeys = Object.keys(headers);
        const loweredKeys = Object.keys(headers).map((k) => k.toLocaleLowerCase());
        const normalized = loweredKeys.reduce((acc, key, index) => {
          acc[key] = headers[originalKeys[index]];
          return acc;
        }, {});
        return normalized;
      };
      buildUrlParams = (params, shouldEncode = true) => {
        if (!params)
          return null;
        const output = Object.entries(params).reduce((accumulator, entry) => {
          const [key, value] = entry;
          let encodedValue;
          let item;
          if (Array.isArray(value)) {
            item = "";
            value.forEach((str) => {
              encodedValue = shouldEncode ? encodeURIComponent(str) : str;
              item += `${key}=${encodedValue}&`;
            });
            item.slice(0, -1);
          } else {
            encodedValue = shouldEncode ? encodeURIComponent(value) : value;
            item = `${key}=${encodedValue}`;
          }
          return `${accumulator}&${item}`;
        }, "");
        return output.substr(1);
      };
      buildRequestInit = (options, extra = {}) => {
        const output = Object.assign({ method: options.method || "GET", headers: options.headers }, extra);
        const headers = normalizeHttpHeaders(options.headers);
        const type = headers["content-type"] || "";
        if (typeof options.data === "string") {
          output.body = options.data;
        } else if (type.includes("application/x-www-form-urlencoded")) {
          const params = new URLSearchParams();
          for (const [key, value] of Object.entries(options.data || {})) {
            params.set(key, value);
          }
          output.body = params.toString();
        } else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
          const form = new FormData();
          if (options.data instanceof FormData) {
            options.data.forEach((value, key) => {
              form.append(key, value);
            });
          } else {
            for (const key of Object.keys(options.data)) {
              form.append(key, options.data[key]);
            }
          }
          output.body = form;
          const headers2 = new Headers(output.headers);
          headers2.delete("content-type");
          output.headers = headers2;
        } else if (type.includes("application/json") || typeof options.data === "object") {
          output.body = JSON.stringify(options.data);
        }
        return output;
      };
      CapacitorHttpPluginWeb = class extends WebPlugin {
        /**
         * Perform an Http request given a set of options
         * @param options Options to build the HTTP request
         */
        async request(options) {
          const requestInit = buildRequestInit(options, options.webFetchExtra);
          const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
          const url = urlParams ? `${options.url}?${urlParams}` : options.url;
          const response = await fetch(url, requestInit);
          const contentType = response.headers.get("content-type") || "";
          let { responseType = "text" } = response.ok ? options : {};
          if (contentType.includes("application/json")) {
            responseType = "json";
          }
          let data;
          let blob;
          switch (responseType) {
            case "arraybuffer":
            case "blob":
              blob = await response.blob();
              data = await readBlobAsBase64(blob);
              break;
            case "json":
              data = await response.json();
              break;
            case "document":
            case "text":
            default:
              data = await response.text();
          }
          const headers = {};
          response.headers.forEach((value, key) => {
            headers[key] = value;
          });
          return {
            data,
            headers,
            status: response.status,
            url: response.url
          };
        }
        /**
         * Perform an Http GET request given a set of options
         * @param options Options to build the HTTP request
         */
        async get(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
        }
        /**
         * Perform an Http POST request given a set of options
         * @param options Options to build the HTTP request
         */
        async post(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
        }
        /**
         * Perform an Http PUT request given a set of options
         * @param options Options to build the HTTP request
         */
        async put(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
        }
        /**
         * Perform an Http PATCH request given a set of options
         * @param options Options to build the HTTP request
         */
        async patch(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
        }
        /**
         * Perform an Http DELETE request given a set of options
         * @param options Options to build the HTTP request
         */
        async delete(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
        }
      };
      CapacitorHttp = registerPlugin("CapacitorHttp", {
        web: () => new CapacitorHttpPluginWeb()
      });
      (function(SystemBarsStyle2) {
        SystemBarsStyle2["Dark"] = "DARK";
        SystemBarsStyle2["Light"] = "LIGHT";
        SystemBarsStyle2["Default"] = "DEFAULT";
      })(SystemBarsStyle || (SystemBarsStyle = {}));
      (function(SystemBarType2) {
        SystemBarType2["StatusBar"] = "StatusBar";
        SystemBarType2["NavigationBar"] = "NavigationBar";
      })(SystemBarType || (SystemBarType = {}));
      SystemBarsPluginWeb = class extends WebPlugin {
        async setStyle() {
          this.unavailable("not available for web");
        }
        async getStyle() {
          throw this.unavailable("not available for web");
        }
        async setAnimation() {
          this.unavailable("not available for web");
        }
        async show() {
          this.unavailable("not available for web");
        }
        async hide() {
          this.unavailable("not available for web");
        }
      };
      SystemBars = registerPlugin("SystemBars", {
        web: () => new SystemBarsPluginWeb()
      });
    }
  });

  // node_modules/@capacitor/app/dist/esm/web.js
  var web_exports = {};
  __export(web_exports, {
    AppWeb: () => AppWeb
  });
  var AppWeb;
  var init_web = __esm({
    "node_modules/@capacitor/app/dist/esm/web.js"() {
      init_dist();
      AppWeb = class extends WebPlugin {
        constructor() {
          super();
          this.handleVisibilityChange = () => {
            const data = {
              isActive: document.hidden !== true
            };
            this.notifyListeners("appStateChange", data);
            if (document.hidden) {
              this.notifyListeners("pause", null);
            } else {
              this.notifyListeners("resume", null);
            }
          };
          document.addEventListener("visibilitychange", this.handleVisibilityChange, false);
        }
        exitApp() {
          throw this.unimplemented("Not implemented on web.");
        }
        async getInfo() {
          throw this.unimplemented("Not implemented on web.");
        }
        async getLaunchUrl() {
          return { url: "" };
        }
        async getState() {
          return { isActive: document.hidden !== true };
        }
        async minimizeApp() {
          throw this.unimplemented("Not implemented on web.");
        }
        async toggleBackButtonHandler() {
          throw this.unimplemented("Not implemented on web.");
        }
        async toggleEdgeGestureHandler() {
          throw this.unimplemented("Not implemented on web.");
        }
        async getAppLanguage() {
          return {
            value: navigator.language.split("-")[0].toLowerCase()
          };
        }
      };
    }
  });

  // node_modules/@capacitor-community/speech-recognition/dist/esm/web.js
  var web_exports2 = {};
  __export(web_exports2, {
    SpeechRecognition: () => SpeechRecognition,
    SpeechRecognitionWeb: () => SpeechRecognitionWeb
  });
  var SpeechRecognitionWeb, SpeechRecognition;
  var init_web2 = __esm({
    "node_modules/@capacitor-community/speech-recognition/dist/esm/web.js"() {
      init_dist();
      SpeechRecognitionWeb = class extends WebPlugin {
        available() {
          throw this.unimplemented("Method not implemented on web.");
        }
        start(_options) {
          throw this.unimplemented("Method not implemented on web.");
        }
        stop() {
          throw this.unimplemented("Method not implemented on web.");
        }
        getSupportedLanguages() {
          throw this.unimplemented("Method not implemented on web.");
        }
        hasPermission() {
          throw this.unimplemented("Method not implemented on web.");
        }
        isListening() {
          throw this.unimplemented("Method not implemented on web.");
        }
        requestPermission() {
          throw this.unimplemented("Method not implemented on web.");
        }
        checkPermissions() {
          throw this.unimplemented("Method not implemented on web.");
        }
        requestPermissions() {
          throw this.unimplemented("Method not implemented on web.");
        }
      };
      SpeechRecognition = new SpeechRecognitionWeb();
    }
  });

  // node_modules/@capacitor/local-notifications/dist/esm/web.js
  var web_exports3 = {};
  __export(web_exports3, {
    LocalNotificationsWeb: () => LocalNotificationsWeb
  });
  var LocalNotificationsWeb;
  var init_web3 = __esm({
    "node_modules/@capacitor/local-notifications/dist/esm/web.js"() {
      init_dist();
      LocalNotificationsWeb = class extends WebPlugin {
        constructor() {
          super(...arguments);
          this.pending = [];
          this.deliveredNotifications = [];
          this.hasNotificationSupport = () => {
            if (!("Notification" in window) || !Notification.requestPermission) {
              return false;
            }
            if (Notification.permission !== "granted") {
              try {
                new Notification("");
              } catch (e) {
                if (e instanceof Error && e.name === "TypeError") {
                  return false;
                }
              }
            }
            return true;
          };
        }
        async getDeliveredNotifications() {
          const deliveredSchemas = [];
          for (const notification of this.deliveredNotifications) {
            const deliveredSchema = {
              title: notification.title,
              id: parseInt(notification.tag),
              body: notification.body
            };
            deliveredSchemas.push(deliveredSchema);
          }
          return {
            notifications: deliveredSchemas
          };
        }
        async removeDeliveredNotifications(delivered) {
          for (const toRemove of delivered.notifications) {
            const found = this.deliveredNotifications.find((n) => n.tag === String(toRemove.id));
            found === null || found === void 0 ? void 0 : found.close();
            this.deliveredNotifications = this.deliveredNotifications.filter(() => !found);
          }
        }
        async removeDeliveredNotificationsById(options) {
          for (const id of options.ids) {
            const found = this.deliveredNotifications.find((n) => n.tag === String(id));
            found === null || found === void 0 ? void 0 : found.close();
            this.deliveredNotifications = this.deliveredNotifications.filter((n) => n !== found);
          }
        }
        async removeAllDeliveredNotifications() {
          for (const notification of this.deliveredNotifications) {
            notification.close();
          }
          this.deliveredNotifications = [];
        }
        async getByIds(options) {
          const ids = options.ids.map((id) => String(id));
          const scheduled = this.pending.filter((n) => ids.includes(String(n.id)));
          const delivered = this.deliveredNotifications.filter((n) => ids.includes(n.tag)).map((n) => this.deliveredToSchema(n));
          return { notifications: [...scheduled, ...delivered] };
        }
        async getAll(options) {
          const scheduled = [...this.pending];
          const delivered = this.deliveredNotifications.map((n) => this.deliveredToSchema(n));
          if ((options === null || options === void 0 ? void 0 : options.state) === "SCHEDULED") {
            return { notifications: scheduled };
          }
          if ((options === null || options === void 0 ? void 0 : options.state) === "TRIGGERED") {
            return { notifications: delivered };
          }
          return { notifications: [...scheduled, ...delivered] };
        }
        deliveredToSchema(notification) {
          return {
            title: notification.title,
            id: parseInt(notification.tag),
            body: notification.body
          };
        }
        async createChannel() {
          throw this.unimplemented("Not implemented on web.");
        }
        async deleteChannel() {
          throw this.unimplemented("Not implemented on web.");
        }
        async listChannels() {
          throw this.unimplemented("Not implemented on web.");
        }
        async schedule(options) {
          if (!this.hasNotificationSupport()) {
            throw this.unavailable("Notifications not supported in this browser.");
          }
          for (const notification of options.notifications) {
            this.sendNotification(notification);
          }
          return {
            notifications: options.notifications.map((notification) => ({
              id: notification.id
            }))
          };
        }
        async update(options) {
          if (!this.hasNotificationSupport()) {
            throw this.unavailable("Notifications not supported in this browser.");
          }
          const updated = [];
          for (const notification of options.notifications) {
            const index = this.pending.findIndex((n) => n.id === notification.id);
            if (index === -1) {
              continue;
            }
            this.pending.splice(index, 1);
            this.sendNotification(notification);
            updated.push(notification);
          }
          return {
            notifications: updated.map((notification) => ({ id: notification.id }))
          };
        }
        async getPending() {
          return {
            notifications: this.pending
          };
        }
        async cancelAll() {
          this.pending = [];
        }
        async registerActionTypes() {
          throw this.unimplemented("Not implemented on web.");
        }
        async cancel(pending) {
          this.pending = this.pending.filter((notification) => !pending.notifications.find((n) => n.id === notification.id));
        }
        async areEnabled() {
          const { display } = await this.checkPermissions();
          return {
            value: display === "granted"
          };
        }
        async changeExactNotificationSetting() {
          throw this.unimplemented("Not implemented on web.");
        }
        async checkExactNotificationSetting() {
          throw this.unimplemented("Not implemented on web.");
        }
        async requestPermissions() {
          if (!this.hasNotificationSupport()) {
            throw this.unavailable("Notifications not supported in this browser.");
          }
          const display = this.transformNotificationPermission(await Notification.requestPermission());
          return { display };
        }
        async checkPermissions() {
          if (!this.hasNotificationSupport()) {
            throw this.unavailable("Notifications not supported in this browser.");
          }
          const display = this.transformNotificationPermission(Notification.permission);
          return { display };
        }
        transformNotificationPermission(permission) {
          switch (permission) {
            case "granted":
              return "granted";
            case "denied":
              return "denied";
            default:
              return "prompt";
          }
        }
        sendPending() {
          var _a;
          const toRemove = [];
          const now = (/* @__PURE__ */ new Date()).getTime();
          for (const notification of this.pending) {
            if (((_a = notification.schedule) === null || _a === void 0 ? void 0 : _a.at) && notification.schedule.at.getTime() <= now) {
              this.buildNotification(notification);
              toRemove.push(notification);
            }
          }
          this.pending = this.pending.filter((notification) => !toRemove.find((n) => n === notification));
        }
        sendNotification(notification) {
          var _a;
          if ((_a = notification.schedule) === null || _a === void 0 ? void 0 : _a.at) {
            const diff = notification.schedule.at.getTime() - (/* @__PURE__ */ new Date()).getTime();
            this.pending.push(notification);
            setTimeout(() => {
              this.sendPending();
            }, diff);
            return;
          }
          this.buildNotification(notification);
        }
        buildNotification(notification) {
          const localNotification = new Notification(notification.title, {
            body: notification.body,
            tag: String(notification.id)
          });
          localNotification.addEventListener("click", this.onClick.bind(this, notification), false);
          localNotification.addEventListener("show", this.onShow.bind(this, notification), false);
          localNotification.addEventListener("close", () => {
            this.deliveredNotifications = this.deliveredNotifications.filter(() => !this);
          }, false);
          this.deliveredNotifications.push(localNotification);
          return localNotification;
        }
        onClick(notification) {
          const data = {
            actionId: "tap",
            notification
          };
          this.notifyListeners("localNotificationActionPerformed", data);
        }
        onShow(notification) {
          this.notifyListeners("localNotificationReceived", notification);
        }
      };
    }
  });

  // node_modules/@capacitor-mlkit/barcode-scanning/dist/esm/definitions.js
  var BarcodeFormat, BarcodeValueType, Resolution, LensFacing, GoogleBarcodeScannerModuleInstallState, AddressType, EmailFormatType, PhoneFormatType, WifiEncryptionType;
  var init_definitions = __esm({
    "node_modules/@capacitor-mlkit/barcode-scanning/dist/esm/definitions.js"() {
      (function(BarcodeFormat2) {
        BarcodeFormat2["Aztec"] = "AZTEC";
        BarcodeFormat2["Codabar"] = "CODABAR";
        BarcodeFormat2["Code39"] = "CODE_39";
        BarcodeFormat2["Code93"] = "CODE_93";
        BarcodeFormat2["Code128"] = "CODE_128";
        BarcodeFormat2["DataMatrix"] = "DATA_MATRIX";
        BarcodeFormat2["Ean8"] = "EAN_8";
        BarcodeFormat2["Ean13"] = "EAN_13";
        BarcodeFormat2["Itf"] = "ITF";
        BarcodeFormat2["Pdf417"] = "PDF_417";
        BarcodeFormat2["QrCode"] = "QR_CODE";
        BarcodeFormat2["UpcA"] = "UPC_A";
        BarcodeFormat2["UpcE"] = "UPC_E";
      })(BarcodeFormat || (BarcodeFormat = {}));
      (function(BarcodeValueType2) {
        BarcodeValueType2["CalendarEvent"] = "CALENDAR_EVENT";
        BarcodeValueType2["ContactInfo"] = "CONTACT_INFO";
        BarcodeValueType2["DriversLicense"] = "DRIVERS_LICENSE";
        BarcodeValueType2["Email"] = "EMAIL";
        BarcodeValueType2["Geo"] = "GEO";
        BarcodeValueType2["Isbn"] = "ISBN";
        BarcodeValueType2["Phone"] = "PHONE";
        BarcodeValueType2["Product"] = "PRODUCT";
        BarcodeValueType2["Sms"] = "SMS";
        BarcodeValueType2["Text"] = "TEXT";
        BarcodeValueType2["Url"] = "URL";
        BarcodeValueType2["Wifi"] = "WIFI";
        BarcodeValueType2["Unknown"] = "UNKNOWN";
      })(BarcodeValueType || (BarcodeValueType = {}));
      (function(Resolution2) {
        Resolution2[Resolution2["640x480"] = 0] = "640x480";
        Resolution2[Resolution2["1280x720"] = 1] = "1280x720";
        Resolution2[Resolution2["1920x1080"] = 2] = "1920x1080";
        Resolution2[Resolution2["3840x2160"] = 3] = "3840x2160";
      })(Resolution || (Resolution = {}));
      (function(LensFacing2) {
        LensFacing2["Front"] = "FRONT";
        LensFacing2["Back"] = "BACK";
      })(LensFacing || (LensFacing = {}));
      (function(GoogleBarcodeScannerModuleInstallState2) {
        GoogleBarcodeScannerModuleInstallState2[GoogleBarcodeScannerModuleInstallState2["UNKNOWN"] = 0] = "UNKNOWN";
        GoogleBarcodeScannerModuleInstallState2[GoogleBarcodeScannerModuleInstallState2["PENDING"] = 1] = "PENDING";
        GoogleBarcodeScannerModuleInstallState2[GoogleBarcodeScannerModuleInstallState2["DOWNLOADING"] = 2] = "DOWNLOADING";
        GoogleBarcodeScannerModuleInstallState2[GoogleBarcodeScannerModuleInstallState2["CANCELED"] = 3] = "CANCELED";
        GoogleBarcodeScannerModuleInstallState2[GoogleBarcodeScannerModuleInstallState2["COMPLETED"] = 4] = "COMPLETED";
        GoogleBarcodeScannerModuleInstallState2[GoogleBarcodeScannerModuleInstallState2["FAILED"] = 5] = "FAILED";
        GoogleBarcodeScannerModuleInstallState2[GoogleBarcodeScannerModuleInstallState2["INSTALLING"] = 6] = "INSTALLING";
        GoogleBarcodeScannerModuleInstallState2[GoogleBarcodeScannerModuleInstallState2["DOWNLOAD_PAUSED"] = 7] = "DOWNLOAD_PAUSED";
      })(GoogleBarcodeScannerModuleInstallState || (GoogleBarcodeScannerModuleInstallState = {}));
      (function(AddressType2) {
        AddressType2[AddressType2["HOME"] = 0] = "HOME";
        AddressType2[AddressType2["UNKNOWN"] = 1] = "UNKNOWN";
        AddressType2[AddressType2["WORK"] = 2] = "WORK";
      })(AddressType || (AddressType = {}));
      (function(EmailFormatType2) {
        EmailFormatType2[EmailFormatType2["HOME"] = 0] = "HOME";
        EmailFormatType2[EmailFormatType2["UNKNOWN"] = 1] = "UNKNOWN";
        EmailFormatType2[EmailFormatType2["WORK"] = 2] = "WORK";
      })(EmailFormatType || (EmailFormatType = {}));
      (function(PhoneFormatType2) {
        PhoneFormatType2[PhoneFormatType2["FAX"] = 0] = "FAX";
        PhoneFormatType2[PhoneFormatType2["HOME"] = 1] = "HOME";
        PhoneFormatType2[PhoneFormatType2["MOBILE"] = 2] = "MOBILE";
        PhoneFormatType2[PhoneFormatType2["UNKNOWN"] = 3] = "UNKNOWN";
        PhoneFormatType2[PhoneFormatType2["WORK"] = 4] = "WORK";
      })(PhoneFormatType || (PhoneFormatType = {}));
      (function(WifiEncryptionType2) {
        WifiEncryptionType2[WifiEncryptionType2["OPEN"] = 1] = "OPEN";
        WifiEncryptionType2[WifiEncryptionType2["WEP"] = 2] = "WEP";
        WifiEncryptionType2[WifiEncryptionType2["WPA"] = 3] = "WPA";
      })(WifiEncryptionType || (WifiEncryptionType = {}));
    }
  });

  // node_modules/@capacitor-mlkit/barcode-scanning/dist/esm/web.js
  var web_exports4 = {};
  __export(web_exports4, {
    BarcodeScannerWeb: () => BarcodeScannerWeb
  });
  var BarcodeScannerWeb;
  var init_web4 = __esm({
    "node_modules/@capacitor-mlkit/barcode-scanning/dist/esm/web.js"() {
      init_dist();
      init_definitions();
      BarcodeScannerWeb = class _BarcodeScannerWeb extends WebPlugin {
        constructor() {
          super(...arguments);
          this._isSupported = "BarcodeDetector" in window;
          this.errorVideoElementMissing = "videoElement must be provided.";
          this.errorBlobMissing = "blob must be provided.";
          this.eventBarcodesScanned = "barcodesScanned";
        }
        async startScan(options) {
          var _a;
          if (!this._isSupported) {
            throw this.unavailable(_BarcodeScannerWeb.errorUnavailable);
          }
          if (!((_a = navigator.mediaDevices) === null || _a === void 0 ? void 0 : _a.getUserMedia)) {
            throw this.unavailable(_BarcodeScannerWeb.errorUnavailable);
          }
          if (!(options === null || options === void 0 ? void 0 : options.videoElement)) {
            throw new Error(this.errorVideoElementMissing);
          }
          this.videoElement = options.videoElement;
          this.stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: {
                ideal: (options === null || options === void 0 ? void 0 : options.lensFacing) === LensFacing.Front ? "user" : "environment"
              }
            },
            audio: false
          });
          options.videoElement.srcObject = this.stream;
          await options.videoElement.play();
          const barcodeDetector = new BarcodeDetector();
          this.intervalId = window.setInterval(async () => {
            if (!options.videoElement) {
              return;
            }
            const barcodes = await barcodeDetector.detect(options.videoElement);
            if (barcodes.length === 0) {
              return;
            } else {
              this.handleScannedBarcodes(barcodes);
            }
          }, 500);
        }
        async stopScan() {
          if (!this._isSupported) {
            throw this.unavailable(_BarcodeScannerWeb.errorUnavailable);
          }
          if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = void 0;
          }
          if (this.stream) {
            this.stream.getTracks().forEach((track) => track.stop());
            this.stream = void 0;
          }
          if (this.videoElement) {
            this.videoElement.srcObject = null;
            this.videoElement = void 0;
          }
        }
        async readBarcodesFromImage(options) {
          var _a;
          if (!this._isSupported) {
            throw this.unavailable(_BarcodeScannerWeb.errorUnavailable);
          }
          if (!options.blob) {
            throw new Error(this.errorBlobMissing);
          }
          const formats = (_a = options.formats) === null || _a === void 0 ? void 0 : _a.map((format) => format.toLowerCase());
          const barcodeDetector = new BarcodeDetector((formats === null || formats === void 0 ? void 0 : formats.length) ? { formats } : void 0);
          const imageBitmap = await createImageBitmap(options.blob);
          const detectedBarcodes = await barcodeDetector.detect(imageBitmap);
          return {
            barcodes: this.convertDetectedBarcodesToBarcodes(detectedBarcodes)
          };
        }
        async scan() {
          throw this.unimplemented(_BarcodeScannerWeb.errorUnimplemented);
        }
        async isAvailable() {
          return { isAvailable: this._isSupported };
        }
        async isSupported() {
          return { supported: this._isSupported };
        }
        async enableTorch() {
          throw this.unimplemented(_BarcodeScannerWeb.errorUnimplemented);
        }
        async disableTorch() {
          throw this.unimplemented(_BarcodeScannerWeb.errorUnimplemented);
        }
        async toggleTorch() {
          throw this.unimplemented(_BarcodeScannerWeb.errorUnimplemented);
        }
        async isTorchEnabled() {
          throw this.unimplemented(_BarcodeScannerWeb.errorUnimplemented);
        }
        async isTorchAvailable() {
          return { available: false };
        }
        async setZoomRatio(_options) {
          throw this.unimplemented(_BarcodeScannerWeb.errorUnimplemented);
        }
        async getZoomRatio() {
          throw this.unimplemented(_BarcodeScannerWeb.errorUnimplemented);
        }
        async getMinZoomRatio() {
          throw this.unimplemented(_BarcodeScannerWeb.errorUnimplemented);
        }
        async getMaxZoomRatio() {
          throw this.unimplemented(_BarcodeScannerWeb.errorUnimplemented);
        }
        async openSettings() {
          throw this.unimplemented(_BarcodeScannerWeb.errorUnimplemented);
        }
        async isGoogleBarcodeScannerModuleAvailable() {
          throw this.unimplemented(_BarcodeScannerWeb.errorUnimplemented);
        }
        async installGoogleBarcodeScannerModule() {
          throw this.unimplemented(_BarcodeScannerWeb.errorUnimplemented);
        }
        async checkPermissions() {
          try {
            const result = await navigator.permissions.query({
              name: "camera"
            });
            return {
              camera: result.state
            };
          } catch (_a) {
            return {
              camera: "prompt"
            };
          }
        }
        async requestPermissions() {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            stream.getTracks().forEach((track) => track.stop());
            return {
              camera: "granted"
            };
          } catch (_a) {
            return {
              camera: "denied"
            };
          }
        }
        handleScannedBarcodes(barcodes) {
          const result = {
            barcodes: this.convertDetectedBarcodesToBarcodes(barcodes)
          };
          this.notifyListeners(this.eventBarcodesScanned, result);
        }
        convertDetectedBarcodesToBarcodes(barcodes) {
          return barcodes.map((barcode) => ({
            cornerPoints: [
              [barcode.cornerPoints[0].x, barcode.cornerPoints[0].y],
              [barcode.cornerPoints[1].x, barcode.cornerPoints[1].y],
              [barcode.cornerPoints[2].x, barcode.cornerPoints[2].y],
              [barcode.cornerPoints[3].x, barcode.cornerPoints[3].y]
            ],
            displayValue: barcode.rawValue,
            rawValue: barcode.rawValue,
            format: barcode.format.toUpperCase(),
            valueType: BarcodeValueType.Unknown
          }));
        }
      };
      BarcodeScannerWeb.errorUnavailable = "This method is not available on this device.";
      BarcodeScannerWeb.errorUnimplemented = "Not implemented on web.";
    }
  });

  // node_modules/@capacitor/haptics/dist/esm/definitions.js
  var ImpactStyle, NotificationType;
  var init_definitions2 = __esm({
    "node_modules/@capacitor/haptics/dist/esm/definitions.js"() {
      (function(ImpactStyle2) {
        ImpactStyle2["Heavy"] = "HEAVY";
        ImpactStyle2["Medium"] = "MEDIUM";
        ImpactStyle2["Light"] = "LIGHT";
      })(ImpactStyle || (ImpactStyle = {}));
      (function(NotificationType2) {
        NotificationType2["Success"] = "SUCCESS";
        NotificationType2["Warning"] = "WARNING";
        NotificationType2["Error"] = "ERROR";
      })(NotificationType || (NotificationType = {}));
    }
  });

  // node_modules/@capacitor/haptics/dist/esm/web.js
  var web_exports5 = {};
  __export(web_exports5, {
    HapticsWeb: () => HapticsWeb
  });
  var HapticsWeb;
  var init_web5 = __esm({
    "node_modules/@capacitor/haptics/dist/esm/web.js"() {
      init_dist();
      init_definitions2();
      HapticsWeb = class extends WebPlugin {
        constructor() {
          super(...arguments);
          this.selectionStarted = false;
        }
        async impact(options) {
          const pattern = this.patternForImpact(options === null || options === void 0 ? void 0 : options.style);
          this.vibrateWithPattern(pattern);
        }
        async notification(options) {
          const pattern = this.patternForNotification(options === null || options === void 0 ? void 0 : options.type);
          this.vibrateWithPattern(pattern);
        }
        async vibrate(options) {
          const duration = (options === null || options === void 0 ? void 0 : options.duration) || 300;
          this.vibrateWithPattern([duration]);
        }
        async selectionStart() {
          this.selectionStarted = true;
        }
        async selectionChanged() {
          if (this.selectionStarted) {
            this.vibrateWithPattern([70]);
          }
        }
        async selectionEnd() {
          this.selectionStarted = false;
        }
        patternForImpact(style = ImpactStyle.Heavy) {
          if (style === ImpactStyle.Medium) {
            return [43];
          } else if (style === ImpactStyle.Light) {
            return [20];
          }
          return [61];
        }
        patternForNotification(type = NotificationType.Success) {
          if (type === NotificationType.Warning) {
            return [30, 40, 30, 50, 60];
          } else if (type === NotificationType.Error) {
            return [27, 45, 50];
          }
          return [35, 65, 21];
        }
        vibrateWithPattern(pattern) {
          if (navigator.vibrate) {
            navigator.vibrate(pattern);
          } else {
            throw this.unavailable("Browser does not support the vibrate API");
          }
        }
      };
    }
  });

  // node_modules/@capacitor/preferences/dist/esm/web.js
  var web_exports6 = {};
  __export(web_exports6, {
    PreferencesWeb: () => PreferencesWeb
  });
  var PreferencesWeb;
  var init_web6 = __esm({
    "node_modules/@capacitor/preferences/dist/esm/web.js"() {
      init_dist();
      PreferencesWeb = class extends WebPlugin {
        constructor() {
          super(...arguments);
          this.group = "CapacitorStorage";
        }
        async configure({ group }) {
          if (typeof group === "string") {
            this.group = group;
          }
        }
        async get(options) {
          const value = this.impl.getItem(this.applyPrefix(options.key));
          return { value };
        }
        async set(options) {
          this.impl.setItem(this.applyPrefix(options.key), options.value);
        }
        async remove(options) {
          this.impl.removeItem(this.applyPrefix(options.key));
        }
        async keys() {
          const keys = this.rawKeys().map((k) => k.substring(this.prefix.length));
          return { keys };
        }
        async clear() {
          for (const key of this.rawKeys()) {
            this.impl.removeItem(key);
          }
        }
        async migrate() {
          var _a;
          const migrated = [];
          const existing = [];
          const oldprefix = "_cap_";
          const keys = Object.keys(this.impl).filter((k) => k.indexOf(oldprefix) === 0);
          for (const oldkey of keys) {
            const key = oldkey.substring(oldprefix.length);
            const value = (_a = this.impl.getItem(oldkey)) !== null && _a !== void 0 ? _a : "";
            const { value: currentValue } = await this.get({ key });
            if (typeof currentValue === "string") {
              existing.push(key);
            } else {
              await this.set({ key, value });
              migrated.push(key);
            }
          }
          return { migrated, existing };
        }
        async removeOld() {
          const oldprefix = "_cap_";
          const keys = Object.keys(this.impl).filter((k) => k.indexOf(oldprefix) === 0);
          for (const oldkey of keys) {
            this.impl.removeItem(oldkey);
          }
        }
        get impl() {
          return window.localStorage;
        }
        get prefix() {
          return this.group === "NativeStorage" ? "" : `${this.group}.`;
        }
        rawKeys() {
          return Object.keys(this.impl).filter((k) => k.indexOf(this.prefix) === 0);
        }
        applyPrefix(key) {
          return this.prefix + key;
        }
      };
    }
  });

  // node_modules/@capgo/capacitor-health/dist/esm/web.js
  var web_exports7 = {};
  __export(web_exports7, {
    HealthWeb: () => HealthWeb
  });
  var HealthWeb;
  var init_web7 = __esm({
    "node_modules/@capgo/capacitor-health/dist/esm/web.js"() {
      init_dist();
      HealthWeb = class extends WebPlugin {
        async isAvailable() {
          return {
            available: false,
            platform: "web",
            reason: "Native health APIs are not accessible in a browser environment."
          };
        }
        async requestAuthorization(_options) {
          throw this.unimplemented("Health permissions are only available on native platforms.");
        }
        async checkAuthorization(_options) {
          throw this.unimplemented("Health permissions are only available on native platforms.");
        }
        async readSamples(_options) {
          throw this.unimplemented("Reading health data is only available on native platforms.");
        }
        async saveSample(_options) {
          throw this.unimplemented("Writing health data is only available on native platforms.");
        }
        async getPluginVersion() {
          return { version: "web" };
        }
        async openHealthConnectSettings() {
        }
        async showPrivacyPolicy() {
        }
        async queryWorkouts(_options) {
          throw this.unimplemented("Querying workouts is only available on native platforms.");
        }
        async queryAggregated(_options) {
          throw this.unimplemented("Querying aggregated data is only available on native platforms.");
        }
      };
    }
  });

  // node_modules/@capacitor-community/in-app-review/dist/esm/web.js
  var web_exports8 = {};
  __export(web_exports8, {
    InAppReviewWeb: () => InAppReviewWeb
  });
  var InAppReviewWeb;
  var init_web8 = __esm({
    "node_modules/@capacitor-community/in-app-review/dist/esm/web.js"() {
      init_dist();
      InAppReviewWeb = class extends WebPlugin {
        async requestReview() {
          throw this.unimplemented("Not implemented on web.");
        }
      };
    }
  });

  // node_modules/@capgo/native-purchases/dist/esm/web.js
  var web_exports9 = {};
  __export(web_exports9, {
    NativePurchasesWeb: () => NativePurchasesWeb
  });
  var NativePurchasesWeb;
  var init_web9 = __esm({
    "node_modules/@capgo/native-purchases/dist/esm/web.js"() {
      init_dist();
      NativePurchasesWeb = class extends WebPlugin {
        async configure(options) {
          void options;
        }
        async getUnfinishedTransactions(options) {
          void options;
          console.error("getUnfinishedTransactions only mocked in web");
          return { transactions: [] };
        }
        async finishTransaction(options) {
          void options;
          console.error("finishTransaction only mocked in web");
        }
        async restorePurchases() {
          console.error("restorePurchases only mocked in web");
        }
        async getProducts(options) {
          console.error("getProducts only mocked in web " + options);
          return { products: [] };
        }
        async getProduct(options) {
          console.error("getProduct only mocked in web " + options);
          return { product: {} };
        }
        async purchaseProduct(options) {
          console.error("purchaseProduct only mocked in web" + options);
          return { transactionId: "transactionId" };
        }
        async isSubscriptionReplacementSupported() {
          console.warn("isSubscriptionReplacementSupported only mocked in web");
          return { supported: false };
        }
        async isBillingSupported() {
          console.error("isBillingSupported only mocked in web");
          return { isBillingSupported: false };
        }
        async getPluginVersion() {
          console.warn("Cannot get plugin version in web");
          return { version: "default" };
        }
        async getPurchases(options) {
          console.error("getPurchases only mocked in web " + options);
          return { purchases: [] };
        }
        async manageSubscriptions() {
          console.error("manageSubscriptions only mocked in web");
        }
        async presentOfferCodeRedeemSheet() {
          console.error("presentOfferCodeRedeemSheet only mocked in web");
        }
        async acknowledgePurchase(options) {
          void options;
          console.error("acknowledgePurchase only mocked in web");
        }
        async consumePurchase(options) {
          void options;
          throw new Error("consumePurchase is only available on Android");
        }
        async getStorefront() {
          console.error("getStorefront only mocked in web");
          return { countryCode: "" };
        }
        async getAppTransaction() {
          console.error("getAppTransaction only mocked in web");
          return {
            appTransaction: {
              originalAppVersion: "1.0.0",
              originalPurchaseDate: (/* @__PURE__ */ new Date()).toISOString(),
              bundleId: "com.example.app",
              appVersion: "1.0.0",
              environment: null
            }
          };
        }
        async isEntitledToOldBusinessModel(options) {
          void options;
          console.error("isEntitledToOldBusinessModel only mocked in web");
          return {
            isOlderVersion: false,
            originalAppVersion: "1.0.0"
          };
        }
      };
    }
  });

  // node_modules/@capacitor/app/dist/esm/index.js
  init_dist();
  var App = registerPlugin("App", {
    web: () => Promise.resolve().then(() => (init_web(), web_exports)).then((m) => new m.AppWeb())
  });

  // src/foods-extra1.js
  var EXTRA1 = [
    // ── Tés e infusiones ──
    ["te-negro", "T\xE9 negro", "te negro|te ingles|english breakfast|earl grey|te earl grey|te rojo|pu erh|te pu erh|te de ceylan|te darjeeling", "1 taza", 250, 2, 0, 0.5, 0, "bebida"],
    ["te-verde", "T\xE9 verde", "te verde|te verde con menta|te moruno|te marroqui|te sencha|te jazmin|te de jazmin|te blanco|te oolong", "1 taza", 250, 2, 0, 0.4, 0, "bebida"],
    ["te-leche", "T\xE9 con leche", "te con leche|te negro con leche|te con un poco de leche", "1 taza", 250, 40, 2, 4, 1.5, "bebida"],
    ["chai-latte", "Chai latte", "chai|chai latte|te chai|te chai con leche", "1 taza", 300, 190, 6, 32, 4.5, "bebida"],
    ["matcha-latte", "Matcha latte", "matcha|matcha latte|te matcha|latte de matcha", "1 taza", 300, 160, 7, 20, 5.5, "bebida"],
    ["te-helado", "T\xE9 helado", "te helado|nestea|fuze tea|te frio|lipton ice tea|ice tea", "1 lata", 330, 85, 0, 21, 0, "bebida"],
    ["te-helado-zero", "T\xE9 helado sin az\xFAcar", "te helado sin azucar|nestea zero|fuze tea zero|ice tea zero", "1 lata", 330, 5, 0, 1, 0, "bebida"],
    ["kombucha", "Kombucha", "kombucha", "1 botella", 250, 40, 0, 9, 0, "bebida"],
    ["infusion-frutos", "Infusi\xF3n de frutos rojos", "infusion de frutos rojos|infusion de frutas|te de frutas|hibisco|te de hibisco|infusion de jengibre|jengibre con limon", "1 taza", 250, 4, 0, 1, 0, "bebida"],
    ["te-limon-miel", "T\xE9 con lim\xF3n y miel", "te con miel|infusion con miel|te con limon y miel|limon con miel", "1 taza", 250, 45, 0, 12, 0, "bebida"],
    ["mate", "Mate", "mate|yerba mate|chimarrao", "1 termo", 500, 10, 0, 2, 0, "bebida"],
    // ── Cafés ──
    ["cafe-hielo", "Caf\xE9 con hielo", "cafe con hielo|cafe del tiempo|cafe frio", "1 vaso", 100, 5, 0.2, 0.5, 0, "bebida"],
    ["carajillo", "Carajillo", "carajillo|cafe con licor|cafe con brandy|cafe con orujo|cafe irlandes|irish coffee", "1 taza", 80, 75, 0.1, 3, 0, "bebida"],
    ["flat-white", "Flat white", "flat white|cafe flat white", "1 taza", 200, 110, 6, 9, 5.5, "bebida"],
    ["cafe-mocha", "Mocha", "mocha|cafe mocha|mocaccino|moka", "1 taza", 300, 250, 9, 33, 9, "bebida"],
    ["frappuccino", "Frappuccino o caf\xE9 frapp\xE9", "frappuccino|frappe|cafe frappe|caramel frappuccino|granizado de cafe", "1 vaso grande", 400, 330, 5, 55, 11, "bebida"],
    ["caramel-macchiato", "Caramel macchiato", "caramel macchiato|latte de caramelo|latte con sirope|cafe con caramelo|latte de vainilla", "1 vaso", 350, 240, 9, 33, 7, "bebida"],
    ["cafe-descafeinado", "Descafeinado con leche", "descafeinado|descafeinado con leche|descafe|descafeinado de maquina|descafeinado de sobre", "1 taza", 200, 70, 4.7, 7, 2.4, "bebida"],
    ["cafe-leche-entera", "Caf\xE9 con leche entera", "cafe con leche entera", "1 taza", 200, 85, 4.5, 6.5, 4.5, "bebida"],
    ["cafe-desnatada", "Caf\xE9 con leche desnatada", "cafe con leche desnatada|cafe con desnatada|cafe con leche sin lactosa desnatada", "1 taza", 200, 45, 4.5, 7, 0.2, "bebida"],
    ["leche-sin-lactosa", "Leche sin lactosa", "leche sin lactosa|sin lactosa", "1 vaso", 250, 115, 8, 12, 4, "bebida"],
    ["leche-chocolate-caliente", "Leche con cacao y az\xFAcar", "leche con cacao|leche con chocolate|cacao puro con leche", "1 taza", 250, 200, 9, 26, 6.5, "bebida"],
    ["cafe-capsula", "Caf\xE9 de c\xE1psula", "capsula|nespresso|dolce gusto|cafe de capsula|ristretto|lungo", "1 taza", 40, 2, 0.1, 0, 0, "bebida"],
    // ── Refrescos, zumos, batidos ──
    ["tonica", "T\xF3nica", "tonica|schweppes|tonica schweppes", "1 botell\xEDn", 200, 70, 0, 17, 0, "bebida"],
    ["gaseosa", "Gaseosa o sif\xF3n", "gaseosa|casera|la casera|sifon|soda", "1 vaso", 250, 2, 0, 0, 0, "bebida"],
    ["sprite", "Refresco de lima-lim\xF3n", "sprite|seven up|7up|lima limon", "1 lata", 330, 130, 0, 33, 0, "bebida"],
    ["bebida-energetica", "Bebida energ\xE9tica", "red bull|monster|bebida energetica|burn|energetica", "1 lata", 330, 150, 0, 37, 0, "bebida"],
    ["bebida-energetica-zero", "Bebida energ\xE9tica sin az\xFAcar", "red bull sin azucar|monster zero|monster ultra|energetica zero", "1 lata", 330, 10, 0, 1, 0, "bebida"],
    ["zumo-manzana", "Zumo de manzana", "zumo de manzana|sidra sin alcohol|mosto|zumo de uva", "1 vaso", 200, 95, 0.2, 23, 0.2, "bebida"],
    ["zumo-tomate", "Zumo de tomate", "zumo de tomate|bloody mary sin alcohol", "1 vaso", 200, 35, 1.6, 7, 0.2, "bebida"],
    ["limonada", "Limonada", "limonada|agua de limon|granizado de limon", "1 vaso", 250, 100, 0.2, 26, 0, "bebida"],
    ["granizado", "Granizado", "granizado|granizada|slush|granizado de fresa", "1 vaso", 300, 170, 0, 42, 0, "bebida"],
    ["smoothie", "Smoothie de frutas", "batido de frutas|smoothie de frutas|batido verde|batido de platano y fresa", "1 vaso", 300, 170, 2.5, 38, 1, "bebida"],
    ["batido-proteinas-leche", "Batido de prote\xEDnas con leche", "batido de proteinas con leche|proteina con leche|batido de proteina con leche", "1 vaso", 280, 240, 32, 15, 5.5, "bebida"],
    ["batido-proteinas-agua", "Batido de prote\xEDnas con agua", "proteina con agua|batido de proteinas con agua|batido de proteina con agua", "1 vaso", 280, 120, 24, 3, 1.5, "bebida"],
    ["kefir-bebida", "K\xE9fir para beber", "kefir|kefir liquido|kefir de leche|vaso de kefir", "1 vaso", 200, 120, 7, 8, 6.5, "bebida"],
    ["leche-merengada", "Leche merengada", "leche merengada", "1 vaso", 250, 260, 8, 38, 8, "bebida"],
    ["agua-sabor", "Agua con sabor", "agua con sabor|aquabona sabor|agua saborizada|levite", "1 botella", 500, 60, 0, 15, 0, "bebida"],
    ["bebida-vegetal-avellana", "Bebida de avellana", "leche de avellana|bebida de avellana|leche de nueces", "1 vaso", 250, 75, 1, 8, 4, "bebida"],
    ["bebida-chocolate-avena", "Bebida de avena con cacao", "avena con cacao|leche de avena con chocolate|bebida de avena con chocolate", "1 vaso", 250, 150, 2.5, 26, 3.5, "bebida"],
    // ── Alcohol ──
    ["cerveza-tostada", "Cerveza tostada o especial", "cerveza tostada|cerveza negra|guinness|ipa|cerveza artesana|cerveza de abadia|1906|alhambra reserva|cerveza especial", "1 tercio", 330, 190, 1.8, 15, 0, "bebida"],
    ["tercio-sin", "Tercio o lata de cerveza sin alcohol", "tercio sin alcohol|lata sin alcohol|botellin sin alcohol|lata de cerveza sin alcohol|tercio de cerveza sin alcohol|botella de cerveza sin alcohol|cerveza 0,0 en lata|mahou sin|mahou 0,0|estrella 0,0|san miguel 0,0|cruzcampo sin|heineken 0.0|heineken 0,0|amstel 0,0|buckler|ambar sin|alhambra sin|voll damm sin|damm sin alcohol", "1 tercio", 330, 80, 0.8, 17, 0, "bebida"],
    ["cerveza-sin-tostada", "Cerveza sin alcohol tostada", "sin alcohol tostada|0,0 tostada|cerveza sin alcohol tostada|tostada sin alcohol|ambar tostada 0,0|mahou 0,0 tostada|cerveza negra sin alcohol", "1 tercio", 330, 105, 1, 23, 0, "bebida"],
    ["radler-sin", "Cerveza sin alcohol con lim\xF3n", "sin alcohol con limon|radler 0,0|cerveza sin alcohol con limon|clara sin alcohol|clara 0,0|shandy sin alcohol|sin con limon", "1 lata", 330, 95, 0.5, 22, 0, "bebida"],
    ["jarra-sin", "Jarra de cerveza sin alcohol", "jarra sin alcohol|jarra de cerveza sin alcohol|pinta sin alcohol|doble sin alcohol|tubo sin alcohol", "1 jarra", 500, 120, 1.2, 25, 0, "bebida"],
    ["jarra-cerveza", "Jarra de cerveza", "jarra|jarra de cerveza|pinta|doble de cerveza|tubo de cerveza|cana doble", "1 jarra", 500, 215, 2, 17.5, 0, "bebida"],
    ["cerveza-limon", "Cerveza con lim\xF3n (clara)", "clara|clara con limon|clara de limon|radler|shandy|cerveza con limon|cerveza con gaseosa", "1 ca\xF1a", 250, 85, 0.5, 12, 0, "bebida"],
    ["vino-rosado", "Copa de vino rosado", "vino rosado|rosado|lambrusco", "1 copa", 150, 120, 0.1, 5, 0, "bebida"],
    ["vino-dulce", "Copa de vino dulce", "vino dulce|moscatel|pedro ximenez|oporto|jerez dulce|mistela", "1 copita", 75, 120, 0.1, 13, 0, "bebida"],
    ["fino", "Fino o manzanilla de Jerez", "fino|manzanilla de sanlucar|jerez|amontillado|copa de fino", "1 catavino", 75, 90, 0.1, 1, 0, "bebida"],
    ["sidra", "Sidra", "sidra|sidra natural|vaso de sidra", "1 vaso", 200, 85, 0, 6, 0, "bebida"],
    ["cava-copa", "Copa de cava o champ\xE1n", "copa de cava|copa de champan|prosecco|espumoso", "1 copa", 120, 90, 0.2, 2, 0, "bebida"],
    ["chupito", "Chupito de licor", "orujo|pacharan|anis|hierbas|licor de hierbas|limoncello|jagermeister|tequila|chupito de tequila", "1 chupito", 40, 110, 0, 6, 0, "bebida"],
    ["whisky-solo", "Copa de whisky, ron o ginebra solo", "whisky solo|whisky|ron solo|ginebra sola|vodka solo|brandy|cognac|cognac solo|copa de brandy", "1 copa", 50, 115, 0, 0, 0, "bebida"],
    ["mojito", "Mojito o c\xF3ctel", "mojito|coctel|cocktail|caipirinha|margarita|daiquiri|pina colada|sex on the beach|cosmopolitan|spritz|aperol spritz", "1 copa", 250, 230, 0.2, 25, 0, "bebida"],
    ["calimocho", "Calimocho", "calimocho|kalimotxo|vino con cola", "1 vaso", 300, 175, 0.1, 22, 0, "bebida"],
    ["sangria-jarra", "Sangr\xEDa", "sangria|vaso de sangria|jarra de sangria|sangria casera", "1 vaso", 250, 150, 0.2, 18, 0, "bebida"],
    ["cubata-zero", "Cubata con refresco zero", "cubata con zero|ron con cola zero|gin tonic light|whisky con cola zero|copa con zero", "1 copa", 250, 120, 0, 0, 0, "bebida"],
    // ── Chocolates ──
    ["chocolate-leche", "Chocolate con leche", "chocolate con leche|onza de chocolate con leche|onzas de chocolate con leche|milka|tableta de chocolate con leche|nestle extrafino|chocolate de milka", "2 onzas", 20, 107, 1.5, 11, 6.3, "dulce"],
    ["chocolate-blanco", "Chocolate blanco", "chocolate blanco|onza de chocolate blanco|onzas de chocolate blanco|tableta de chocolate blanco|milkybar", "2 onzas", 20, 108, 1.2, 12, 6.4, "dulce"],
    ["chocolate-85", "Chocolate negro 85 %", "chocolate 85|chocolate negro 85|chocolate 90|chocolate puro|chocolate 99|chocolate amargo", "2 onzas", 20, 120, 2, 4, 10, "dulce"],
    ["chocolate-almendras", "Chocolate con almendras", "chocolate con almendras|tableta con almendras|chocolate con avellanas|chocolate con frutos secos", "2 onzas", 20, 110, 2, 9, 7, "dulce"],
    ["chocolate-sin-azucar", "Chocolate sin az\xFAcar", "chocolate sin azucar|chocolate sin azucares anadidos|valor sin azucar", "2 onzas", 20, 95, 1.5, 9, 7, "dulce"],
    ["kitkat", "KitKat", "kitkat|kit kat", "1 barrita", 41, 210, 2.7, 25, 11, "dulce"],
    ["twix", "Twix, Mars o Snickers", "twix|mars|snickers|bounty|milky way|lion", "1 barrita", 50, 245, 3.5, 30, 12.5, "dulce"],
    ["kinder-bueno", "Kinder Bueno", "kinder bueno|kinder|kinder chocolate|huevo kinder|kinder maxi", "1 barrita", 21.5, 122, 2, 10.6, 8, "dulce"],
    ["ferrero", "Bomb\xF3n (Ferrero Rocher o similar)", "ferrero|ferrero rocher|bombon|bombones|bombon de chocolate|mon cheri|trufa de chocolate|trufas", "1 bomb\xF3n", 12.5, 73, 1, 5, 5.3, "dulce"],
    ["conguitos", "Conguitos o lacasitos", "conguitos|lacasitos|m&m|m and m|mms|smarties|chocolatinas de colores", "1 bolsita", 40, 200, 3.5, 26, 9, "dulce"],
    ["huevo-chocolate", "Figura de chocolate", "huevo de chocolate|huevo de pascua|figura de chocolate|santa de chocolate", "1 unidad", 50, 270, 3.5, 29, 15.5, "dulce"],
    ["chocolate-taza-pequena", "Chocolate a la taza (peque\xF1o)", "chocolate pequeno|tacita de chocolate|chocolate a la taza pequeno", "1 tacita", 120, 140, 3.5, 20, 5, "bebida"],
    ["crema-chocolate-blanco", "Crema de chocolate blanco untable", "crema de chocolate blanco|nocilla blanca|crema blanca untable", "1 cucharada", 20, 110, 1, 11, 7, "desayuno"],
    ["nutella", "Nutella", "nutella|crema de cacao y avellanas|nutella en pan", "1 cucharada", 20, 108, 1.2, 11.5, 6.2, "desayuno"],
    // ── Desayunos ──
    ["tostada-aceite", "Tostada con aceite", "tostada con aceite|pan con aceite|tostada de aceite|tostada con aceite y sal|pan tostado con aceite", "1 tostada", 70, 230, 5, 32, 9, "desayuno"],
    ["tostada-mermelada", "Tostada con mantequilla y mermelada", "tostada con mermelada|tostada con mantequilla y mermelada|pan con mermelada", "1 tostada", 85, 270, 5, 44, 8, "desayuno"],
    ["tostada-tomate-jamon", "Tostada con tomate y jam\xF3n", "tostada con tomate y jamon|pan con tomate y jamon|tostada de jamon con tomate|tostada completa", "1 tostada", 110, 310, 16, 33, 13, "desayuno"],
    ["tostada-salmon", "Tostada con salm\xF3n ahumado", "tostada de salmon|tostada con salmon|salmon ahumado con pan|tostada de salmon y queso", "1 tostada", 100, 250, 14, 25, 10, "desayuno"],
    ["tostada-queso-fresco", "Tostada con queso fresco", "tostada con queso fresco|tostada de queso fresco|tostada con queso batido|tostada con requeson", "1 tostada", 100, 210, 10, 27, 6, "desayuno"],
    ["tostada-huevo", "Tostada con huevo", "tostada con huevo|tostada de huevo|huevo en tostada|tostada con huevo poche", "1 tostada", 110, 250, 11, 25, 12, "desayuno"],
    ["tostada-crema-cacahuete", "Tostada con crema de cacahuete", "tostada con crema de cacahuete|tostada de cacahuete|pan con mantequilla de cacahuete|tostada con platano y cacahuete", "1 tostada", 80, 290, 10, 29, 15, "desayuno"],
    ["tostada-nutella", "Tostada con Nutella", "tostada con nutella|tostada con nocilla|pan con nocilla|pan con chocolate", "1 tostada", 80, 300, 6, 42, 12, "desayuno"],
    ["tostada-pate", "Tostada con pat\xE9", "tostada con pate|pan con pate|tostada de pate|pate|foie gras", "1 tostada", 80, 260, 8, 26, 14, "desayuno"],
    ["tostada-sobrasada", "Tostada con sobrasada", "tostada con sobrasada|pan con sobrasada|sobrasada con miel", "1 tostada", 80, 330, 8, 26, 21, "desayuno"],
    ["pan-manteca", "Tostada con manteca color\xE1", "manteca colora|zurrapa|manteca colorada|tostada con manteca", "1 tostada", 80, 330, 7, 26, 22, "desayuno"],
    ["mollete-desayuno", "Mollete con aceite y tomate", "mollete con aceite|mollete con tomate|mollete de antequera", "1 mollete", 110, 330, 8, 48, 11, "desayuno"],
    ["pan-catalan", "Pan con tomate", "pa amb tomaquet|pan con tomate|pan tumaca|pan amb tomaca", "2 rebanadas", 110, 280, 7, 42, 9, "desayuno"],
    ["tortitas-americanas", "Tortitas (pancakes)", "tortitas|pancakes|tortitas americanas|tortitas con sirope|crepes|crepe|creps|filloas|hojuelas", "3 unidades", 150, 340, 9, 50, 11, "desayuno"],
    ["gofre", "Gofre", "gofre|gofres|waffle|waffles", "1 unidad", 100, 310, 6, 38, 15, "desayuno"],
    ["tortitas-arroz", "Tortitas de arroz o ma\xEDz", "tortitas de arroz|tortita de arroz|tortitas de maiz|tortita de maiz|galletas de arroz|tortitas de arroz con chocolate", "2 unidades", 16, 60, 1.3, 13, 0.4, "desayuno"],
    ["granola", "Granola o muesli", "granola|muesli|musli|crunchy|cereales con frutos secos|granola casera", "1 bol peque\xF1o", 50, 220, 5, 31, 8.5, "desayuno"],
    ["cereales-chocolate", "Cereales de chocolate", "cereales de chocolate|choco krispies|chocapic|cereales con chocolate|smacks|frosties|cheerios|lion cereales|special k", "1 bol", 40, 155, 3, 32, 1.8, "desayuno"],
    ["corn-flakes", "Copos de ma\xEDz", "corn flakes|copos de maiz|kellogs|cereales sin azucar|copos de trigo|all bran|fitness", "1 bol", 40, 150, 3, 33, 0.4, "desayuno"],
    ["bol-cereales-leche", "Bol de cereales con leche", "cereales con leche|bol de cereales con leche|cola cao con cereales|tazon de cereales", "1 bol", 290, 265, 11, 45, 4.5, "desayuno"],
    ["avena-leche", "Copos de avena con leche", "avena con leche|copos de avena con leche|bol de avena con leche", "1 bol", 290, 265, 13, 39, 7, "desayuno"],
    ["overnight-oats", "Overnight oats", "overnight oats|avena nocturna|avena de la noche|avena con yogur", "1 tarro", 250, 340, 15, 48, 9, "desayuno"],
    ["bowl-acai", "A\xE7a\xED bowl", "acai|acai bowl|bowl de acai|smoothie bowl", "1 bol", 300, 380, 6, 60, 13, "desayuno"],
    ["yogur-granola", "Yogur con granola y fruta", "yogur con granola|yogur con muesli|yogur con cereales|yogur con fruta y granola|bol de yogur", "1 bol", 250, 300, 11, 42, 10, "desayuno"],
    ["pan-leche", "Pan de leche o brioche", "pan de leche|brioche|bollito de leche|suizo|bollo suizo", "1 unidad", 50, 175, 4.5, 26, 5.5, "bolleria"],
    ["pan-pasas", "Pan de pasas o de nueces", "pan de pasas|pan de nueces|pan con pasas|pan de frutas", "1 rebanada", 50, 140, 4, 25, 2.5, "pan"],
    // ── Panes ──
    ["pan-centeno", "Pan de centeno", "pan de centeno|centeno|pan negro|pan aleman", "1 rebanada", 40, 95, 3.4, 18, 0.7, "pan"],
    ["pan-espelta", "Pan de espelta", "pan de espelta|espelta|pan de masa madre|masa madre|pan artesano|pan de semillas|pan multicereal|pan de cereales", "1 rebanada", 40, 100, 3.8, 18, 1.2, "pan"],
    ["baguette", "Barra de pan entera", "barra de pan|baguette|pan de barra|chapata|chapata entera|pistola|barra entera", "1 barra", 250, 665, 22, 138, 3.3, "pan"],
    ["pan-hamburguesa", "Pan de hamburguesa", "pan de hamburguesa|pan de perrito|pan brioche hamburguesa|bollo de hamburguesa", "1 unidad", 60, 165, 5.5, 29, 3, "pan"],
    ["pan-pita", "Pan de pita o tortilla de trigo", "pan pita|pita|pan de pita|tortilla de trigo|tortilla mexicana|fajita|wrap de trigo|pan naan|naan|pan arabe", "1 unidad", 60, 165, 5, 33, 1.2, "pan"],
    ["picos", "Picos o rega\xF1\xE1s", "picos|picos de pan|reganas|reganas de sevilla|colines|grissini|palitos de pan|rosquilletas|bastoncillos", "1 pu\xF1ado", 25, 105, 3, 17, 2.8, "pan"],
    ["biscotes", "Biscotes o pan tostado de paquete", "biscotes|pan tostado|tostadas de paquete|pan tostado de paquete|bimbo tostado|biscote", "2 unidades", 20, 80, 2.4, 15, 1.2, "pan"],
    ["pan-sin-gluten", "Pan sin gluten", "pan sin gluten|pan schar|sin gluten", "1 rebanada", 40, 100, 1.5, 19, 2, "pan"],
    ["pan-molde-integral", "Pan de molde integral", "pan de molde integral|pan bimbo integral|pan integral de molde|molde integral", "2 rebanadas", 55, 135, 6.5, 22, 2, "pan"],
    ["pan-ajo", "Pan de ajo", "pan de ajo|pan con ajo|garlic bread|pan de ajo con queso", "2 rebanadas", 60, 210, 5, 25, 10, "pan"],
    ["torta-aceite", "Torta de aceite", "torta de aceite|tortas de aceite|ines rosales|torta de anis", "1 unidad", 30, 140, 2.4, 19, 6, "bolleria"],
    // ── Bollería ──
    ["croissant-chocolate", "Croissant de chocolate", "croissant de chocolate|croissant relleno|croissant con chocolate|cruasan de chocolate", "1 unidad", 80, 340, 6, 38, 18, "bolleria"],
    ["croissant-mixto", "Croissant mixto", "croissant mixto|croissant de jamon y queso|cruasan mixto|croissant relleno de jamon", "1 unidad", 120, 400, 16, 30, 24, "bolleria"],
    ["croissant-pistacho", "Croissant de pistacho", "croissant de pistacho|croasan de pistacho|cruasan de pistacho|croissant relleno de pistacho|croissant con crema de pistacho", "1 unidad", 110, 480, 9, 45, 29, "bolleria"],
    ["croissant-choco-blanco", "Croissant de chocolate blanco", "croissant de chocolate blanco|croasan de chocolate blanco|cruasan de chocolate blanco|croissant con chocolate blanco", "1 unidad", 90, 390, 6, 42, 21, "bolleria"],
    ["croissant-lotus", "Croissant relleno (Lotus, Kinder, Nutella\u2026)", "croissant de lotus|croissant de kinder|croissant de nutella|croissant de crema|croissant de nata|croissant relleno de crema|croissant de dulce de leche|croissant de frambuesa|croissant de avellana|croissant de turron|croasan relleno", "1 unidad", 110, 470, 7, 50, 26, "bolleria"],
    ["croissant-almendra", "Croissant de almendra", "croissant de almendra|croissant de almendras|croasan de almendra|croissant con almendras", "1 unidad", 100, 430, 9, 40, 26, "bolleria"],
    ["croissant-plancha", "Croissant a la plancha con mantequilla", "croissant a la plancha|croissant con mantequilla|croissant con mantequilla y mermelada|croasan a la plancha", "1 unidad", 75, 370, 5.5, 34, 23, "bolleria"],
    ["croissant-integral", "Croissant integral", "croissant integral|croasan integral|croissant de espelta", "1 unidad", 60, 240, 5, 26, 13, "bolleria"],
    ["croissant-mini", "Mini croissant", "mini croissant|croissant pequeno|minicroissant|croissant de bolsa", "1 unidad", 30, 125, 2.5, 14, 6.5, "bolleria"],
    ["ensaimada", "Ensaimada", "ensaimada|ensaimada de mallorca|ensaimada rellena", "1 unidad", 80, 330, 6, 42, 15, "bolleria"],
    ["berlina", "Berlina o bollo relleno", "berlina|bola de berlin|bollo relleno|bollo de crema|pepito de crema|bomba de crema", "1 unidad", 90, 330, 5.5, 40, 16, "bolleria"],
    ["caracola", "Caracola o rollo de canela", "caracola|caracola de pasas|rollo de canela|caracola de canela", "1 unidad", 100, 380, 6, 52, 16, "bolleria"],
    ["bollycao", "Bollycao o bollo industrial", "bollycao|bollo de chocolate|panteras rosas|pantera rosa|tigreton|bony|phoskitos|weikis|bollo industrial", "1 unidad", 60, 240, 4, 32, 11, "bolleria"],
    ["sobao", "Sobao pasiego", "sobao|sobaos|sobao pasiego|quesada|quesada pasiega", "1 unidad", 50, 225, 3, 24, 13, "bolleria"],
    ["muffin", "Muffin", "muffin|muffin de chocolate|muffin de arandanos|madalena grande|cupcake|cupcakes", "1 unidad", 110, 420, 6, 55, 20, "bolleria"],
    ["brownie", "Brownie", "brownie|brownies|brownie de chocolate", "1 porci\xF3n", 70, 300, 4, 38, 15, "postre"],
    ["cookie", "Cookie grande", "cookie|cookies|galleta grande|cookie de chocolate|galleta americana", "1 unidad", 60, 280, 3.5, 37, 13, "dulce"],
    ["palmerita", "Palmeritas", "palmeritas|palmerita|minipalmeras|hojaldrinas|hojaldre", "3 unidades", 30, 165, 1.8, 17, 10, "bolleria"],
    ["rosquillas", "Rosquillas", "rosquilla|rosquillas|rosquillas de anis|rosquillas de san isidro|roscos|roscos fritos|pestinos|pestino|bunuelo|bunuelos", "2 unidades", 50, 220, 3.5, 28, 10.5, "bolleria"],
    ["bizcocho-chocolate", "Bizcocho de chocolate", "bizcocho de chocolate|bizcocho de yogur con chocolate|bizcocho marmolado|plum cake|plumcake", "1 porci\xF3n", 80, 330, 5, 42, 16, "bolleria"],
    ["bizcocho-zanahoria", "Tarta de zanahoria", "tarta de zanahoria|carrot cake|bizcocho de zanahoria", "1 porci\xF3n", 120, 420, 5, 48, 23, "postre"],
    ["napolitana-crema", "Napolitana de crema", "napolitana de crema|napolitana de crema pastelera", "1 unidad", 90, 330, 6, 40, 16, "bolleria"],
    ["napolitana-jamon", "Napolitana de jam\xF3n y queso", "napolitana de jamon y queso|napolitana salada|napolitana mixta", "1 unidad", 100, 350, 12, 30, 20, "bolleria"],
    ["palmera-chocolate", "Palmera de chocolate", "palmera de chocolate|palmera con chocolate|palmera banada|palmera de huevo", "1 unidad", 100, 520, 6, 50, 33, "bolleria"],
    ["xuxo", "Xuxo", "xuxo|xuxos|chucho de crema", "1 unidad", 90, 380, 5, 40, 22, "bolleria"],
    ["tortel", "Tortel o rosc\xF3n peque\xF1o", "tortel|rosco de hojaldre|tortel de nata", "1 porci\xF3n", 80, 330, 5, 36, 18, "bolleria"],
    ["gofre-belga", "Gofre con nata y chocolate", "gofre con nata|gofre con chocolate y nata|gofre con chocolate|waffle con nata", "1 unidad", 150, 480, 7, 52, 27, "postre"],
    // ── Lácteos ──
    ["yogur-desnatado", "Yogur desnatado", "yogur desnatado|yogur 0|yogur 0 %|yogur light|yogur desnatado natural|yogur desnatado de sabores|vitalinea|danone 0", "1 unidad", 125, 50, 5.5, 7, 0.2, "lacteo"],
    ["yogur-bebible", "Yogur l\xEDquido", "yogur liquido|yogur bebible|actimel|yogur para beber|danacol|bifidus liquido", "1 botellita", 100, 75, 2.8, 12, 1.5, "lacteo"],
    ["yogur-azucarado", "Yogur natural azucarado", "yogur azucarado|yogur natural azucarado|yogur con azucar", "1 unidad", 125, 100, 4.5, 16, 2, "lacteo"],
    ["yogur-vegetal", "Yogur de soja o coco", "yogur de soja|yogur vegetal|yogur de coco|yogur de avena|alpro yogur", "1 unidad", 125, 85, 4.5, 6, 4.5, "lacteo"],
    ["skyr", "Skyr o queso batido", "skyr|queso batido|queso fresco batido|queso batido 0|quark", "1 tarrina", 150, 95, 16, 6, 0.3, "lacteo"],
    ["requeson", "Reques\xF3n", "requeson|ricotta|cottage|queso cottage|mato|queso mato", "100 g", 100, 105, 11, 3.5, 5, "lacteo"],
    ["mozzarella", "Mozzarella", "mozzarella|mozarela|bola de mozzarella|mozzarella fresca", "1/2 bola", 60, 150, 11, 1, 11, "lacteo"],
    ["queso-burgos-light", "Queso de Burgos 0 %", "queso de burgos 0|queso fresco desnatado|burgos light|queso fresco 0", "1 tarrina", 80, 55, 9, 3.5, 0.3, "lacteo"],
    ["queso-cabra", "Queso de cabra", "queso de cabra|rulo de cabra|queso de rulo|queso de cabra a la plancha|rulo de cabra a la plancha", "2 rodajas", 40, 135, 8, 0.5, 11, "lacteo"],
    ["queso-azul", "Queso azul", "queso azul|cabrales|roquefort|gorgonzola|valdeon|queso de cabrales", "1 trozo", 30, 110, 6.5, 0.5, 9, "lacteo"],
    ["queso-brie", "Brie o camembert", "brie|camembert|queso brie|queso cremoso", "1 trozo", 40, 135, 8, 0.2, 11, "lacteo"],
    ["queso-gouda", "Queso gouda o edam", "gouda|edam|queso gouda|queso edam|emmental|queso suizo|cheddar|queso cheddar|havarti|queso de barra", "2 lonchas", 40, 145, 10, 0, 11.5, "lacteo"],
    ["queso-lonchas", "Queso en lonchas", "queso en lonchas|loncha de queso|lonchas de queso|queso de sandwich|tranchetes|queso fundido|quesitos|quesito|el caserio|la vaca que rie", "1 loncha", 20, 60, 3.5, 1, 4.5, "lacteo"],
    ["queso-parmesano", "Parmesano o grana padano", "parmesano|grana padano|queso parmesano|lascas de parmesano|pecorino", "1 trozo", 20, 80, 7, 0, 5.8, "lacteo"],
    ["queso-crema", "Queso crema", "queso crema|philadelphia|queso untable|queso para untar|crema de queso", "1 cucharada", 20, 50, 1.2, 0.8, 4.7, "lacteo"],
    ["queso-feta", "Queso feta", "feta|queso feta|queso griego|halloumi|queso halloumi", "1 trozo", 40, 105, 5.7, 1.5, 8.5, "lacteo"],
    ["queso-manchego-semi", "Queso manchego semicurado", "queso manchego|semicurado|queso semicurado|queso de oveja|idiazabal|zamorano|mahon|queso de mahon|tetilla|queso tetilla|san simon", "3 lonchas", 40, 160, 10, 0.2, 13, "lacteo"],
    ["cuajada-miel", "Cuajada con miel", "cuajada con miel|cuajada con azucar|mamia", "1 unidad", 150, 210, 7, 26, 8.5, "postre"],
    ["natillas-light", "Natillas o flan light", "natillas light|flan light|natillas 0|postre lacteo light|flan sin azucar|natillas sin azucar", "1 unidad", 125, 85, 4, 13, 1.8, "postre"],
    ["petit-suisse", "Petit suisse", "petit suisse|petit|danonino|petitsuisse|yogur de fresa para ninos", "2 unidades", 100, 130, 6, 14, 5.5, "lacteo"],
    ["nata-montada", "Nata montada", "nata montada|nata de spray|chantilly|crema batida|nata con azucar", "2 cucharadas", 30, 90, 0.6, 3, 8.5, "postre"],
    ["leche-condensada", "Leche condensada", "leche condensada|condensada", "1 cucharada", 20, 65, 1.6, 11, 1.7, "basico"],
    ["mantequilla-light", "Margarina o mantequilla light", "mantequilla light|flora|tulipan|margarina light|mantequilla ligera", "1 porci\xF3n", 10, 50, 0, 0.1, 5.5, "basico"],
    ["ghee", "Ghee", "ghee|mantequilla clarificada", "1 cucharada", 10, 90, 0, 0, 10, "basico"],
    // ── Huevos ──
    ["huevo-poche", "Huevo poch\xE9", "huevo poche|huevo escalfado|huevos poche|huevo pochado|huevo benedictine", "1 unidad", 50, 72, 6.3, 0.4, 5, "huevo"],
    ["huevo-plancha", "Huevo a la plancha", "huevo a la plancha|huevo plancha|huevo sin aceite|huevo a la plancha sin aceite", "1 unidad", 50, 85, 6.3, 0.4, 6.5, "huevo"],
    ["huevos-fritos-patatas", "Huevos fritos con patatas", "huevos con patatas|huevos fritos con patatas|huevo con patatas|huevos con patatas fritas|plato combinado de huevos", "1 plato", 320, 680, 18, 45, 48, "huevo"],
    ["huevos-chorizo", "Huevos fritos con chorizo", "huevos con chorizo|huevos fritos con chorizo|huevos con chistorra|huevos con jamon|huevos con bacon", "1 plato", 200, 520, 25, 4, 45, "huevo"],
    ["tortilla-patatas-cebolla", "Pincho de tortilla con cebolla", "tortilla con cebolla|tortilla de patatas con cebolla|pincho de tortilla con cebolla", "1 pincho", 150, 270, 8, 22, 17, "huevo"],
    ["tortilla-espinacas", "Tortilla de verduras", "tortilla de espinacas|tortilla de calabacin|tortilla de verduras|tortilla de champinones|tortilla de esparragos|tortilla de alcachofas", "1 raci\xF3n", 150, 200, 13, 5, 14, "huevo"],
    ["tortilla-atun", "Tortilla de at\xFAn o de queso", "tortilla de atun|tortilla de queso|tortilla de jamon|tortilla de jamon y queso|omelette|omelet|tortilla rellena", "1 unidad", 150, 280, 22, 1.5, 20, "huevo"],
    ["tortilla-claras", "Tortilla de claras", "tortilla de claras|claras a la plancha|revuelto de claras|claras revueltas|claras de huevo", "1 raci\xF3n", 150, 75, 16, 1, 0.3, "huevo"],
    ["revuelto-setas", "Revuelto de setas o gambas", "revuelto de setas|revuelto de gambas|revuelto de ajetes|revuelto de esparragos|revuelto de bacalao|revuelto de morcilla|revuelto de champinones", "1 raci\xF3n", 200, 330, 18, 5, 26, "huevo"],
    ["huevos-estrellados", "Huevos estrellados", "huevos estrellados|huevos rotos con jamon|huevos rotos con chistorra|huevos estrellados con jamon", "1 raci\xF3n", 300, 720, 25, 40, 50, "huevo"],
    ["huevos-flamenca", "Huevos a la flamenca", "huevos a la flamenca|huevos al plato|shakshuka|huevos con tomate|huevos en salsa", "1 raci\xF3n", 300, 420, 20, 18, 30, "huevo"],
    ["huevo-rellenos", "Huevos rellenos", "huevos rellenos|huevo relleno|huevos rellenos de atun|huevos mimosa", "2 mitades", 80, 180, 9, 1.5, 15, "huevo"],
    ["huevo-codorniz", "Huevos de codorniz", "huevo de codorniz|huevos de codorniz", "3 unidades", 30, 48, 4, 0.1, 3.3, "huevo"]
  ];

  // src/foods-extra2.js
  var EXTRA2 = [
    // ── Tapas típicas ──
    ["tapa-ensaladilla", "Tapa de ensaladilla rusa", "tapa de ensaladilla|tapita de ensaladilla|pincho de ensaladilla|ensaladilla con picos", "1 tapa", 100, 180, 4, 10, 14, "tapa"],
    ["tapa-tortilla", "Tapa de tortilla", "tapa de tortilla|tapita de tortilla|cuna de tortilla", "1 tapa", 70, 125, 4, 10, 8, "tapa"],
    ["tapa-bravas", "Tapa de bravas", "tapa de bravas|tapita de bravas|patatas bravas tapa", "1 tapa", 100, 190, 2, 20, 11.5, "tapa"],
    ["tapa-croquetas", "Croqueta suelta", "croqueta|una croqueta|croqueta de jamon|croqueta de pollo|croqueta de bacalao|croqueta de setas|croqueta de cocido|croqueta de queso azul|croqueta de choco", "1 unidad", 30, 75, 2.5, 7, 4.2, "tapa"],
    ["tapa-montadito-lomo", "Montadito de lomo", "montadito de lomo|serranito pequeno|montadito de cerdo|montadito de solomillo|montadito de carne mechada", "1 unidad", 80, 230, 13, 22, 10, "tapa"],
    ["serranito", "Serranito", "serranito|bocadillo serranito|serranito de lomo|serranito de pollo", "1 unidad", 230, 560, 32, 55, 24, "bocadillo"],
    ["pincho-tortilla-pimiento", "Pincho de tortilla con pimiento", "pincho de tortilla con pimiento|tortilla con pimientos", "1 pincho", 160, 300, 9, 22, 20, "tapa"],
    ["gilda", "Gilda", "gilda|gildas|pincho de guindilla", "1 unidad", 15, 45, 2.5, 0.5, 3.8, "tapa"],
    ["pintxo-bacalao", "Pintxo de bacalao", "pintxo de bacalao|pincho de bacalao|tosta de bacalao|pintxo de pimiento y bacalao|brandada", "1 unidad", 70, 150, 9, 14, 6.5, "tapa"],
    ["pintxo-txaka", "Pintxo de txaka o de cangrejo", "txaka|pintxo de txaka|pastel de cabracho|pintxo de cangrejo|tosta de txaka|pastel de pescado", "1 unidad", 70, 170, 6, 15, 9.5, "tapa"],
    ["tosta-jamon", "Tosta de jam\xF3n con tomate", "tosta de jamon|tosta con jamon|tosta de jamon y tomate|tosta de solomillo", "1 unidad", 90, 230, 12, 22, 10, "tapa"],
    ["tosta-escalivada", "Tosta de escalivada o pisto", "tosta de escalivada|tosta de pisto|tosta de verduras|tosta de berenjena", "1 unidad", 100, 180, 4, 22, 8.5, "tapa"],
    ["tosta-anchoas", "Tosta de anchoas", "tosta de anchoas|anchoas del cantabrico|anchoas con pan|boqueron con anchoa|matrimonio", "1 unidad", 60, 150, 8, 14, 7, "tapa"],
    ["pan-tomate-jamon-tapa", "Pan con tomate y jam\xF3n (tapa)", "pan con jamon|pan tumaca con jamon|pan con tomate y jamon tapa", "1 tapa", 70, 180, 9, 18, 8, "tapa"],
    ["pincho-moruno-tapa", "Pincho moruno (tapa)", "tapa de pincho moruno|pinchito|pinchitos|pinchito moruno", "1 pinchito", 70, 160, 14, 1, 11, "tapa"],
    ["chopitos", "Chopitos o puntillitas", "chopitos|puntillitas|puntillas|chipirones fritos|chipirones|chocos fritos|choco frito|rabas fritas", "1 raci\xF3n", 150, 340, 20, 20, 20, "tapa"],
    ["pescaito-frito", "Pesca\xEDto frito", "pescaito|pescaito frito|fritura|fritura de pescado|fritura malaguena|pescado frito variado|adobo|bienmesabe|salmonetes fritos", "1 raci\xF3n", 200, 460, 32, 18, 28, "tapa"],
    ["calamares-romana-tapa", "Calamares a la romana", "anillas de calamar|calamar rebozado|anillas de calamar rebozadas", "1 raci\xF3n", 150, 380, 18, 25, 23, "tapa"],
    ["calamares-plancha", "Calamares a la plancha", "calamares a la plancha|calamar a la plancha|calamar plancha|chipirones encebollados", "1 raci\xF3n", 200, 210, 32, 4, 7, "pescado"],
    ["pulpo-gallega-tapa", "Pulpo a la gallega (tapa)", "tapa de pulpo|pulpo con cachelos|pulpo a feira con patata|pulpo a la plancha", "1 tapa", 120, 190, 18, 9, 9, "tapa"],
    ["zamburinas", "Zamburi\xF1as o vieiras", "zamburinas|zamburina|vieiras|vieira|zamburinas a la plancha|vieira gratinada", "6 unidades", 120, 160, 18, 4, 8, "pescado"],
    ["navajas", "Navajas a la plancha", "navajas|navajas a la plancha|longueiron|berberechos|berberechos al vapor", "1 raci\xF3n (6)", 150, 130, 20, 3, 4, "pescado"],
    ["percebes", "Percebes", "percebes|percebe|necoras|centollo|buey de mar|marisco cocido|bogavante|langosta|cigalas|cigala", "1 raci\xF3n", 150, 140, 25, 1, 3.5, "pescado"],
    ["langostinos", "Langostinos cocidos", "langostinos|langostinos cocidos|gambas cocidas|gamba blanca|gamba roja|carabineros|camarones|quisquillas|langostinos a la plancha|langostinos al ajillo", "1 raci\xF3n", 150, 160, 32, 1, 3, "pescado"],
    ["tortillitas-camarones", "Tortillitas de camarones", "tortillitas de camarones|tortillita de camarones|tortillitas|frituras de camaron", "3 unidades", 90, 270, 8, 20, 18, "tapa"],
    ["mejillones-tigre", "Mejillones tigre", "tigres|mejillones tigre|tigre|mejillones rellenos|mejillones de lata", "3 unidades", 120, 260, 10, 16, 17, "tapa"],
    ["berberechos-lata", "Conservas de marisco", "berberechos de lata|almejas de lata|navajas de lata|conservas|lata de berberechos|zamburinas de lata|pulpo en lata|calamares en su tinta de lata", "1 lata", 65, 70, 12, 2, 1.5, "tapa"],
    ["sardinas-lata", "Sardinas en aceite (lata)", "sardinas en aceite|sardinas de lata|lata de sardinas|sardinillas|caballa en aceite|caballa de lata|melva|melva canutera", "1 lata", 85, 190, 20, 0, 12, "pescado"],
    ["ventresca", "Ventresca de at\xFAn", "ventresca|ventresca de atun|ventresca de bonito|bonito del norte|bonito en aceite", "1 lata", 80, 230, 20, 0, 17, "pescado"],
    ["huevas-alinadas", "Huevas ali\xF1adas", "huevas|huevas alinadas|huevas de merluza|huevas de choco|huevas a la plancha", "1 tapa", 100, 145, 22, 2, 5.5, "tapa"],
    ["mojama", "Mojama", "mojama|mojama de atun|hueva seca|salazones", "1 tapa", 40, 110, 20, 0, 3, "tapa"],
    ["ensalada-pimientos", "Pimientos asados", "pimientos asados|pimientos del piquillo|piquillos|escalivada|ensalada de pimientos", "1 raci\xF3n", 150, 110, 2, 12, 6, "verdura"],
    ["piquillos-rellenos", "Pimientos del piquillo rellenos", "piquillos rellenos|pimientos del piquillo rellenos|pimientos rellenos de bacalao|pimientos rellenos de carne", "3 unidades", 180, 330, 14, 18, 22, "tapa"],
    ["alcachofas", "Alcachofas", "alcachofas|alcachofas a la plancha|alcachofas fritas|alcachofas con jamon|corazones de alcachofa", "1 raci\xF3n", 150, 120, 5, 15, 5, "verdura"],
    ["esparragos-trigueros", "Esp\xE1rragos trigueros", "esparragos trigueros|trigueros|esparragos verdes|esparragos a la plancha|esparragos blancos|esparragos de lata", "1 raci\xF3n", 150, 70, 4, 5, 4, "verdura"],
    ["setas-plancha", "Setas a la plancha", "setas|setas a la plancha|boletus|niscalos|champinones al ajillo|champinones a la plancha|setas al ajillo|shiitake|setas de cardo", "1 raci\xF3n", 150, 120, 4, 5, 9.5, "verdura"],
    ["tomate-alinado", "Tomate ali\xF1ado", "tomate alinado|tomate con aceite|pipirrana|pirinaca", "1 raci\xF3n", 200, 130, 2, 8, 10, "verdura"],
    ["remojon", "Remoj\xF3n o ensalada de naranja", "remojon|ensalada de naranja|ensalada de naranja y bacalao|ensalada de naranja y cebolla", "1 raci\xF3n", 200, 190, 9, 18, 9, "verdura"],
    ["papas-arrugadas", "Papas arrugadas con mojo", "papas arrugadas|papas con mojo|patatas con mojo|mojo picon|papas arrugas", "1 raci\xF3n", 200, 260, 4, 38, 10, "tapa"],
    ["patatas-alioli", "Patatas alioli", "patatas alioli|patatas al alioli|patatas con alioli", "1 raci\xF3n", 180, 380, 3.5, 30, 27, "tapa"],
    ["patatas-gajo", "Patatas gajo", "patatas gajo|patatas deluxe|patatas con piel|patatas al horno con especias|patatas paja", "1 raci\xF3n", 150, 270, 4, 34, 13, "tapa"],
    ["patatas-revolconas", "Patatas revolconas", "patatas revolconas|revolconas|patatas meneas|meneadas", "1 raci\xF3n", 250, 380, 8, 35, 23, "cuchara"],
    ["oreja", "Oreja a la plancha", "oreja|oreja a la plancha|oreja de cerdo|oreja a la gallega|manitas de cerdo|manitas", "1 raci\xF3n", 150, 380, 30, 2, 28, "tapa"],
    ["callos", "Callos", "callos|callos a la madrilena|callos con garbanzos|tripas", "1 raci\xF3n", 250, 410, 30, 10, 28, "cuchara"],
    ["morro", "Morro o zarajos", "morro|morro frito|zarajos|corteza de cerdo", "1 raci\xF3n", 80, 380, 20, 0, 33, "tapa"],
    ["morcilla", "Morcilla", "morcilla|morcilla de burgos|morcilla de arroz|morcilla de cebolla|morcilla a la plancha|morcilla frita", "1 raci\xF3n", 100, 340, 13, 15, 26, "tapa"],
    ["chistorra", "Chistorra", "chistorra|txistorra|chistorra frita|chorizo criollo|chorizo al infierno|chorizo frito", "1 raci\xF3n", 100, 420, 15, 2, 39, "tapa"],
    ["butifarra", "Butifarra", "butifarra|botifarra|butifarra con judias|longaniza fresca|salchicha fresca", "1 unidad", 150, 450, 22, 2, 39, "carne"],
    ["cecina", "Cecina", "cecina|cecina de leon|cecina de vaca|carne seca", "1 tapa", 40, 100, 16, 0, 4, "embutido"],
    ["lacon", "Lac\xF3n a la gallega", "lacon|lacon a la gallega|lacon con grelos|paleta cocida", "1 raci\xF3n", 150, 330, 30, 1, 23, "carne"],
    ["sobrasada-tapa", "Fuet o salami", "fuet|salami|espetec|salchichon de vic|longaniza de pascua|pepperoni|trozo de fuet|rodajas de fuet|trozo de fuego|rodajas de fuego|fuego de vic", "6 rodajas", 30, 130, 7, 0.5, 11, "embutido"],
    ["mortadela", "Mortadela o chopped", "mortadela|mortadela con aceitunas|bologna", "3 lonchas", 45, 140, 6, 1.5, 12, "embutido"],
    ["pechuga-pavo-fiambre", "Fiambre de pollo", "fiambre de pollo|pechuga de pollo en lonchas|pollo en lonchas|lonchas de pollo|finas lonchas", "3 lonchas", 50, 50, 9, 1, 1, "embutido"],
    ["bacon", "Bacon", "bacon|beicon|panceta|panceta a la plancha|tiras de bacon|bacon frito|tocino|tocino de cerdo", "3 lonchas", 40, 180, 6, 0, 17, "embutido"],
    ["jamon-tapa", "Tapa de jam\xF3n", "tapa de jamon|racion de jamon iberico|jamon cortado", "1 tapa", 40, 140, 13, 0, 10, "embutido"],
    ["queso-aceite", "Queso en aceite", "queso en aceite|queso viejo en aceite|queso frito|queso rebozado|queso de cabra rebozado", "1 raci\xF3n", 80, 330, 15, 8, 26, "tapa"],
    ["berenjena-frita", "Berenjena frita", "berenjena frita|berenjenas fritas|berenjena rebozada|calabacin rebozado|calabacin frito|verduras en tempura|tempura de verduras", "1 raci\xF3n", 150, 300, 3, 22, 22, "tapa"],
    ["aros-cebolla", "Aros de cebolla", "aros de cebolla|onion rings|cebolla frita|cebolla rebozada", "1 raci\xF3n", 100, 330, 4.5, 34, 19, "tapa"],
    ["flamenquin", "Flamenqu\xEDn", "flamenquin|flamenquines|flamenquin cordobes|rollo de lomo empanado", "1 unidad", 200, 520, 30, 28, 32, "tapa"],
    ["empanadilla", "Empanadilla", "empanadilla|empanadillas|empanadilla de atun|empanadilla de carne|empanadilla argentina|empanada argentina|empanada criolla", "1 unidad", 60, 200, 6, 18, 11.5, "tapa"],
    ["samosa", "Samosa o pakora", "samosa|samosas|pakora|pakoras|bhaji|onion bhaji", "2 unidades", 100, 280, 5, 30, 15, "tapa"],
    ["montadito-anchoa", "Montadito variado", "montadito de anchoa|montadito de jamon|montadito de salmon", "1 unidad", 70, 190, 9, 20, 8, "tapa"],
    ["pincho-pollo", "Pincho de pollo", "pincho de pollo|brocheta de pollo|brocheta|brochetas|brocheta de verduras y pollo|pincho de pollo con verduras", "1 unidad", 120, 190, 26, 3, 8, "carne"],
    ["tapa-albondigas", "Tapa de alb\xF3ndigas", "tapa de albondigas|albondigas en salsa tapa|albondigas de choco", "1 tapa", 120, 250, 14, 8, 18, "tapa"],
    ["tapa-carrillada", "Tapa de carrillada", "tapa de carrillada|carrillada iberica tapa|carrillera|carrilleras", "1 tapa", 120, 260, 22, 4, 17, "tapa"],
    ["tapa-callos", "Tapa de callos", "tapa de callos|tapita de callos", "1 tapa", 120, 200, 15, 5, 13, "tapa"],
    ["tapa-menudo", "Menudo o pancita", "menudo|menudo con garbanzos|pancita|guiso de menudo", "1 raci\xF3n", 250, 380, 26, 20, 22, "cuchara"],
    ["tapa-espinacas-garbanzos", "Espinacas con garbanzos", "espinacas con garbanzos|espinacas con garbanzos sevillanas", "1 tapa", 150, 190, 8, 22, 8, "tapa"],
    ["tapa-salpicon", "Salpic\xF3n de marisco", "salpicon|salpicon de marisco|salpicon de pulpo|ensalada de marisco|cocktail de gambas|coctel de marisco|coctel de gambas", "1 raci\xF3n", 150, 160, 16, 6, 8, "pescado"],
    ["tapa-boqueron-limon", "Boquerones en vinagre (tapa)", "tapa de boquerones|boquerones en vinagre tapa|tapita de boquerones", "1 tapa", 70, 120, 12, 0.5, 8, "tapa"],
    ["tapa-cazon", "Caz\xF3n en adobo", "cazon|cazon en adobo|pescado en adobo|adobo de cazon", "1 raci\xF3n", 150, 330, 28, 12, 18, "tapa"],
    ["tapa-carne-salsa", "Carne en salsa", "carne en salsa|carne con tomate|carne guisada|carne en salsa tapa|estofado tapa", "1 tapa", 150, 280, 22, 6, 18, "tapa"],
    ["tapa-pringa", "Pring\xE1", "pringa|montadito de pringa", "1 montadito", 90, 290, 14, 22, 16, "tapa"],
    ["tapa-mollete-pringa", "Mollete de lomo o pring\xE1", "mollete de lomo|mollete de pringa|mollete de jamon|mollete de calamares|mollete de carne mechada", "1 unidad", 180, 480, 22, 52, 19, "bocadillo"],
    ["tapa-ensalada-rusa-gambas", "Ensalada de gambas o de cangrejo", "ensalada de gambas|ensalada de cangrejo|ensalada de surimi|surimi|palitos de cangrejo", "1 raci\xF3n", 150, 230, 10, 12, 15, "tapa"],
    ["tapa-caracoles", "Caracoles", "caracoles|caracoles en salsa|caracoles a la llauna", "1 raci\xF3n", 200, 220, 20, 8, 12, "tapa"],
    ["tapa-sepia-plancha", "Sepia o choco a la plancha", "choco a la plancha|chocos a la plancha|sepia con alioli", "1 raci\xF3n", 200, 230, 33, 3, 9, "pescado"],
    ["tapa-oreja-chicharron", "Chicharrones de C\xE1diz", "panceta cocida|chicharrones gaditanos|chicharron de cadiz|chicharron especial", "1 tapa", 70, 260, 13, 0, 23, "tapa"],
    ["tapa-aceitunas-rellenas", "Aceitunas rellenas", "aceitunas rellenas|aceitunas rellenas de anchoa|aceitunas negras|aceitunas alinadas|aceitunas manzanilla", "1 platito", 50, 80, 0.5, 2, 8, "tapa"],
    ["tapa-altramuces", "Altramuces o encurtidos", "altramuces|chochos|encurtidos|banderillas de encurtidos|guindillas", "1 platito", 60, 35, 3, 3, 1.5, "tapa"],
    ["tapa-patatas-mojo", "Patatas a lo pobre", "patatas panaderas|patatas fritas con cebolla y pimiento|papas a lo pobre|patatas pobres", "1 raci\xF3n", 200, 380, 4, 35, 25, "tapa"],
    ["tapa-nachos-queso", "Patatas con queso y bacon", "patatas con queso|patatas con queso y bacon|patatas cheddar|patatas con queso fundido|patatas locas", "1 raci\xF3n", 250, 620, 18, 45, 42, "tapa"],
    ["tapa-provolone", "Provolone al horno", "provolone|provoleta|queso provolone|queso al horno", "1 raci\xF3n", 120, 420, 26, 4, 33, "tapa"],
    ["tapa-montadito-salmon", "Tosta de salm\xF3n y queso crema", "tosta de salmon|tosta de salmon con queso|tosta de ahumados|ahumados", "1 unidad", 80, 210, 10, 18, 11, "tapa"],
    ["tapa-pan-ali-oli", "Pan con alioli", "pan con alioli|alioli|allioli|ajoaceite|pan con mayonesa", "1 cucharada de alioli", 25, 170, 0.1, 0.3, 19, "basico"],
    ["tapa-salmorejo", "Tapa de salmorejo", "tapa de salmorejo|cuenco de salmorejo|salmorejo pequeno", "1 cuenco", 150, 200, 4, 14, 14, "tapa"],
    ["tapa-gazpacho", "Vaso de gazpacho", "vaso de gazpacho|gazpacho en vaso|gazpacho de brick|alvalle|gazpacho envasado", "1 vaso", 250, 110, 2, 9, 7.5, "bebida"],
    ["tapa-ajoblanco", "Ajoblanco", "ajoblanco|ajo blanco|ajoblanco con uvas", "1 cuenco", 200, 280, 6, 12, 23, "cuchara"],
    ["tapa-porra", "Porra antequerana", "porra antequerana|porra de naranja", "1 cuenco", 200, 260, 6, 18, 18, "cuchara"],
    // ── Carnes ──
    ["pollo-plancha-muslo", "Contramuslo de pollo a la plancha", "contramuslo|contramuslos|contramuslo a la plancha|contramuslo de pollo|pollo deshuesado", "2 unidades", 200, 360, 40, 0, 22, "carne"],
    ["pollo-curry", "Pollo al curry", "pollo al curry|pollo tikka masala|tikka masala|pollo con curry|butter chicken|pollo a la mantequilla|korma", "1 plato", 300, 480, 34, 14, 31, "carne"],
    ["pollo-limon", "Pollo al lim\xF3n o en salsa", "pollo al limon|pollo en salsa|pollo a la cerveza|pollo en pepitoria|pollo al chilindron|pollo guisado|pollo con tomate|pollo a la jardinera|pollo con champinones", "1 plato", 300, 450, 38, 12, 27, "carne"],
    ["pollo-agridulce", "Pollo agridulce o al lim\xF3n chino", "pollo agridulce|pollo al limon chino|pollo con almendras|pollo kung pao|pollo con salsa de soja|pollo teriyaki|pollo con verduras chino", "1 plato", 300, 520, 30, 50, 21, "rapida"],
    ["pollo-frito", "Pollo frito o rebozado", "pollo frito|pollo rebozado|pollo empanado|filete de pollo empanado|pollo kentucky|kfc|tiras de pollo|crispy chicken|pollo crujiente|tenders", "1 raci\xF3n", 200, 520, 36, 20, 33, "carne"],
    ["pollo-asado-cuarto", "Cuarto de pollo asado", "cuarto de pollo|cuarto de pollo asado|pollo asado con piel|muslo de pollo asado", "1 cuarto", 250, 520, 50, 0, 35, "carne"],
    ["medio-pollo", "Medio pollo asado", "medio pollo|medio pollo asado|1/2 pollo asado", "1/2 pollo", 500, 1040, 100, 0, 70, "carne"],
    ["pollo-entero", "Pollo asado entero", "pollo entero|pollo asado entero|un pollo asado entero", "1 pollo", 1e3, 2080, 200, 0, 140, "carne"],
    ["pavo-plancha", "Pechuga de pavo a la plancha", "pavo a la plancha|filete de pavo|pavo asado|solomillo de pavo|hamburguesa de pavo", "1 filete", 150, 200, 40, 0, 4, "carne"],
    ["solomillo-cerdo", "Solomillo de cerdo", "solomillo de cerdo|solomillo iberico|solomillo a la pimienta|solomillo con salsa|solomillo a la plancha", "1 raci\xF3n", 180, 300, 40, 2, 15, "carne"],
    ["presa-iberica", "Presa o pluma ib\xE9rica", "presa|presa iberica|pluma|pluma iberica|abanico|abanico iberico|lagarto iberico|cabezada|cerdo iberico a la brasa", "1 raci\xF3n", 200, 520, 36, 0, 42, "carne"],
    ["cochinillo", "Cochinillo o cordero asado", "cochinillo|cochinillo asado|lechazo|cordero asado|paletilla de cordero|pierna de cordero|cordero", "1 raci\xF3n", 250, 620, 45, 0, 49, "carne"],
    ["chuletillas-cordero", "Chuletillas de cordero", "chuletas de cordero|chuletillas de cordero|chuletillas|chuletas de lechazo|chuletillas a la brasa", "4 unidades", 160, 450, 30, 0, 36, "carne"],
    ["codillo", "Codillo asado", "codillo|codillo asado|codillo al horno|jarrete", "1 raci\xF3n", 300, 680, 55, 2, 50, "carne"],
    ["churrasco", "Churrasco", "churrasco|churrasco de ternera|churrasco de cerdo|parrillada de carne|parrillada|barbacoa|carne a la brasa", "1 raci\xF3n", 250, 600, 50, 0, 44, "carne"],
    ["chuleton", "Chulet\xF3n", "chuleton|chuleton de buey|txuleta|tomahawk|t bone|lomo alto|lomo bajo|chuleton de vaca", "1/2 chulet\xF3n", 400, 1e3, 80, 0, 75, "carne"],
    ["solomillo-ternera", "Solomillo de ternera", "solomillo de ternera|solomillo de vaca|medallones de solomillo|tournedo", "1 raci\xF3n", 180, 330, 42, 0, 18, "carne"],
    ["filete-ternera-empanado", "Filete empanado", "filete empanado|filete de ternera empanado|escalope|escalope milanesa|milanesa|schnitzel|filete rebozado", "1 unidad", 180, 450, 32, 20, 26, "carne"],
    ["estofado-ternera", "Estofado de ternera", "estofado|estofado de ternera|ternera guisada|guiso de ternera|ternera en salsa|carne con patatas|ragu|ragout|goulash|rabo de toro|rabo de toro guisado", "1 plato", 330, 480, 36, 25, 26, "carne"],
    ["carne-mechada", "Carne mechada o ropa vieja", "carne mechada|ropa vieja|redondo de ternera|redondo|ternera en su jugo|aguja de ternera", "1 raci\xF3n", 200, 380, 38, 6, 22, "carne"],
    ["fricando", "Fricand\xF3", "fricando|fricando de ternera|ternera con setas", "1 plato", 300, 450, 35, 15, 27, "carne"],
    ["conejo", "Conejo", "conejo al ajillo|conejo guisado|conejo a la plancha|conejo con tomate|conejo en salsa|liebre", "1 raci\xF3n", 250, 380, 45, 3, 20, "carne"],
    ["pato", "Pato", "magret de pato|confit de pato|muslo de pato|pato a la naranja|pato laqueado", "1 raci\xF3n", 200, 520, 36, 3, 40, "carne"],
    ["higado", "H\xEDgado encebollado", "higado|higado encebollado|higado de ternera|higado de pollo|higaditos|rinones|rinones al jerez|mollejas|asadura", "1 raci\xF3n", 180, 300, 34, 10, 13, "carne"],
    ["lomo-adobado", "Lomo adobado", "lomo adobado|cinta de lomo|lomo de orza|lomo en adobo|lomo a la sal", "1 raci\xF3n", 150, 300, 38, 1, 16, "carne"],
    ["cerdo-agridulce", "Cerdo agridulce", "cerdo agridulce|cerdo con salsa agridulce|cerdo chino", "1 plato", 300, 600, 25, 55, 31, "rapida"],
    ["pulled-pork", "Pulled pork o carne desmigada", "pulled pork|cerdo desmigado|carne desmigada|cerdo deshilachado|cochinita pibil|carnitas", "1 raci\xF3n", 180, 400, 34, 10, 24, "carne"],
    ["costillas-bbq", "Costillas a la barbacoa", "costillas barbacoa|costillas bbq|costillas a la barbacoa|costillas al horno con salsa|ribs|costillas con miel", "1 raci\xF3n", 300, 780, 50, 25, 53, "carne"],
    ["hamburguesa-pollo", "Hamburguesa de pollo (carne sola)", "hamburguesa de pollo|burger de pollo sola|hamburguesa de pavo sola", "1 unidad", 110, 180, 20, 4, 9, "carne"],
    ["hamburguesa-vegetal", "Hamburguesa vegetal", "hamburguesa vegetal|hamburguesa vegana|beyond burger|burger vegetal|hamburguesa de soja|hamburguesa de legumbres|hamburguesa de garbanzos", "1 unidad", 110, 220, 17, 8, 13, "carne"],
    ["heura-plancha", "Prote\xEDna vegetal (Heura, seit\xE1n\u2026)", "heura|pollo vegetal", "1 raci\xF3n", 120, 200, 22, 6, 9, "carne"],
    ["albondigas-tomate", "Alb\xF3ndigas con tomate", "albondigas con tomate|albondigas en salsa de tomate|albondigas de pollo|albondigas de ternera|albondigas suecas|albondigas de ikea", "1 plato", 300, 560, 30, 20, 40, "carne"],
    ["carne-picada-tomate", "Carne picada con tomate", "carne picada con tomate|picadillo|carne picada guisada|bolonesa sola|salsa bolonesa|chili con carne|chili", "1 plato", 250, 420, 28, 15, 27, "carne"],
    ["salchichas-frankfurt", "Salchichas tipo Frankfurt", "salchichas frankfurt|frankfurt|salchichas de frankfurt|salchichas cocidas|salchicha de pavo|wurstel", "2 unidades", 100, 280, 12, 2, 25, "carne"],
    ["sanjacobo-pollo", "Muslo o pechuga rellena", "pechuga rellena|pollo relleno|pechuga villeroy|pechugas villeroy|rollo de pollo", "1 unidad", 200, 420, 34, 15, 24, "carne"],
    ["chuleta-ternera", "Chuleta de ternera", "chuleta de ternera|chuleta de vaca|entrecot de ternera|bisteck|filete de aguja", "1 unidad", 200, 380, 44, 0, 22, "carne"],
    ["kebab-plato", "Plato kebab", "plato kebab|kebab al plato|durum al plato|shawarma al plato|kebab con patatas|plato de kebab", "1 plato", 450, 980, 45, 75, 55, "rapida"],
    ["gyros", "Gyros o shawarma", "gyros|shawarma|shawarma de pollo|pita de pollo|pita gyros", "1 unidad", 300, 650, 32, 60, 30, "rapida"],
    ["carne-guisada-patatas", "Guiso de carne con patatas", "guiso de carne con patatas|patatas con carne|carne con patatas guisada|caldereta|caldereta de cordero|caldereta extremena", "1 plato", 350, 520, 32, 35, 27, "cuchara"],
    // ── Pescados ──
    ["salmon-horno", "Salm\xF3n al horno", "salmon al horno|lomo de salmon|salmon en papillote", "1 raci\xF3n", 180, 380, 36, 0, 26, "pescado"],
    ["salmon-ahumado", "Salm\xF3n ahumado", "salmon ahumado|lonchas de salmon|salmon marinado|gravlax", "50 g", 50, 90, 11, 0, 5, "pescado"],
    ["atun-plancha", "At\xFAn o bonito a la plancha", "atun a la plancha|bonito a la plancha|atun rojo", "1 raci\xF3n", 180, 260, 45, 0, 9, "pescado"],
    ["lubina", "Lubina o dorada al horno", "lubina|lubina al horno|lubina a la espalda|dorada a la sal|pescado a la sal|besugo|besugo al horno|pargo|pescado al horno", "1 raci\xF3n", 250, 300, 45, 0, 13, "pescado"],
    ["bacalao-tomate", "Bacalao con tomate", "bacalao con tomate|bacalao a la vizcaina|bacalao al ajoarriero|bacalao con pisto|bacalao gratinado|bacalao dorado|bacalao a braz", "1 raci\xF3n", 250, 340, 40, 10, 16, "pescado"],
    ["bacalao-rebozado", "Bacalao rebozado o soldaditos", "bacalao rebozado|bunuelos de bacalao|tajada de bacalao|fish and chips|pescado rebozado|merluza a la romana", "1 raci\xF3n", 180, 420, 28, 25, 23, "pescado"],
    ["rape", "Rape", "rape|rape a la plancha|rape en salsa|rape alangostado|cola de rape|gallo|gallo a la plancha|lenguado|lenguado a la meuniere|rodaballo|mero|corvina|abadejo|perca|panga|tilapia", "1 raci\xF3n", 200, 190, 38, 0, 4, "pescado"],
    ["merluza-salsa-verde", "Merluza en salsa verde", "merluza en salsa verde|merluza a la koskera|merluza con almejas|merluza en salsa|pescado en salsa", "1 raci\xF3n", 250, 320, 36, 8, 15, "pescado"],
    ["caballa", "Caballa o jurel", "caballa|caballa a la plancha|jurel|chicharro|sardinas asadas|espeto|espeto de sardinas|arenque|boqueron a la plancha", "1 raci\xF3n", 180, 360, 36, 0, 24, "pescado"],
    ["trucha", "Trucha", "trucha|trucha a la navarra|trucha a la plancha|salmonete|salmonetes|anguila", "1 unidad", 200, 300, 40, 2, 15, "pescado"],
    ["pez-espada", "Pez espada", "pez espada|emperador a la plancha|marrajo|tintorera|pez espada a la plancha", "1 raci\xF3n", 180, 250, 40, 0, 9, "pescado"],
    ["zarzuela", "Zarzuela de pescado y marisco", "zarzuela|zarzuela de marisco|suquet|suquet de peix|caldereta de langosta|cazuela de pescado|bouillabaisse", "1 plato", 400, 480, 50, 15, 22, "pescado"],
    ["sopa-pescado", "Sopa de pescado o marisco", "sopa de pescado|sopa de marisco|crema de marisco|bisque|sopa de mariscos|caldo de pescado", "1 plato", 330, 220, 18, 15, 9, "cuchara"],
    ["mariscada", "Mariscada", "mariscada|parrillada de marisco|marisco a la plancha|bandeja de marisco|parrillada de pescado", "1 raci\xF3n", 400, 450, 75, 6, 13, "pescado"],
    ["pulpo-plato", "Pulpo con patatas (plato)", "plato de pulpo|racion de pulpo con patatas|pulpo con patatas", "1 raci\xF3n", 300, 420, 35, 25, 19, "pescado"],
    ["gambas-gabardina", "Gambas en gabardina", "gambas en gabardina|gambas rebozadas|langostinos en tempura|gambas tempura|langostinos rebozados", "1 raci\xF3n", 150, 360, 18, 26, 20, "tapa"],
    ["sushi-maki", "Makis de sushi", "makis|maki de salmon|uramakis|roll|rolls", "8 piezas", 200, 340, 12, 56, 7, "rapida"],
    ["sushi-nigiri", "Nigiris", "nigiris|nigiri de salmon|nigiri de atun|nigiri de pez mantequilla", "4 piezas", 140, 230, 12, 36, 4, "rapida"],
    ["sashimi", "Sashimi", "sashimi|sashimi de salmon|sashimi de atun|tiradito|ceviche|ceviche de corvina", "1 raci\xF3n", 120, 190, 25, 2, 9, "pescado"],
    ["surimi", "Palitos de surimi", "palitos de surimi|barritas de cangrejo|palitos de cangrejo sueltos|krissia", "5 unidades", 80, 80, 6, 11, 0.8, "pescado"],
    ["pescado-congelado-empanado", "Varitas de pescado", "varitas de merluza|varitas de pescado|palitos de pescado|delicias de merluza|figuritas de merluza|fish sticks|filetes empanados", "5 unidades", 125, 290, 15, 25, 14, "pescado"],
    ["atun-lata-escabeche", "At\xFAn en escabeche", "atun en escabeche|bonito en escabeche|escabeche|pescado en escabeche|mejillones en escabeche lata", "1 lata", 80, 160, 18, 1, 9.5, "pescado"]
  ];

  // src/foods-extra3.js
  var EXTRA3 = [
    // ── Arroces ──
    ["arroz-banda", "Arroz a banda o del se\xF1oret", "arroz a banda|arroz del senoret|arroz senyoret|arroz caldoso de marisco|arroz con bogavante|arroz meloso", "1 plato", 350, 560, 28, 75, 15, "arroz"],
    ["arroz-pollo", "Arroz con pollo", "arroz con pollo|arroz con pollo y verduras|arroz con conejo|arroz con costillas|arroz al horno|arros al forn|arroz con verduras", "1 plato", 350, 580, 30, 75, 17, "arroz"],
    ["arroz-caldoso", "Arroz caldoso", "arroz caldoso|arroz con caldo|arroz meloso de setas|arroz caldoso de pollo", "1 plato", 400, 480, 22, 68, 13, "arroz"],
    ["risotto", "Risotto", "risotto de setas|risotto de boletus|risotto de queso|risotto de calabaza|risoto", "1 plato", 330, 560, 15, 75, 21, "arroz"],
    ["arroz-integral", "Arroz integral cocido", "arroz integral|arroz integral cocido|arroz salvaje|arroz basmati|basmati|arroz jazmin|arroz vaporizado", "1 plato", 200, 225, 5, 46, 1.8, "arroz"],
    ["arroz-frito", "Arroz frito", "arroz frito|arroz frito con huevo|arroz frito con gambas|nasi goreng|arroz chaufa|chaufa", "1 plato", 300, 520, 14, 75, 18, "arroz"],
    ["arroz-curry", "Arroz con curry", "arroz con curry|curry con arroz|curry de pollo con arroz|curry de garbanzos|curry vegano|dal|dal de lentejas", "1 plato", 400, 620, 24, 80, 22, "arroz"],
    ["arroz-leche-casero", "Arroz con leche casero", "arroz con leche casero|arroz con leche de la abuela", "1 cuenco", 200, 260, 7, 42, 7, "postre"],
    ["paella-verduras", "Paella de verduras", "paella de verduras|arroz de verduras|paella vegana|paella vegetal", "1 plato", 350, 480, 11, 80, 12, "arroz"],
    ["arroz-pato", "Arroz con pato o con carne", "arroz con pato|arroz de pato|arroz con carne|arroz con secreto|arroz de montana", "1 plato", 350, 640, 30, 74, 24, "arroz"],
    ["onigiri", "Onigiri", "onigiri|bola de arroz|onigiris", "1 unidad", 110, 180, 5, 36, 1.5, "rapida"],
    // ── Pastas ──
    ["pasta-tomate", "Pasta con tomate", "pasta con tomate|macarrones con tomate|espaguetis con tomate|pasta a la napolitana|pasta arrabiata|arrabbiata|pasta con tomate y atun|macarrones con atun", "1 plato", 330, 480, 15, 82, 9, "pasta"],
    ["pasta-pesto", "Pasta al pesto", "pasta al pesto|pesto|espaguetis al pesto|trofie al pesto|pasta con pesto", "1 plato", 300, 620, 18, 75, 27, "pasta"],
    ["pasta-quesos", "Pasta cuatro quesos", "pasta cuatro quesos|pasta 4 quesos|pasta con queso|mac and cheese|macarrones con queso|alfredo|pasta alfredo|fettuccine alfredo", "1 plato", 330, 720, 26, 78, 33, "pasta"],
    ["pasta-marisco", "Pasta con marisco", "pasta con marisco|espaguetis con gambas|pasta con gambas|espaguetis a la marinera|espaguetis con almejas|vongole|pasta frutti di mare|pasta con salmon", "1 plato", 330, 560, 26, 76, 15, "pasta"],
    ["pasta-verduras", "Pasta con verduras", "pasta con verduras|pasta primavera|pasta con calabacin|pasta integral con verduras|espaguetis de calabacin|zoodles", "1 plato", 330, 430, 14, 72, 10, "pasta"],
    ["pasta-pollo", "Pasta con pollo", "pasta con pollo|macarrones con pollo|pasta con pollo y nata|pasta con setas y nata|pasta a la crema", "1 plato", 330, 640, 32, 72, 24, "pasta"],
    ["pasta-ajo", "Espaguetis aglio e olio", "aglio e olio|espaguetis al ajillo|pasta con ajo y aceite|espaguetis con ajo|cacio e pepe", "1 plato", 250, 520, 13, 72, 19, "pasta"],
    ["ravioli", "Raviolis o tortellini", "raviolis|tortelinis|pasta rellena|cappelletti|agnolotti|ravioli de carne|ravioli de queso", "1 plato", 250, 480, 19, 60, 17, "pasta"],
    ["gnocchi", "\xD1oquis", "noquis|noquis con tomate|noquis con salsa", "1 plato", 300, 470, 11, 78, 12, "pasta"],
    ["canelones", "Canelones", "canelones|canelones de carne|canelones de atun|canelones de espinacas|canelons|canelones gratinados", "4 unidades", 300, 540, 25, 40, 31, "pasta"],
    ["lasana-verduras", "Lasa\xF1a de verduras", "lasana de verduras|lasana vegetal|lasana de espinacas|lasana de berenjena|musaka|moussaka", "1 porci\xF3n", 300, 420, 18, 32, 24, "pasta"],
    ["macarrones-chorizo", "Macarrones con chorizo", "macarrones con chorizo|macarrones de la abuela|macarrones gratinados|macarrones con carne|macarrones con tomate y chorizo", "1 plato", 350, 690, 27, 80, 28, "pasta"],
    ["pasta-integral", "Pasta integral cocida", "pasta integral|pasta integral cocida|espaguetis integrales|macarrones integrales|pasta de legumbres|pasta de lentejas|pasta de garbanzos", "1 plato", 200, 290, 12, 56, 2, "pasta"],
    ["fideos-chinos", "Fideos chinos o yakisoba", "fideos chinos|tallarines chinos|yakisoba|chow mein|fideos con verduras|fideos salteados|tallarines salteados|pad thai|fideos de arroz|lo mein", "1 plato", 330, 560, 16, 80, 19, "rapida"],
    ["fideos-instantaneos", "Fideos instant\xE1neos", "fideos instantaneos|yatekomo|maruchan|noodles|cup noodles|ramen instantaneo|sopa de fideos instantanea|fideos orientales", "1 paquete", 85, 380, 8, 52, 15, "rapida"],
    ["udon", "Udon", "udon|fideos udon|sopa udon|soba|fideos soba|pho|sopa pho", "1 bol", 500, 480, 22, 72, 11, "rapida"],
    ["cuscus", "Cusc\xFAs", "cuscus|couscous|cous cous|cuscus con verduras|bulgur|tabule|tabbouleh", "1 plato", 250, 360, 10, 60, 8, "pasta"],
    ["fideua-sola", "Fideos a la cazuela", "fideos a la cazuela|fideos con costillas|fideos con almejas|fideos con caldo|fideos con pollo", "1 plato", 350, 450, 20, 55, 16, "cuchara"],
    // ── Platos de cuchara regionales ──
    ["caldo-gallego", "Caldo gallego", "caldo gallego|caldo de grelos|caldo de berza", "1 plato", 400, 320, 14, 35, 14, "cuchara"],
    ["pote-asturiano", "Pote asturiano", "pote|pote asturiano|berza|potaje de berza|cocido de berza", "1 plato", 400, 560, 28, 40, 32, "cuchara"],
    ["cocido-montanes", "Cocido monta\xF1\xE9s o lebaniego", "cocido montanes|cocido lebaniego|cocido maragato|cocido gallego|cocido andaluz|olla podrida|cocido de garbanzos", "1 plato", 450, 720, 40, 50, 39, "cuchara"],
    ["olla-gitana", "Olla gitana", "olla gitana|potaje de garbanzos con calabaza|garbanzos con calabaza", "1 plato", 400, 380, 16, 55, 10, "cuchara"],
    ["garbanzos-chorizo", "Garbanzos con chorizo", "garbanzos con chorizo|garbanzos guisados|garbanzos con carne|garbanzos con bacalao|garbanzos con langostinos", "1 plato", 330, 520, 24, 50, 24, "cuchara"],
    ["garbanzos-ensalada", "Ensalada de garbanzos", "ensalada de garbanzos|ensalada de lentejas|ensalada de alubias|ensalada de legumbres|empedrat|empedrado", "1 plato", 250, 330, 15, 35, 14, "cuchara"],
    ["alubias-chorizo", "Alubias con chorizo", "alubias con chorizo|judias pintas|alubias rojas|alubias de tolosa|caparrones|frijoles|frijoles negros|judiones de la granja|judiones", "1 plato", 330, 520, 26, 48, 24, "cuchara"],
    ["alubias-blancas", "Alubias blancas guisadas", "alubias blancas|judias blancas|alubias con verduras guisadas", "1 plato", 330, 380, 22, 52, 9, "cuchara"],
    ["lentejas-arroz", "Lentejas con arroz", "lentejas con arroz|lentejas viudas|lentejas estofadas|lentejas a la riojana|lentejas rojas|lentejas con patatas", "1 plato", 330, 420, 20, 62, 9, "cuchara"],
    ["sopa-verduras", "Sopa de verduras", "sopa de verduras|sopa juliana|sopa de pollo con verduras|caldo de verduras|sopa minestrone|minestrone", "1 plato", 330, 120, 5, 16, 4, "cuchara"],
    ["caldo-pollo", "Caldo de pollo o de cocido", "caldo de pollo|caldo|consome|caldo casero|caldo de huesos|tazon de caldo|caldo de carne", "1 taza", 250, 40, 4, 1, 2, "cuchara"],
    ["sopa-picadillo", "Sopa de picadillo", "sopa de picadillo|sopa con huevo y jamon|sopa de estrellitas|sopa de letras|sopa de pasta", "1 plato", 330, 230, 13, 25, 8, "cuchara"],
    ["crema-calabaza", "Crema de calabaza o calabac\xEDn", "crema de calabaza|crema de calabacin|pure de calabacin|pure de calabaza|crema de zanahoria|crema de puerros|vichyssoise|porrusalda|crema de champinones|crema de esparragos|crema de guisantes", "1 plato", 300, 170, 4, 18, 9, "cuchara"],
    ["pure-verduras", "Pur\xE9 de verduras", "pure de verduras|pure de verdura|pure casero|potito|pure de lentejas|crema de lentejas", "1 plato", 300, 190, 6, 26, 7, "cuchara"],
    ["sopa-castellana", "Sopa castellana", "sopa castellana|sopa de ajo con huevo|sopas de ajo", "1 plato", 330, 290, 12, 25, 16, "cuchara"],
    ["sopa-cebolla", "Sopa de cebolla", "sopa de cebolla|sopa de cebolla gratinada", "1 plato", 330, 300, 11, 30, 15, "cuchara"],
    ["sopa-miso", "Sopa de miso", "sopa de miso|miso|miso soup", "1 cuenco", 250, 60, 4, 6, 2, "cuchara"],
    ["harira", "Harira", "harira|sopa harira|sopa marroqui", "1 plato", 330, 280, 15, 38, 7, "cuchara"],
    ["patatas-guisadas", "Patatas guisadas", "patatas guisadas|patatas en salsa verde|patatas con costillas|patatas con bacalao|patatas con sepia|patatas con choco|guiso de patatas", "1 plato", 350, 420, 20, 45, 17, "cuchara"],
    ["guisantes-jamon", "Guisantes con jam\xF3n", "guisantes|guisantes con jamon|habas|guisantes salteados", "1 raci\xF3n", 200, 230, 14, 22, 9, "verdura"],
    ["puchero-andaluz", "Puchero o sopa de puchero", "sopa de puchero|caldo de puchero|pringa con caldo", "1 plato", 330, 180, 9, 18, 7, "cuchara"],
    ["migas-extremenas", "Gachas o gazpacho manchego", "gachas|gachas manchegas|gazpacho manchego|gazpachos manchegos|atascaburras|ajoarriero", "1 plato", 350, 620, 30, 50, 33, "cuchara"],
    // ── Verduras ──
    ["coliflor", "Coliflor o br\xF3coli cocido", "coliflor|coliflor cocida|coliflor gratinada|romanesco|coles de bruselas|col lombarda|lombarda|berza cocida", "1 raci\xF3n", 200, 60, 4, 8, 1, "verdura"],
    ["acelgas", "Acelgas o espinacas rehogadas", "acelgas|acelgas rehogadas|espinacas rehogadas|espinacas a la crema|borraja|borrajas|grelos|kale|col rizada|cardo|cardos", "1 raci\xF3n", 200, 110, 5, 7, 7, "verdura"],
    ["calabacin-plancha", "Calabac\xEDn a la plancha", "calabacin|calabacin a la plancha|berenjena a la plancha|berenjena asada|calabacin relleno|berenjena rellena|berenjenas rellenas", "1 raci\xF3n", 200, 90, 3, 8, 5.5, "verdura"],
    ["verduras-vapor", "Verduras al vapor", "verduras al vapor|verduras cocidas|verduras hervidas|hervido|judias con patata|judias verdes con patatas|hervido valenciano", "1 raci\xF3n", 250, 110, 5, 18, 1.5, "verdura"],
    ["verduras-salteadas", "Verduras salteadas", "verduras salteadas|salteado de verduras|wok de verduras|verduras al wok|ratatouille|verduras al horno|verduras asadas", "1 raci\xF3n", 250, 150, 5, 15, 8, "verdura"],
    ["zanahoria-cocida", "Zanahoria rallada o cocida", "zanahoria rallada|zanahoria cocida|remolacha|remolacha cocida|nabo|chirivia", "1 raci\xF3n", 100, 40, 1, 8, 0.2, "verdura"],
    ["maiz", "Ma\xEDz", "maiz|maiz dulce|mazorca|mazorca de maiz|elote|lata de maiz", "1 raci\xF3n", 100, 85, 3, 16, 1.3, "verdura"],
    ["pepino-ensalada", "Ensalada de pepino o tomate", "ensalada de pepino|ensalada de tomate y pepino|ensalada griega|ensalada caprese|caprese|tomate con mozzarella", "1 plato", 250, 280, 11, 10, 22, "verdura"],
    ["ensalada-quinoa", "Ensalada de quinoa o poke vegetal", "ensalada de quinoa|bowl de quinoa|buddha bowl|bowl vegetal|ensalada de cuscus|ensalada de arroz", "1 plato", 300, 420, 13, 50, 18, "verdura"],
    ["ensalada-pollo", "Ensalada con pollo", "ensalada con pollo|ensalada de pollo|ensalada de pollo a la plancha|ensalada templada|ensalada de queso de cabra|ensalada con queso de cabra|ensalada de salmon|ensalada de atun", "1 plato", 300, 380, 28, 12, 25, "verdura"],
    ["ensalada-mixta-huevo", "Ensalada mixta con at\xFAn y huevo", "ensalada completa|ensalada con atun y huevo|ensalada mixta completa", "1 plato", 350, 350, 20, 12, 25, "verdura"],
    ["aguacate-medio", "Medio aguacate", "medio aguacate|1/2 aguacate", "1/2 unidad", 70, 115, 1.4, 1.3, 10.5, "fruta"],
    ["edamame", "Edamame", "edamame|edamames|soja verde|habas de soja", "1 raci\xF3n", 100, 125, 11, 9, 5, "verdura"],
    ["patata-asada", "Patata asada", "patata asada|patata al horno|patata rellena|patata al microondas|patata cocida con piel|boniato|boniato asado|batata|batata asada", "1 unidad", 200, 180, 4, 40, 0.3, "verdura"],
    ["patatas-airfryer", "Patatas en freidora de aire", "patatas en freidora de aire|patatas air fryer|patatas airfryer|patatas al horno|patatas asadas", "1 raci\xF3n", 200, 210, 4, 40, 4, "verdura"],
    ["champinon-crudo", "Champi\xF1ones crudos", "champinones crudos|champinon laminado|setas crudas", "1 raci\xF3n", 100, 22, 3, 0.5, 0.3, "verdura"],
    ["brotes", "Brotes y can\xF3nigos", "canonigos|rucula|brotes|brotes de soja|espinacas baby|mezclum|lechuga iceberg|escarola|endivias|cogollos|cogollos de tudela|apio", "1 raci\xF3n", 80, 15, 1.4, 2, 0.2, "verdura"],
    ["salmorejo-tarrina", "Pimiento o tomate relleno", "tomate relleno|tomates rellenos|calabacines rellenos|cebolla rellena", "1 unidad", 200, 230, 12, 15, 13, "verdura"],
    // ── Frutas ──
    ["ciruela", "Ciruelas", "ciruela|ciruelas|ciruela claudia|ciruelas pasas|ciruelas secas", "2 unidades", 120, 55, 0.8, 13, 0.3, "fruta"],
    ["higos", "Higos o brevas", "higos|higo|brevas|breva|higos secos|higo seco", "2 unidades", 100, 75, 0.8, 16, 0.3, "fruta"],
    ["granada", "Granada", "granada|granadas|granada desgranada", "1/2 unidad", 120, 100, 2, 22, 1.4, "fruta"],
    ["mango", "Mango", "mango|mangos|mango troceado|papaya|maracuya|fruta de la pasion", "1 taza", 165, 100, 1.4, 25, 0.6, "fruta"],
    ["arandanos", "Ar\xE1ndanos o frutos rojos", "arandanos|frambuesas|moras|frutos rojos|frutos del bosque|grosellas|frutas del bosque", "1 taza", 125, 65, 1, 15, 0.4, "fruta"],
    ["albaricoque", "Albaricoques", "albaricoque|albaricoques|nisperos|nispero|paraguayo|paraguayos|nectarina|nectarinas|platerina", "2 unidades", 150, 65, 1.5, 15, 0.3, "fruta"],
    ["caqui", "Caqui", "caqui|kaki|persimon|chirimoya|chirimoyas", "1 unidad", 200, 140, 1.2, 34, 0.4, "fruta"],
    ["pomelo", "Pomelo", "pomelo|toronja|limon|lima", "1/2 unidad", 150, 50, 1, 12, 0.2, "fruta"],
    ["fruta-almibar", "Fruta en alm\xEDbar", "fruta en almibar|melocoton en almibar|pina en almibar|macedonia en almibar|coctel de frutas", "1 raci\xF3n", 150, 110, 0.6, 27, 0.1, "fruta"],
    ["compota", "Compota o pur\xE9 de fruta", "compota|compota de manzana|pure de fruta|bolsita de fruta|smoothie de bolsita|manzana asada|pera al vino", "1 unidad", 100, 80, 0.3, 19, 0.2, "fruta"],
    ["fruta-deshidratada", "Fruta deshidratada", "fruta deshidratada|pasas|uvas pasas|orejones|mango deshidratado|platano deshidratado|arandanos secos|datiles medjool|datil medjool", "1 pu\xF1ado", 30, 90, 0.9, 22, 0.2, "fruta"],
    ["coco", "Coco", "coco|coco fresco|coco rallado|trozo de coco", "1 trozo", 45, 160, 1.5, 7, 15, "fruta"],
    ["lichis", "Frutas tropicales", "lichis|lichi|pitaya|fruta del dragon|guayaba|carambola|rambutan|kumquat|feijoa", "1 taza", 150, 90, 1.5, 21, 0.6, "fruta"],
    ["uvas-nochevieja", "Uvas de Nochevieja", "uvas de nochevieja|doce uvas|12 uvas|uvas de la suerte|las uvas", "12 uvas", 60, 40, 0.4, 10, 0.1, "fruta"],
    ["platano-macho", "Pl\xE1tano macho", "platano macho|platano frito|tostones|patacones|maduros fritos", "1 raci\xF3n", 150, 300, 1.5, 48, 12, "fruta"],
    // ── Frutos secos y semillas ──
    ["almendras", "Almendras", "almendras|almendra|almendras tostadas|almendras fritas|almendras crudas|marcona", "1 pu\xF1ado (25)", 30, 175, 6.3, 2.6, 15, "snack"],
    ["nueces", "Nueces", "nueces|nuez|nueces de nogal|nueces de california|nueces pecanas|pecanas|nuez de macadamia|macadamias", "1 pu\xF1ado (7)", 30, 195, 4.5, 2, 19.5, "snack"],
    ["cacahuetes", "Cacahuetes", "cacahuetes|cacahuete|mani|cacahuetes tostados|cacahuetes fritos|cacahuetes con miel|panchitos", "1 pu\xF1ado (30)", 30, 175, 7.5, 4.5, 14.5, "snack"],
    ["pistachos", "Pistachos", "pistachos|pistacho|pistachos tostados", "1 pu\xF1ado (30)", 30, 170, 6, 6, 13.5, "snack"],
    ["anacardos", "Anacardos", "anacardos|anacardo|castanas de caju|cashews", "1 pu\xF1ado (18)", 30, 170, 5.5, 8, 13.5, "snack"],
    ["avellanas", "Avellanas", "avellanas|avellana|avellanas tostadas", "1 pu\xF1ado (20)", 30, 190, 4.5, 2.5, 18.5, "snack"],
    ["pipas", "Pipas", "pipas|pipas de girasol|pipas con cascara|pipas peladas|pipas de calabaza|semillas de calabaza|facundo|grefusa", "1 bolsa peque\xF1a", 40, 230, 8.5, 8, 19.5, "snack"],
    ["kikos", "Kikos o ma\xEDz tostado", "kikos|maiz tostado|quicos|cocktail de frutos secos|frutos secos con sal|mezcla de frutos secos", "1 pu\xF1ado", 30, 135, 2.6, 20, 5, "snack"],
    ["castanas", "Casta\xF1as asadas", "castanas|castanas asadas|castana|marron glace", "10 unidades", 80, 160, 2.5, 35, 1.5, "snack"],
    ["semillas", "Semillas de ch\xEDa o lino", "chia|semillas de chia|lino|semillas de lino|linaza|sesamo|semillas de sesamo|semillas variadas|canamo", "1 cucharada", 12, 60, 2.2, 1, 4.3, "basico"],
    ["crema-almendras", "Crema de almendras o tahini", "crema de almendras|mantequilla de almendras|tahini|tahina|crema de anacardos|crema de avellanas natural|crema de frutos secos", "1 cucharada", 16, 100, 3.5, 3, 9, "basico"],
    // ── Snacks y aperitivos ──
    ["doritos", "Doritos o tortilla chips", "doritos|tortilla chips|totopos|nachos de bolsa|tostitos|chips de maiz", "1 pu\xF1ado", 30, 150, 2, 18, 7.5, "snack"],
    ["cheetos", "Cheetos o gusanitos", "cheetos|gusanitos|ganchitos|risketos|fritos de maiz|bocabits|tostarica|bolitas de maiz", "1 bolsita", 30, 155, 2, 18, 8.5, "snack"],
    ["pringles", "Pringles", "pringles|patatas pringles|patatas de tubo", "1 pu\xF1ado", 30, 160, 1.5, 16, 10, "snack"],
    ["patatas-onduladas", "Bolsa de patatas fritas", "patatas lays|lays|ruffles|patatas onduladas|bolsa grande de patatas|patatas al punto de sal|patatas jamon|patatas campesinas", "1 bolsa individual", 45, 240, 2.8, 23, 15, "snack"],
    ["palomitas", "Palomitas", "palomitas|palomitas de maiz|popcorn|palomitas de microondas|palomitas del cine|palomitas dulces", "1 bol", 40, 190, 3.5, 22, 9.5, "snack"],
    ["palomitas-cine", "Palomitas del cine (grandes)", "palomitas grandes|cubo de palomitas|palomitas del cine grandes|menu de cine", "1 cubo mediano", 110, 550, 8, 60, 31, "snack"],
    ["galletas-saladas", "Galletas saladas o crackers", "galletas saladas|crackers|tuc|ritz|galletitas saladas|reganas de aceite|picos integrales", "6 unidades", 30, 145, 2.7, 19, 6.5, "snack"],
    ["chips-verduras", "Chips de verduras o legumbres", "chips de verduras|chips de legumbres|chips de garbanzo|chips de lentejas|chips de kale|chips de boniato|chips de platano", "1 bolsita", 30, 145, 3, 17, 7, "snack"],
    ["barrita-proteinas", "Barrita de prote\xEDnas", "barrita de proteinas|barrita proteica|protein bar|barrita de proteina|quest bar", "1 unidad", 60, 210, 20, 20, 7, "snack"],
    ["barrita-cereales", "Barrita de cereales", "barrita de cereales|barrita de muesli|barrita de avena|barrita energetica|barrita de frutos secos|nature valley|corny", "1 unidad", 25, 105, 1.8, 16, 3.5, "snack"],
    ["tortita-maiz-snack", "Tortitas de ma\xEDz con chocolate", "tortitas con chocolate|tortitas de arroz con chocolate negro|tortitas de maiz con chocolate|tortitas banadas", "2 unidades", 30, 150, 2, 19, 7, "snack"],
    ["hummus-crudites", "Hummus con crudit\xE9s", "hummus con zanahoria|crudites|hummus con verduras|palitos de zanahoria con hummus|baba ganoush|babaganoush", "1 raci\xF3n", 150, 200, 7, 18, 12, "snack"],
    ["jamon-snack", "Snack de jam\xF3n o fuet", "palitos de fuet|snack de jamon|taquitos de jamon|taquitos de chorizo|daditos de queso", "1 bolsita", 40, 150, 12, 1, 11, "snack"],
    ["gelatina", "Gelatina", "gelatina|gelatina de fresa|gelatina 0", "1 tarrina", 100, 70, 1.5, 16, 0, "postre"],
    ["gelatina-zero", "Gelatina sin az\xFAcar", "gelatina sin azucar|gelatina zero|gelatina light|gelatina 0 azucar", "1 tarrina", 100, 8, 1.5, 0.3, 0, "postre"],
    // ── Postres ──
    ["tiramisu", "Tiramis\xFA", "tiramisu|tiramisu casero|tarta tiramisu", "1 porci\xF3n", 120, 340, 6, 32, 21, "postre"],
    ["profiteroles", "Profiteroles", "profiteroles|profiterol|lionesas|lionesa|bocaditos de nata|petisu|petisus|eclair|eclairs", "4 unidades", 100, 330, 5, 28, 22, "postre"],
    ["coulant", "Coulant de chocolate", "coulant|coulant de chocolate|volcan de chocolate|fondant de chocolate|lava cake", "1 unidad", 100, 400, 6, 40, 24, "postre"],
    ["panna-cotta", "Panna cotta", "panna cotta|pannacotta|panacota|tocino de cielo|crema pastelera", "1 unidad", 120, 280, 4, 30, 16, "postre"],
    ["mousse-chocolate", "Mousse de chocolate o lim\xF3n", "mousse de chocolate|mousse de limon|mousse de fresa|crema de chocolate|copa de chocolate", "1 copa", 100, 250, 4.5, 23, 16, "postre"],
    ["tarta-manzana", "Tarta de manzana", "tarta de manzana|tarta tatin|apple pie|tarta de pera|strudel|strudel de manzana|tarta de frutas|tarta de fresas", "1 porci\xF3n", 120, 320, 3, 44, 15, "postre"],
    ["tarta-santiago", "Tarta de Santiago", "tarta de santiago|tarta de almendra|bizcocho de almendra|pastel de almendras", "1 porci\xF3n", 100, 420, 10, 45, 22, "postre"],
    ["tarta-whisky", "Tarta helada o de whisky", "tarta helada|tarta de whisky|tarta al whisky|tarta de la abuela|tarta de galletas|tarta de galletas y chocolate", "1 porci\xF3n", 120, 380, 5, 40, 22, "postre"],
    ["tarta-limon", "Tarta de lim\xF3n", "tarta de limon|lemon pie|tarta de limon y merengue|key lime pie", "1 porci\xF3n", 120, 360, 4, 50, 16, "postre"],
    ["tarta-cumpleanos", "Tarta de cumplea\xF1os o nata", "tarta de cumpleanos|tarta de nata|tarta de nata y fresas|tarta de trufa|tarta de chocolate y nata|tarta selva negra|selva negra|tarta red velvet|red velvet|pastel de cumpleanos", "1 porci\xF3n", 120, 400, 5, 45, 22, "postre"],
    ["cheesecake-vasca", "Tarta de queso al horno", "tarta de queso al horno|tarta de queso de la vina|tarta de queso vasca|cheesecake|new york cheesecake|tarta de queso con mermelada", "1 porci\xF3n", 130, 430, 8, 28, 32, "postre"],
    ["helado-tarrina", "Tarrina de helado", "tarrina de helado|helado en tarrina|helado de dos bolas|copa de helado de bolas|helado artesano|gelato", "2 bolas", 120, 260, 4.5, 30, 13.5, "postre"],
    ["helado-cucurucho", "Cucurucho de helado", "cucurucho|cono de helado|cornetto|helado de cucurucho|cucurucho de vainilla|cucurucho de chocolate", "1 unidad", 90, 250, 3.5, 30, 13, "postre"],
    ["helado-palo", "Helado de palo", "helado de palo|magnum|bombon helado|frigopie|polo|helado de hielo|dracula|dracula helado", "1 unidad", 90, 240, 3, 23, 15.5, "postre"],
    ["polo-hielo", "Polo de hielo", "polo de limon|polo de hielo|calippo|flash|polo de agua|polos de hielo", "1 unidad", 70, 60, 0, 15, 0, "postre"],
    ["sorbete", "Sorbete", "sorbete|sorbete de limon|sorbete de mandarina|granizado de limon con helado", "1 copa", 100, 120, 0.3, 30, 0, "postre"],
    ["helado-light", "Helado proteico o light", "helado light|helado proteico|halo top|helado sin azucar|helado de yogur|frozen yogurt|yogur helado", "1 raci\xF3n", 100, 120, 6, 18, 3, "postre"],
    ["tarrina-ben-jerrys", "Tarrina de helado grande", "ben and jerrys|ben & jerrys|haagen dazs|tarrina de ben and jerrys|tarrina grande de helado|tarrina entera", "1/2 tarrina", 200, 520, 8, 56, 30, "postre"],
    ["fruta-nata", "Fresas con nata", "fresas con nata|fresas con chocolate|fruta con nata|macedonia con nata", "1 bol", 200, 250, 2.5, 25, 16, "postre"],
    ["yogur-helado-toppings", "Crepe dulce", "crepe de chocolate|crepe de nutella|crepe con nata|creps de chocolate|crepe dulce|filloa dulce", "1 unidad", 130, 380, 7, 48, 18, "postre"],
    ["churros-sin", "Churros o porras", "porras|porra|churros sin chocolate|racion de churros|churros con azucar", "4 churros", 100, 370, 4.5, 40, 21, "bolleria"],
    ["bu\xF1uelos-viento", "Bu\xF1uelos de viento", "bunuelos de viento|bunuelos de crema|bunuelos de calabaza|bunuelos de todos los santos", "4 unidades", 80, 310, 5, 30, 19, "postre"],
    ["huesos-santo", "Huesos de santo o panellets", "huesos de santo|panellets|panellet|mazapan de pinones", "2 unidades", 50, 210, 4, 28, 9.5, "dulce"],
    ["torrija-leche", "Torrija de leche", "torrija de leche|torrija de vino|torrijas de leche|torrija caramelizada", "1 unidad", 120, 360, 7, 48, 16, "postre"],
    ["leche-frita", "Leche frita", "leche frita|leche frita casera", "2 trozos", 100, 260, 5, 34, 12, "postre"],
    ["arroz-con-leche-tarrina", "Arroz con leche de tarrina", "arroz con leche de tarrina|arroz con leche danone|arroz con leche envasado", "1 unidad", 115, 145, 3.5, 24, 3.5, "postre"],
    ["flan-huevo", "Flan de huevo casero", "flan de huevo|flan casero|flan con nata|flan de la abuela|flan de queso", "1 unidad", 125, 210, 6.5, 30, 7, "postre"],
    ["natillas-galleta", "Natillas con galleta", "natillas con galleta|natillas caseras|natillas de chocolate|natillas danet|danet|copa danet|crema de chocolate danet", "1 unidad", 125, 160, 4, 25, 4.5, "postre"],
    ["brazo-gitano", "Brazo de gitano", "brazo de gitano|brazo gitano|brazo de nata|brazo de crema|pionono|piononos", "1 porci\xF3n", 100, 330, 5, 45, 15, "postre"],
    ["milhojas", "Milhojas", "milhojas|milhoja|mil hojas|hojaldre de crema|pastel de hojaldre|cuerno de crema|canita de crema", "1 unidad", 100, 380, 5, 40, 22, "postre"],
    ["pastel-pasteler\xEDa", "Pastel de pasteler\xEDa", "pasteles|bandeja de pasteles|pastel de crema|lazo|cisne de nata|bartolillo|tocinillo", "1 unidad", 70, 260, 4, 30, 14, "postre"],
    ["macarons", "Macarons", "macarons|macaron|macarrones dulces", "3 unidades", 36, 150, 2.5, 22, 6, "dulce"],
    ["donut-relleno", "Donut relleno o glaseado", "donut relleno|donut de chocolate|donut glaseado|donut de crema|dunkin|dunkin donut|bombon donut|donuts bombon|krispy kreme", "1 unidad", 80, 330, 4.5, 37, 18.5, "bolleria"],
    // ── Dulces y golosinas ──
    ["caramelos", "Caramelos", "caramelo|caramelos|chupa chups|chupachups|piruleta|regaliz|regalices|nubes|nube|golosinas sueltas|chicles|chicle", "3 unidades", 15, 58, 0, 14.5, 0, "dulce"],
    ["chicle-sin-azucar", "Chicle sin az\xFAcar", "chicle sin azucar|trident|orbit|caramelo sin azucar|halls", "2 unidades", 3, 6, 0, 2, 0, "dulce"],
    ["oreo", "Galletas Oreo o rellenas", "oreo|oreos|galletas oreo|galletas rellenas|principe|galletas principe|filipinos|chips ahoy|galletas de chocolate rellenas|tosta rica|dinosaurus", "3 unidades", 34, 165, 1.7, 24, 7, "dulce"],
    ["galletas-maria", "Galletas Mar\xEDa", "galletas maria|galleta maria|maria dorada|galletas de desayuno|galletas digestive|digestive|galletas tostadas|galletas integrales", "4 unidades", 30, 135, 2.2, 22, 4.2, "desayuno"],
    ["galletas-avena", "Galletas de avena", "galletas de avena|galletas de avena y pasas|galletas de espelta|galletas proteicas", "3 unidades", 30, 135, 2.5, 19, 5.5, "desayuno"],
    ["lotus", "Galletas Lotus o de mantequilla", "lotus|galleta lotus|galletas lotus|speculoos|galletas de mantequilla|danesas|galletas danesas|pastas de te|pastas", "3 unidades", 25, 120, 1.5, 17, 5, "dulce"],
    ["turron-blando", "Turr\xF3n blando", "turron blando|turron de jijona|turron de alicante|turron de chocolate|turron de yema|turron de coco|turron de nata y nueces|turron de praline|turron de suchard|suchard", "1 porci\xF3n", 40, 210, 4.5, 20, 12.5, "dulce"],
    ["polvorones-mantecados", "Mantecado", "mantecado|mantecados|mantecado de estepa|polvoron de almendra|roscos de vino|alfajor|alfajores|pinonate", "1 unidad", 35, 180, 2.2, 19, 10.5, "dulce"],
    ["roscon-nata", "Rosc\xF3n de Reyes con nata", "roscon con nata|roscon de reyes con nata|roscon relleno|roscon de crema|roscon de trufa", "1 porci\xF3n", 120, 450, 7.5, 52, 23, "dulce"],
    ["panettone", "Panettone", "panettone|panetone|pandoro|stollen|pan dulce", "1 porci\xF3n", 80, 320, 6, 45, 13, "dulce"],
    ["frutas-escarchadas", "Frutas escarchadas o membrillo", "membrillo|dulce de membrillo|frutas escarchadas|fruta confitada|batata dulce|dulce de batata", "1 porci\xF3n", 40, 115, 0.2, 28, 0.1, "dulce"],
    ["miel-cucharada", "Sirope o caramelo l\xEDquido", "sirope|sirope de agave|sirope de arce|caramelo liquido|sirope de chocolate|dulce de leche|cajeta|melaza", "1 cucharada", 20, 60, 0, 15, 0, "basico"],
    ["azucar-moreno", "Az\xFAcar moreno o panela", "azucar moreno|panela|azucar de cana|azucar integral|azucar glas", "1 cucharadita", 8, 31, 0, 8, 0, "basico"],
    ["edulcorante", "Edulcorante", "sacarina|edulcorante|stevia|eritritol|sucralosa|aspartamo|sacarina liquida|xilitol", "1 dosis", 1, 0, 0, 0, 0, "basico"],
    ["chuches-bolsa", "Bolsa de chucher\xEDas", "bolsa de chuches|bolsa de gominolas|haribo|bolsa de haribo|ositos de goma|fresas de gominola|moras de gominola|regaliz rojo", "1 bolsa", 100, 340, 5, 78, 0.2, "dulce"]
  ];

  // src/foods-extra4.js
  var EXTRA4 = [
    // ── Hamburgueserías y cadenas ──
    ["big-mac", "Big Mac", "big mac|bigmac", "1 unidad", 215, 510, 26, 42, 26, "rapida"],
    ["mcpollo", "McPollo o hamburguesa de pollo", "mcpollo|mc pollo|hamburguesa de pollo de mcdonalds|long chicken|crispy chicken burger|hamburguesa de pollo crujiente|chicken burger", "1 unidad", 210, 470, 19, 45, 23, "rapida"],
    ["cuarto-libra", "Cuarto de libra", "cuarto de libra|cuarto de libra con queso|mcroyal|royal deluxe", "1 unidad", 200, 520, 30, 40, 26, "rapida"],
    ["whopper", "Whopper", "whopper|whopper con queso|hamburguesa de burger king", "1 unidad", 280, 640, 28, 50, 36, "rapida"],
    ["hamburguesa-sencilla", "Hamburguesa sencilla o con queso", "hamburguesa sencilla|cheeseburger|hamburguesa con queso pequena|hamburguesa pequena|hamburguesa de menu infantil|happy meal", "1 unidad", 120, 300, 15, 31, 12.5, "rapida"],
    ["hamburguesa-gourmet", "Hamburguesa gourmet", "hamburguesa gourmet|goiko|hamburguesa de goiko|hamburguesa con bacon|hamburguesa con huevo|hamburguesa completa|smash burger|smash|hamburguesa de restaurante", "1 unidad", 350, 900, 45, 50, 56, "rapida"],
    ["nuggets-mcd", "McNuggets (6)", "mcnuggets|6 nuggets|nuggets de mcdonalds|nuggets de burger king|nuggets 6|chicken nuggets", "6 unidades", 100, 260, 15, 16, 15, "rapida"],
    ["patatas-mcd-medianas", "Patatas fritas medianas", "patatas medianas|patatas fritas medianas|patatas de mcdonalds|patatas del burger|patatas de menu", "1 raci\xF3n mediana", 115, 330, 3.8, 42, 16, "rapida"],
    ["patatas-grandes", "Patatas fritas grandes", "patatas grandes|patatas fritas grandes|patatas xl", "1 raci\xF3n grande", 155, 450, 5, 57, 22, "rapida"],
    ["menu-hamburguesa", "Men\xFA de hamburguesa completo", "menu de hamburguesa|menu mcdonalds|menu burger king|menu big mac|menu whopper|menu completo", "1 men\xFA", 600, 1150, 32, 145, 47, "rapida"],
    ["mcflurry", "McFlurry", "mcflurry|mc flurry|king fusion|helado de mcdonalds|sundae|sundae de chocolate|sundae de caramelo", "1 unidad", 180, 340, 7, 50, 12, "postre"],
    ["batido-mcd", "Batido de cadena", "batido de mcdonalds|milkshake|batido grande|shake|batido de burger king", "1 vaso mediano", 350, 440, 11, 72, 12, "bebida"],
    ["alitas-kfc", "Alitas o tiras de pollo (cadena)", "alitas kfc|hot wings|tiras de pollo kfc|cubo de pollo|bucket|pollo de kfc|pieza de pollo kfc", "1 raci\xF3n", 150, 420, 30, 15, 26, "rapida"],
    ["wrap-pollo", "Wrap de pollo", "wrap de pollo|wrap de pollo crujiente|wrap cesar|wrap de pollo a la plancha|mcwrap|burrito de pollo", "1 unidad", 220, 480, 25, 45, 21, "rapida"],
    ["bocadillo-subway", "S\xE1ndwich Subway (15 cm)", "subway|bocadillo de subway|sub|sandwich de subway|subway de pollo|subway de pavo", "1 unidad", 230, 380, 24, 48, 9, "rapida"],
    ["sandwich-vips", "Club s\xE1ndwich", "club sandwich|sandwich club|sandwich vips|club sandwich vips|sandwich triple|sandwich de pollo y bacon", "1 unidad", 300, 680, 35, 48, 38, "bocadillo"],
    ["tortilla-rodilla", "S\xE1ndwich de miga", "sandwich de rodilla|sandwich de miga|sandwiches de miga|sandwich vegetal pequeno|sandwich de ensaladilla", "2 unidades", 120, 320, 10, 30, 18, "bocadillo"],
    ["montadito-100", "Montadito (100 Montaditos)", "100 montaditos|cien montaditos|montadito de 100 montaditos|montaditos", "1 unidad", 60, 170, 7, 18, 7.5, "bocadillo"],
    // ── Pizzas ──
    ["pizza-mediana", "Pizza mediana entera", "pizza mediana|pizza mediana entera|pizza de telepizza|pizza de dominos|pizza familiar entera|pizza para mi solo", "1 pizza", 600, 1500, 66, 175, 58, "rapida"],
    ["media-pizza", "Media pizza mediana", "media pizza|media pizza mediana|mitad de la pizza|mitad de una pizza", "1/2 pizza", 300, 750, 33, 88, 29, "rapida"],
    ["cuarto-pizza", "Cuarto de pizza mediana", "cuarto de pizza|un cuarto de pizza", "1/4 de pizza", 150, 375, 16, 44, 14.5, "rapida"],
    ["pizza-barbacoa", "Porci\xF3n de pizza barbacoa o carn\xEDvora", "pizza barbacoa|porcion de pizza barbacoa|pizza carbonara|pizza carnivora|pizza 4 quesos|pizza cuatro quesos|pizza pepperoni|pizza de pepperoni|pizza de bacon", "1 porci\xF3n", 120, 330, 14, 32, 16, "rapida"],
    ["pizza-margarita", "Porci\xF3n de pizza margarita", "pizza margarita|pizza margherita|porcion de pizza margarita|pizza de queso|pizza vegetal|pizza de verduras|pizza hawaiana|porcion de pizza hawaiana|pizza de atun", "1 porci\xF3n", 110, 260, 11, 32, 9.5, "rapida"],
    ["pizza-fina", "Pizza fina de restaurante", "pizza fina|pizza italiana|pizza napolitana|pizza de restaurante|pizza al horno de lena|pizza de horno de lena|pizza individual", "1 pizza", 350, 850, 35, 105, 30, "rapida"],
    ["calzone", "Calzone", "calzone|pizza cerrada|panzerotti", "1 unidad", 350, 900, 40, 95, 38, "rapida"],
    ["pizza-congelada", "Pizza congelada", "pizza congelada|pizza de supermercado|pizza de hacendado|pizza de la nevera|pizza casa tarradellas|tarradellas|pizza buitoni", "1/2 pizza", 200, 480, 20, 56, 19, "rapida"],
    ["focaccia", "Focaccia o pan de pizza", "focaccia|focaccia de romero|bruschetta|bruschettas|pan de pizza|coca de recapte|coca de trempo", "1 porci\xF3n", 100, 280, 7, 38, 11, "pan"],
    // ── Mexicana ──
    ["quesadilla", "Quesadilla", "quesadilla|quesadillas|sincronizada|quesadilla de pollo|quesadilla de queso", "1 unidad", 150, 420, 20, 32, 23, "rapida"],
    ["fajitas", "Fajitas de pollo", "fajitas|fajitas de pollo|fajitas de ternera|fajitas mexicanas|fajita de pollo", "2 unidades", 280, 560, 34, 52, 22, "rapida"],
    ["enchiladas", "Enchiladas", "enchiladas|enchilada|enchiladas verdes|enchiladas suizas|chilaquiles", "2 unidades", 300, 600, 30, 45, 33, "rapida"],
    ["nachos-completos", "Nachos con queso y carne", "nachos completos|nachos con carne|nachos con guacamole|nachos con queso y guacamole|nachos supremos", "1 raci\xF3n", 300, 850, 28, 70, 50, "tapa"],
    ["burrito-grande", "Burrito grande", "burrito grande|burrito de chipotle|burrito bowl|bowl mexicano|tacobell|taco bell|burrito de ternera", "1 unidad", 450, 900, 40, 110, 32, "rapida"],
    ["taco-pastor", "Taco al pastor", "taco al pastor|tacos al pastor|taco de cochinita|taco de carnitas|taco de pollo|taco de ternera|taco mexicano", "1 unidad", 90, 190, 10, 17, 9, "rapida"],
    ["frijoles-refritos", "Frijoles refritos", "frijoles refritos|frijoles fritos|refritos", "1 raci\xF3n", 150, 200, 10, 28, 5, "cuchara"],
    // ── Asiática ──
    ["rollito-primavera", "Rollito de primavera", "rollito de primavera|rollitos de primavera|rollo de primavera|spring roll", "1 unidad", 70, 160, 3.5, 18, 8.5, "rapida"],
    ["gyozas", "Gyozas o dumplings", "gyozas|gyoza|dumplings|dim sum|wontons|wonton|jiaozi|baos|bao|pan bao", "5 unidades", 125, 260, 11, 30, 10, "rapida"],
    ["pan-gambas", "Pan de gambas", "pan de gambas|chips de gambas|patatas de gamba|kroepoek", "1 pu\xF1ado", 25, 130, 0.5, 15, 7.5, "snack"],
    ["ternera-bambu", "Ternera con bamb\xFA y setas", "ternera con bambu|ternera con setas chinas|ternera con pimientos|ternera con brocoli|ternera con salsa de ostras|ternera chino", "1 plato", 300, 380, 28, 15, 23, "rapida"],
    ["ramen-tonkotsu", "Ramen de restaurante", "ramen de restaurante|ramen tonkotsu|ramen de cerdo|ramen de pollo|ramen miso|tonkotsu", "1 bol", 600, 750, 35, 80, 31, "rapida"],
    ["curry-tailandes", "Curry tailand\xE9s", "curry tailandes|curry verde|curry rojo|curry thai|massaman|curry de coco|panang", "1 plato", 350, 520, 28, 18, 38, "rapida"],
    ["pollo-tandoori", "Pollo tandoori", "pollo tandoori|tandoori|pollo tikka|tikka", "1 raci\xF3n", 200, 300, 40, 6, 13, "carne"],
    ["biryani", "Biryani", "biryani|biriani|pilaf|arroz pilaf|arroz pulao", "1 plato", 350, 600, 28, 75, 20, "arroz"],
    ["bibimbap", "Bibimbap", "bibimbap|bulgogi|pollo coreano|pollo frito coreano|kimchi|arroz coreano", "1 bol", 450, 620, 28, 85, 18, "arroz"],
    ["poke-salmon", "Poke de salm\xF3n", "poke de salmon|poke bowl de salmon|bowl de salmon|poke de atun|poke de pollo|poke grande", "1 bol", 450, 650, 32, 75, 24, "rapida"],
    ["tempura-langostinos", "Tempura de langostinos", "tempura de langostinos|ebi tempura|langostinos tempura", "5 unidades", 150, 340, 15, 25, 20, "rapida"],
    ["yakitori", "Yakitori", "yakitori|brocheta japonesa|pollo yakitori|karaage|pollo karaage|tonkatsu|katsu|katsu curry", "1 raci\xF3n", 150, 330, 26, 15, 18, "rapida"],
    ["menu-sushi", "Bandeja de sushi variado", "bandeja de sushi|sushi variado|combinado de sushi|menu de sushi|barco de sushi|sushi de supermercado|bandeja de sushi de supermercado", "12 piezas", 300, 520, 20, 85, 10, "rapida"],
    ["arroz-tres-delicias-grande", "Arroz tres delicias grande", "arroz tres delicias grande|racion grande de arroz tres delicias|arroz tres delicias de restaurante", "1 raci\xF3n grande", 450, 780, 22, 115, 24, "arroz"],
    ["wok-pollo", "Wok de pollo y verduras", "wok|wok de pollo|wok de pollo con verduras|wok con fideos|wok de ternera|wok de gambas|salteado de pollo", "1 plato", 400, 600, 32, 70, 21, "rapida"],
    // ── Árabe, mediterránea, latina ──
    ["falafel", "Falafel", "falafel|falafels|bolitas de garbanzo|durum de falafel|pita de falafel", "5 unidades", 100, 330, 13, 32, 18, "rapida"],
    ["durum", "D\xFCr\xFCm", "durum|durum de pollo|durum de ternera|durum mixto|rollo kebab|wrap kebab", "1 unidad", 350, 720, 38, 70, 31, "rapida"],
    ["tajine", "Taj\xEDn o cusc\xFAs con carne", "tajin|tajine|tayin|cuscus con cordero|cuscus con pollo|cuscus marroqui", "1 plato", 400, 640, 35, 65, 26, "carne"],
    ["arepa", "Arepa", "arepa|arepas|arepa reina pepiada|arepa de queso|arepa rellena|cachapa", "1 unidad", 200, 450, 18, 45, 22, "rapida"],
    ["empanada-latina", "Empanada de carne (latina)", "empanada colombiana|empanada venezolana|empanada saltena|empanada de pollo frita", "1 unidad", 120, 340, 12, 30, 19, "rapida"],
    ["ceviche-plato", "Plato de ceviche", "plato de ceviche|ceviche peruano|leche de tigre|causa limena|causa", "1 plato", 300, 320, 32, 30, 8, "pescado"],
    ["lomo-saltado", "Lomo saltado", "lomo saltado|aji de gallina|pollo a la brasa peruano|anticuchos|pabellon criollo|bandeja paisa", "1 plato", 450, 820, 42, 75, 38, "carne"],
    ["pastel-papa", "Pastel de patata o de carne", "pastel de patata|shepherds pie|hachis parmentier|pastel de papa|gratin de patatas|patatas gratinadas|dauphinoise", "1 porci\xF3n", 300, 480, 22, 35, 28, "plato"],
    ["quiche", "Quiche", "quiche|quiche lorraine|quiche de verduras|tarta salada|pastel salado|quiche de puerros", "1 porci\xF3n", 150, 420, 13, 25, 30, "plato"],
    ["crepe-salado", "Crep salado", "crepe salado|galette|crepe de jamon y queso|creps salados|galette bretona", "1 unidad", 200, 420, 22, 35, 21, "plato"],
    ["croque-monsieur", "Croque monsieur", "croque monsieur|croque madame|sandwich gratinado|bikini gratinado", "1 unidad", 200, 520, 28, 35, 30, "bocadillo"],
    ["hot-dog-completo", "Perrito completo", "perrito completo|hot dog completo|perrito con cebolla|perrito de ikea|perrito con todo|hot dog con salsas", "1 unidad", 180, 450, 15, 40, 25, "rapida"],
    ["bagel", "Bagel", "bagel|bagel de salmon|bagel con queso crema|bagel relleno", "1 unidad", 180, 450, 20, 55, 16, "bocadillo"],
    ["tosta-poke", "Bowl de pollo y arroz", "bowl de pollo|bowl de pollo y arroz|tupper de pollo y arroz", "1 plato", 400, 560, 42, 65, 13, "plato"],
    // ── Bocadillos y sándwiches ──
    ["bocadillo-bacon-queso", "Bocadillo de bacon y queso", "bocadillo de bacon|bocadillo de bacon y queso|bocata de bacon", "1 unidad", 230, 680, 26, 55, 39, "bocadillo"],
    ["bocadillo-salchichas", "Bocadillo de salchichas", "bocadillo de salchichas|bocadillo de longaniza|bocadillo de butifarra|bocadillo de morcilla", "1 unidad", 250, 680, 24, 56, 40, "bocadillo"],
    ["bocadillo-pechuga", "Bocadillo de pechuga empanada", "bocadillo de pollo empanado|bocadillo de pechuga empanada|bocadillo de escalope|bocadillo de filete empanado", "1 unidad", 260, 620, 34, 68, 22, "bocadillo"],
    ["bocadillo-vegetal", "Bocadillo vegetal", "bocadillo vegetal|bocadillo de verduras|bocadillo vegetal con atun|bocadillo vegetal con huevo", "1 unidad", 280, 520, 18, 58, 24, "bocadillo"],
    ["bocadillo-york-queso", "Bocadillo de jam\xF3n York y queso", "bocadillo de york|bocadillo de jamon york|bocadillo de york y queso|bocadillo mixto", "1 unidad", 200, 470, 22, 52, 18, "bocadillo"],
    ["bocadillo-sobrasada", "Bocadillo de sobrasada o pat\xE9", "bocadillo de sobrasada|bocadillo de pate|bocadillo de lomo embuchado", "1 unidad", 180, 520, 17, 50, 27, "bocadillo"],
    ["bocadillo-salmon", "Bocadillo de salm\xF3n ahumado", "bocadillo de salmon|sandwich de salmon|bocadillo de salmon y queso", "1 unidad", 200, 460, 22, 50, 18, "bocadillo"],
    ["bocadillo-carne", "Bocadillo de carne", "bocadillo de carne mechada|bocadillo de carne|bocadillo de pringa|bocadillo de pulled pork", "1 unidad", 260, 620, 36, 55, 27, "bocadillo"],
    ["bocadillo-mitad", "Medio bocadillo", "medio bocadillo|medio bocata|bocadillo pequeno|bocadillo de media barra", "1/2 unidad", 120, 280, 12, 30, 11, "bocadillo"],
    ["sandwich-pollo", "S\xE1ndwich de pollo", "sandwich de pollo|sandwich de pavo|sandwich de pollo y queso|sandwich de pollo y lechuga|sandwich de pollo con mayonesa", "1 unidad", 180, 420, 24, 38, 18, "bocadillo"],
    ["sandwich-atun", "S\xE1ndwich de at\xFAn", "sandwich de atun|sandwich de atun y huevo|sandwich de atun con mayonesa", "1 unidad", 170, 400, 20, 35, 19, "bocadillo"],
    ["sandwich-envasado", "S\xE1ndwich envasado", "sandwich envasado|sandwich de maquina|sandwich de gasolinera|sandwich de supermercado|sandwich triangular|sandwich de mercadona", "1 unidad", 150, 380, 15, 38, 18, "bocadillo"],
    ["tosta-aguacate-huevo", "Tostada de aguacate y huevo", "tostada de aguacate y huevo|tosta de aguacate|tostada de aguacate con salmon", "1 unidad", 180, 380, 15, 30, 23, "desayuno"],
    // ── Platos combinados y menú ──
    ["combinado-lomo", "Plato combinado", "plato combinado|plato combinado de lomo|plato combinado de pollo|lomo con huevos y patatas|pechuga con patatas y huevo", "1 plato", 450, 950, 45, 60, 58, "plato"],
    ["pescado-ensalada", "Pescado a la plancha con ensalada", "pescado con ensalada|pescado a la plancha con ensalada|merluza con ensalada|pescado con verduras", "1 plato", 350, 330, 36, 8, 17, "pescado"],
    ["pollo-ensalada", "Pollo a la plancha con ensalada", "pollo con ensalada|pechuga con ensalada|pechuga con verduras|pollo con verduras|pollo a la plancha con verduras", "1 plato", 350, 330, 42, 8, 14, "carne"],
    ["menu-dia", "Men\xFA del d\xEDa completo", "menu del dia|menu completo del dia|menu de restaurante|primero segundo y postre|menu de mediodia", "1 men\xFA", 900, 1250, 50, 130, 55, "plato"],
    ["tupper-pasta", "T\xE1per de pasta", "tupper de pasta|taper de pasta|pasta del tupper|pasta de tupper", "1 t\xE1per", 350, 560, 20, 85, 15, "pasta"],
    // ── Ingredientes en crudo y básicos ──
    ["arroz-crudo", "Arroz en crudo", "arroz crudo|arroz en crudo|arroz sin cocer", "80 g", 80, 285, 5.5, 63, 0.5, "basico"],
    ["pasta-cruda", "Pasta en crudo", "pasta cruda|pasta en crudo|pasta sin cocer|macarrones crudos|espaguetis crudos", "80 g", 80, 285, 10, 57, 1.2, "basico"],
    ["legumbre-cruda", "Legumbres en crudo", "lentejas crudas|garbanzos crudos|alubias crudas|legumbres crudas|legumbre en crudo", "70 g", 70, 240, 16, 37, 1.5, "basico"],
    ["avena-cruda", "Copos de avena", "avena cruda|salvado de avena|avena en copos", "40 g", 40, 150, 5.5, 24, 2.8, "basico"],
    ["patata-cruda", "Patata en crudo", "patata cruda|patatas crudas|patata pelada", "200 g", 200, 155, 4, 34, 0.2, "basico"],
    ["ternera-cruda", "Ternera en crudo", "ternera cruda|filete de ternera crudo|carne de ternera cruda|ternera magra", "100 g", 100, 130, 21, 0, 5, "basico"],
    ["salmon-crudo", "Salm\xF3n en crudo", "salmon crudo|lomo de salmon crudo|salmon fresco", "100 g", 100, 200, 20, 0, 13, "basico"],
    ["merluza-cruda", "Pescado blanco en crudo", "merluza cruda|pescado blanco crudo|bacalao fresco crudo|lomo de merluza", "100 g", 100, 80, 17, 0, 1.3, "basico"],
    ["pollo-entero-crudo", "Muslos de pollo en crudo", "muslos crudos|contramuslos crudos|pollo con piel crudo|muslo de pollo crudo", "100 g", 100, 180, 18, 0, 12, "basico"],
    ["aceite-oliva-chorro", "Chorrito de aceite", "chorrito de aceite|chorro de aceite|aceite de oliva virgen extra|aceite de girasol|aceite de coco|un poco de aceite", "1 chorrito", 5, 45, 0, 0, 5, "basico"],
    ["vinagreta", "Ali\xF1o o vinagreta", "alino|vinagreta|alino de ensalada|aceite y vinagre|salsa cesar|salsa de yogur|salsa para ensalada|salsa mil islas|salsa ranch", "2 cucharadas", 30, 130, 0.3, 2, 13.5, "basico"],
    ["salsas-varias", "Salsa (barbacoa, mostaza, soja\u2026)", "salsa barbacoa|mostaza|salsa de soja|soja salsa|salsa brava|salsa picante|tabasco|sriracha|salsa teriyaki|salsa agridulce|salsa de yogur ligera|salsa rosa|salsa tartara", "1 cucharada", 15, 25, 0.5, 5, 0.3, "basico"],
    ["salsa-queso", "Salsa de queso o cheddar", "salsa de queso|salsa cheddar|queso fundido salsa|salsa de queso para nachos|bechamel|salsa bechamel", "2 cucharadas", 40, 90, 3, 5, 6.5, "basico"],
    ["salsa-carbonara", "Salsa de nata o carbonara", "salsa carbonara|salsa de nata|salsa de setas|salsa a la pimienta|salsa roquefort|salsa de queso azul|salsa al whisky", "1 raci\xF3n", 60, 150, 2.5, 4, 14, "basico"],
    ["salsa-pesto-tarro", "Pesto de tarro", "pesto de tarro|salsa pesto|pesto genovese|pesto rojo", "1 cucharada", 20, 90, 1, 1, 9, "basico"],
    ["mayonesa-light", "Mayonesa light", "mayonesa light|mayonesa ligera|mayonesa 0", "1 cucharada", 15, 45, 0.1, 1.5, 4.3, "basico"],
    ["tomate-triturado", "Tomate triturado o natural", "tomate triturado|tomate natural|tomate rallado|tomate de bote", "100 g", 100, 25, 1.2, 4, 0.2, "basico"],
    ["huevo-crudo-batido", "Huevo batido", "huevo batido|huevo para rebozar|huevo para la masa", "1 unidad", 55, 80, 6.8, 0.4, 5.5, "basico"],
    ["levadura-nutricional", "Levadura nutricional", "levadura nutricional|levadura de cerveza|copos de levadura", "1 cucharada", 5, 18, 2.5, 1.5, 0.2, "basico"],
    ["cacao-polvo", "Cacao en polvo", "cacao en polvo|cacao puro|cacao desgrasado|cacao valor|cola cao en polvo|cucharada de colacao|cucharada de nesquik", "1 cucharada", 10, 37, 0.6, 7.8, 0.3, "basico"],
    ["mermelada-light", "Mermelada sin az\xFAcar", "mermelada light|mermelada sin azucar|confitura light|mermelada 0", "1 cucharada", 20, 20, 0.1, 4.5, 0, "basico"],
    // ── Suplementos y deporte ──
    ["creatina", "Creatina", "creatina|creatina monohidrato|bcaa|aminoacidos|glutamina|pre entreno|preentreno|electrolitos|sales minerales|suero oral", "1 dosis", 5, 0, 0, 0, 0, "basico"],
    ["gel-energetico", "Gel energ\xE9tico", "gel energetico|gel de carbohidratos|gel de running|gel deportivo|gominola energetica", "1 unidad", 40, 100, 0, 25, 0, "snack"],
    ["bebida-isotonica-polvo", "Bebida isot\xF3nica en polvo", "isotonico en polvo|bebida de carbohidratos|carbohidratos en polvo|maltodextrina|ciclodextrina", "1 bote", 500, 120, 0, 30, 0, "bebida"],
    ["batido-sustitutivo", "Batido sustitutivo de comida", "batido sustitutivo|sustitutivo|huel|herbalife|batido de dieta|batido saciante|yfood", "1 botella", 330, 250, 20, 20, 10, "bebida"],
    ["natillas-proteicas", "Postre proteico", "natillas proteicas|flan proteico|pudding proteico|postre proteico|arroz con leche proteico|mousse proteica|yogur proteico de chocolate|batido proteico de supermercado|batido proteico hacendado|milbona proteina|ehrmann", "1 unidad", 200, 150, 20, 12, 2.5, "lacteo"]
  ];

  // src/foods-extra5.js
  var EXTRA5 = [
    // ── Bollería de moda y cadenas de cafetería ──
    ["boldu", "Bold\xFA (bollo glaseado)", "boldu|boldus|boldnut|boldnuts|bolduman|boldumans|bollo boldu|donut boldu|muneco boldu", "1 unidad", 95, 400, 5.5, 45, 22, "bolleria"],
    ["boldu-relleno", "Bold\xFA relleno (crema, Lotus, chocolate\u2026)", "boldu relleno|boldu de lotus|boldu de chocolate|boldu de crema|boldu de pistacho|boldu de kinder|boldu de frambuesa|bolduman relleno", "1 unidad", 115, 480, 6.5, 54, 26, "bolleria"],
    ["manolito", "Manolitos (minicroissants)", "manolito|manolitos|manolo bakes|minicroissants de manolo|manolitos de chocolate", "1 unidad", 20, 85, 1.6, 9, 4.8, "bolleria"],
    ["new-york-roll", "New York roll (croissant redondo relleno)", "new york roll|newyork roll|croissant redondo|croissant rueda|supreme croissant|roll de croissant|croissant circular relleno", "1 unidad", 140, 560, 8, 55, 34, "bolleria"],
    ["croissant-cubo", "Croissant cubo", "croissant cubo|croissant cuadrado|cube croissant|cubo de croissant", "1 unidad", 130, 520, 8, 50, 32, "bolleria"],
    ["crookie", "Crookie (croissant con cookie)", "crookie|croissant cookie|croissant con cookie|croissant galleta", "1 unidad", 130, 590, 7.5, 63, 34, "bolleria"],
    ["croissant-aplastado", "Croissant aplastado o crujiente", "croissant aplastado|croissant plano|flat croissant|croissant crujiente|croissant prensado|croissant caramelizado", "1 unidad", 70, 330, 5, 36, 18, "bolleria"],
    ["cruffin", "Cruffin o cronut", "cruffin|cronut|croissant muffin|donut de hojaldre", "1 unidad", 110, 440, 6, 48, 25, "bolleria"],
    ["pain-chocolat", "Pain au chocolat (napolitana de mantequilla)", "pain au chocolat|chocolatine|napolitana de mantequilla|napolitana francesa", "1 unidad", 75, 310, 5.5, 33, 17, "bolleria"],
    ["kouign-amann", "Kouign-amann", "kouign amann|kouign-amann|bollo breton", "1 unidad", 90, 400, 5, 45, 22, "bolleria"],
    ["croissant-mantequilla", "Croissant de mantequilla grande", "croissant de mantequilla|croissant artesano|croissant grande|croissant de panaderia|croissant de masa madre|croissant frances", "1 unidad", 80, 350, 6.5, 37, 19.5, "bolleria"],
    ["croissant-dubai", "Croissant de chocolate Dub\xE1i", "croissant dubai|croissant de dubai|croissant chocolate dubai|croissant de kunafa|croissant kataifi", "1 unidad", 140, 620, 11, 55, 40, "bolleria"],
    ["chocolate-dubai", "Chocolate Dub\xE1i (pistacho y kunafa)", "chocolate dubai|chocolate de dubai|tableta dubai|dubai chocolate|chocolate con kunafa|chocolate con pistacho y kunafa", "1/4 tableta", 50, 280, 5, 25, 18, "dulce"],
    ["cinnamon-roll-grande", "Rollo de canela grande (Cinnamon roll)", "cinnamon roll grande|cinnamon roll|rollo de canela con glaseado|rollo de canela de cafeteria|cinnamon bun|kanelbulle", "1 unidad", 140, 520, 8, 72, 22, "bolleria"],
    ["banana-bread", "Banana bread", "banana bread|pan de platano|bizcocho de platano", "1 porci\xF3n", 90, 300, 4.5, 42, 13, "bolleria"],
    ["brookie", "Brookie", "brookie|brownie cookie|blondie|blondies", "1 unidad", 80, 360, 4.5, 44, 19, "postre"],
    ["cookie-ny", "Cookie americana rellena (estilo Nueva York)", "cookie de nueva york|cookie rellena|cookie gigante|cookie gorda|levain cookie|cookie de pistacho|cookie de nutella|cookie de lotus|cookie de kinder", "1 unidad", 150, 680, 8, 80, 36, "dulce"],
    ["tarta-queso-porcion-cafe", "Porci\xF3n de tarta de queso de cafeter\xEDa", "porcion de tarta de queso|tarta de queso de lotus|tarta de queso de pistacho|cheesecake de lotus|cheesecake de pistacho|tarta de queso de kinder", "1 porci\xF3n", 150, 520, 9, 38, 37, "postre"],
    ["bizcocho-pistacho", "Bizcocho o plum cake de pistacho", "bizcocho de pistacho|plum cake de pistacho|muffin de pistacho|magdalena de pistacho|bizcocho de limon|plum cake de limon", "1 porci\xF3n", 90, 360, 6, 42, 18.5, "bolleria"],
    ["carrot-cake-cafe", "Carrot cake de cafeter\xEDa", "carrot cake de cafeteria|tarta de zanahoria de starbucks|porcion de carrot cake", "1 porci\xF3n", 140, 520, 6, 58, 29, "postre"],
    ["mona-pascua", "Mona de Pascua", "mona de pascua|mona|mona con huevo", "1 porci\xF3n", 100, 380, 7, 50, 16, "bolleria"],
    ["coca-llardons", "Coca de chicharrones o de Sant Joan", "coca de llardons|coca de chicharrones|coca de sant joan|coca de crema|coca de fruta|coca de pinones", "1 porci\xF3n", 80, 340, 6, 40, 17, "bolleria"],
    ["farton", "Fartons", "farton|fartons|fartons con horchata", "2 unidades", 40, 170, 3, 20, 8.5, "bolleria"],
    ["ensaimada-rellena", "Ensaimada rellena (crema, cabello de \xE1ngel\u2026)", "ensaimada de crema|ensaimada de cabello de angel|ensaimada de nata|ensaimada de sobrasada", "1 unidad", 110, 440, 7, 54, 22, "bolleria"],
    ["bamba-nata", "Bamba de nata o de crema", "bamba|bamba de nata|bamba de crema|bambas de nata|suizo de nata|bollo de nata", "1 unidad", 110, 390, 6, 42, 22, "bolleria"],
    ["palmera-hojaldre-grande", "Palmera de hojaldre grande", "palmera grande|palmera de hojaldre|palmera azucarada|palmera de yema|palmeras de hojaldre", "1 unidad", 110, 560, 6, 60, 33, "bolleria"],
    ["donut-pistacho", "Donut relleno de pistacho o de moda", "donut de pistacho|donut dubai|donut de lotus|donut de kinder|donut de oreo|donut relleno de pistacho|donut gourmet", "1 unidad", 100, 430, 6, 46, 25, "bolleria"],
    ["mochi", "Mochi", "mochi|mochis|mochi helado|mochi de matcha|mochi de fresa|daifuku", "1 unidad", 40, 100, 1.5, 18, 2.5, "postre"],
    ["taiyaki", "Taiyaki o gofre de burbujas", "taiyaki|bubble waffle|gofre de burbujas|egg waffle|waffle de huevo|gofre burbuja", "1 unidad", 120, 360, 7, 52, 13, "postre"],
    ["bubble-tea", "Bubble tea (t\xE9 con perlas)", "bubble tea|te de burbujas|te con perlas|boba|boba tea|bubble tea de taro|bubble tea de matcha|milk tea|te con leche y perlas", "1 vaso", 500, 330, 2, 65, 7, "bebida"],
    ["pastel-nata", "Pastel de nata (pastel de Bel\xE9m)", "pastel de nata|pasteis de nata|pastel de belem|pastelito portugues|pastel de nata portugues|pasteis de belem", "1 unidad", 60, 220, 3.5, 25, 12, "bolleria"],
    ["canele", "Canel\xE9 o \xE9clair de pasteler\xEDa", "canele|canneles|eclair de chocolate|eclair de pistacho|paris brest|saint honore", "1 unidad", 80, 280, 4.5, 32, 15, "postre"],
    ["galleta-gigante-mantequilla", "Galleta de mantequilla de panader\xEDa", "galleta de mantequilla grande|galleta de panaderia|galleta artesana|sable|sables|galleta de corazon", "1 unidad", 50, 240, 3, 30, 12, "dulce"],
    ["magdalena-artesana", "Magdalena artesana grande", "magdalena artesana|magdalena de panaderia|magdalena grande|magdalena de aceite|magdalena de mantequilla|magdalenas de leche", "1 unidad", 70, 300, 4.5, 34, 16, "bolleria"],
    ["tostada-pan-cristal", "Tostada de pan de cristal con tomate", "pan de cristal|tostada de pan de cristal|pan de cristal con tomate|pan de cristal con jamon|pan de coca", "1 tostada", 90, 260, 6, 34, 11, "desayuno"],
    ["tostada-cafeteria-mixta", "Media tostada con tomate y aceite", "media tostada|media tostada con tomate|media de tomate|media con tomate|media tostada con aceite|media de aceite", "1/2 barrita", 60, 170, 4, 23, 7, "desayuno"],
    ["tostada-entera", "Tostada entera con tomate y aceite", "tostada entera|tostada entera con tomate|entera con tomate|entera de tomate|barrita entera con tomate|pitufo con tomate|pitufo", "1 barrita", 120, 340, 8, 46, 14, "desayuno"],
    ["tostada-mantequilla-mermelada-cafe", "Media tostada con mantequilla y mermelada", "media con mantequilla y mermelada|media tostada con mantequilla|media con mantequilla|media de mantequilla y mermelada", "1/2 barrita", 70, 230, 4, 32, 9, "desayuno"],
    ["tostada-jamon-queso", "Tostada de jam\xF3n york y queso", "tostada de jamon y queso|tostada de york y queso|tostada mixta|tostada de queso fundido", "1 tostada", 120, 330, 17, 32, 15, "desayuno"],
    ["tostada-pavo", "Tostada con pavo y tomate", "tostada con pavo|tostada de pavo|tostada de pavo y tomate|tostada con pavo y queso fresco", "1 tostada", 110, 240, 13, 30, 7, "desayuno"],
    ["tostada-hummus", "Tostada de hummus o de aguacate y tomate", "tostada de hummus|tostada de aguacate y tomate|tostada vegana|tostada de aguacate con tomate", "1 tostada", 130, 300, 8, 34, 15, "desayuno"],
    ["bowl-yogur-frutos", "Bol de yogur con fruta y frutos secos", "bol de yogur con fruta|yogur con fruta y frutos secos|yogur bowl|bowl de yogur|yogur con frutos rojos y granola", "1 bol", 250, 330, 13, 38, 14, "desayuno"],
    ["tortitas-cafeteria", "Tortitas con fruta y sirope (cafeter\xEDa)", "tortitas con fruta|pancakes con fruta|pancakes con sirope|tortitas con nutella|pancakes de cafeteria|tortitas con nata", "3 unidades", 220, 560, 12, 85, 18, "desayuno"],
    ["huevos-benedict", "Huevos Benedict", "huevos benedict|huevos benedictinos|huevos benedictine|eggs benedict|huevos con salsa holandesa|huevos royale", "1 plato", 250, 620, 26, 32, 43, "huevo"],
    ["brunch", "Brunch completo", "brunch|plato de brunch|desayuno ingles|full breakfast|desayuno americano", "1 plato", 450, 900, 40, 60, 55, "plato"],
    ["desayuno-continental", "Desayuno de hotel o continental", "desayuno continental|desayuno de hotel|desayuno buffet|desayuno completo|menu desayuno", "1 desayuno", 400, 700, 20, 90, 28, "desayuno"],
    ["menu-cafe-croissant", "Caf\xE9 con leche y croissant", "cafe y croissant|cafe con croissant|menu cafe y croissant|desayuno cafe y croissant", "1 men\xFA", 260, 320, 9.5, 33, 16.5, "desayuno"],
    ["menu-cafe-tostada", "Caf\xE9 con leche y media tostada", "cafe y tostada|cafe con tostada|desayuno cafe y tostada|cafe con media tostada|menu desayuno de bar", "1 men\xFA", 260, 240, 9, 30, 9.5, "desayuno"],
    ["zumo-cafeteria-grande", "Zumo de naranja natural grande", "zumo grande|zumo de naranja grande|zumo natural grande|vaso grande de zumo|zumo de naranja de exprimidor", "1 vaso grande", 330, 150, 2.3, 33, 0.7, "bebida"],
    ["zumo-detox", "Zumo verde o detox", "zumo verde|zumo detox|zumo de verduras|zumo de manzana y zanahoria|zumo de zanahoria|zumo de jengibre|shot de jengibre", "1 vaso", 300, 120, 2, 27, 0.5, "bebida"],
    // ── Cafés y bebidas de cafetería ──
    ["latte-avena", "Latte con bebida de avena", "latte de avena|latte con avena|oat latte|cafe con avena grande|latte vegetal", "1 vaso", 350, 150, 3, 22, 5, "bebida"],
    ["latte-grande", "Caf\xE9 latte grande", "latte grande|cafe latte|cafe con leche grande|tazon de cafe con leche|cafe con leche en vaso grande", "1 vaso", 400, 190, 12, 18, 7, "bebida"],
    ["cappuccino-grande", "Cappuccino grande", "cappuccino grande|capuchino grande|cappuccino de cafeteria|cappuccino con cacao", "1 vaso", 350, 140, 9, 13, 5.5, "bebida"],
    ["iced-latte", "Caf\xE9 con hielo y leche (iced latte)", "iced latte|latte frio|latte con hielo|cafe con leche con hielo|iced coffee|cafe frio con leche|cafe helado", "1 vaso", 350, 130, 7, 12, 5, "bebida"],
    ["cold-brew", "Cold brew o espresso tonic", "cold brew|espresso tonic|cafe con tonica|cafe tonic|americano con hielo|iced americano", "1 vaso", 350, 25, 0.3, 5, 0, "bebida"],
    ["iced-matcha", "Matcha con hielo", "iced matcha|matcha frio|matcha con hielo|matcha latte frio|matcha de fresa|strawberry matcha", "1 vaso", 400, 180, 7, 25, 6, "bebida"],
    ["dirty-chai", "Dirty chai o leche dorada", "dirty chai|chai con cafe|leche dorada|golden milk|latte de curcuma|latte de remolacha|pink latte", "1 vaso", 350, 200, 7, 30, 6, "bebida"],
    ["latte-dubai", "Latte de pistacho o Dub\xE1i", "latte de pistacho|latte dubai|pistachio latte|cafe de pistacho|latte de chocolate dubai", "1 vaso", 400, 330, 10, 40, 15, "bebida"],
    ["chocolate-blanco-caliente", "Chocolate blanco caliente", "chocolate blanco caliente|chocolate blanco a la taza|white chocolate|chocolate blanco en vaso", "1 taza", 300, 380, 9, 48, 17, "bebida"],
    ["chocolate-caliente-nata", "Chocolate caliente con nata", "chocolate con nata|chocolate caliente con nata|chocolate vienes|chocolate a la taza con nata|suizo chocolate", "1 taza", 300, 440, 9, 50, 22, "bebida"],
    ["batido-cafeteria", "Batido de cafeter\xEDa (Oreo, Lotus\u2026)", "batido de oreo|batido de lotus|batido de kinder|milkshake de oreo|batido de nutella|batido de helado|batido de pistacho", "1 vaso grande", 450, 620, 12, 85, 25, "bebida"],
    ["frappe-cafe-starbucks", "Frappuccino grande con nata", "frappuccino con nata|frappe de caramelo con nata|frappuccino de chocolate|java chip|frappuccino grande", "1 vaso grande", 470, 420, 6, 65, 16, "bebida"],
    ["infusion-chai-leche", "T\xE9 chai con leche de avena", "chai de avena|chai latte de avena|chai con avena", "1 vaso", 350, 170, 3, 30, 4, "bebida"],
    ["horchata-granizada", "Horchata granizada", "horchata granizada|granizado de horchata|horchata con fartons", "1 vaso", 300, 200, 1.5, 36, 5.5, "bebida"],
    // ── Bocadillos ──
    ["bocadillo-tortilla-pimientos", "Bocadillo de tortilla con pimientos", "bocadillo de tortilla con pimientos|bocadillo de tortilla y pimientos|bocadillo de tortilla con cebolla|bocadillo de tortilla con chorizo|bocadillo de tortilla francesa", "1 unidad", 280, 640, 20, 70, 30, "bocadillo"],
    ["bocadillo-lomo-queso", "Bocadillo de lomo con queso", "bocadillo de lomo con queso|bocadillo de lomo y queso|lomo con queso|bocadillo de lomo con pimientos|bocadillo de lomo con bacon", "1 unidad", 260, 620, 38, 52, 28, "bocadillo"],
    ["bocadillo-pollo-mayonesa", "Bocadillo de pollo con mayonesa", "bocadillo de pollo con mayonesa|bocadillo de pollo con lechuga|bocadillo de pollo y bacon|bocadillo de pollo crispy|bocadillo de pollo empanado con mayonesa", "1 unidad", 260, 640, 32, 58, 30, "bocadillo"],
    ["bocadillo-atun-pimientos", "Bocadillo de at\xFAn con pimientos", "bocadillo de atun con pimientos|bocadillo de atun y pimientos|bocadillo de atun con tomate|bocadillo de atun con olivas|bocadillo de atun con mayonesa", "1 unidad", 240, 520, 26, 55, 21, "bocadillo"],
    ["bocadillo-pavo-queso", "Bocadillo de pavo y queso", "bocadillo de pavo|bocadillo de pavo y queso|bocadillo de pavo con queso fresco|bocadillo de pechuga de pavo", "1 unidad", 200, 420, 25, 52, 11, "bocadillo"],
    ["bocadillo-vegetal-pollo", "Bocadillo vegetal con pollo", "vegetal con pollo|bocadillo vegetal de pollo|bocadillo de pollo vegetal|vegetal de pollo", "1 unidad", 300, 580, 30, 58, 24, "bocadillo"],
    ["bocadillo-vegetal-atun", "Bocadillo vegetal con at\xFAn", "vegetal con atun|bocadillo vegetal de atun|vegetal de atun", "1 unidad", 300, 560, 26, 58, 23, "bocadillo"],
    ["bocadillo-vegetal-huevo", "Bocadillo vegetal con huevo", "vegetal con huevo|bocadillo vegetal con huevo duro|vegetal de huevo", "1 unidad", 300, 540, 18, 58, 25, "bocadillo"],
    ["bocadillo-vegano", "Bocadillo vegano (hummus, verduras\u2026)", "bocadillo vegano|bocadillo de hummus|bocadillo de verduras asadas|bocadillo de escalivada|bocadillo de tofu|bocadillo de berenjena|bocadillo de heura", "1 unidad", 280, 480, 15, 65, 17, "bocadillo"],
    ["bocadillo-queso-brie", "Bocadillo de jam\xF3n y brie o de queso de cabra", "bocadillo de jamon y brie|bocadillo de brie|bocadillo de queso de cabra|bocadillo de rulo de cabra|bocadillo de jamon y queso de cabra", "1 unidad", 230, 600, 26, 52, 31, "bocadillo"],
    ["bocadillo-jamon-tomate", "Bocadillo de jam\xF3n con tomate", "bocadillo de jamon con tomate|bocata de jamon con tomate|bocadillo de jamon con pan con tomate|bocadillo de jamon iberico|bocadillo de iberico", "1 unidad", 210, 500, 24, 55, 19, "bocadillo"],
    ["bocadillo-queso-tomate", "Bocadillo de queso con tomate", "bocadillo de queso con tomate|bocadillo de queso manchego|bocadillo de queso curado|bocadillo de queso fresco", "1 unidad", 200, 520, 22, 52, 24, "bocadillo"],
    ["bocadillo-sardinas", "Bocadillo de sardinas o de anchoas", "bocadillo de sardinas|bocadillo de anchoas|bocadillo de boquerones|bocadillo de caballa|bocadillo de melva", "1 unidad", 220, 500, 24, 52, 21, "bocadillo"],
    ["bocadillo-panceta", "Bocadillo de panceta o de bacon con huevo", "bocadillo de panceta|bocadillo de bacon con huevo|bocadillo de huevo frito|bocadillo de huevo y bacon|bocadillo de huevo frito con bacon", "1 unidad", 250, 700, 26, 52, 43, "bocadillo"],
    ["bocadillo-brascada", "Bocadillo de ternera con cebolla (brascada)", "brascada|bocadillo de brascada|bocadillo de ternera con cebolla|bocadillo de ternera con jamon y cebolla|bocadillo de filete con cebolla", "1 unidad", 280, 680, 38, 58, 31, "bocadillo"],
    ["chivito", "Chivito", "chivito|bocadillo chivito|chivito uruguayo", "1 unidad", 320, 820, 42, 58, 46, "bocadillo"],
    ["bocadillo-kebab", "Bocadillo de kebab (pan de pita)", "bocadillo de kebab|pan de kebab|kebab en pan de pita", "1 unidad", 350, 720, 36, 62, 35, "rapida"],
    ["bocadillo-pringles", "Bocadillo de pollo al curry o de pollo tikka", "bocadillo de pollo al curry|bocadillo de pollo tikka|bocadillo de pollo teriyaki|bocadillo de pollo barbacoa", "1 unidad", 280, 600, 32, 62, 23, "bocadillo"],
    ["bocadillo-integral", "Bocadillo en pan integral (pavo o vegetal)", "bocadillo integral|bocadillo en pan integral|bocadillo de pan integral|bocadillo de centeno|bocadillo en pan de semillas", "1 unidad", 230, 430, 22, 52, 14, "bocadillo"],
    ["bocadillo-salchichas-frankfurt", "Bocadillo de frankfurt con queso", "bocadillo de frankfurt|bocadillo de salchichas con queso|bocadillo de salchicha con ketchup", "1 unidad", 250, 650, 22, 55, 38, "bocadillo"],
    ["bocadillo-chistorra", "Bocadillo de chistorra o de morcilla", "bocadillo de chistorra|bocata de chistorra|bocadillo de morcilla con pimiento", "1 unidad", 230, 690, 22, 52, 44, "bocadillo"],
    ["bocadillo-calamares-alioli", "Bocadillo de calamares con alioli", "bocadillo de calamares con alioli|bocata de calamares con alioli|bocadillo de calamares con mayonesa", "1 unidad", 280, 780, 25, 70, 44, "bocadillo"],
    ["bocadillo-sepia", "Bocadillo de sepia o de gambas", "bocadillo de sepia|bocadillo de gambas|bocadillo de choco|bocadillo de marisco", "1 unidad", 250, 520, 28, 58, 19, "bocadillo"],
    ["pulga", "Pulga o montadito peque\xF1o", "pulga|pulgas|pulguita|minibocadillo|mini bocadillo|bocadillito|bocatita", "1 unidad", 70, 190, 8, 22, 7.5, "bocadillo"],
    ["flauta", "Flauta o bocadillo fino", "flauta|flautas|flauta de jamon|flauta de queso|flauta de fuet|flauta de pavo", "1 unidad", 120, 300, 13, 36, 11, "bocadillo"],
    ["bocadillo-mitad-tortilla", "Medio bocadillo de tortilla", "medio bocadillo de tortilla|medio bocata de tortilla|media barrita de tortilla", "1 unidad", 140, 320, 10, 35, 15, "bocadillo"],
    // ── Sándwiches, wraps y bowls de cafetería ──
    ["sandwich-vegetal", "S\xE1ndwich vegetal", "sandwich vegetal|vegetal de sandwich|sandwich vegetal con atun|sandwich vegetal con huevo|sandwich vegetal con pollo", "1 unidad", 220, 430, 16, 38, 23, "bocadillo"],
    ["sandwich-mixto-huevo", "S\xE1ndwich mixto con huevo", "mixto con huevo|sandwich mixto con huevo|bikini con huevo|sandwich completo", "1 unidad", 200, 520, 26, 32, 31, "bocadillo"],
    ["sandwich-pavo-aguacate", "S\xE1ndwich de pavo y aguacate", "sandwich de pavo y aguacate|sandwich de pavo y queso|sandwich healthy|sandwich de pollo y aguacate", "1 unidad", 200, 380, 22, 36, 16, "bocadillo"],
    ["sandwich-salmon-aguacate", "S\xE1ndwich de salm\xF3n y queso crema", "sandwich de salmon y queso|sandwich de salmon y aguacate|sandwich nordico|sandwich de salmon ahumado", "1 unidad", 190, 420, 20, 36, 21, "bocadillo"],
    ["sandwich-pollo-cesar", "S\xE1ndwich o wrap C\xE9sar de pollo", "sandwich cesar|wrap cesar de pollo|sandwich de pollo cesar|wrap de pollo cesar", "1 unidad", 230, 520, 30, 40, 26, "bocadillo"],
    ["sandwich-tostado-queso", "S\xE1ndwich de queso tostado", "sandwich de queso|sandwich de queso tostado|grilled cheese|sandwich de queso fundido|tostada de queso", "1 unidad", 150, 430, 18, 30, 27, "bocadillo"],
    ["panini", "Panini o pan de molde tostado relleno", "panini|panini de pollo|panini caprese|panini de jamon y queso|panini vegetal|piadina|focaccia rellena", "1 unidad", 220, 540, 25, 52, 25, "bocadillo"],
    ["croissant-salado-relleno", "Croissant relleno salado (salm\xF3n, pollo\u2026)", "croissant de salmon|croissant de pollo|croissant de atun|croissant vegetal|croissant relleno salado|croissant de pavo y queso|croissant de jamon iberico", "1 unidad", 150, 480, 18, 35, 30, "bocadillo"],
    ["bao-relleno", "Bao relleno de cafeter\xEDa", "bao de pollo|bao de cerdo|bao de panceta|bao de pato|bao frito", "2 unidades", 160, 420, 18, 48, 17, "rapida"],
    ["bagel-relleno", "Bagel relleno", "bagel de pavo|bagel de pollo|bagel de huevo|bagel de salmon y aguacate|bagel vegetal", "1 unidad", 220, 520, 25, 62, 18, "bocadillo"],
    ["ensalada-cafeteria", "Ensalada de cafeter\xEDa para llevar", "ensalada para llevar|ensalada de cafeteria|ensalada de pasta para llevar|ensalada de quinoa para llevar|ensalada cesar para llevar", "1 envase", 300, 420, 18, 32, 24, "verdura"],
    ["empanada-gallega-porcion", "Porci\xF3n de empanada gallega", "porcion de empanada|empanada gallega|empanada de atun|empanada de bonito|empanada de carne|empanada de zamburinas|empanada de bacalao|empanada de pulpo", "1 porci\xF3n", 150, 430, 14, 45, 21, "tapa"],
    ["empanada-horno-argentina", "Empanada argentina al horno", "empanada al horno|empanada de carne cortada a cuchillo|empanada de jamon y queso|empanada de pollo al horno|empanada de humita|empanada de verdura", "1 unidad", 110, 290, 11, 30, 14, "rapida"],
    ["quiche-porcion-cafe", "Quiche de cafeter\xEDa", "quiche de cafeteria|quiche de espinacas|quiche de salmon|quiche de bacon|tartaleta salada", "1 porci\xF3n", 160, 450, 14, 26, 32, "plato"],
    ["tortilla-cafeteria-porcion", "Pincho de tortilla de cafeter\xEDa con pan", "pincho de tortilla con pan|tortilla con pan|pincho de tortilla y pan|tortilla y pan", "1 pincho", 190, 360, 11, 35, 19, "tapa"],
    ["hot-dog-cafe", "Perrito o salchicha en hojaldre", "salchicha en hojaldre|hojaldre de salchicha|perrito de hojaldre|hojaldre de frankfurt|caracola salada|hojaldre de atun|hojaldre de jamon y queso", "1 unidad", 100, 330, 9, 26, 21, "bolleria"],
    ["sandwich-envasado-vegetal", "S\xE1ndwich vegetal envasado", "sandwich vegetal envasado|sandwich vegetal de maquina|sandwich vegetal de supermercado|sandwich de mercadona vegetal", "1 unidad", 160, 330, 11, 30, 18, "bocadillo"]
  ];

  // src/foods-extra6.js
  var EXTRA6 = [
    // ── Navidad, Nochevieja y Reyes ──
    ["canapes", "Canap\xE9s variados", "canapes|canape|canapes variados|canapes de salmon|canapes de pate|canapes navidenos|tostas variadas|pinchos variados", "3 unidades", 75, 230, 7, 18, 14, "tapa"],
    ["volovanes", "Volovanes rellenos", "volovan|volovanes|vol au vent|volovanes de marisco|volovanes de atun", "2 unidades", 70, 250, 6, 16, 18, "tapa"],
    ["pavo-relleno", "Pavo o pularda rellena", "pavo relleno|pavo de navidad|pularda|pularda rellena|capon|capon relleno|pollo relleno de navidad|pavo asado relleno", "1 raci\xF3n", 300, 560, 48, 18, 32, "carne"],
    ["solomillo-wellington", "Solomillo Wellington", "solomillo wellington|wellington|solomillo en hojaldre|solomillo hojaldrado", "1 raci\xF3n", 250, 680, 40, 30, 44, "carne"],
    ["redondo-navidad", "Redondo o carne en salsa de Navidad", "redondo de navidad|carne en salsa de navidad|ternera en salsa de navidad|rosbif|roast beef|asado de navidad", "1 raci\xF3n", 250, 450, 42, 8, 27, "carne"],
    ["escudella", "Escudella i carn d'olla", "escudella|escudella i carn d olla|carn d olla|sopa de galets|galets|sopa de navidad|sopa de pelota", "1 plato", 400, 480, 28, 42, 21, "cuchara"],
    ["consome-navidad", "Consom\xE9 de Navidad", "consome de navidad|consome con jerez|consome al jerez|caldo de navidad", "1 taza", 250, 70, 6, 3, 3.5, "cuchara"],
    ["cardo-almendras", "Cardo con almendras", "cardo con almendras|cardo de navidad|cardos con almendras", "1 raci\xF3n", 200, 160, 5, 10, 11, "verdura"],
    ["lombarda-navidad", "Lombarda de Navidad", "lombarda de navidad|lombarda con manzana|lombarda con pinones|lombarda rehogada", "1 raci\xF3n", 200, 130, 2.5, 16, 6, "verdura"],
    ["marisco-navidad", "Bandeja de marisco de Navidad", "marisco de navidad|gambas y langostinos de navidad|marisco cocido variado", "1 raci\xF3n", 200, 190, 36, 2, 4, "pescado"],
    ["bacalao-navidad", "Bacalao de Nochebuena", "bacalao de nochebuena|bacalao con coliflor|bacalao en salsa de navidad", "1 raci\xF3n", 250, 360, 40, 10, 17, "pescado"],
    ["angulas", "Angulas o gulas de fiesta", "angulas|angulas al ajillo|angulas a la bilbaina", "1 cazuelita", 100, 280, 12, 2, 25, "pescado"],
    ["jamon-plato-navidad", "Plato de jam\xF3n ib\xE9rico de fiesta", "plato de jamon de navidad|jamon de bellota|plato de iberico|embutido de navidad|surtido de ibericos", "1 plato", 80, 290, 26, 0, 20, "embutido"],
    ["queso-tabla-fiesta", "Tabla de quesos", "plato de quesos", "1 raci\xF3n", 80, 320, 20, 1, 26, "lacteo"],
    ["peladillas", "Peladillas o guirlache", "peladillas|peladilla|almendras garrapinadas|garrapinadas|almendras caramelizadas|frutas de aragon", "1 pu\xF1ado", 30, 140, 2.5, 20, 6, "dulce"],
    ["yemas", "Yemas de Santa Teresa", "yemas|yema|yemas de santa teresa|yemas de avila|yemas tostadas", "2 unidades", 30, 120, 2, 18, 4.5, "dulce"],
    ["figuritas-mazapan", "Figuritas de mazap\xE1n", "figuritas de mazapan|mazapanes de toledo|anguila de mazapan|pan de cadiz|turron de mazapan", "3 unidades", 40, 180, 4, 24, 8, "dulce"],
    ["tronco-navidad", "Tronco de Navidad", "tronco de navidad|tronco de chocolate|buche de noel|tronco navideno", "1 porci\xF3n", 100, 380, 5, 42, 21, "postre"],
    ["bandeja-dulces-navidad", "Bandeja de dulces navide\xF1os", "bandeja de dulces|dulces de navidad|surtido navideno|turron polvoron y mazapan|dulces navidenos variados", "1 raci\xF3n variada", 70, 340, 6, 38, 18, "dulce"],
    ["cava-brindis", "Brindis de cava (copa peque\xF1a)", "brindis|copa de brindis|copita de cava|copita de champan|brindis de nochevieja", "1 copita", 80, 60, 0.1, 1.5, 0, "bebida"],
    ["sidra-dulce", "Sidra dulce de Navidad (El Gaitero)", "sidra dulce|el gaitero|sidra el gaitero|sidra achampanada", "1 copa", 150, 75, 0, 13, 0, "bebida"],
    ["cena-nochebuena", "Cena de Nochebuena completa", "cena de nochebuena|cena de navidad completa|comida de navidad completa|cena de nochevieja|comida de navidad|cena de fin de ano", "1 cena", 1200, 1900, 85, 120, 110, "plato"],
    ["comida-empresa", "Comida o cena de empresa", "cena de empresa|comida de empresa|cena de navidad de empresa|comida de navidad de empresa", "1 comida", 900, 1500, 60, 110, 80, "plato"],
    ["roscon-trozo-grande", "Trozo grande de rosc\xF3n con nata y chocolate", "roscon con chocolate|roscon y chocolate|trozo grande de roscon|roscon de reyes con chocolate", "1 trozo + taza", 300, 800, 15, 100, 37, "dulce"],
    // ── Carnaval y Semana Santa ──
    ["orejas-carnaval", "Orejas o flores de Carnaval", "orejas de carnaval|orejas|flores de carnaval|flores fritas|frisuelos|filloas de carnaval|tortitas de carnaval", "2 unidades", 50, 230, 3, 26, 13, "bolleria"],
    ["hornazo", "Hornazo", "hornazo|hornazo de salamanca|empanada de pascua|panchineta", "1 porci\xF3n", 150, 520, 20, 45, 29, "tapa"],
    ["torrijas-vino", "Torrijas (raci\xF3n de dos)", "torrijas de semana santa|torrijas de miel", "2 unidades", 200, 600, 12, 80, 26, "postre"],
    ["potaje-vigilia", "Potaje de vigilia", "potaje de vigilia|potaje de cuaresma|potaje con bacalao y espinacas|garbanzos de vigilia", "1 plato", 350, 420, 24, 50, 13, "cuchara"],
    ["monas-chocolate", "Mona de chocolate", "mona de chocolate|figura de chocolate de pascua|huevo de pascua grande|mona de pascua de chocolate", "1 trozo", 50, 270, 3.5, 29, 15.5, "dulce"],
    ["rosquillas-santa", "Rosquillas de Semana Santa", "rosquillas de semana santa|rosquillas fritas|rosquillas de anis de la abuela|bunuelos de semana santa", "2 unidades", 60, 260, 4, 32, 13, "bolleria"],
    ["bunuelos-bacalao-santa", "Bu\xF1uelos de bacalao de Cuaresma", "bunuelos de cuaresma|tortillitas de bacalao", "4 unidades", 120, 330, 14, 24, 20, "tapa"],
    // ── Ferias, fiestas de pueblo, San Juan, Fallas ──
    ["rebujito-jarra", "Rebujito", "rebujito|vaso de rebujito|rebujito de feria|manzanilla con sprite|fino con seven up", "1 vaso", 250, 140, 0, 15, 0, "bebida"],
    ["jarra-rebujito", "Jarra de rebujito (compartida, tu parte)", "jarra de rebujito|jarra de sangria compartida|jarra de tinto de verano", "2 vasos", 500, 280, 0, 30, 0, "bebida"],
    ["calentitos", "Calentitos o churros de feria", "calentitos|tejeringos|churros de feria|papas de churro|rueda de churros", "1 raci\xF3n", 150, 560, 7, 60, 32, "bolleria"],
    ["algodon-azucar", "Algod\xF3n de az\xFAcar", "algodon de azucar|algodon dulce|nube de azucar", "1 unidad", 30, 115, 0, 30, 0, "dulce"],
    ["manzana-caramelo", "Manzana de caramelo o de chocolate", "manzana de caramelo|manzana caramelizada|manzana de chocolate|fresas con chocolate de feria", "1 unidad", 200, 300, 0.5, 70, 3, "dulce"],
    ["turron-feria", "Turr\xF3n de feria o de guirlache", "turron de feria|turron de guirlache|turron de cacahuete|crocanti|turron blando de feria", "1 trozo", 60, 300, 7, 32, 16, "dulce"],
    ["patatas-feria", "Patatas asadas o fritas de feria", "patatas de feria|cucurucho de patatas|patatas fritas de feria|patatas en cucurucho", "1 cucurucho", 200, 560, 6, 64, 30, "tapa"],
    ["pinchitos-feria", "Pinchitos de feria", "pinchitos de feria|pinchos morunos de feria|brocheta de feria", "2 pinchitos", 150, 360, 30, 2, 26, "carne"],
    ["caldereta-fiesta", "Caldereta o guiso de fiestas", "caldereta de fiestas|guiso de fiestas|caldereta del pueblo|comida popular|paellada popular|paella de fiestas", "1 plato", 400, 620, 35, 55, 28, "cuchara"],
    ["bunuelos-fallas", "Bu\xF1uelos de Fallas con chocolate", "bunuelos de fallas|bunuelos con chocolate|bunuelos de calabaza con chocolate|bunuelos y chocolate", "4 unidades + taza", 300, 720, 12, 90, 34, "bolleria"],
    ["coca-san-juan", "Coca de San Juan (porci\xF3n)", "coca de san juan|coca de sant joan con crema|coca de pinones de san juan|coca de verbena", "1 porci\xF3n", 100, 400, 7, 50, 19, "bolleria"],
    ["sardinada", "Sardinada (sardinas asadas)", "sardinada|sardinas asadas de san juan|sardinas a la brasa|espetos de feria", "6 sardinas", 240, 470, 50, 0, 30, "pescado"],
    ["churrasco-fiesta", "Barbacoa de fiestas", "barbacoa de fiestas|barbacoa con amigos|parrillada de fiestas|chuletas a la brasa de fiesta|costillas de barbacoa de fiesta", "1 plato", 350, 850, 60, 10, 63, "carne"],
    // ── Bodas, comuniones, cumpleaños y celebraciones ──
    ["coctel-boda", "C\xF3ctel de bienvenida de boda", "coctel de boda|coctel de bienvenida|aperitivos de boda|canapes de boda|coctel de comunion|vino de honor", "1 c\xF3ctel", 300, 750, 28, 50, 48, "tapa"],
    ["menu-boda", "Men\xFA de boda o comuni\xF3n", "menu de boda|banquete de boda|comida de boda|cena de boda|menu de comunion|banquete de comunion|menu de bautizo", "1 banquete", 900, 1600, 75, 90, 95, "plato"],
    ["tarta-boda", "Tarta nupcial o de celebraci\xF3n", "tarta de boda|tarta nupcial|tarta de comunion|tarta de celebracion|tarta de fondant", "1 porci\xF3n", 120, 450, 5, 58, 22, "postre"],
    ["barra-libre", "Barra libre (copas)", "barra libre|copas de boda|copas de fiesta|cubatas de boda", "3 copas", 750, 600, 0, 50, 0, "bebida"],
    ["recena", "Recena (pizza, bocadillos, churros de madrugada)", "recena|resopon|cena de madrugada|churros de madrugada|mini bocadillos de recena", "1 raci\xF3n", 200, 500, 15, 55, 24, "rapida"],
    ["cumple-merienda", "Merienda de cumplea\xF1os", "merienda de cumpleanos|cumpleanos infantil|fiesta de cumpleanos|merienda de fiesta|sandwiches y patatas de cumple", "1 merienda", 300, 700, 18, 80, 34, "plato"],
    ["picoteo-fiesta", "Picoteo de fiesta (patatas, frutos secos, embutido\u2026)", "picoteo|picoteo de fiesta|aperitivo de fiesta|picar algo en la fiesta|picoteo con amigos", "1 raci\xF3n", 150, 650, 18, 35, 49, "tapa"],
    ["halloween-chuches", "Chuches y dulces de Halloween", "dulces de halloween|chuches de halloween|truco o trato|caramelos de halloween", "1 pu\xF1ado", 60, 230, 1, 50, 3, "dulce"]
  ];

  // src/foods-extra7.js
  var EXTRA7 = [
    // ── Andalucía ──
    ["pavia-bacalao", "Soldaditos de pav\xEDa", "soldaditos de pavia|soldadito de pavia|pavias de bacalao|tiras de bacalao rebozado", "1 tapa (3)", 90, 250, 14, 14, 15, "tapa"],
    ["chicharrones", "Chicharrones", "chicharrones|chicharron|cortezas de cerdo|cortezas|torreznillos", "1 tapa", 40, 220, 18, 0, 16.5, "tapa"],
    ["solomillo-whisky-tapa", "Solomillo al whisky", "solomillo al whisky|solomillo al whiski|tapa de solomillo al whisky|solomillo al ajo", "1 tapa", 120, 260, 22, 5, 17, "tapa"],
    ["lomo-manteca", "Lomo en manteca", "lomo en manteca|lomo en manteca colora|zurrapa de lomo", "1 tapa", 60, 230, 13, 1, 19, "tapa"],
    ["papas-alinadas", "Papas ali\xF1\xE1s", "papas alinas|papas alinadas|patatas alinadas|papas alinas con melva", "1 tapa", 150, 210, 4, 24, 11, "tapa"],
    ["habas-jamon", "Habas con jam\xF3n", "habas con jamon|habitas con jamon|habas a la rondena|habas salteadas", "1 tapa", 150, 220, 13, 14, 12, "tapa"],
    ["ortiguillas", "Ortiguillas fritas", "ortiguillas|ortiguillas fritas|anemonas fritas", "1 tapa", 100, 260, 10, 15, 18, "tapa"],
    ["cabrillas", "Cabrillas en tomate", "cabrillas|cabrillas en tomate|cabrillas en salsa", "1 tapa", 150, 180, 14, 10, 9, "tapa"],
    ["pimientos-fritos", "Pimientos fritos", "pimientos fritos|pimientos verdes fritos|pimientos italianos fritos", "1 tapa", 120, 170, 2, 8, 14, "tapa"],
    ["berenjena-almagro", "Berenjenas de Almagro", "berenjenas de almagro|berenjena de almagro|berenjenas alinadas", "1 tapa (4)", 100, 60, 1, 6, 3, "tapa"],
    // ── Norte: País Vasco, Cantabria, Asturias, Navarra, La Rioja ──
    ["rabas", "Rabas", "rabas|raba|rabas de calamar|tiras de calamar rebozadas|racion de rabas", "1 raci\xF3n", 200, 480, 26, 30, 28, "tapa"],
    ["chipirones-plancha", "Chipirones a la plancha", "chipirones a la plancha|chipirones plancha|chipis a la plancha|puntillitas a la plancha", "1 raci\xF3n", 200, 230, 34, 3, 9, "pescado"],
    ["chipirones-tinta", "Chipirones en su tinta", "chipirones en su tinta|calamares en su tinta|chipirones en tinta|txipirones en su tinta", "1 raci\xF3n", 250, 330, 36, 12, 15, "pescado"],
    ["pintxo-foie", "Pintxo de foie", "pintxo de foie|pincho de foie|tosta de foie|foie a la plancha|micuit|mi cuit|foie", "1 pincho", 70, 290, 6, 15, 23, "tapa"],
    ["pintxo-txangurro", "Pintxo de txangurro", "txangurro|changurro|pintxo de txangurro|pincho de changurro|txangurro al horno", "1 pincho", 90, 210, 11, 14, 12, "tapa"],
    ["pintxo-solomillo", "Pintxo de solomillo", "pintxo de solomillo|pincho de solomillo|solomillo con pimiento", "1 pincho", 110, 280, 18, 20, 14, "tapa"],
    ["pintxo-pulpo", "Pintxo de pulpo", "pintxo de pulpo|pincho de pulpo|tosta de pulpo", "1 pincho", 90, 190, 13, 16, 8, "tapa"],
    ["pintxo-morcilla", "Pintxo de morcilla", "pintxo de morcilla|pincho de morcilla|morcilla con pimiento|tosta de morcilla", "1 pincho", 90, 250, 8, 18, 16, "tapa"],
    ["pintxo-champinon", "Pintxo de champi\xF1\xF3n", "pintxo de champinon|pincho de champinon|champinon con gamba|pincho de champis", "1 pincho", 80, 130, 6, 12, 6, "tapa"],
    ["kokotxas", "Kokotxas en salsa verde", "kokotxas|cocochas|kokotxas en salsa verde|cocochas de merluza|kokotxas al pil pil", "1 raci\xF3n", 200, 320, 30, 4, 20, "pescado"],
    ["bacalao-pilpil", "Bacalao al pil pil", "bacalao al pil pil|bacalao pil pil|pil pil", "1 raci\xF3n", 250, 520, 42, 4, 37, "pescado"],
    ["brocheta-langostinos", "Brocheta de langostinos", "brocheta de langostinos|brocheta de gambas|pincho de langostinos", "1 unidad", 120, 160, 22, 2, 7, "pescado"],
    ["bonito-tomate", "Bonito con tomate", "bonito con tomate|bonito encebollado|atun encebollado|marmita de bonito|marmitako de bonito", "1 raci\xF3n", 250, 380, 38, 14, 19, "pescado"],
    ["chorizo-sidra", "Chorizo a la sidra", "chorizo a la sidra|chorizo al vino|chorizo a la sidra asturiano|chorizos a la sidra", "1 tapa", 100, 330, 16, 4, 27, "tapa"],
    ["tortos-picadillo", "Tortos con picadillo", "tortos|torto|tortos con picadillo|torto de maiz con picadillo", "1 unidad", 150, 420, 16, 32, 25, "tapa"],
    ["champinones-rellenos", "Champi\xF1ones rellenos", "champinones rellenos|champis rellenos|champinones rellenos de jamon|champinones a la riojana", "1 raci\xF3n (6)", 180, 260, 13, 8, 19, "tapa"],
    // ── Galicia ──
    ["raxo", "Raxo con patatas", "raxo|raxo con patatas|zorza|zorza con patatas", "1 raci\xF3n", 300, 620, 38, 36, 36, "carne"],
    ["mejillones-escabeche", "Mejillones en escabeche", "mejillones en escabeche|lata de mejillones|mejillones en conserva", "1 lata", 69, 150, 11, 3, 10, "pescado"],
    // ── Cataluña ──
    ["esqueixada", "Esqueixada", "esqueixada|esqueixada de bacalao|ensalada de bacalao", "1 plato", 250, 280, 26, 10, 15, "plato"],
    ["bomba-barceloneta", "Bomba de la Barceloneta", "bomba|bombas|bomba de la barceloneta|bomba de patata|bomba de carne", "1 unidad", 150, 330, 12, 30, 18, "tapa"],
    ["calcots", "Cal\xE7ots con romesco", "calcots|calsots|calcotada|calcots con romesco|calcots con salsa romesco", "1 raci\xF3n (12)", 300, 330, 6, 25, 23, "verdura"],
    ["xato", "Xat\xF3", "xato|xato de bacalao|ensalada xato", "1 plato", 250, 300, 18, 12, 20, "plato"],
    ["salsa-romesco", "Salsa romesco", "romesco|salsa romesco|salvitxada", "1 cucharada", 20, 75, 1.2, 2, 7, "salsa"],
    // ── Madrid y centro ──
    ["gallinejas", "Gallinejas", "gallinejas|entresijos|gallinejas con patatas|gallinejas y entresijos", "1 raci\xF3n", 200, 620, 30, 20, 47, "tapa"],
    ["torta-casar-tapa", "Torta del Casar", "torta del casar|torta de casar|queso torta|torta de la serena", "1 tapa", 50, 170, 10, 0.5, 14, "tapa"],
    ["tabla-quesos", "Tabla de quesos para compartir", "quesos variados|surtido de quesos|tabla de quesos para compartir|tabla grande de quesos", "1 tabla", 200, 760, 48, 2, 62, "tapa"],
    // ── Canarias ──
    ["queso-asado-mojo", "Queso asado con mojo", "queso asado|queso asado con mojo|queso a la plancha con mojo|queso frito con mermelada|queso a la plancha", "1 raci\xF3n", 150, 480, 30, 8, 36, "tapa"],
    ["almogrote", "Almogrote", "almogrote|almogrote gomero", "1 tapa", 40, 150, 8, 2, 12, "tapa"],
    ["garbanzas", "Garbanzas", "garbanzas|garbanzas canarias|ropa vieja canaria", "1 plato", 350, 480, 28, 45, 20, "plato"],
    ["carne-fiesta", "Carne de fiesta", "carne de fiesta|carne fiesta canaria|carne adobada frita|carne adobada", "1 raci\xF3n", 200, 450, 34, 4, 33, "carne"],
    // ── Comunidad Valenciana y Murcia ──
    ["tellinas", "Tellinas", "tellinas|coquinas|coquinas al ajillo|tellinas a la plancha", "1 raci\xF3n (30)", 200, 160, 18, 5, 7, "pescado"],
    ["clochinas", "Cl\xF3chinas", "clochinas|clotxines|clochinas al vapor", "1 raci\xF3n (15)", 250, 120, 18, 5, 3, "pescado"],
    ["esgarraet", "Esgarraet", "esgarraet|esgarrat|pimiento asado con bacalao", "1 tapa", 120, 190, 11, 6, 14, "tapa"],
    ["all-i-pebre", "All i pebre", "all i pebre|allipebre|anguila en all i pebre", "1 plato", 300, 520, 30, 25, 33, "plato"],
    ["marinera-murcia", "Marinera", "marinera|marineras|marinera murciana|rosquilla con ensaladilla y anchoa", "1 unidad", 70, 200, 5, 14, 14, "tapa"],
    ["caballito", "Caballito", "caballito|caballitos|gamba rebozada", "1 unidad", 45, 120, 5, 8, 7.5, "tapa"],
    ["michirones", "Michirones", "michirones|habas secas guisadas", "1 tapa", 150, 220, 13, 22, 9, "tapa"],
    ["zarangollo", "Zarangollo", "zarangollo|revuelto de calabacin y cebolla", "1 tapa", 150, 170, 6, 10, 12, "tapa"],
    ["pastel-carne-murcia", "Pastel de carne murciano", "pastel de carne|pastel de carne murciano", "1 unidad", 200, 640, 24, 46, 40, "plato"],
    // ── Montaditos ──
    ["montadito-pollo", "Montadito de pollo", "montadito de pollo|montadito de pollo con alioli|montadito de pechuga", "1 unidad", 80, 190, 12, 18, 7, "tapa"],
    ["montadito-morcilla", "Montadito de morcilla", "montadito de morcilla|montadito de morcilla con pimiento", "1 unidad", 80, 230, 7, 20, 13, "tapa"],
    ["montadito-chorizo", "Montadito de chorizo", "montadito de chorizo|montadito de chorizo criollo", "1 unidad", 70, 240, 9, 17, 15, "tapa"],
    ["montadito-tortilla", "Montadito de tortilla", "montadito de tortilla|montadito de tortilla de patatas", "1 unidad", 90, 200, 6, 22, 9, "tapa"],
    ["montadito-atun", "Montadito de at\xFAn", "montadito de atun|montadito de atun con pimiento|montadito de bonito", "1 unidad", 80, 200, 11, 18, 9, "tapa"],
    ["montadito-calamares", "Montadito de calamares", "montadito de calamares|montadito de calamar", "1 unidad", 90, 230, 9, 24, 11, "tapa"],
    ["montadito-bacon-queso", "Montadito de bacon y queso", "montadito de bacon|montadito de bacon y queso|montadito de beicon", "1 unidad", 80, 270, 11, 18, 17, "tapa"],
    ["montadito-queso-anchoa", "Montadito de queso y anchoa", "montadito de queso y anchoa|montadito de queso|montadito de queso con anchoa", "1 unidad", 70, 210, 10, 17, 11, "tapa"],
    ["tosta-sobrasada-miel", "Tosta de sobrasada con miel", "tosta de sobrasada con miel|tosta de sobrasada", "1 unidad", 70, 260, 6, 20, 17, "tapa"],
    ["tosta-queso-cabra", "Tosta de queso de cabra", "tosta de queso de cabra|queso de cabra con cebolla caramelizada|tosta de rulo de cabra", "1 unidad", 80, 280, 11, 20, 17, "tapa"],
    ["tosta-sardina", "Tosta de sardina ahumada", "tosta de sardina|sardina ahumada|tosta de sardina ahumada|sardinas ahumadas", "1 unidad", 70, 190, 10, 14, 10, "tapa"],
    // ── Tapas modernas ──
    ["tataki-atun", "Tataki de at\xFAn", "tataki de atun|tataki|atun sellado|tataki de salmon", "1 raci\xF3n", 150, 230, 36, 6, 7, "pescado"],
    ["burrata", "Burrata", "burrata|burrata con tomate|ensalada de burrata|burrata con pesto", "1 raci\xF3n", 200, 480, 24, 8, 40, "tapa"],
    ["carpaccio", "Carpaccio de ternera", "carpaccio|carpaccio de ternera|carpaccio con parmesano|carpaccio de buey", "1 plato", 120, 230, 20, 2, 16, "carne"],
    ["tartar-salmon", "Tartar de salm\xF3n", "tartar de salmon|tartar|tartar de atun|tartare de salmon|tartare de atun", "1 raci\xF3n", 150, 300, 25, 6, 19, "pescado"],
    ["steak-tartar", "Steak tartar", "steak tartar|steak tartare|tartar de ternera|tartar de buey", "1 raci\xF3n", 180, 360, 34, 6, 22, "carne"],
    ["sliders", "Mini hamburguesas", "mini hamburguesas|minihamburguesas|mini hamburguesa|sliders|mini burgers|mini burguer", "1 raci\xF3n (3)", 240, 690, 33, 60, 35, "tapa"],
    ["tequenos", "Teque\xF1os", "tequenos|tequeno|palitos de queso|dedos de queso|palitos de mozzarella", "1 raci\xF3n (6)", 180, 620, 20, 55, 36, "tapa"],
    ["brioche-pastrami", "Brioche de pastrami", "pastrami|brioche de pastrami|sandwich de pastrami|bocadillo de pastrami", "1 unidad", 180, 480, 26, 40, 24, "bocadillo"],
    ["bikini-trufado", "Bikini trufado", "bikini trufado|bikini de trufa|mixto trufado|sandwich trufado", "1 unidad", 150, 480, 22, 36, 28, "bocadillo"],
    ["pulpo-brasa", "Pulpo a la brasa", "pulpo a la brasa|pulpo a la parrilla|pata de pulpo|pulpo con parmentier|pulpo con pure", "1 raci\xF3n", 250, 450, 36, 22, 24, "pescado"],
    ["guacamole", "Guacamole con totopos", "guacamole|guacamole con totopos|guacamole con nachos", "1 raci\xF3n", 200, 520, 6, 42, 38, "tapa"],
    ["bocadillo-chopped", "Bocadillo de chopped", "bocadillo de chopped|bocata de chopped|bocadillo de mortadela|bocata de mortadela", "1 unidad", 180, 430, 15, 50, 18, "bocadillo"],
    // ── Encurtidos ──
    ["banderillas", "Banderilla", "banderilla|banderillas|banderillas picantes|encurtidos variados", "1 unidad", 25, 25, 1, 2, 1, "tapa"],
    ["pepinillos", "Pepinillos", "pepinillos|pepinillo|pepinillos en vinagre", "1 tapa", 60, 10, 0.5, 1.5, 0.2, "verdura"],
    ["cebolletas-vinagre", "Cebolletas en vinagre", "cebolletas en vinagre|cebollitas en vinagre|cebolletas encurtidas", "1 tapa", 60, 20, 0.5, 4, 0, "verdura"],
    // ── Imitaciones y sucedáneos ──
    ["gulas", "Gulas", "gulas|gula|sucedaneo de angulas|gulas del norte|gulas en aceite", "1 raci\xF3n", 100, 90, 11, 6, 2.5, "pescado"],
    ["gulas-ajillo", "Gulas al ajillo", "gulas al ajillo|gulas con ajo|gulas con gambas|revuelto de gulas", "1 raci\xF3n", 150, 320, 15, 8, 25, "pescado"],
    ["huevas-lumpo", "Huevas de lumpo", "huevas de lumpo|caviar de lumpo|sucedaneo de caviar|huevas de mujol", "1 cucharada", 15, 15, 2, 0.3, 0.5, "pescado"],
    ["salchichas-vegetales", "Salchichas vegetales", "salchichas vegetales|salchichas veganas|salchichas de tofu|salchicha vegetal", "2 unidades", 100, 220, 15, 6, 15, "vegetal"],
    ["nuggets-vegetales", "Nuggets vegetales", "nuggets vegetales|nuggets veganos|nuggets de soja|nuggets sin carne", "1 raci\xF3n (6)", 120, 280, 14, 22, 15, "vegetal"],
    ["carne-picada-vegetal", "Carne picada vegetal", "carne picada vegetal|picada vegana|picada vegetal|carne vegetal|carne vegana", "1 raci\xF3n", 120, 260, 22, 6, 16, "vegetal"],
    ["albondigas-vegetales", "Alb\xF3ndigas vegetales", "albondigas vegetales|albondigas veganas|albondigas de soja", "1 raci\xF3n (6)", 150, 300, 22, 12, 18, "vegetal"],
    ["seitan", "Seit\xE1n", "seitan|seitan a la plancha|filete de seitan", "1 raci\xF3n", 100, 140, 25, 6, 2, "vegetal"],
    ["tempeh", "Tempeh", "tempeh|tempe", "1 raci\xF3n", 100, 190, 19, 9, 11, "vegetal"],
    ["soja-texturizada", "Soja texturizada", "soja texturizada|proteina de soja texturizada|soja texturizada hidratada", "1 raci\xF3n (en seco)", 50, 170, 25, 15, 0.5, "vegetal"],
    ["tofu-ahumado", "Tofu ahumado", "tofu ahumado|tofu marinado|tofu a la plancha", "1 raci\xF3n", 100, 160, 16, 2, 10, "vegetal"],
    ["chorizo-vegano", "Chorizo vegano", "chorizo vegano|chorizo vegetal", "1 tapa", 50, 120, 8, 5, 8, "vegetal"],
    ["fiambre-vegetal", "Lonchas vegetales", "lonchas vegetales|fiambre vegetal|embutido vegano|jamon vegano|pavo vegano|fiambre vegano", "4 lonchas", 50, 80, 8, 4, 3.5, "vegetal"],
    ["atun-vegetal", "At\xFAn vegetal", "atun vegetal|atun vegano", "1 lata", 80, 130, 12, 4, 7, "vegetal"],
    ["queso-vegano", "Queso vegano", "queso vegano|queso vegetal|queso de anacardos|queso sin lactosa vegano", "1 raci\xF3n", 30, 85, 0.5, 6, 7, "vegetal"],
    ["queso-vegano-rallado", "Queso vegano rallado", "queso vegano rallado|rallado vegano|queso vegetal rallado", "1 pu\xF1ado", 30, 90, 0, 7, 7, "vegetal"],
    ["margarina", "Margarina", "margarina|mantequilla vegetal|margarina vegetal", "1 cucharada", 10, 54, 0, 0, 6, "basico"],
    ["nata-vegetal", "Nata vegetal para cocinar", "nata vegetal|nata de soja|nata de avena|crema vegetal para cocinar|nata vegetal para cocinar", "1 cucharada", 15, 25, 0.3, 0.6, 2.4, "basico"],
    ["mayonesa-vegana", "Mayonesa vegana", "mayonesa vegana|mayonesa sin huevo|veganesa|mayonesa vegetal", "1 cucharada", 15, 95, 0, 0.5, 10, "salsa"],
    ["bebida-guisante", "Bebida de guisante", "bebida de guisante|leche de guisante", "1 vaso", 250, 110, 8, 5, 6, "bebida"],
    ["postre-soja", "Postre de soja", "postre de soja|natillas de soja|postre vegetal|postre de soja de chocolate", "1 unidad", 125, 110, 4, 17, 2.5, "lacteo"],
    ["batido-soja-chocolate", "Batido de soja con cacao", "batido de soja|batido de soja de chocolate|soja con cacao|batido vegetal de chocolate", "1 brick", 250, 160, 8, 22, 4.5, "bebida"],
    ["proteina-vegetal", "Prote\xEDna vegetal en polvo", "proteina vegetal|proteina de guisante|proteina vegana", "1 cacito", 30, 115, 22, 2, 2, "suplemento"],
    ["leche-coco-cocina", "Leche de coco para cocinar", "leche de coco en lata|leche de coco para cocinar|crema de coco", "1 raci\xF3n", 50, 95, 1, 1.5, 10, "basico"],
    ["fiambre-paleta", "Fiambre de paleta cocida", "fiambre de paleta|fiambre de jamon|fiambre de york", "4 lonchas", 60, 70, 9, 2, 3, "embutido"],
    ["chopped", "Chopped", "chopped|chope|chopped de cerdo|chopped pork", "3 lonchas", 45, 110, 6, 1.5, 9, "embutido"],
    ["jamon-pavo", "Jam\xF3n de pavo", "jamon de pavo|pavo braseado|pechuga de pavo braseada", "4 lonchas", 60, 60, 11, 1.5, 1, "embutido"],
    ["chorizo-pavo", "Chorizo de pavo", "chorizo de pavo|chorizo light", "1 tapa", 40, 70, 8, 1, 4, "embutido"],
    ["salchichon-pavo", "Salchich\xF3n de pavo", "salchichon de pavo|fuet de pavo|salchichon light", "1 tapa", 40, 75, 9, 1, 4, "embutido"],
    ["bacon-pavo", "Bacon de pavo", "bacon de pavo|beicon de pavo", "3 lonchas", 45, 70, 8, 1, 4, "embutido"],
    ["salchichas-pollo", "Salchichas de pollo", "salchichas de pollo|salchichas de pavo|salchichas de ave", "2 unidades", 100, 180, 13, 3, 13, "carne"],
    ["queso-pizza-rallado", "Queso rallado para pizza", "queso para pizza|queso rallado pizza|preparado de queso|queso analogo|queso de imitacion", "1 pu\xF1ado", 30, 90, 6, 1, 7, "lacteo"],
    ["galletas-sin-azucar", "Galletas sin az\xFAcar", "galletas sin azucar|galletas sin azucares anadidos|galletas para diabeticos", "4 unidades", 30, 130, 2.5, 19, 5, "dulce"],
    ["bebida-malta", "Malta o achicoria", "malta|bebida de malta|cebada tostada|achicoria|cafe de cebada|cafe de achicoria", "1 taza", 200, 15, 0.3, 3, 0, "bebida"],
    ["cafe-soluble", "Caf\xE9 soluble", "cafe soluble|cafe instantaneo|nescafe", "1 taza", 200, 4, 0.3, 0.5, 0, "bebida"],
    ["sal", "Sal", "sal|sal fina|sal gorda|pizca de sal", "1 pizca", 1, 0, 0, 0, 0, "basico"],
    ["cobertura-cacao", "Cobertura de cacao", "sucedaneo de chocolate|cobertura de cacao|chocolate de cobertura", "1 onza", 10, 52, 0.5, 6, 3, "dulce"]
  ];

  // src/foods.js
  var RAW = [
    // ── Bebidas ──
    ["cafe-solo", "Caf\xE9 solo", "cafe|expreso|espresso|cafe solo|americano", "1 taza", 50, 2, 0.1, 0, 0, "bebida"],
    ["cafe-leche", "Caf\xE9 con leche", "cafe con leche|cafelito con leche|cafe manchado|cappuccino|capuchino|latte", "1 taza", 200, 70, 4.7, 7, 2.4, "bebida"],
    ["cortado", "Cortado", "cortado|cafe cortado", "1 taza", 90, 25, 1.5, 2, 1, "bebida"],
    ["cafe-avena", "Caf\xE9 con leche de avena", "cafe con avena|cafe con leche de avena|cafe con bebida de avena", "1 taza", 200, 70, 1.5, 9, 2.5, "bebida"],
    ["leche-entera", "Leche entera", "leche entera", "1 vaso", 250, 160, 8, 12, 9, "bebida"],
    ["leche-semi", "Leche semidesnatada", "leche|vaso de leche|leche semi|leche semidesnatada", "1 vaso", 250, 115, 8, 12, 4, "bebida"],
    ["leche-desnatada", "Leche desnatada", "leche desnatada|leche sin grasa", "1 vaso", 250, 85, 8.5, 12, 0.3, "bebida"],
    ["bebida-almendra", "Leche de almendra", "leche de almendra|leche de almendras|bebida de almendra|bebida de almendras|almendra sin azucar", "1 vaso", 250, 35, 1, 0.5, 3, "bebida"],
    ["bebida-avena", "Leche de avena", "leche de avena|bebida de avena|oatly", "1 vaso", 250, 115, 2.5, 17, 3.7, "bebida"],
    ["bebida-soja", "Leche de soja", "leche de soja|bebida de soja|soja", "1 vaso", 250, 85, 8, 2, 4.5, "bebida"],
    ["bebida-coco", "Leche de coco", "leche de coco para beber|bebida de coco", "1 vaso", 250, 50, 0.3, 6.5, 2.8, "bebida"],
    ["bebida-arroz", "Leche de arroz", "leche de arroz|bebida de arroz", "1 vaso", 250, 120, 0.3, 24, 2.5, "bebida"],
    ["cafe-almendra", "Caf\xE9 con leche de almendra", "cafe con leche de almendra|cafe con leche de almendras|cafe con almendra|cafe con bebida de almendra", "1 taza", 200, 30, 1, 1, 2.2, "bebida"],
    ["cafe-soja", "Caf\xE9 con leche de soja", "cafe con leche de soja|cafe con soja|cafe con bebida de soja", "1 taza", 200, 55, 5, 2, 3, "bebida"],
    ["cacao-leche", "Cacao soluble con leche", "colacao|cola cao|nesquik|cacao con leche|chocolate con leche caliente", "1 vaso", 250, 230, 9, 32, 7, "bebida"],
    ["zumo-naranja", "Zumo de naranja natural", "zumo|zumo de naranja|zumo natural|jugo de naranja", "1 vaso", 200, 90, 1.4, 20, 0.4, "bebida"],
    ["zumo-envasado", "Zumo envasado", "zumo de brick|zumo envasado|zumo de pina|zumo de melocoton|nectar", "1 vaso", 200, 95, 0.6, 22, 0, "bebida"],
    ["cola", "Refresco de cola", "coca cola|cocacola|coca|cola|pepsi|refresco|refresco de cola", "1 lata", 330, 139, 0, 35, 0, "bebida"],
    ["cola-zero", "Refresco zero", "coca cola zero|cola zero|zero|coca light|light|refresco light|pepsi max|refresco sin azucar|naranja zero|limon zero|fanta zero|sprite zero|seven up zero", "1 lata", 330, 1, 0, 0, 0, "bebida"],
    ["fanta", "Refresco de naranja o lim\xF3n", "fanta|fanta naranja|fanta limon|kas|refresco de naranja|refresco de limon", "1 lata", 330, 100, 0, 25, 0, "bebida"],
    ["aquarius", "Bebida isot\xF3nica", "aquarius|isotonica|bebida isotonica|powerade|gatorade", "1 lata", 330, 77, 0, 19, 0, "bebida"],
    ["cana", "Ca\xF1a de cerveza", "cana|cerveza|birra|una cana|cana de cerveza|zurito", "1 ca\xF1a", 200, 86, 0.8, 7, 0, "bebida"],
    ["tercio", "Tercio de cerveza", "tercio|botellin|botella de cerveza|lata de cerveza|quinto", "1 tercio", 330, 142, 1.3, 11.5, 0, "bebida"],
    ["cerveza-sin", "Cerveza sin alcohol", "cerveza sin|cerveza sin alcohol|sin alcohol|cerveza 0,0", "1 ca\xF1a", 200, 50, 0.5, 10, 0, "bebida"],
    ["vino-tinto", "Copa de vino tinto", "vino|vino tinto|tinto|copa de vino|rioja|ribera", "1 copa", 150, 125, 0.1, 4, 0, "bebida"],
    ["vino-blanco", "Copa de vino blanco", "vino blanco|blanco|verdejo|albarino|rueda|cava|champan", "1 copa", 150, 120, 0.1, 4, 0, "bebida"],
    ["tinto-verano", "Tinto de verano", "tinto de verano|tinto con limon|tinto con gaseosa", "1 vaso", 250, 120, 0.2, 14, 0, "bebida"],
    ["vermut", "Vermut", "vermut|vermu|vermouth", "1 vaso", 100, 150, 0, 15, 0, "bebida"],
    ["gintonic", "Gin tonic o cubata", "gin tonic|gintonic|cubata|ron cola|copa|combinado|whisky cola|vodka", "1 copa", 250, 195, 0, 17, 0, "bebida"],
    ["agua", "Agua", "agua|agua con gas|vaso de agua", "1 vaso", 250, 0, 0, 0, 0, "bebida"],
    ["agua-botella", "Botella de agua (500 ml)", "botella de agua|botellin de agua|botella pequena de agua|agua de botella", "1 botella", 500, 0, 0, 0, 0, "bebida"],
    ["agua-litro", "Litro de agua", "litro de agua|un litro de agua|litros de agua|botella de litro", "1 litro", 1e3, 0, 0, 0, 0, "bebida"],
    ["agua-grande", "Botella grande de agua (1,5 L)", "botella grande de agua|litro y medio de agua|botella de litro y medio|garrafa", "1 botella", 1500, 0, 0, 0, 0, "bebida"],
    ["infusion", "T\xE9 o infusi\xF3n", "te|infusion|manzanilla|poleo|rooibos|tila", "1 taza", 250, 2, 0, 0.4, 0, "bebida"],
    ["batido", "Batido de chocolate", "batido|batido de chocolate|cacaolat|batido de fresa|batido de vainilla", "1 vaso", 200, 150, 6, 22, 4, "bebida"],
    ["horchata", "Horchata", "horchata", "1 vaso", 250, 175, 1.5, 30, 5, "bebida"],
    ["chocolate-taza", "Chocolate a la taza", "chocolate a la taza|chocolate caliente|taza de chocolate|chocolate|chocolate para mojar|chocolatada", "1 taza", 200, 260, 7, 36, 10, "bebida"],
    // ── Desayuno, pan y bollería ──
    ["tostada-tomate", "Tostada con tomate y aceite", "tostada con tomate|tostada de tomate|tostada", "1 tostada", 80, 230, 5, 30, 10, "desayuno"],
    ["tostada-mantequilla", "Tostada con mantequilla y mermelada", "tostada con mantequilla", "1 tostada", 80, 250, 4, 38, 9, "desayuno"],
    ["tostada-aguacate", "Tostada con aguacate", "tostada con aguacate|tostada de aguacate|avocado toast", "1 tostada", 120, 260, 6, 28, 14, "desayuno"],
    ["tostada-jamon", "Tostada con tomate y jam\xF3n", "tostada con jamon|tostada de jamon", "1 tostada", 110, 300, 14, 30, 13, "desayuno"],
    ["pan-blanco", "Pan blanco", "pan|barra|trozo de pan", "1 trozo", 40, 105, 3.5, 21, 0.6, "pan"],
    ["pan-integral", "Pan integral", "pan integral", "1 trozo", 40, 100, 4.5, 17, 1.4, "pan"],
    ["pan-molde", "Pan de molde", "pan de molde|pan bimbo|rebanada de pan", "1 rebanada", 25, 66, 2.3, 12, 1, "pan"],
    ["croissant", "Croissant", "croissant|cruasan|curasan|croasan|cruasan a la plancha", "1 unidad", 60, 250, 5, 26, 14, "bolleria"],
    ["napolitana", "Napolitana de chocolate", "napolitana|napolitana de chocolate", "1 unidad", 90, 360, 6, 42, 18, "bolleria"],
    ["magdalena", "Magdalena", "magdalena|madalena", "1 unidad", 35, 150, 2, 18, 8, "bolleria"],
    ["churros", "Churros", "churros|churro", "1 raci\xF3n (4)", 100, 380, 4, 42, 22, "bolleria"],
    ["churros-chocolate", "Churros con chocolate", "churros con chocolate|porras con chocolate|chocolate con churros", "1 raci\xF3n", 300, 640, 11, 78, 32, "bolleria"],
    ["cana-crema", "Ca\xF1a de crema", "cana de crema|cana rellena|cana de hojaldre|cana de crema y chocolate|cana de chocolate y crema|cana de nata|cana rellena de crema|cana de hojaldre y crema", "1 unidad", 90, 330, 5, 35, 19, "bolleria"],
    ["cana-chocolate", "Ca\xF1a de chocolate", "cana de chocolate|cana rellena de chocolate|cana de hojaldre de chocolate|cana de nocilla", "1 unidad", 90, 345, 5, 37, 20, "bolleria"],
    ["cafe-bombon", "Caf\xE9 bomb\xF3n o carajillo", "cafe bombon|cafe con leche condensada", "1 taza", 80, 110, 2, 15, 3, "bebida"],
    ["clara-huevo", "Claras de huevo", "clara de huevo|claras", "2 claras", 66, 34, 7, 0.5, 0.1, "huevo"],
    ["copa-helado", "Copa de helado", "copa de helado|copa de nata y chocolate|banana split|copa con nata", "1 copa", 200, 420, 6, 50, 22, "postre"],
    ["donut", "D\xF3nut", "donut|donuts", "1 unidad", 55, 230, 4, 28, 12, "bolleria"],
    ["palmera", "Palmera", "palmera|palmera de hojaldre|bollo|bolleria", "1 unidad", 90, 450, 5, 45, 28, "bolleria"],
    ["bizcocho", "Bizcocho casero", "bizcocho|bizcocho casero|porcion de bizcocho", "1 porci\xF3n", 60, 220, 4, 30, 10, "bolleria"],
    ["galletas", "Galletas Mar\xEDa", "galletas|galleta", "4 galletas", 25, 110, 1.8, 19, 3, "desayuno"],
    ["cereales", "Cereales con leche", "cereales|bol de cereales", "1 bol", 240, 245, 10, 40, 4, "desayuno"],
    ["avena", "Copos de avena", "avena|copos de avena|harina de avena", "40 g", 40, 150, 5, 24, 3, "desayuno"],
    ["porridge", "Porridge de avena con leche", "porridge|gachas de avena", "1 bol", 250, 250, 11, 35, 7, "desayuno"],
    ["yogur-natural", "Yogur natural", "yogur|yogurt|yogur natural", "1 unidad", 125, 75, 4.5, 6, 4, "lacteo"],
    ["yogur-griego", "Yogur griego", "yogur griego|griego", "1 unidad", 125, 140, 4, 5, 12, "lacteo"],
    ["yogur-sabores", "Yogur de sabores", "yogur de fresa|yogur de sabores|yogur de macedonia", "1 unidad", 125, 105, 4, 16, 2.5, "lacteo"],
    ["yogur-proteico", "Yogur proteico", "yogur proteico|yogur alto en proteina|protein", "1 unidad", 150, 95, 15, 7, 0.3, "lacteo"],
    ["queso-fresco", "Queso fresco", "queso fresco|queso de burgos", "60 g", 60, 115, 7.5, 2, 9, "lacteo"],
    ["queso-curado", "Queso curado", "queso|queso curado|manchego|queso viejo", "30 g", 30, 120, 8, 0, 10, "lacteo"],
    ["queso-tierno", "Queso tierno o en lonchas", "queso tierno", "40 g", 40, 130, 9, 0, 10, "lacteo"],
    ["jamon-serrano", "Jam\xF3n serrano", "jamon|jamon serrano|serrano", "30 g", 30, 72, 9, 0, 4, "embutido"],
    ["jamon-iberico", "Jam\xF3n ib\xE9rico", "jamon iberico|iberico|pata negra|bellota", "30 g", 30, 110, 8, 0, 9, "embutido"],
    ["jamon-york", "Jam\xF3n cocido", "jamon york|jamon cocido|york|fiambre", "2 lonchas", 40, 45, 7, 0.6, 1.5, "embutido"],
    ["pavo", "Pechuga de pavo (fiambre)", "pavo|fiambre de pavo|pechuga de pavo|lonchas de pavo", "2 lonchas", 40, 40, 7.5, 1, 0.8, "embutido"],
    ["chorizo", "Chorizo", "chorizo|sobrasada", "30 g", 30, 125, 7, 0.5, 10.5, "embutido"],
    ["salchichon", "Salchich\xF3n o fuet", "salchichon|longaniza", "30 g", 30, 125, 7, 0.5, 10.5, "embutido"],
    ["lomo-embuchado", "Lomo embuchado", "lomo embuchado|embuchado|cana de lomo", "30 g", 30, 75, 12, 0, 3, "embutido"],
    ["huevo-cocido", "Huevo cocido", "huevo|huevo cocido|huevo duro|huevo pasado por agua", "1 unidad", 60, 85, 7.5, 0.5, 6, "huevo"],
    ["huevo-frito", "Huevo frito", "huevo frito|huevos fritos", "1 unidad", 60, 120, 7.5, 0.5, 10, "huevo"],
    ["tortilla-francesa", "Tortilla francesa (2 huevos)", "tortilla francesa|tortilla de 2 huevos|tortilla a la francesa", "1 unidad", 120, 200, 13, 0.5, 16, "huevo"],
    ["huevos-revueltos", "Huevos revueltos (2 huevos)", "huevos revueltos|revuelto", "1 raci\xF3n", 130, 210, 14, 1, 17, "huevo"],
    ["mermelada", "Mermelada", "mermelada|confitura", "1 cucharada", 20, 50, 0.1, 12, 0, "basico"],
    ["mantequilla", "Mantequilla", "mantequilla", "1 porci\xF3n", 10, 75, 0.1, 0, 8.2, "basico"],
    ["aceite", "Aceite de oliva", "aceite|aceite de oliva|aove", "1 cucharada", 10, 90, 0, 0, 10, "basico"],
    ["azucar", "Az\xFAcar", "azucar|sobre de azucar|terron", "1 sobre", 8, 32, 0, 8, 0, "basico"],
    ["miel", "Miel", "miel", "1 cucharada", 20, 64, 0.1, 16, 0, "basico"],
    ["crema-cacahuete", "Crema de cacahuete", "crema de cacahuete|mantequilla de cacahuete|peanut butter", "1 cucharada", 16, 95, 4, 3, 8, "basico"],
    ["nocilla", "Crema de cacao", "nocilla|crema de cacao", "1 cucharada", 20, 108, 1.2, 11, 6.5, "basico"],
    // ── Bocadillos ──
    ["bocadillo-jamon", "Bocadillo de jam\xF3n serrano", "bocadillo de jamon|bocata de jamon|bocadillo de serrano|bocadillo", "1 bocadillo", 180, 430, 24, 57, 11, "bocadillo"],
    ["bocadillo-tortilla", "Bocadillo de tortilla", "bocadillo de tortilla|bocata de tortilla|bocadillo de tortilla de patatas", "1 bocadillo", 230, 520, 17, 62, 22, "bocadillo"],
    ["bocadillo-calamares", "Bocadillo de calamares", "bocadillo de calamares|bocata de calamares", "1 bocadillo", 220, 580, 22, 70, 22, "bocadillo"],
    ["bocadillo-lomo", "Bocadillo de lomo", "bocadillo de lomo|bocata de lomo|pepito de lomo", "1 bocadillo", 220, 500, 28, 58, 16, "bocadillo"],
    ["bocadillo-queso", "Bocadillo de queso", "bocadillo de queso|bocata de queso", "1 bocadillo", 170, 470, 20, 56, 18, "bocadillo"],
    ["bocadillo-chorizo", "Bocadillo de chorizo o embutido", "bocadillo de chorizo|bocata de chorizo|bocadillo de salchichon|bocadillo de fuet|bocadillo de embutido", "1 bocadillo", 170, 540, 20, 56, 26, "bocadillo"],
    ["bocadillo-atun", "Bocadillo de at\xFAn", "bocadillo de atun|bocata de atun", "1 bocadillo", 210, 450, 22, 58, 14, "bocadillo"],
    ["bocadillo-pollo", "Bocadillo de pollo", "bocadillo de pollo|bocata de pollo|bocadillo de pechuga", "1 bocadillo", 220, 470, 32, 58, 11, "bocadillo"],
    ["sandwich-mixto", "S\xE1ndwich mixto", "sandwich mixto|mixto|bikini|sandwich de jamon y queso|sandwich", "1 unidad", 120, 330, 17, 30, 15, "bocadillo"],
    ["montadito", "Montadito", "montadito", "1 unidad", 60, 150, 6, 17, 6, "bocadillo"],
    ["pepito-ternera", "Pepito de ternera", "pepito|pepito de ternera|bocadillo de ternera|bocadillo de filete", "1 bocadillo", 230, 520, 33, 58, 16, "bocadillo"],
    // ── Platos de cuchara, arroces y pasta ──
    ["tortilla-patatas", "Tortilla de patatas", "tortilla|tortilla de patatas|tortilla espanola|pincho de tortilla|tortilla de patata", "1 pincho", 120, 230, 7, 14, 16, "plato"],
    ["paella-mixta", "Paella mixta", "paella|paella mixta|arroz con cosas", "1 plato", 350, 540, 27, 70, 16, "arroz"],
    ["paella-marisco", "Paella de marisco", "paella de marisco|arroz con marisco", "1 plato", 350, 520, 25, 70, 14, "arroz"],
    ["paella-valenciana", "Paella valenciana", "paella valenciana|paella de pollo|paella de carne", "1 plato", 350, 560, 30, 68, 18, "arroz"],
    ["arroz-negro", "Arroz negro", "arroz negro|arroz con sepia", "1 plato", 350, 500, 24, 70, 13, "arroz"],
    ["arroz-cubana", "Arroz a la cubana", "arroz a la cubana|arroz con tomate y huevo", "1 plato", 350, 620, 16, 80, 26, "arroz"],
    ["arroz-blanco", "Arroz blanco cocido", "arroz|arroz blanco|arroz cocido|arroz hervido", "1 raci\xF3n", 200, 260, 5, 57, 0.5, "basico"],
    ["lentejas-chorizo", "Lentejas estofadas con chorizo", "lentejas|lentejas con chorizo|plato de lentejas", "1 plato", 350, 420, 22, 45, 15, "cuchara"],
    ["lentejas-verdura", "Lentejas con verduras", "lentejas con verduras|lentejas vegetales|lentejas sin chorizo|lentejas de la abuela", "1 plato", 350, 320, 18, 46, 6, "cuchara"],
    ["cocido", "Cocido madrile\xF1o completo", "cocido|cocido madrileno|puchero|cocido completo|olla", "1 plato", 450, 650, 40, 50, 30, "cuchara"],
    ["potaje", "Potaje de garbanzos", "potaje|potaje de garbanzos|garbanzos con espinacas", "1 plato", 350, 400, 18, 48, 13, "cuchara"],
    ["fabada", "Fabada asturiana", "fabada|fabada asturiana|judias blancas con chorizo|fabes", "1 plato", 350, 600, 30, 40, 35, "cuchara"],
    ["alubias-marisco", "Jud\xEDas blancas con almejas", "judias blancas con almejas|judias con almejas|alubias con almejas|fabes con almejas|judias con marisco|alubias con marisco|judias blancas con marisco|alubias con almejas y gambas|judias con chipirones", "1 plato", 350, 420, 28, 45, 12, "cuchara"],
    ["alubias-verdura", "Alubias con verduras", "alubias|alubias con verduras|pochas", "1 plato", 350, 330, 19, 48, 6, "cuchara"],
    ["sopa-cocido", "Sopa de cocido o de pollo", "sopa|sopa de fideos|sopa de cocido|sopa de pollo", "1 plato", 300, 120, 6, 15, 3.5, "cuchara"],
    ["gazpacho", "Gazpacho", "gazpacho", "1 vaso", 250, 110, 2, 10, 7, "cuchara"],
    ["salmorejo", "Salmorejo", "salmorejo", "1 bol", 200, 220, 4, 20, 14, "cuchara"],
    ["crema-verduras", "Crema de verduras", "crema|crema de verduras", "1 bol", 300, 160, 4, 15, 9, "cuchara"],
    ["macarrones", "Macarrones con tomate", "macarrones|pasta|plato de pasta|tallarines", "1 plato", 300, 480, 15, 80, 10, "pasta"],
    ["espaguetis-bolonesa", "Espaguetis a la bolo\xF1esa", "espaguetis|espagueti|espaguetis a la bolonesa|pasta bolonesa|bolonesa|spaghetti", "1 plato", 330, 600, 28, 78, 18, "pasta"],
    ["carbonara", "Pasta carbonara", "carbonara|espaguetis carbonara|pasta carbonara|pasta con nata", "1 plato", 330, 750, 26, 80, 35, "pasta"],
    ["lasana", "Lasa\xF1a", "lasana|lasagna", "1 raci\xF3n", 300, 480, 26, 38, 25, "pasta"],
    ["pasta-cocida", "Pasta cocida (sin salsa)", "pasta cocida|pasta sola|pasta hervida|fideos", "1 raci\xF3n", 200, 310, 11, 62, 1.8, "basico"],
    ["fideua", "Fideu\xE1", "fideua", "1 plato", 350, 560, 24, 72, 18, "pasta"],
    ["cachopo", "Cachopo", "cachopo|cachopo asturiano", "1 raci\xF3n", 400, 1100, 60, 55, 70, "plato"],
    ["migas", "Migas", "migas|migas extremenas|migas manchegas|migas con chorizo", "1 plato", 250, 600, 15, 55, 35, "plato"],
    ["patatas-riojana", "Patatas a la riojana", "patatas a la riojana|patatas con chorizo", "1 plato", 350, 420, 15, 45, 20, "cuchara"],
    ["marmitako", "Marmitako", "marmitako|guiso de atun|patatas con bonito", "1 plato", 350, 400, 28, 40, 13, "cuchara"],
    ["sopa-ajo", "Sopa de ajo", "sopa de ajo", "1 plato", 300, 280, 12, 25, 15, "cuchara"],
    ["pimientos-rellenos", "Pimientos rellenos", "pimientos rellenos", "1 raci\xF3n", 250, 380, 18, 25, 22, "plato"],
    // ── Ensaladas y verduras ──
    ["ensalada-mixta", "Ensalada mixta", "ensalada|ensalada mixta|ensalada con atun|ensalada de la casa", "1 plato", 250, 280, 15, 10, 20, "verdura"],
    ["ensalada-verde", "Ensalada verde ali\xF1ada", "ensalada verde|lechuga y tomate|ensalada de lechuga|guarnicion de ensalada", "1 plato", 200, 120, 2, 8, 9, "verdura"],
    ["ensalada-cesar", "Ensalada C\xE9sar", "ensalada cesar|cesar", "1 plato", 300, 450, 22, 18, 32, "verdura"],
    ["ensalada-tomate", "Ensalada de tomate", "ensalada de tomate|ensalada de tomate y cebolla", "1 plato", 200, 100, 2, 7, 7, "verdura"],
    ["ensaladilla", "Ensaladilla rusa", "ensaladilla|ensaladilla rusa|ensalada rusa", "1 raci\xF3n", 200, 380, 8, 22, 29, "tapa"],
    ["ensalada-pasta", "Ensalada de pasta", "ensalada de pasta", "1 plato", 300, 420, 15, 55, 15, "verdura"],
    ["verduras-plancha", "Verduras a la plancha", "verduras|verdura|verduras a la plancha|parrillada de verduras", "1 plato", 200, 120, 4, 12, 6, "verdura"],
    ["judias-verdes", "Jud\xEDas verdes rehogadas", "judias verdes|judias|vainas", "1 plato", 250, 150, 5, 18, 6, "verdura"],
    ["menestra", "Menestra de verduras", "menestra|menestra de verduras", "1 plato", 250, 170, 7, 20, 6, "verdura"],
    ["pisto", "Pisto", "pisto|samfaina|pisto con huevo", "1 raci\xF3n", 200, 160, 3, 14, 10, "verdura"],
    ["brocoli", "Br\xF3coli cocido", "brocoli|brocoli al vapor", "1 raci\xF3n", 150, 50, 4, 5, 0.6, "verdura"],
    ["espinacas", "Espinacas salteadas", "espinacas|espinacas salteadas", "1 raci\xF3n", 200, 110, 5, 6, 8, "verdura"],
    ["champinones", "Champi\xF1ones al ajillo", "champinones|champis", "1 raci\xF3n", 200, 160, 5, 5, 13, "verdura"],
    ["pimientos-padron", "Pimientos de Padr\xF3n", "pimientos de padron|pimientos|padron", "1 raci\xF3n", 150, 180, 3, 6, 16, "tapa"],
    ["berenjenas-miel", "Berenjenas fritas con miel", "berenjenas con miel|berenjena", "1 raci\xF3n", 200, 450, 4, 40, 30, "tapa"],
    ["tomate", "Tomate", "tomate|tomates", "1 unidad", 150, 27, 1.3, 5, 0.3, "verdura"],
    ["lechuga", "Lechuga", "lechuga|hojas verdes", "1 raci\xF3n", 100, 15, 1.3, 2, 0.2, "verdura"],
    ["zanahoria", "Zanahoria", "zanahoria|zanahorias", "1 unidad", 80, 33, 0.7, 7, 0.2, "verdura"],
    ["pepino", "Pepino", "pepino|pepinos", "1 unidad", 200, 30, 1.3, 6, 0.2, "verdura"],
    // ── Carnes ──
    ["pechuga-plancha", "Pechuga de pollo a la plancha", "pollo|pechuga|pechuga de pollo|pollo a la plancha|filete de pollo|pechuga a la plancha|pollo plancha", "1 filete", 150, 240, 46, 0, 5, "carne"],
    ["pollo-asado", "Pollo asado (cuarto)", "pollo asado|pollo al horno|pollo rustido|pollo con piel", "1 cuarto", 200, 430, 48, 0, 26, "carne"],
    ["muslo-pollo", "Muslo de pollo asado", "muslo|muslo de pollo|jamoncito de pollo", "1 unidad", 150, 300, 30, 0, 19, "carne"],
    ["alitas", "Alitas de pollo", "alitas|alitas de pollo|alas de pollo|alitas fritas", "1 raci\xF3n (6)", 200, 520, 40, 4, 38, "carne"],
    ["pollo-ajillo", "Pollo al ajillo", "pollo al ajillo", "1 raci\xF3n", 250, 420, 40, 4, 26, "carne"],
    ["nuggets", "Nuggets de pollo", "nuggets|nuggets de pollo", "1 raci\xF3n (6)", 110, 280, 15, 17, 17, "carne"],
    ["ternera-plancha", "Filete de ternera a la plancha", "filete|ternera|filete de ternera|carne a la plancha|bistec|carne|solomillo", "1 filete", 150, 230, 38, 0, 8, "carne"],
    ["entrecot", "Entrecot o chulet\xF3n", "entrecot|picana", "1 pieza", 250, 550, 55, 0, 36, "carne"],
    ["hamburguesa-sola", "Hamburguesa de ternera (sin pan)", "hamburguesa sin pan|filete ruso|burger sin pan", "1 unidad", 150, 380, 28, 1, 29, "carne"],
    ["albondigas", "Alb\xF3ndigas en salsa", "albondigas|albondigas en salsa", "1 raci\xF3n", 200, 420, 22, 14, 30, "carne"],
    ["chuleta-cerdo", "Chuletas de cerdo", "chuleta|chuletas|chuleta de cerdo|chuletas de cerdo", "1 raci\xF3n", 150, 330, 34, 0, 21, "carne"],
    ["lomo-plancha", "Lomo de cerdo a la plancha", "lomo|lomo a la plancha|lomo de cerdo", "1 raci\xF3n", 150, 230, 38, 0, 8, "carne"],
    ["secreto", "Secreto o presa ib\xE9rica", "secreto|secreto iberico", "1 raci\xF3n", 150, 480, 28, 0, 40, "carne"],
    ["costillas", "Costillas a la barbacoa", "costillas|costillas de cerdo|costilla", "1 raci\xF3n", 250, 650, 40, 10, 50, "carne"],
    ["carrillada", "Carrillada o guiso de carne", "carrillada|guiso de carne", "1 raci\xF3n", 250, 450, 38, 8, 28, "carne"],
    ["salchichas", "Salchichas", "salchichas|salchicha", "2 unidades", 100, 290, 12, 2, 26, "carne"],
    ["pincho-moruno", "Pincho moruno", "pincho moruno|kebab de pinchito", "1 unidad", 120, 200, 20, 2, 12, "carne"],
    ["torreznos", "Torreznos", "torreznos|panceta frita", "1 raci\xF3n", 100, 520, 20, 0, 48, "carne"],
    ["san-jacobo", "San Jacobo", "san jacobo|cordon bleu", "1 unidad", 150, 400, 22, 22, 24, "carne"],
    ["croquetas", "Croqueta casera", "croquetas|croquetas de jamon|croquetas de pollo|croquetas de bacalao|croquetas caseras", "1 unidad", 40, 90, 3, 8, 5, "tapa"],
    // ── Pescados y mariscos ──
    ["merluza-plancha", "Merluza a la plancha", "merluza|pescado|pescado a la plancha|merluza a la plancha|pescadilla", "1 raci\xF3n", 150, 135, 27, 0, 2.5, "pescado"],
    ["merluza-rebozada", "Merluza rebozada", "merluza rebozada|pescado frito", "1 raci\xF3n", 150, 300, 22, 14, 17, "pescado"],
    ["salmon", "Salm\xF3n a la plancha", "salmon|salmon a la plancha", "1 raci\xF3n", 150, 310, 32, 0, 20, "pescado"],
    ["atun-aceite", "At\xFAn en aceite (lata)", "atun|lata de atun|atun en aceite|bonito|atun de lata", "1 lata", 56, 115, 14, 0, 6.5, "pescado"],
    ["atun-natural", "At\xFAn al natural (lata)", "atun al natural|atun natural|lata de atun al natural", "1 lata", 56, 60, 14, 0, 0.5, "pescado"],
    ["bacalao", "Bacalao", "bacalao|bacalao a la plancha|bacalao al horno", "1 raci\xF3n", 150, 160, 30, 2, 4, "pescado"],
    ["sardinas", "Sardinas a la plancha", "sardinas|sardina|sardinas a la plancha|espetos", "1 raci\xF3n (4)", 150, 270, 30, 0, 17, "pescado"],
    ["boquerones-vinagre", "Boquerones en vinagre", "boquerones en vinagre|boquerones|anchoas", "1 raci\xF3n", 100, 160, 17, 1, 10, "tapa"],
    ["boquerones-fritos", "Boquerones fritos", "boquerones fritos|chanquetes", "1 raci\xF3n", 150, 380, 25, 12, 26, "tapa"],
    ["dorada", "Dorada o lubina a la plancha", "dorada|lubina a la plancha", "1 raci\xF3n", 150, 200, 30, 0, 9, "pescado"],
    ["emperador", "Emperador o at\xFAn fresco", "emperador|atun fresco|bonito fresco", "1 raci\xF3n", 150, 180, 30, 0, 6, "pescado"],
    ["gambas-plancha", "Gambas a la plancha", "gambas|gambas a la plancha|marisco", "1 raci\xF3n (10)", 150, 140, 30, 0, 2, "pescado"],
    ["gambas-ajillo", "Gambas al ajillo", "gambas al ajillo|al ajillo", "1 cazuela", 150, 300, 25, 2, 21, "tapa"],
    ["pulpo", "Pulpo a la gallega", "pulpo|pulpo a la gallega|pulpo a feira", "1 raci\xF3n", 200, 300, 30, 4, 18, "tapa"],
    ["calamares", "Calamares a la romana", "calamares|calamares a la romana|calamares fritos", "1 raci\xF3n", 150, 340, 20, 22, 19, "tapa"],
    ["sepia", "Sepia o calamar a la plancha", "sepia|sepia a la plancha|choco", "1 raci\xF3n", 150, 140, 28, 1, 2, "pescado"],
    ["almejas", "Almejas al vapor", "almejas|almejas al vapor|almejas a la plancha|chirlas", "1 raci\xF3n (20)", 250, 100, 18, 3, 1.5, "pescado"],
    ["almejas-marinera", "Almejas a la marinera", "almejas a la marinera|almejas en salsa|almejas en salsa verde|almejas con salsa", "1 raci\xF3n", 300, 260, 22, 10, 14, "pescado"],
    ["mejillones", "Mejillones al vapor", "mejillones|mejillones a la marinera|mejillones con limon|mejillones cocidos|mejillones de roca", "1 raci\xF3n (12)", 300, 110, 15, 4, 3, "pescado"],
    // ── Tapas y raciones ──
    ["bravas", "Patatas bravas", "bravas|patatas bravas|papas bravas", "1 raci\xF3n", 200, 450, 5, 45, 28, "tapa"],
    ["patatas-fritas", "Patatas fritas", "patatas fritas|patatas|fritas|papas fritas|patatas de guarnicion", "1 raci\xF3n", 150, 470, 5, 61, 22, "tapa"],
    ["huevos-rotos", "Huevos rotos con jam\xF3n", "huevos rotos|huevos rotos con chorizo", "1 plato", 350, 750, 28, 55, 48, "plato"],
    ["aceitunas", "Aceitunas", "aceitunas|olivas", "1 raci\xF3n (12)", 50, 75, 0.5, 2, 7, "tapa"],
    ["patatas-chips", "Patatas chips (bolsa)", "chips|patatas de bolsa|patatas fritas de bolsa|bolsa de patatas|patatillas|snack", "1 bolsa", 40, 215, 2.5, 21, 14, "snack"],
    ["empanada", "Empanada gallega", "empanada", "1 porci\xF3n", 150, 420, 14, 40, 22, "tapa"],
    ["queso-racion", "Raci\xF3n de queso manchego", "racion de queso|tabla de queso|queso manchego en racion|tapa de queso", "1 raci\xF3n", 60, 240, 16, 0, 20, "tapa"],
    ["tabla-embutido", "Tabla de ib\xE9ricos", "tabla de embutidos|tabla de ibericos|racion de jamon|plato de jamon|embutido|embutidos", "1 raci\xF3n", 100, 330, 26, 1, 25, "tapa"],
    ["hummus", "Hummus", "hummus|humus|crema de garbanzos", "1 raci\xF3n", 100, 220, 7, 14, 15, "tapa"],
    ["nachos", "Nachos con queso", "nachos|nachos con queso", "1 raci\xF3n", 200, 600, 14, 60, 34, "tapa"],
    ["frutos-secos", "Frutos secos", "frutos secos", "1 pu\xF1ado", 30, 180, 6, 6, 15, "snack"],
    // ── Comida rápida y otras cocinas ──
    ["hamburguesa", "Hamburguesa completa", "hamburguesa|burger|hamburguesa con queso", "1 unidad", 250, 550, 28, 42, 30, "rapida"],
    ["hamburguesa-doble", "Hamburguesa doble con queso", "hamburguesa doble|doble hamburguesa|hamburguesa grande|burger doble", "1 unidad", 350, 800, 45, 45, 48, "rapida"],
    ["pizza-porcion", "Pizza (porci\xF3n)", "pizza|pizza de jamon|porcion de pizza|trozo de pizza|porciones de pizza|slice", "1 porci\xF3n", 110, 290, 12, 33, 12, "rapida"],
    ["pizza-entera", "Pizza mediana entera", "pizza entera|una pizza entera", "1 pizza", 400, 1100, 48, 130, 42, "rapida"],
    ["kebab", "Kebab (d\xFCr\xFCm)", "kebab|doner|doner kebab|kebab en pan|pita de kebab", "1 unidad", 350, 750, 35, 70, 35, "rapida"],
    ["perrito", "Perrito caliente", "perrito|perrito caliente|hot dog|frankfurt con pan", "1 unidad", 120, 300, 11, 25, 17, "rapida"],
    ["sushi-pieza", "Sushi (pieza)", "sushi|nigiri|maki|uramaki|pieza de sushi|piezas de sushi|california roll", "1 pieza", 30, 45, 2, 7, 0.8, "rapida"],
    ["poke", "Poke bowl", "poke|poke bowl|bowl", "1 bol", 450, 600, 30, 70, 20, "rapida"],
    ["ramen", "Ramen o noodles", "ramen", "1 bol", 450, 600, 22, 80, 20, "rapida"],
    ["arroz-tres-delicias", "Arroz tres delicias", "arroz tres delicias|arroz chino|arroz cantones", "1 plato", 300, 520, 14, 80, 15, "rapida"],
    ["rollito", "Rollito de primavera", "rollito|rollitos|empanadillas chinas", "1 unidad", 70, 180, 4, 18, 10, "rapida"],
    ["burrito", "Burrito", "burrito", "1 unidad", 300, 700, 30, 80, 26, "rapida"],
    ["tacos", "Taco", "taco|tacos", "1 unidad", 90, 200, 9, 18, 10, "rapida"],
    ["wrap", "Wrap de pollo", "wrap", "1 unidad", 230, 450, 28, 42, 18, "rapida"],
    ["curry", "Curry con arroz", "curry", "1 plato", 400, 650, 32, 70, 25, "rapida"],
    // ── Fruta ──
    ["manzana", "Manzana", "manzana|manzanas", "1 pieza", 180, 95, 0.5, 25, 0.3, "fruta"],
    ["platano", "Pl\xE1tano", "platano|platanos|banana|banano", "1 pieza", 120, 110, 1.3, 27, 0.4, "fruta"],
    ["naranja", "Naranja", "naranja|naranjas", "1 pieza", 200, 90, 1.8, 21, 0.2, "fruta"],
    ["mandarina", "Mandarina", "mandarina|mandarinas|clementina|clementinas", "1 pieza", 80, 37, 0.6, 9, 0.2, "fruta"],
    ["pera", "Pera", "pera|peras", "1 pieza", 170, 95, 0.6, 25, 0.2, "fruta"],
    ["fresas", "Fresas", "fresas|fresa", "1 taza", 150, 50, 1, 11, 0.5, "fruta"],
    ["uvas", "Uvas", "uvas|uva|racimo de uvas", "1 racimo", 150, 105, 1, 26, 0.2, "fruta"],
    ["melon", "Mel\xF3n", "melon|tajada de melon|rodaja de melon", "1 tajada", 200, 70, 1.4, 16, 0.2, "fruta"],
    ["sandia", "Sand\xEDa", "sandia|tajada de sandia|rodaja de sandia", "1 tajada", 300, 90, 1.8, 23, 0.5, "fruta"],
    ["kiwi", "Kiwi", "kiwi|kiwis", "1 pieza", 75, 45, 0.8, 11, 0.4, "fruta"],
    ["melocoton", "Melocot\xF3n", "melocoton", "1 pieza", 150, 60, 1.4, 14, 0.4, "fruta"],
    ["pina", "Pi\xF1a", "pina|rodaja de pina", "1 raci\xF3n", 150, 75, 0.8, 18, 0.2, "fruta"],
    ["cerezas", "Cerezas", "cerezas|picotas", "1 raci\xF3n", 150, 95, 1.5, 22, 0.3, "fruta"],
    ["aguacate", "Aguacate (medio)", "aguacate", "\xBD pieza", 75, 120, 1.5, 6, 11, "fruta"],
    ["macedonia", "Macedonia de frutas", "macedonia|fruta|fruta variada|pieza de fruta|fruta troceada|fruta de temporada", "1 raci\xF3n", 150, 80, 1, 19, 0.3, "fruta"],
    ["datiles", "D\xE1tiles o fruta deshidratada", "datiles", "1 pu\xF1ado", 30, 85, 0.7, 21, 0.1, "fruta"],
    // ── Postres y dulces ──
    ["turron", "Turr\xF3n", "turron|turron duro|guirlache", "1 porci\xF3n", 30, 150, 3, 15, 9, "dulce"],
    ["polvoron", "Polvor\xF3n o mantecado", "polvoron|polvorones", "1 unidad", 35, 180, 2, 18, 11, "dulce"],
    ["mazapan", "Mazap\xE1n", "mazapan|mazapanes", "1 unidad", 20, 90, 2, 12, 4, "dulce"],
    ["roscon", "Rosc\xF3n de Reyes", "roscon|roscon de reyes", "1 porci\xF3n", 100, 350, 7, 50, 13, "bolleria"],
    ["flan", "Flan", "flan", "1 unidad", 110, 140, 4, 24, 3.5, "postre"],
    ["natillas", "Natillas", "natillas|natilla", "1 unidad", 125, 150, 4, 23, 4.5, "postre"],
    ["arroz-leche", "Arroz con leche", "arroz con leche", "1 raci\xF3n", 150, 190, 5, 32, 5, "postre"],
    ["crema-catalana", "Crema catalana", "crema catalana", "1 raci\xF3n", 130, 280, 6, 30, 15, "postre"],
    ["tarta-queso", "Tarta de queso", "tarta de queso|tarta|pastel|tarta de la vina", "1 porci\xF3n", 120, 400, 7, 28, 29, "postre"],
    ["tarta-chocolate", "Tarta de chocolate", "tarta de chocolate|pastel de chocolate", "1 porci\xF3n", 100, 380, 5, 45, 20, "postre"],
    ["helado", "Helado", "helado|helados|bola de helado", "2 bolas", 100, 210, 4, 24, 11, "postre"],
    ["torrija", "Torrija", "torrija|torrijas", "1 unidad", 100, 300, 6, 40, 13, "postre"],
    ["cuajada", "Cuajada con miel", "cuajada|queso con membrillo", "1 unidad", 125, 160, 6, 16, 8, "postre"],
    ["chocolate-negro", "Chocolate negro", "chocolate negro|onza de chocolate|onzas de chocolate|tableta de chocolate|chocolatina", "20 g", 20, 110, 2, 7, 8, "dulce"],
    ["barrita", "Barrita de cereales", "barrita", "1 unidad", 25, 100, 1.5, 17, 3, "snack"],
    ["galletas-choco", "Galletas de chocolate", "galletas de chocolate", "3 unidades", 35, 170, 2, 24, 7.5, "dulce"],
    ["gominolas", "Golosinas", "gominolas|chuches|golosinas", "1 pu\xF1ado", 40, 140, 2, 32, 0, "dulce"],
    // ── Básicos sueltos (útiles para recetas y gramos) ──
    ["garbanzos", "Garbanzos cocidos", "garbanzos|garbanzos cocidos|bote de garbanzos", "1 raci\xF3n", 150, 190, 10.5, 27, 3.5, "basico"],
    ["lentejas-cocidas", "Lentejas cocidas (solas)", "lentejas cocidas|bote de lentejas|lentejas de bote", "1 raci\xF3n", 150, 170, 13.5, 30, 0.6, "basico"],
    ["quinoa", "Quinoa cocida", "quinoa|quinua", "1 raci\xF3n", 150, 180, 6.6, 32, 2.9, "basico"],
    ["tofu", "Tofu", "tofu", "1 raci\xF3n", 100, 120, 13, 2, 7, "basico"],
    ["patata-cocida", "Patata cocida o al horno", "patata|patata cocida|patatas cocidas|patatas al vapor", "1 unidad", 200, 160, 4, 34, 0.2, "basico"],
    ["pure-patatas", "Pur\xE9 de patatas", "pure|pure de patatas|pure de patata", "1 raci\xF3n", 200, 180, 4, 28, 6, "basico"],
    ["mayonesa", "Mayonesa o alioli", "mayonesa|mahonesa", "1 cucharada", 15, 100, 0.2, 0.1, 11, "basico"],
    ["ketchup", "K\xE9tchup", "ketchup|catsup", "1 cucharada", 15, 17, 0.2, 4, 0, "basico"],
    ["tomate-frito", "Tomate frito", "tomate frito|salsa de tomate|sofrito", "2 cucharadas", 50, 40, 0.8, 6, 1.5, "basico"],
    ["queso-rallado", "Queso rallado", "queso rallado|parmesano rallado", "1 pu\xF1adito", 20, 80, 5, 0.5, 6.5, "basico"],
    ["nata", "Nata para cocinar", "nata|nata para cocinar|nata liquida|crema de leche", "2 cucharadas", 30, 60, 0.8, 1, 6, "basico"],
    ["proteina", "Prote\xEDna en polvo", "proteina|proteina en polvo|whey|batido de proteinas|cacito de proteina", "1 cacito", 30, 120, 24, 3, 1.5, "basico"],
    ["harina", "Harina de trigo", "harina|harina de trigo|pan rallado|maicena", "1 cucharada", 15, 52, 1.5, 11, 0.2, "basico"],
    ["cebolla", "Cebolla", "cebolla|cebollas|puerro|ajo", "1 unidad", 120, 45, 1.2, 9, 0.1, "verdura"],
    ["pimiento", "Pimiento", "pimiento|pimiento rojo|pimiento verde|berenjena cruda", "1 unidad", 150, 40, 1.5, 7, 0.4, "verdura"],
    ["pechuga-cruda", "Pechuga de pollo (en crudo)", "pechuga de pollo cruda|pollo crudo|pechugas de pollo", "100 g", 100, 110, 23, 0, 1.5, "basico"],
    ["carne-picada", "Carne picada mixta (en crudo)", "carne picada|picada mixta|picada de ternera|picada de cerdo", "100 g", 100, 230, 18, 0, 17, "basico"]
  ];
  var GENERIC = [
    ["g-carne", "Plato de carne", "carne|filete|cerdo|ternera|pollo|cordero|guiso|asado|chuleta|solomillo|res|conejo|pato|pavo", "1 plato", 250, 450, 35, 10, 28, "carne"],
    ["g-pescado", "Plato de pescado", "pescado|merluza|lubina|dorada|atun|salmon|bacalao|rape|marisco|gamba|calamar|pulpo", "1 plato", 200, 300, 30, 8, 16, "pescado"],
    ["g-pasta", "Plato de pasta", "pasta|macarron|espagueti|tallarin|fideo|ravioli|tortellini|nioqui|gnocchi|penne", "1 plato", 330, 550, 20, 75, 18, "pasta"],
    ["g-arroz", "Plato de arroz", "arroz|risotto|paella|rissoto", "1 plato", 330, 520, 20, 72, 16, "arroz"],
    ["g-legumbre", "Plato de legumbres", "lenteja|garbanzo|alubia|judia|frijol|haba|guisante", "1 plato", 330, 400, 20, 50, 12, "cuchara"],
    ["g-ensalada", "Ensalada", "ensalada|bowl|verde", "1 plato", 250, 250, 10, 15, 17, "verdura"],
    ["g-sopa", "Sopa o crema", "sopa|crema|caldo|pure|consome", "1 plato", 300, 180, 7, 18, 8, "cuchara"],
    ["g-verdura", "Plato de verduras", "verdura|calabacin|berenjena|alcachofa|esparrago|coliflor|col|repollo|setas|pimiento", "1 plato", 250, 150, 5, 14, 8, "verdura"],
    ["g-bocadillo", "Bocadillo", "bocadillo|bocata|sandwich|montado|panini|baguette|hamburguesa|mollete|tosta", "1 unidad", 200, 480, 22, 55, 18, "bocadillo"],
    ["g-postre", "Postre", "postre|tarta|pastel|dulce|helado|crema|mousse|bizcocho|galleta|bollo|pastelito", "1 raci\xF3n", 120, 320, 5, 40, 15, "postre"],
    ["g-fruta", "Fruta", "fruta|pieza", "1 pieza", 150, 80, 1, 19, 0.3, "fruta"],
    ["g-bebida", "Bebida", "bebida|refresco|zumo|batido|smoothie|licor|copa|chupito|cerveza|vino", "1 vaso", 250, 110, 1, 18, 0, "bebida"],
    ["g-frito", "Fritura o rebozado", "frito|frita|rebozado|empanado|tempura|crujiente", "1 raci\xF3n", 150, 380, 15, 25, 25, "tapa"],
    ["g-tapa", "Tapa variada", "tapa|pincho|pintxo|racion|aperitivo", "1 tapa", 100, 220, 9, 15, 14, "tapa"],
    ["g-plato", "Plato casero", "", "1 plato", 300, 450, 22, 40, 20, "plato"]
  ];
  function build(rows, extra = {}) {
    return rows.map(([id, name, syn, portion, grams, kcal, p, c, f, cat]) => ({
      id,
      name,
      syn: syn ? syn.split("|") : [],
      portion,
      grams,
      kcal,
      p,
      c,
      f,
      cat,
      ...extra
    }));
  }
  var FOODS = [...build(RAW, { core: true }), ...build([...EXTRA1, ...EXTRA2, ...EXTRA3, ...EXTRA4, ...EXTRA5, ...EXTRA6, ...EXTRA7])];
  var GENERIC_FOODS = build(GENERIC, { generic: true });

  // src/engine.js
  var STOP = /* @__PURE__ */ new Set([
    "de",
    "del",
    "la",
    "el",
    "los",
    "las",
    "al",
    "a",
    "en",
    "con",
    "para",
    "por",
    "mi",
    "me",
    "he",
    "hoy",
    "comido",
    "tomado",
    "bebido",
    "desayunado",
    "cenado",
    "almorzado",
    "merendado",
    "comi",
    "tome",
    "bebi",
    "cene",
    "desayune",
    "y",
    "e",
    "o",
    "que",
    "algo",
    "poco",
    "un",
    "una",
    "uno",
    "unos",
    "unas",
    "su",
    "sus",
    "lo",
    "le",
    "se",
    "tambien",
    "ademas",
    "luego",
    "despues",
    "ya",
    "casi",
    "mas",
    "muy",
    "sin",
    "nada"
  ]);
  var NUM_WORDS = {
    un: 1,
    uno: 1,
    una: 1,
    dos: 2,
    tres: 3,
    cuatro: 4,
    cinco: 5,
    seis: 6,
    siete: 7,
    ocho: 8,
    nueve: 9,
    diez: 10,
    once: 11,
    doce: 12,
    quince: 15,
    veinte: 20,
    medio: 0.5,
    media: 0.5,
    cuarto: 0.25,
    otro: 1,
    otra: 1
  };
  var VAGUE = /* @__PURE__ */ new Set(["unos", "unas", "algunos", "algunas", "varios", "varias"]);
  var UNITS = {
    g: { g: 1 },
    gr: { g: 1 },
    gramo: { g: 1 },
    gramos: { g: 1 },
    grs: { g: 1 },
    kg: { g: 1e3 },
    kilo: { g: 1e3 },
    kilos: { g: 1e3 },
    ml: { g: 1 },
    mililitros: { g: 1 },
    cl: { g: 10 },
    l: { g: 1e3 },
    litro: { g: 1e3 },
    litros: { g: 1e3 },
    cucharada: { g: 15 },
    cucharadas: { g: 15 },
    cucharadita: { g: 5 },
    cucharaditas: { g: 5 },
    onza: { g: 10 },
    onzas: { g: 10 },
    racion: { f: 1, rac: true },
    raciones: { f: 1, rac: true },
    plato: { f: 1 },
    platos: { f: 1 },
    platito: { f: 0.7 },
    vaso: { f: 1 },
    vasos: { f: 1 },
    taza: { f: 1 },
    tazas: { f: 1 },
    tazon: { f: 1.5 },
    copa: { f: 1 },
    copas: { f: 1 },
    lata: { f: 1 },
    latas: { f: 1 },
    botella: { f: 1 },
    pieza: { f: 1 },
    piezas: { f: 1 },
    unidad: { f: 1 },
    unidades: { f: 1 },
    trozo: { f: 1 },
    trozos: { f: 1 },
    porcion: { f: 1 },
    porciones: { f: 1 },
    bol: { f: 1 },
    cuenco: { f: 1 },
    bols: { f: 1 },
    rebanada: { f: 1 },
    rebanadas: { f: 1 },
    loncha: { f: 0.5 },
    lonchas: { f: 0.5 },
    filete: { f: 1 },
    filetes: { f: 1 },
    pincho: { f: 1 },
    pinchos: { f: 1 },
    tapa: { f: 0.5, rac: true },
    tapas: { f: 0.5, rac: true },
    punado: { f: 1 },
    punados: { f: 1 },
    bolsa: { f: 1 },
    bolsas: { f: 1 },
    tarrina: { f: 1 },
    cazuela: { f: 1 },
    bandeja: { f: 2 },
    fuente: { f: 2 },
    // coloquiales
    platazo: { f: 1.5 },
    platazos: { f: 1.5 },
    platillo: { f: 0.7 },
    trocito: { f: 0.6 },
    trocitos: { f: 0.6 },
    trozito: { f: 0.6 },
    cachito: { f: 0.6 },
    cachitos: { f: 0.6 },
    cacho: { f: 1 },
    cachos: { f: 1 },
    pizca: { g: 1 },
    pizcas: { g: 1 },
    culin: { f: 0.5 },
    culito: { f: 0.5 },
    chorrito: { g: 5 },
    chorritos: { g: 5 },
    chorreon: { g: 15 },
    bocado: { f: 0.25 },
    bocados: { f: 0.25 },
    mordisco: { f: 0.2 },
    mordiscos: { f: 0.2 },
    sorbo: { f: 0.1 },
    sorbos: { f: 0.1 },
    cazo: { f: 1 },
    cucharon: { f: 1 }
  };
  var SIZES = {
    pequeno: 0.7,
    pequena: 0.7,
    pequenos: 0.7,
    pequenas: 0.7,
    grandes: 1.4,
    generosos: 1.3,
    generosas: 1.3,
    chico: 0.7,
    chica: 0.7,
    mini: 0.5,
    pequenito: 0.6,
    pequenita: 0.6,
    grande: 1.4,
    gran: 1.4,
    enorme: 1.8,
    doble: 2,
    generoso: 1.3,
    generosa: 1.3,
    abundante: 1.3,
    mediano: 1,
    mediana: 1,
    normal: 1,
    buen: 1.3,
    buena: 1.3,
    buenos: 1.3,
    buenas: 1.3,
    bastante: 1.3,
    bastantes: 1.3,
    mucho: 1.5,
    mucha: 1.5,
    muchos: 1.5,
    muchas: 1.5,
    poco: 0.6,
    poca: 0.6,
    pocos: 0.6,
    pocas: 0.6,
    poquito: 0.5,
    poquita: 0.5,
    poquitos: 0.5,
    poquitas: 0.5,
    poquitin: 0.4,
    monton: 1.5,
    colmado: 1.6,
    hermoso: 1.3,
    hermosa: 1.3,
    contundente: 1.4,
    ligero: 0.8,
    ligera: 0.8
  };
  var RACION_UNITS = {
    croquetas: 6,
    "sushi-pieza": 12,
    rollito: 4,
    tacos: 3,
    "pincho-moruno": 2,
    "huevo-cocido": 2,
    "huevo-frito": 2,
    montadito: 2,
    tomate: 2
  };
  var WORDS = {
    habichuelas: "alubias",
    fesoles: "alubias",
    porotos: "alubias",
    durazno: "melocoton",
    duraznos: "melocotones",
    frutilla: "fresa",
    frutillas: "fresas",
    palta: "aguacate",
    paltas: "aguacates",
    choclo: "maiz",
    elote: "maiz",
    jitomate: "tomate",
    chicharos: "guisantes",
    arvejas: "guisantes",
    ejotes: "judias verdes",
    vainitas: "judias verdes",
    chauchas: "judias verdes",
    banana: "platano",
    bananas: "platanos",
    guineo: "platano",
    betabel: "remolacha",
    zapallo: "calabaza",
    ahuyama: "calabaza",
    sanduche: "sandwich",
    sanguche: "sandwich",
    sanwich: "sandwich",
    sandwitch: "sandwich",
    sanwiche: "sandwich",
    sandwiche: "sandwich",
    sandwichs: "sandwich",
    croasan: "croissant",
    cruasan: "croissant",
    cruasant: "croissant",
    croasant: "croissant",
    croisant: "croissant",
    croisan: "croissant",
    cruasanes: "croissants",
    yogurt: "yogur",
    yogourt: "yogur",
    yoghurt: "yogur",
    yogures: "yogures",
    amburguesa: "hamburguesa",
    hamburgesa: "hamburguesa",
    anburguesa: "hamburguesa",
    kebap: "kebab",
    espagueti: "espaguetis",
    espaguettis: "espaguetis",
    spaghetti: "espaguetis",
    spagetti: "espaguetis",
    expaguetis: "espaguetis",
    cubalibre: "cubata",
    cubalibres: "cubatas",
    cafelito: "cafe",
    cafelitos: "cafes",
    cervecita: "cerveza",
    cervecitas: "cervezas",
    bocadillito: "bocadillo",
    bocatita: "bocata",
    tortillita: "tortilla",
    panecillo: "pan",
    panecillos: "pan"
  };
  var PHRASES = [
    // verbos de comer y relleno de la frase
    [/\b(?:(?:me|nos|te)\s+)?(?:he|hemos|has|ha|han)\s+(?:zampado|metido|pegado|jalado|papeado|tragado|picado|picoteado|comido|tomado|bebido|desayunado|almorzado|merendado|cenado|puesto|echado|ventilado|cascado)\b/g, " "],
    [/\bme\s+(?:zampe|meti|pegue|jale|tome|comi|bebi|puse|eche|ventile|casque)\b/g, " "],
    [/\b(?:pique|picotee|almorce|merende|zampe)\b/g, " "],
    [/\bentre pecho y espalda\b/g, " "],
    [/\bal cuerpo\b/g, " "],
    [/\bpara (?:desayunar|comer|cenar|merendar|almorzar|picar|beber)\b/g, " | "],
    [/\bde (?:desayuno|comida|cena|merienda|almuerzo|postre|primero|segundo|aperitivo|picoteo|beber)\b/g, " | "],
    [/\b(?:esta manana|esta tarde|esta noche|a mediodia|al mediodia|a media manana|por la manana|por la tarde|por la noche|antes de dormir|despues de entrenar|despues del gimnasio)\b/g, " "],
    [/\b(?:creo que|mas o menos|aproximadamente|aprox|o asi|o por ahi|mas bien|pues nada|nada mas|vamos a ver|a ver)\b/g, " "],
    // cantidades
    [/\bdos docenas de\b/g, " 24 "],
    [/\bmedia docena de\b/g, " 6 "],
    [/\b(?:una )?docena de\b/g, " 12 "],
    [/\b(?:una|uno|un) y (?:media|medio)\b/g, " 1.5 "],
    [/\bdos y (?:media|medio)\b/g, " 2.5 "],
    [/\btres y (?:media|medio)\b/g, " 3.5 "],
    [/\b(?:una|uno|un) o dos\b/g, " 1.5 "],
    [/\bdos o tres\b/g, " 2.5 "],
    [/\btres o cuatro\b/g, " 3.5 "],
    [/\bcuatro o cinco\b/g, " 4.5 "],
    [/\bcinco o seis\b/g, " 5.5 "],
    [/\btres cuartos de\b/g, " 0.75 "],
    [/\bla mitad de(?: (?:un|una|la|el))?\b/g, " media "],
    [/\b(?:hasta arriba|a rebosar|hasta los topes)(?: de)?\b/g, " colmado "],
    [/\bun monton de\b/g, " un monton "],
    [/\b(?:unos|unas) cuant(?:os|as)\b/g, " unos "],
    // bebidas y cafés con nombre propio
    [/\b(?:whisky|ron|vodka|ginebra|gin|brandy) (?:con|y) (?:cola|coca cola|cocacola|limon|naranja)\b/g, " cubata "],
    [/\bron cola\b/g, " cubata "],
    [/\bcuba libre\b/g, " cubata "],
    [/\buna nube\b/g, " un cafe con leche "],
    [/\b(?:un|una) sombra\b/g, " un cafe con leche "],
    [/\bun mitad\b/g, " un cafe con leche "],
    [/\b(?:un mediano|una mediana)\b(?!\s+(?:de|pizza))/g, " un tercio "],
    [/\buna coca\b(?!\s+(?:de|cola|colas|zero|light))/g, " una cola "],
    [/\bhabichuelas verdes\b/g, " judias verdes "]
  ];
  var VOCAB = null;
  function vocab() {
    if (VOCAB) return VOCAB;
    VOCAB = /* @__PURE__ */ new Set([...Object.keys(UNITS), ...Object.keys(SIZES), ...Object.keys(NUM_WORDS), ...STOP]);
    for (const f of FOODS) for (const t of [f.name, ...f.syn || []]) for (const w of normalize(t).split(" ")) VOCAB.add(w);
    return VOCAB;
  }
  var SOLO = null;
  var MULTI = null;
  function soloWords() {
    if (SOLO) return SOLO;
    SOLO = /* @__PURE__ */ new Set();
    MULTI = /* @__PURE__ */ new Map();
    for (const f of FOODS) for (const t of [f.name, ...f.syn || []]) {
      const n = normalize(t);
      const ws = n.split(" ");
      if (ws.length === 1) SOLO.add(n);
      else for (const w of ws) {
        if (!MULTI.has(w)) MULTI.set(w, []);
        MULTI.get(w).push(n);
      }
    }
    return SOLO;
  }
  function undiminish(w, text = "") {
    if (w.length < 5 || !/(?:it|ill)[oa]s?$/.test(w)) return w;
    const V = vocab();
    if (soloWords().has(w) || (MULTI.get(w) || []).some((ph) => text.includes(` ${ph} `))) return w;
    if (V.has(w) && !MULTI.has(w)) return w;
    const cands = [
      w.replace(/it([oa])(s?)$/, "$1$2"),
      w.replace(/ecit([oa])(s?)$/, "z$1$2"),
      w.replace(/cit[oa](s?)$/, "$1"),
      w.replace(/ecit[oa](s?)$/, "e$1"),
      w.replace(/qu?it([oa])(s?)$/, "c$1$2"),
      w.replace(/guit([oa])(s?)$/, "g$1$2"),
      w.replace(/ill([oa])(s?)$/, "$1$2")
    ];
    for (const c of cands) if (c !== w && V.has(c)) return c;
    for (const c of cands) if (c !== w && c.endsWith("s") && V.has(c.slice(0, -1))) return c.slice(0, -1);
    return w;
  }
  function colloquial(norm) {
    let t = ` ${norm} `;
    for (const [re, rep] of PHRASES) t = t.replace(re, rep);
    const padded = ` ${t.trim()} `;
    t = t.split(" ").map((w) => WORDS[w] || undiminish(w, padded)).join(" ");
    return t.replace(/\s+/g, " ").trim();
  }
  var SEPARATORS = /\s*(?:\||(?<!\d)\.|\.(?!\d)|\by\b|\be\b|\bmas\b|\bademas\b|\btambien\b|\bluego\b|\bdespues\b|\bacompanado de\b)\s*/g;
  function normalize(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ñ/g, "n").replace(/(\d)([a-z])/g, "$1 $2").replace(/(\d),(\d)/g, "$1.$2").replace(/[^a-z0-9.|\s]/g, " ").replace(/\s+/g, " ").trim();
  }
  function stem(w) {
    if (w.length > 5 && /[rlndzj]es$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && w.endsWith("s")) return w.slice(0, -1);
    return w;
  }
  function tokens(s) {
    return normalize(s).split(" ").filter((w) => w && !STOP.has(w)).map(stem);
  }
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    const prev = new Array(b.length + 1);
    for (let j = 0; j <= b.length; j++) prev[j] = j;
    for (let i = 1; i <= a.length; i++) {
      let diag = prev[0];
      prev[0] = i;
      let rowMin = prev[0];
      for (let j = 1; j <= b.length; j++) {
        const tmp = prev[j];
        prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
        diag = tmp;
        if (prev[j] < rowMin) rowMin = prev[j];
      }
      if (rowMin > max) return max + 1;
    }
    return prev[b.length];
  }
  var phonCache = /* @__PURE__ */ new Map();
  function phon(w) {
    let k = phonCache.get(w);
    if (k) return k;
    k = w.replace(/qu/g, "k").replace(/c([eiy])/g, "s$1").replace(/c/g, "k").replace(/z/g, "s").replace(/v/g, "b").replace(/ll/g, "y").replace(/h/g, "").replace(/x/g, "ks").replace(/(.)\1+/g, "$1");
    phonCache.set(w, k);
    return k;
  }
  function wordMatch(q, t, prefix) {
    if (q === t) return 1;
    if (prefix && q.length >= 3 && t.startsWith(q)) return 0.85;
    const pq = phon(q), pt = phon(t);
    if (pq === pt) return 0.9;
    const max = pt.length >= 8 ? 2 : pt.length >= 5 ? 1 : 0;
    if (max && lev(pq, pt, max) <= max) return 0.75;
    return 0;
  }
  function prepare(food) {
    if (food._phrases) return food;
    const phrases = [food.name, ...food.syn || []].filter(Boolean).map((p) => ({ raw: normalize(p), toks: tokens(p) })).filter((p) => p.toks.length);
    Object.defineProperty(food, "_phrases", { value: phrases, enumerable: false });
    return food;
  }
  function scoreFood(food, qToks, qNorm, prefix) {
    prepare(food);
    let best = 0;
    const union = /* @__PURE__ */ new Set();
    for (const ph of food._phrases) {
      let matched = 0;
      const used = /* @__PURE__ */ new Set();
      for (const t of ph.toks) {
        let m = 0, mi = -1;
        qToks.forEach((q, i) => {
          if (used.has(i)) return;
          const v = wordMatch(q, t, prefix);
          if (v > m) {
            m = v;
            mi = i;
          }
        });
        if (mi >= 0) {
          used.add(mi);
          matched += m;
        }
      }
      if (!matched) continue;
      used.forEach((i) => union.add(i));
      const covP = matched / ph.toks.length;
      const covQ = matched / qToks.length;
      if (!prefix && covP < 0.5) continue;
      let s = covQ * 3 + covP * 2 + matched * 0.3;
      if (used.has(0)) s += 0.6;
      if (ph.raw === qNorm) s += 2;
      else if (qNorm.includes(ph.raw) && ph.raw.length > 3) s += 0.5;
      if (s > best) best = s;
    }
    return best ? { s: best, u: union.size / qToks.length } : null;
  }
  var RECIPE_CATS = /* @__PURE__ */ new Set(["basico", "verdura", "embutido", "lacteo", "huevo", "fruta", "pan"]);
  function rank(text, pool, prefix = false, recipe = false) {
    const qNorm = normalize(text);
    const qToks = tokens(text);
    if (!qToks.length) return [];
    const out = [];
    for (const f of pool) {
      const r = scoreFood(f, qToks, qNorm, prefix);
      if (r) out.push({ food: f, score: r.s + (f.custom ? 0.3 : 0) + (prefix && f.core ? 0.4 : 0) + (recipe && RECIPE_CATS.has(f.cat) ? 1.5 : 0), cov: r.u });
    }
    out.sort((a, b) => b.score - a.score);
    return out;
  }
  function estimate(text) {
    const toks = tokens(text);
    for (const g of GENERIC_FOODS) {
      if (!g.syn.length) continue;
      if (g.syn.some((k) => toks.some((t) => t.startsWith(stem(k)) || stem(k).startsWith(t) && t.length > 3))) return g;
    }
    return GENERIC_FOODS.find((g) => g.id === "g-plato");
  }
  function capitalize(s) {
    return s ? s[0].toUpperCase() + s.slice(1) : s;
  }
  function readQuantity(segment) {
    const words = normalize(segment).split(" ").filter(Boolean);
    let qty = null, unit = null, size = 1, vague = false;
    const rest = [];
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (/^\d+(\.\d+)?$/.test(w) && (rest.length === 0 || words[i + 1] in UNITS)) {
        qty = (qty ? qty : 0) + parseFloat(w);
        continue;
      }
      if (w === "par" && (words[i + 1] === "de" || i === words.length - 1)) {
        qty = 2;
        continue;
      }
      if (w in NUM_WORDS && rest.length === 0) {
        const v = NUM_WORDS[w];
        if ((w === "medio" || w === "media") && qty) qty += 0.5;
        else qty = qty && v < 1 ? qty * v : v;
        if (words[i + 1] === "y" && (words[i + 2] === "medio" || words[i + 2] === "media")) {
          qty += 0.5;
          i += 2;
        }
        continue;
      }
      if (VAGUE.has(w) && rest.length === 0) {
        vague = true;
        continue;
      }
      const nxt = words[i + 1];
      if (w in UNITS && !unit && (nxt ? nxt !== "con" : qty != null) && (rest.length === 0 || qty != null)) {
        unit = { name: w, ...UNITS[w] };
        if (words[i + 1] === "de" || words[i + 1] === "del") i++;
        continue;
      }
      if (w in SIZES) {
        size *= SIZES[w];
        continue;
      }
      rest.push(w);
    }
    return { qty, unit, size, vague, text: rest.join(" ").trim() };
  }
  var ACCENTS = { punado: "pu\xF1ado", punados: "pu\xF1ados", racion: "raci\xF3n", raciones: "raciones", porcion: "porci\xF3n", porciones: "porciones", tazon: "taz\xF3n", bols: "boles" };
  var accent = (w) => w.split(" ").map((x) => ACCENTS[x] || x).join(" ");
  function gramsLabel(q) {
    if (!q.unit) return null;
    const qty = q.qty == null ? 1 : q.qty;
    const unitWord = q.unit.name.replace(/^(\w+?)s?$/, (m, b) => qty === 1 ? b : m);
    const singular = q.unit.name.replace(/(?<=[a-z]{3})(e?s)$/, "");
    const plural = qty <= 1 ? singular : /s$/.test(q.unit.name) ? q.unit.name : `${unitWord}${/[aeiou]$/.test(unitWord) ? "s" : "es"}`;
    if (q.unit.g) {
      const n = Math.round(qty * q.unit.g * q.size);
      const out = (txt) => accent(txt);
      const isMl = /^(ml|mililitros|cl|l|litro|litros)$/.test(q.unit.name);
      const metric = `${n} ${isMl ? "ml" : "g"}`;
      if (/^(g|gr|grs|gramo|gramos|ml|mililitros|kg|kilo|kilos|cl|l|litro|litros)$/.test(q.unit.name)) return metric;
      return out(`${fmtNum(qty)} ${plural} \xB7 ${metric}`);
    }
    if (q.qty == null) return null;
    return accent(`${fmtNum(qty)} ${plural}`) + `${q.size !== 1 ? q.size > 1 ? qty > 1 ? " grandes" : " grande" : qty > 1 ? " peque\xF1os" : " peque\xF1o" : ""}`;
  }
  function computeMult(food, q) {
    let qty = q.qty;
    if (qty == null) qty = q.vague ? food.grams <= 60 && /unidad|pieza/.test(food.portion) ? 3 : 1 : 1;
    let mult;
    if (q.unit && q.unit.g) mult = qty * q.unit.g / food.grams;
    else if (q.unit && q.unit.rac && RACION_UNITS[food.id]) mult = qty * q.unit.f * RACION_UNITS[food.id];
    else if (q.unit && /^(plato|platos|racion|raciones|tapa|tapas)$/.test(q.unit.name) && /embutido|lacteo/.test(food.cat) && food.grams <= 60) {
      mult = qty * (/^tapa/.test(q.unit.name) ? 50 : 100) / food.grams;
    } else mult = qty * (q.unit ? q.unit.f : 1);
    if (!q.unit && q.qty != null) {
      const pm = /^(\d+)\s+(\S+)/.exec(food.portion);
      const inParens = /\((\d+)\)/.exec(food.portion);
      const noun = stem(normalize(q.text).split(" ")[0] || "");
      if (inParens && +inParens[1] > 1) mult = qty / +inParens[1];
      else if (pm && +pm[1] > 1) {
        const pw = stem(normalize(pm[2]));
        if (pw === noun || wordMatch(noun, pw) >= 0.75 || /^unidad/.test(pw)) mult = qty / +pm[1];
      }
    }
    mult *= q.size;
    if (!(mult > 0)) mult = 1;
    return Math.max(0.01, Math.round(Math.min(mult, 40) * 100) / 100);
  }
  function pluralWord(w) {
    if (/s$/.test(w)) return w;
    if (/[aeiouáéíóú]$/i.test(w)) return `${w}s`;
    if (/ón$/.test(w)) return w.replace(/ón$/, "ones");
    if (/z$/.test(w)) return w.replace(/z$/, "ces");
    return `${w}es`;
  }
  function singularWord(w) {
    if (/ones$/.test(w)) return w.replace(/ones$/, "\xF3n");
    if (/ces$/.test(w)) return w.replace(/ces$/, "z");
    if (/[^aeiou]es$/.test(w) && !/(tes|des|bres)$/.test(w)) return w.replace(/es$/, "");
    return w.replace(/s$/, "");
  }
  function qtyLabel(food, mult) {
    const portion = String(food?.portion || "1 raci\xF3n");
    if (Math.abs(mult - 1) < 0.01) return portion;
    const m = /^(\d+(?:[.,]\d+)?)\s*(.*)$/.exec(portion);
    if (m && /^(g|ml)(\s|$)/.test(m[2])) return `${Math.round(parseFloat(m[1]) * mult)} ${m[2]}`;
    const unitText = m ? m[2] : portion;
    const n = m ? parseFloat(m[1]) * mult : mult;
    const [first, ...rest] = unitText.split(" ");
    const word = n > 1 ? pluralWord(first) : singularWord(first);
    return [fmtNum(n), word, ...rest].join(" ");
  }
  function fmtNum(n) {
    if (!Number.isFinite(+n)) return "0";
    const r = Math.round(n * 100) / 100;
    if (Math.abs(r - 0.5) < 0.01) return "\xBD";
    if (Math.abs(r - 0.25) < 0.01) return "\xBC";
    if (Math.abs(r - 0.75) < 0.01) return "\xBE";
    if (Math.abs(r - Math.round(r) - 0.5) < 0.01) return `${Math.floor(r)}\xBD`;
    return String(r).replace(".", ",");
  }
  function describe(food, mult) {
    return qtyLabel(food, mult);
  }
  function nutrients(food, mult) {
    return {
      kcal: Math.round(food.kcal * mult),
      p: Math.round(food.p * mult * 10) / 10,
      c: Math.round(food.c * mult * 10) / 10,
      f: Math.round(food.f * mult * 10) / 10
    };
  }
  var GLUE = /* @__PURE__ */ new Set(["de", "del", "a", "al", "en", "la", "el", "las", "los", "con", "y", "sin", "para"]);
  function resolveSegment(seg, ctx2, depth = 0) {
    let q = readQuantity(seg);
    if ((!q.text || !tokens(q.text).length) && q.unit && !q.unit.g) q = { ...q, text: q.unit.name, unit: null };
    if (!q.text || !tokens(q.text).length) return { onlyQty: q };
    if (q.unit && !q.unit.g) {
      const whole = `${q.unit.name} de ${q.text}`;
      const top = rank(whole, ctx2.pool)[0];
      if (top && top.score >= 7) q = { ...q, text: whole, unit: null };
    } else if (q.unit && q.unit.g && q.unit.name) {
      const whole = `${q.unit.name} de ${q.text}`;
      const top = rank(whole, ctx2.pool)[0];
      if (top && top.score >= 7 && top.food.id !== rank(q.text, ctx2.pool)[0]?.food.id) q = { ...q, text: whole };
    }
    {
      const ws = normalize(seg).split(" ").filter(Boolean);
      let lead = 1;
      if (/^(un|una|unos|unas|el|la|los|las)$/.test(ws[0])) ws.shift();
      else if (ws[0] in NUM_WORDS && NUM_WORDS[ws[0]] >= 1 && /^(cuartos|medios|medias)$/.test(ws[1])) lead = NUM_WORDS[ws.shift()];
      const frac = ws[0];
      if (/^(cuarto|cuartos|medio|medios|media|medias)$/.test(frac || "") && ws.length > 1) {
        const whole = ws.join(" ").replace(/^(cuarto|medio|media)s /, "$1 ");
        const top = rank(whole, ctx2.pool)[0];
        const fr = frac.replace(/s$/, "");
        if (top && top.score >= 7 && (top.food.syn || []).some((x) => normalize(x).startsWith(`${fr} `))) q = { ...q, text: whole, qty: lead, unit: null };
      }
      const full2 = ws.join(" ");
      if (lead === 1 && full2 !== normalize(q.text) && ctx2.pool.some((f) => (f.syn || []).some((x) => normalize(x) === full2))) q = { ...q, text: full2, qty: q.qty ?? null, unit: null, size: 1 };
    }
    const pool = ctx2.pool;
    const key = normalize(q.text);
    const learnedId = ctx2.learned && ctx2.learned[key];
    let ranked = rank(q.text, pool, false, !!ctx2.recipe);
    if (learnedId) {
      const lf = pool.find((f) => f.id === learnedId);
      if (lf) ranked = [{ food: lf, score: 99, cov: 1 }, ...ranked.filter((r) => r.food.id !== learnedId)];
    }
    const full = ranked.find((r) => r.cov >= 0.99 && r.score >= 3.5);
    if (full && ranked[0] && ranked[0].cov < 0.99 && !learnedId) ranked = [full, ...ranked.filter((r) => r !== full)];
    const best = ranked[0];
    const qToks = tokens(q.text);
    const strong = best && best.cov >= 0.9 && (best.score >= 4.2 || qToks.length <= 1 && best.score >= 3);
    if (!strong && depth < 2 && !(best && best.cov >= 0.99)) {
      const ws = normalize(q.text).split(" ").filter(Boolean);
      for (let k = ws.length - 1; k >= 1 && ws.length <= 8; k--) {
        if (GLUE.has(ws[k - 1]) || GLUE.has(ws[k])) continue;
        const a = resolveSegment(ws.slice(0, k).join(" "), ctx2, depth + 1);
        if (!a.food || a.estimated || !(a.cv >= 0.9 && a.sc >= 4.2) || k < 2) continue;
        const b = resolveSegment(ws.slice(k).join(" "), ctx2, depth + 1);
        const flat = [a, ...b.multi || [b]];
        if (flat.every((x) => x.food && !x.estimated)) {
          if (q.qty != null || q.unit) flat[0] = { ...flat[0], mult: computeMult(flat[0].food, q), q, gramsLabel: gramsLabel(q) };
          return { multi: flat };
        }
      }
    }
    if (!strong && depth < 2 && / con /.test(` ${normalize(seg)} `)) {
      const parts = normalize(seg).split(/\s+con\s+/).filter(Boolean);
      for (let k = parts.length - 1; k >= 1; k--) {
        const left = parts.slice(0, k).join(" con ");
        const right = parts.slice(k).join(" con ");
        const a = resolveSegment(left, ctx2, depth + 1);
        const b = resolveSegment(right, ctx2, depth + 1);
        const flat = [...a.multi || [a], ...b.multi || [b]];
        if (flat.every((x) => x.food && !x.estimated)) return { multi: flat };
      }
    }
    if (!strong && depth < 2) {
      const ws = normalize(q.text).split(" ").filter(Boolean);
      if (ws.length >= 2 && ws.length <= 6 && (!best || best.cov < 0.8)) {
        for (let k = 1; k < ws.length; k++) {
          if (GLUE.has(ws[k - 1]) || GLUE.has(ws[k])) continue;
          const a = resolveSegment(ws.slice(0, k).join(" "), ctx2, depth + 1);
          const b = resolveSegment(ws.slice(k).join(" "), ctx2, depth + 1);
          const flat = [...a.multi || [a], ...b.multi || [b]];
          if (flat.every((x) => x.food && !x.estimated && x.sc >= 6)) {
            if (q.qty != null || q.unit) flat[0] = { ...flat[0], mult: computeMult(flat[0].food, q), q, gramsLabel: gramsLabel(q) };
            return { multi: flat };
          }
        }
      }
    }
    if (best && best.score >= 2.6) {
      const alts = ranked.slice(1).filter((r) => r.score >= 3.6 && r.food.id !== best.food.id).slice(0, 4).map((r) => r.food);
      return { text: seg.trim(), key, food: best.food, mult: computeMult(best.food, q), alts, estimated: false, q, gramsLabel: gramsLabel(q), sc: best.score, cv: best.cov };
    }
    const g = estimate(q.text);
    const food = { ...g, id: `${g.id}`, name: capitalize(q.text), estimatedFrom: g.name };
    return {
      text: seg.trim(),
      key,
      food,
      mult: computeMult(food, q),
      estimated: true,
      q,
      alts: ranked.slice(0, 4).map((r) => r.food)
    };
  }
  var yCache = null;
  function yPhrases(pool) {
    if (yCache && yCache.n === pool.length) return yCache.list;
    const list = [];
    for (const f of pool) for (const p of [f.name, ...f.syn || []]) {
      const n = normalize(p);
      if (/ y /.test(n)) list.push(n);
    }
    list.sort((a, b) => b.length - a.length);
    yCache = { n: pool.length, list };
    return list;
  }
  function parseMeal(text, ctx2 = {}) {
    const pool = [...ctx2.custom || [], ...FOODS];
    const c = { ...ctx2, pool };
    const norm = colloquial(normalize(String(text || "").replace(/[,;+\n]+/g, " | ")));
    if (!norm.replace(/\|/g, "").trim()) return [];
    let prot = ` ${norm} `;
    for (const ph of yPhrases(pool)) if (prot.includes(` ${ph} `)) prot = prot.split(` ${ph} `).join(` ${ph.replace(/ y /g, " __y__ ")} `);
    const segs = prot.trim().replace(/\s+con\s+(?=(\d|un |una |unos |unas |dos |tres |cuatro |cinco |seis |media |medio |un par ))/g, " | ").split(SEPARATORS).map((s) => s.replace(/__y__/g, "y").trim()).filter(Boolean);
    const items = [];
    for (const seg of segs) {
      const r = resolveSegment(seg, c);
      if (r.onlyQty) {
        const last = items[items.length - 1];
        if (last && r.onlyQty.qty && r.onlyQty.qty <= 1 && !r.onlyQty.unit) {
          last.mult = Math.min(40, Math.round((last.mult + r.onlyQty.qty * (last.mult >= 1 ? 1 : last.mult)) * 100) / 100);
          last.gramsLabel = null;
        }
        continue;
      }
      if (r.multi) items.push(...r.multi);
      else items.push(r);
    }
    const merged = items.filter((it, i) => {
      const prev = items[i - 1];
      if (!prev || it.q?.qty != null || it.q?.unit) return true;
      const pn = normalize(prev.food.name);
      return !(it.text && pn.includes(normalize(it.text)) && pn.split(" ").length > normalize(it.text).split(" ").length);
    });
    return merged.map((it) => ({ ...it, label: it.gramsLabel || describe(it.food, it.mult), ...nutrients(it.food, it.mult) }));
  }
  function search(query, ctx2 = {}, limit = 25) {
    const pool = [...ctx2.custom || [], ...FOODS];
    if (!normalize(query)) return [];
    const nq = normalize(query);
    const padded = ` ${nq} `;
    const mapped = nq.split(" ").map((w) => WORDS[w] || undiminish(w, padded)).join(" ");
    const mappedHits = mapped !== nq ? rank(mapped, pool, false).slice(0, 5) : [];
    const best = /* @__PURE__ */ new Map();
    for (const r of [...rank(query, pool, false), ...rank(query, pool, true)]) {
      const cur = best.get(r.food.id);
      if (!cur || r.score > cur.score) best.set(r.food.id, r);
    }
    const merged = [...best.values()].sort((a, b) => b.score - a.score);
    const seen2 = /* @__PURE__ */ new Set();
    const out = [];
    for (const r of [...mappedHits, ...merged]) {
      if (seen2.has(r.food.id)) continue;
      seen2.add(r.food.id);
      out.push(r.food);
      if (out.length >= limit) break;
    }
    if (!out.length) {
      const g = estimate(query);
      out.push({ ...g, name: capitalize(normalize(query)), estimatedFrom: g.name, estimated: true });
    }
    return out;
  }
  function allFoods(ctx2 = {}) {
    return [...ctx2.custom || [], ...FOODS];
  }
  function foodById(id, ctx2 = {}) {
    return allFoods(ctx2).find((f) => f.id === id) || GENERIC_FOODS.find((f) => f.id === id);
  }
  function parseRecipe(text, servings, ctx2 = {}) {
    const lines = String(text).split(/\n|;/).map((l) => l.trim()).filter(Boolean);
    const items = [];
    for (const l of lines) items.push(...parseMeal(l.replace(/,/g, " "), { ...ctx2, recipe: true }));
    const tot = items.reduce((a, it) => ({ kcal: a.kcal + it.kcal, p: a.p + it.p, c: a.c + it.c, f: a.f + it.f }), { kcal: 0, p: 0, c: 0, f: 0 });
    const n = Math.max(1, servings || 1);
    return {
      items,
      total: tot,
      perServing: { kcal: Math.round(tot.kcal / n), p: Math.round(tot.p / n * 10) / 10, c: Math.round(tot.c / n * 10) / 10, f: Math.round(tot.f / n * 10) / 10 }
    };
  }
  function parseDish(text, ctx2 = {}) {
    const pool = [...ctx2.custom || [], ...FOODS];
    const r = resolveSegment(normalize(text), { ...ctx2, pool });
    if (r.onlyQty) return null;
    if (r.multi) {
      const sum = r.multi.reduce((a, it) => {
        const n = nutrients(it.food, it.mult);
        return { kcal: a.kcal + n.kcal, p: a.p + n.p, c: a.c + n.c, f: a.f + n.f };
      }, { kcal: 0, p: 0, c: 0, f: 0 });
      const food = {
        id: `combo-${normalize(text).replace(/ /g, "-")}`,
        name: capitalize(text.trim()),
        syn: [],
        portion: "1 plato",
        grams: 300,
        kcal: sum.kcal,
        p: sum.p,
        c: sum.c,
        f: sum.f,
        cat: "plato",
        combo: r.multi.map((m) => m.food.name).join(" + ")
      };
      return { text, food, mult: 1, alts: [], estimated: false, label: food.portion, ...nutrients(food, 1) };
    }
    return { ...r, label: describe(r.food, r.mult), ...nutrients(r.food, r.mult) };
  }
  function parseMenu(text, ctx2 = {}) {
    return String(text).split("\n").map((l) => l.replace(/\d+([.,]\d+)?\s*(€|eur|euros)?/gi, " ").replace(/[.·…_-]{2,}/g, " ").replace(/\s+/g, " ").trim()).filter((l) => l.length > 2 && /[a-záéíóúñ]/i.test(l)).map((line) => {
      const it = parseDish(line, ctx2);
      return it ? { line, ...it } : null;
    }).filter(Boolean);
  }

  // src/store.js
  var KEY = "comidas.v1";
  var DEFAULT = {
    onboarded: false,
    profile: null,
    entries: [],
    weights: [],
    custom: [],
    learned: {},
    settings: { reminders: false },
    premium: { active: false, trialStart: null, plan: null },
    achievements: {},
    water: {},
    // { 'AAAA-MM-DD': ml }
    exercise: [],
    // [{ id, date, activity, name, minutes, kcal, src }]
    favorites: [],
    // [{ id, name, meal, items: [{ food, mult, label }] }]
    health: { on: false, steps: {}, last: 0 },
    feast: {}
    // { 'AAAA-MM-DD': true } días de fiesta
  };
  var MEALS = [
    { id: "desayuno", name: "Desayuno", icon: "\u2615" },
    { id: "almuerzo", name: "Media ma\xF1ana", icon: "\u{1F96A}" },
    { id: "comida", name: "Comida", icon: "\u{1F37D}\uFE0F" },
    { id: "merienda", name: "Merienda", icon: "\u{1F34E}" },
    { id: "cena", name: "Cena", icon: "\u{1F319}" }
  ];
  var DEFAULT_TIMES = { desayuno: 8 * 60 + 30, almuerzo: 11 * 60 + 30, comida: 14 * 60 + 30, merienda: 18 * 60, cena: 21 * 60 + 15 };
  var state = load();
  var listeners = /* @__PURE__ */ new Set();
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return { ...structuredClone(DEFAULT), ...JSON.parse(raw) };
    } catch (e) {
    }
    return structuredClone(DEFAULT);
  }
  function save() {
    let json = "";
    try {
      json = JSON.stringify(state);
      localStorage.setItem(KEY, json);
    } catch (e) {
      console.warn("No se pudo guardar", e);
    }
    if (json) mirror(json);
    listeners.forEach((fn) => fn(state));
  }
  var mirrorTimer = null;
  var mirrorFn = null;
  function setMirror(fn) {
    mirrorFn = fn;
  }
  function mirror(json) {
    if (!mirrorFn) return;
    clearTimeout(mirrorTimer);
    mirrorTimer = setTimeout(() => {
      try {
        mirrorFn(json);
      } catch {
      }
    }, 800);
  }
  function hasLocalData() {
    try {
      return !!localStorage.getItem(KEY);
    } catch {
      return false;
    }
  }
  function restoreFromJson(json) {
    try {
      const data = JSON.parse(json);
      if (data && data.onboarded) {
        state = { ...structuredClone(DEFAULT), ...data };
        save();
        return true;
      }
    } catch {
    }
    return false;
  }
  function waterTarget() {
    if (state.settings?.waterGoal) return state.settings.waterGoal;
    const kg = state.profile?.weight || 70;
    return Math.max(1500, Math.min(3500, Math.round(kg * 35 / 250) * 250));
  }
  function waterFor(date) {
    return state.water?.[date] || 0;
  }
  function setWater(date, ml) {
    if (!state.water) state.water = {};
    state.water[date] = Math.max(0, Math.round(ml));
    save();
  }
  function exerciseFor(date) {
    return (state.exercise || []).filter((x) => x.date === date);
  }
  function addExercise(list, date) {
    if (!state.exercise) state.exercise = [];
    for (const x of list) state.exercise.push({ id: uid(), date, activity: x.activity, name: x.name, minutes: x.minutes, kcal: x.kcal, src: x.src || "manual" });
    save();
  }
  function stepsFor(date) {
    return state.health?.on ? state.health.steps?.[date] || 0 : 0;
  }
  function dayBudget(date, stepsKcalFn) {
    const base = state.profile?.target?.kcal || 0;
    const share = state.settings?.exShare ?? 1;
    const ex = exerciseFor(date).reduce((a, x) => a + (x.kcal || 0), 0);
    const steps = stepsFor(date);
    const stepK = steps && stepsKcalFn ? stepsKcalFn(steps) : 0;
    const extra = Math.round((ex + stepK) * share);
    return { base, ex, steps, stepK, share, extra, budget: base + extra };
  }
  function getState() {
    return state;
  }
  function onChange(fn) {
    listeners.add(fn);
  }
  function replaceState(next) {
    state = { ...structuredClone(DEFAULT), ...next };
    save();
  }
  function resetAll() {
    state = structuredClone(DEFAULT);
    save();
  }
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
  function todayStr(d = /* @__PURE__ */ new Date()) {
    const z = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
  }
  function addDays(dateStr, n) {
    const [y, m, d] = dateStr.split("-").map(Number);
    const dt = new Date(y, m - 1, d + n);
    return todayStr(dt);
  }
  function dateObj(dateStr) {
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, m - 1, d);
  }
  function mealForTime(date = /* @__PURE__ */ new Date()) {
    const m = date.getHours() * 60 + date.getMinutes();
    if (m < 11 * 60) return "desayuno";
    if (m < 13 * 60) return "almuerzo";
    if (m < 17 * 60) return "comida";
    if (m < 20 * 60 + 15) return "merienda";
    return "cena";
  }
  var ACTIVITY = [
    { id: "sedentario", name: "Poco activo", desc: "Trabajo sentado, casi sin ejercicio", f: 1.2 },
    { id: "ligero", name: "Algo activo", desc: "Camino a diario o ejercicio 1\u20133 d\xEDas", f: 1.375 },
    { id: "moderado", name: "Activo", desc: "Ejercicio 3\u20135 d\xEDas por semana", f: 1.55 },
    { id: "alto", name: "Muy activo", desc: "Trabajo f\xEDsico o deporte casi a diario", f: 1.725 }
  ];
  function profileSafeMin() {
    const p = state.profile || {};
    return p.sex === "h" ? 1500 : 1200;
  }
  function computeTarget(p) {
    const w = +p.weight, h = +p.height, a = +p.age;
    const bmr = 10 * w + 6.25 * h - 5 * a + (p.sex === "h" ? 5 : -161);
    const act = ACTIVITY.find((x) => x.id === p.activity) || ACTIVITY[0];
    const tdee = bmr * act.f;
    const bmi = w / (h / 100) ** 2;
    const notes = [];
    let goal = p.goal;
    if (a < 18 && goal !== "keep") {
      goal = "keep";
      notes.push("Por debajo de 18 a\xF1os no proponemos dietas para perder o ganar peso: el objetivo es mantener y comer variado. Si te preocupa tu peso, cons\xFAltalo con tu m\xE9dico.");
    }
    if (goal === "lose" && bmi < 18.5) {
      goal = "keep";
      notes.push("Con tu peso actual no te proponemos perder peso. Te dejamos un objetivo para mantenerlo.");
    }
    let kcal = tdee;
    if (goal === "lose") kcal = tdee - Math.min(+p.pace || 0.5, 0.75) * 7700 / 7;
    if (goal === "gain") kcal = tdee + (+p.pace >= 0.75 ? 500 : +p.pace >= 0.5 ? 400 : 250);
    const floor = Math.max(bmr, p.sex === "h" ? 1500 : 1200);
    if (kcal < floor) {
      kcal = floor;
      if (goal === "lose") notes.push("Hemos ajustado el objetivo para que no baje de un m\xEDnimo saludable. Perder\xE1s peso algo m\xE1s despacio, pero de forma m\xE1s segura.");
    }
    kcal = Math.round(kcal / 10) * 10;
    const st = p.strength || "no";
    let protPerKg = goal === "lose" ? 1.6 : goal === "gain" ? 1.6 : 1.2;
    if (st === "si") protPerKg = goal === "lose" ? 2 : 1.8;
    if (st === "masa") protPerKg = goal === "keep" ? 1.8 : 2;
    const prot = Math.round(Math.min(protPerKg * w, 2.2 * w, kcal * (st === "no" ? 0.35 : 0.4) / 4));
    const fat = Math.round(kcal * 0.3 / 9);
    const carbs = Math.max(0, Math.round((kcal - prot * 4 - fat * 9) / 4));
    return { kcal, p: prot, c: carbs, f: fat, bmr: Math.round(bmr), tdee: Math.round(tdee), bmi: Math.round(bmi * 10) / 10, goal, notes };
  }
  function entriesFor(date) {
    return state.entries.filter((e) => e.date === date);
  }
  function totals(list) {
    return list.reduce((a, e) => ({ kcal: a.kcal + e.kcal, p: a.p + e.p, c: a.c + e.c, f: a.f + e.f }), { kcal: 0, p: 0, c: 0, f: 0 });
  }
  function habitSuggestions(meal, date, limit = 5) {
    const from = addDays(date, -30);
    const counts = /* @__PURE__ */ new Map();
    for (const e of state.entries) {
      if (e.meal !== meal || e.date < from || e.date > date) continue;
      const k = `${e.food.id}|${e.mult}`;
      const c = counts.get(k) || { n: 0, e };
      c.n++;
      c.e = e;
      counts.set(k, c);
    }
    const already = new Set(entriesFor(date).filter((e) => e.meal === meal).map((e) => e.food.id));
    return [...counts.values()].filter((c) => c.n >= 2 && !already.has(c.e.food.id)).sort((a, b) => b.n - a.n).slice(0, limit).map((c) => c.e);
  }
  var isFeast = (d) => !!state.feast?.[d];
  function setFeast(d, on) {
    if (!state.feast) state.feast = {};
    if (on) state.feast[d] = true;
    else delete state.feast[d];
    save();
  }
  function streak(date = todayStr()) {
    const days = /* @__PURE__ */ new Set([...state.entries.map((e) => e.date), ...Object.keys(state.feast || {}).filter((d2) => d2 <= date)]);
    let n = 0;
    let d = days.has(date) ? date : addDays(date, -1);
    while (days.has(d)) {
      n++;
      d = addDays(d, -1);
    }
    return n;
  }
  function typicalTimes() {
    const from = addDays(todayStr(), -21);
    const out = {};
    for (const m of MEALS) {
      const mins = state.entries.filter((e) => e.meal === m.id && e.date >= from && e.time).map((e) => {
        const [h, mi] = e.time.split(":").map(Number);
        return h * 60 + mi;
      }).sort((a, b) => a - b);
      out[m.id] = mins.length >= 3 ? mins[Math.floor(mins.length / 2)] : DEFAULT_TIMES[m.id];
    }
    return out;
  }
  function weekSummary(date = todayStr()) {
    const target = state.profile?.target;
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = addDays(date, -i);
      const list = entriesFor(d);
      days.push({ date: d, list, ...totals(list) });
    }
    const logged = days.filter((d) => d.list.length);
    const avg = (k) => logged.length ? logged.reduce((a, d) => a + d[k], 0) / logged.length : 0;
    const all = logged.flatMap((d) => d.list);
    const byFood = /* @__PURE__ */ new Map();
    all.forEach((e) => byFood.set(e.food.name, (byFood.get(e.food.name) || 0) + 1));
    const top = [...byFood.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n]) => n);
    const drinks = all.filter((e) => e.food.cat === "bebida").reduce((a, e) => a + e.kcal, 0);
    const totalK = all.reduce((a, e) => a + e.kcal, 0);
    const lines = [];
    let tip = null;
    if (!logged.length) {
      lines.push("A\xFAn no hay comidas apuntadas esta semana. Empieza diciendo lo que has comido: tarda unos segundos.");
    } else {
      lines.push(`Has apuntado ${logged.length} de 7 d\xEDas.`);
      if (target) {
        const a = Math.round(avg("kcal"));
        const diff = a - target.kcal;
        const rel = Math.abs(diff) < target.kcal * 0.07 ? "muy cerca de tu objetivo" : diff < 0 ? `${Math.abs(diff)} kcal por debajo de tu objetivo` : `${diff} kcal por encima de tu objetivo`;
        lines.push(`De media, ${a.toLocaleString("es-ES")} kcal al d\xEDa: ${rel}.`);
        const ap = avg("p");
        const full = logged.filter((d) => d.list.length >= 3);
        const fullAvg = full.length ? full.reduce((t, d) => t + d.kcal, 0) / full.length : null;
        const minSafe = profileSafeMin();
        if (full.length >= 3 && fullAvg != null && (fullAvg < target.kcal * 0.75 || fullAvg < minSafe)) tip = `Los d\xEDas que lo has apuntado todo has comido unas ${Math.round(fullAvg).toLocaleString("es-ES")} kcal de media, bastante menos que tu objetivo (${target.kcal.toLocaleString("es-ES")}). Comer tan poco no adelgaza m\xE1s r\xE1pido de forma sana: cansa, quita m\xFAsculo y es f\xE1cil rebotar. Intenta acercarte a tu objetivo, y si te cuesta, com\xE9ntalo con un profesional.`;
        else if (ap < target.p * 0.8) tip = `La prote\xEDna se ha quedado en ${Math.round(ap)} g de media (objetivo ${target.p} g). Una idea f\xE1cil: a\xF1ade huevos, legumbres, yogur o pescado en la cena.`;
        else if (diff > target.kcal * 0.15 && drinks > totalK * 0.12) tip = `Las bebidas han sumado ${drinks.toLocaleString("es-ES")} kcal esta semana. Cambiar alguna por agua, refresco zero o cerveza sin alcohol ayuda sin esfuerzo.`;
        else if (logged.length < 4) tip = "Apunta aunque sea una comida al d\xEDa: con 4 o 5 d\xEDas apuntados el resumen ya es fiable.";
        else if (Math.abs(diff) < target.kcal * 0.07) tip = "Vas muy bien. Mant\xE9n lo que est\xE1s haciendo.";
      }
      if (top.length) lines.push(`Lo que m\xE1s se repite: ${top.join(", ")}.`);
      const est = all.filter((e) => e.food.estimated).length;
      if (est > all.length * 0.25) lines.push(`${est} comidas son estimaciones; si las corriges, los n\xFAmeros ser\xE1n m\xE1s precisos.`);
    }
    return { days, lines, tip, avgKcal: Math.round(avg("kcal")), logged: logged.length };
  }
  var TIERS = [
    { id: "bronce", name: "Bronce" },
    { id: "plata", name: "Plata" },
    { id: "oro", name: "Oro" },
    { id: "platino", name: "Platino" }
  ];
  var dayMs = 864e5;
  var dnum = (d) => Math.round((/* @__PURE__ */ new Date(d + "T12:00:00")).getTime() / dayMs);
  var weekKey = (d) => {
    const n = dnum(d);
    return Math.floor((n + 3) / 7);
  };
  function progressStats() {
    const t = todayStr();
    const target = state.profile?.target || {};
    const byDay = /* @__PURE__ */ new Map();
    for (const e of state.entries) {
      const a = byDay.get(e.date) || [];
      a.push(e);
      byDay.set(e.date, a);
    }
    const days = [...byDay.keys()].sort();
    const feasts = Object.keys(state.feast || {}).filter((d) => d <= t);
    const runDays = [.../* @__PURE__ */ new Set([...days, ...feasts])].sort();
    const closed = days.filter((d) => d < t);
    const dayTotals = new Map(days.map((d) => [d, totals(byDay.get(d))]));
    const onTarget = (d) => target.kcal && byDay.get(d).length >= 2 && Math.abs(dayTotals.get(d).kcal - target.kcal) <= target.kcal * 0.1;
    let best = 0, bestEnd = null, run = 0, prev = null;
    let bestT = 0, bestTEnd = null, runT = 0, prevT = null;
    for (const d of runDays) {
      const n = dnum(d);
      run = prev != null && n - prev === 1 ? run + 1 : 1;
      prev = n;
      if (run > best) {
        best = run;
        bestEnd = d;
      }
      if (d < t && isFeast(d)) {
        if (prevT != null && n - prevT === 1) prevT = n;
        continue;
      }
      if (d < t && byDay.has(d) && onTarget(d)) {
        runT = prevT != null && n - prevT === 1 ? runT + 1 : 1;
        prevT = n;
        if (runT > bestT) {
          bestT = runT;
          bestTEnd = d;
        }
      }
    }
    const targetDays = closed.filter(onTarget);
    const perWeek = /* @__PURE__ */ new Map();
    [...targetDays, ...feasts.filter((d) => d < t && !targetDays.includes(d))].forEach((d) => perWeek.set(weekKey(d), (perWeek.get(weekKey(d)) || 0) + 1));
    const perfectWeeks = [...perWeek.values()].filter((v) => v >= 5).length;
    const bestWeek = Math.max(0, ...perWeek.values());
    let protDays = 0, protMax = 0, protMaxDay = null;
    for (const d of days) {
      const pr = dayTotals.get(d).p;
      if (target.p && pr >= target.p) protDays++;
      if (pr > protMax) {
        protMax = pr;
        protMaxDay = d;
      }
    }
    const fullDays = days.filter((d) => new Set(byDay.get(d).map((e) => e.meal)).size >= 3).length;
    const foods = new Set(state.entries.map((e) => (e.food?.name || "").toLowerCase())).size;
    const ws = [...state.weights].sort((a, b) => a.date < b.date ? -1 : 1);
    const goal = target.goal || state.profile?.goal || "keep";
    let weightProgress = 0, stableWeeks = 0;
    if (ws.length >= 2) {
      const first = ws[0].kg, last = ws[ws.length - 1].kg;
      if (goal === "lose") weightProgress = Math.max(0, first - last);
      else if (goal === "gain") weightProgress = Math.max(0, last - first);
      else {
        let i = ws.length - 1;
        const ref = ws[i].kg;
        let from = ws[i].date;
        while (i > 0 && Math.abs(ws[i - 1].kg - ref) <= 1) {
          i--;
          from = ws[i].date;
        }
        stableWeeks = Math.floor((dnum(ws[ws.length - 1].date) - dnum(from)) / 7);
      }
    }
    return {
      goal,
      days: days.length,
      streakNow: streak(),
      bestStreak: best,
      bestStreakEnd: bestEnd,
      bestTargetRun: bestT,
      bestTargetRunEnd: bestTEnd,
      targetDays: targetDays.length,
      perfectWeeks,
      bestWeek,
      protDays,
      protMax: Math.round(protMax),
      protMaxDay,
      fullDays,
      foods,
      entries: state.entries.length,
      weightProgress: Math.round(weightProgress * 10) / 10,
      stableWeeks,
      weighIns: ws.length,
      recipes: state.custom.filter((f) => f.recipe).length,
      scans: state.custom.filter((f) => f.barcode).length,
      photos: state.entries.filter((e) => e.src === "foto").length,
      waterDays: Object.entries(state.water || {}).filter(([, ml]) => ml >= waterTarget()).length,
      exDays: new Set((state.exercise || []).map((x) => x.date)).size,
      feastDays: feasts.filter((d) => (byDay.get(d) || []).length >= 2).length,
      exMinutes: (state.exercise || []).reduce((a, x) => a + (x.minutes || 0), 0)
    };
  }
  var pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  var MEDALS = [
    { id: "apuntador", icon: "pen", title: "Apuntador", goals: [1, 100, 500, 2e3], val: (x) => x.entries, desc: (n) => `Apunta ${pl(n, "alimento", "alimentos")}.` },
    { id: "racha", icon: "flame", title: "Racha", goals: [7, 30, 100, 365], val: (x) => x.bestStreak, desc: (n) => `Apunta ${n} d\xEDas seguidos.` },
    { id: "constancia", icon: "calendar", title: "Constancia", goals: [10, 50, 150, 365], val: (x) => x.days, desc: (n) => `Apunta comida en ${n} d\xEDas distintos.` },
    { id: "diana", icon: "target", title: "En el blanco", goals: [1, 10, 50, 150], val: (x) => x.targetDays, desc: (n) => `Cierra ${pl(n, "d\xEDa", "d\xEDas")} a menos de un 10 % de tu objetivo.` },
    { id: "semana", icon: "calcheck", title: "Semana perfecta", goals: [1, 4, 12, 52], val: (x) => x.perfectWeeks, desc: (n) => `Consigue ${pl(n, "semana", "semanas")} con 5 d\xEDas o m\xE1s en tu objetivo.` },
    { id: "proteina", icon: "muscle", title: "Prote\xEDna a tope", goals: [1, 10, 50, 150], val: (x) => x.protDays, desc: (n) => `Llega a tu prote\xEDna en ${pl(n, "d\xEDa", "d\xEDas")}.` },
    { id: "completo", icon: "plate", title: "D\xEDa completo", goals: [1, 10, 50, 150], val: (x) => x.fullDays, desc: (n) => `Apunta 3 comidas distintas en ${pl(n, "d\xEDa", "d\xEDas")}.` },
    { id: "peso", icon: "scale", title: "Hacia tu objetivo", goals: [1, 3, 5, 10], val: (x) => x.goal === "keep" ? 0 : x.weightProgress, when: (x) => x.goal !== "keep", desc: (n, x) => `${x?.goal === "gain" ? "Gana" : "Pierde"} ${n} kg a un ritmo sano.` },
    { id: "estable", icon: "lotus", title: "Peso estable", goals: [2, 4, 12, 26], val: (x) => x.stableWeeks, when: (x) => x.goal === "keep", desc: (n) => `Mant\xE9n tu peso (\xB11 kg) durante ${n} semanas.` },
    { id: "bascula", icon: "trend", title: "B\xE1scula", goals: [4, 12, 26, 52], val: (x) => x.weighIns, desc: (n) => `Registra tu peso ${n} veces.` },
    { id: "explorador", icon: "compass", title: "Explorador", goals: [20, 60, 150, 300], val: (x) => x.foods, desc: (n) => `Apunta ${n} alimentos distintos.` },
    { id: "chef", icon: "chef", title: "Chef de casa", goals: [1, 3, 10, 25], val: (x) => x.recipes, desc: (n) => `Guarda ${pl(n, "receta", "recetas")}.` },
    { id: "lince", icon: "lens", title: "Ojo de lince", goals: [1, 10, 30, 100], val: (x) => x.scans, desc: (n) => `Escanea ${pl(n, "producto", "productos")}.` },
    { id: "agua", icon: "drop", title: "Bien hidratado", goals: [1, 7, 30, 100], val: (x) => x.waterDays, desc: (n) => `Llega a tu objetivo de agua ${pl(n, "d\xEDa", "d\xEDas")}.` },
    { id: "activo", icon: "bolt", title: "En movimiento", goals: [1, 10, 50, 150], val: (x) => x.exDays, desc: (n) => `Apunta ejercicio en ${pl(n, "d\xEDa", "d\xEDas")} distintos.` },
    { id: "fiestero", icon: "party", title: "Fiestero con cabeza", goals: [1, 5, 15, 40], val: (x) => x.feastDays, desc: (n) => `Apunta lo que comes tambi\xE9n en ${pl(n, "d\xEDa de fiesta", "d\xEDas de fiesta")}.` },
    { id: "foodie", icon: "camera", title: "Foodie", goals: [1, 10, 50, 150], val: (x) => x.photos, desc: (n) => `Apunta ${pl(n, "plato", "platos")} con foto.` }
  ];
  var medalsFor = (x) => MEDALS.filter((m) => !m.when || m.when(x));
  function medalStatus(x = progressStats()) {
    const got = state.medals || {};
    return medalsFor(x).map((m) => {
      const v = m.val(x) || 0;
      const won = got[m.id] || {};
      const level = Math.max(m.goals.filter((g) => v >= g).length, [0, 1, 2, 3].filter((i) => won[i]).length);
      const next = level < 4 ? m.goals[level] : null;
      return { m, v, level, next, dates: got[m.id] || {}, desc: m.desc(next ?? m.goals[3], x) };
    });
  }
  function checkAchievements() {
    if (!state.medals) state.medals = {};
    const first = !state.medalsInit;
    const x = progressStats();
    const fresh = [];
    for (const m of medalsFor(x)) {
      const v = m.val(x) || 0;
      const rec = state.medals[m.id] || (state.medals[m.id] = {});
      m.goals.forEach((g, i) => {
        if (v >= g && !rec[i]) {
          rec[i] = todayStr();
          if (!first) fresh.push({ icon: m.icon, title: `${m.title} \xB7 ${TIERS[i].name}`, desc: m.desc(g, x), tier: TIERS[i].id, id: m.id });
        }
      });
    }
    state.medalsInit = true;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
    }
    fresh.sort((a, b) => TIERS.findIndex((t) => t.id === b.tier) - TIERS.findIndex((t) => t.id === a.tier));
    return fresh;
  }

  // src/fiestas.js
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
    const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31), day = (h + l - 7 * m + 114) % 31 + 1;
    return new Date(y, month - 1, day);
  }
  var dayDiff = (a, b) => Math.round((a - b) / 864e5);
  function seasonFor(dateStr) {
    const [y, m, d] = dateStr.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    const md = m * 100 + d;
    const toEaster = dayDiff(dt, easter(y));
    if (md >= 1231 || md <= 101) return { id: "nochevieja", title: "Nochevieja y A\xF1o Nuevo", foods: ["uvas-nochevieja", "cava-brindis", "canapes", "marisco-navidad", "cochinillo", "turron", "polvoron", "cena-nochebuena"] };
    if (md >= 102 && md <= 107) return { id: "reyes", title: "Reyes", foods: ["roscon", "roscon-nata", "roscon-trozo-grande", "chocolate-taza", "turron", "canapes", "comida-empresa"] };
    if (md >= 1215 && md <= 1230) return { id: "navidad", title: "Navidad", foods: ["turron", "turron-blando", "polvoron", "mazapan", "canapes", "marisco-navidad", "pavo-relleno", "escudella", "cena-nochebuena", "comida-empresa", "bandeja-dulces-navidad", "cava-brindis"] };
    if (toEaster >= -52 && toEaster <= -46) return { id: "carnaval", title: "Carnaval", foods: ["orejas-carnaval", "tortitas-americanas", "chocolate-taza", "picoteo-fiesta"] };
    if (toEaster >= -10 && toEaster <= 1) return { id: "semanasanta", title: "Semana Santa", foods: ["torrijas-vino", "torrija", "potaje-vigilia", "rosquillas-santa", "bunuelos-bacalao-santa", "monas-chocolate", "mona-pascua", "hornazo", "leche-frita"] };
    if (toEaster >= 2 && toEaster <= 8) return { id: "pascua", title: "Pascua", foods: ["mona-pascua", "monas-chocolate", "hornazo", "torrija"] };
    if (md >= 312 && md <= 319) return { id: "fallas", title: "Fallas", foods: ["bunuelos-fallas", "paella-valenciana", "chocolate-taza", "horchata", "farton"] };
    if (toEaster >= 9 && toEaster <= 40 && m <= 5) return { id: "ferias", title: "Feria", foods: ["rebujito-jarra", "pescaito-frito", "pinchitos-feria", "calentitos", "tortilla-patatas", "jamon-plato-navidad", "manzana-caramelo", "algodon-azucar"] };
    if (md >= 510 && md <= 516) return { id: "sanisidro", title: "San Isidro", foods: ["rosquillas", "bocadillo-calamares", "limonada"] };
    if (md >= 620 && md <= 624) return { id: "sanjuan", title: "San Juan", foods: ["coca-san-juan", "sardinada", "cava-brindis", "churrasco-fiesta", "picoteo-fiesta"] };
    if (md >= 701 && md <= 915) return { id: "verano", title: "Verano y fiestas de pueblo", foods: ["helado-cucurucho", "horchata", "granizado", "gazpacho", "tinto-verano", "sardinada", "caldereta-fiesta", "churrasco-fiesta", "patatas-feria", "calentitos"] };
    if (md >= 1025 && md <= 1102) return { id: "santos", title: "Todos los Santos y Halloween", foods: ["bu\xF1uelos-viento", "huesos-santo", "castanas", "patata-asada", "halloween-chuches"] };
    return null;
  }
  var ANY_TIME = ["menu-boda", "coctel-boda", "tarta-boda", "barra-libre", "recena", "cumple-merienda", "tarta-cumpleanos", "picoteo-fiesta", "churrasco-fiesta"];

  // src/suggest.js
  var IDEAS = {
    desayuno: [
      ["Caf\xE9 con leche y tostada con tomate", [["cafe-leche", 1], ["tostada-tomate", 1]]],
      ["Yogur griego con fruta y nueces", [["yogur-griego", 1], ["fresas", 1], ["nueces", 0.5]]],
      ["Tostada de aguacate con huevo", [["tostada-aguacate", 1], ["huevo-cocido", 1]]],
      ["Porridge con pl\xE1tano", [["porridge", 1], ["platano", 0.5]]],
      ["Caf\xE9, tostada con pavo y kiwi", [["cafe-leche", 1], ["tostada-pavo", 1], ["kiwi", 1]]],
      ["Skyr con granola y frutos rojos", [["skyr", 1], ["granola", 0.5], ["arandanos", 1]]],
      ["Tortilla de claras y tostada integral", [["tortilla-claras", 1], ["pan-integral", 1], ["cafe-leche", 1]]],
      ["Caf\xE9 con leche y media con tomate", [["cafe-leche", 1], ["tostada-cafeteria-mixta", 1]]]
    ],
    almuerzo: [
      ["Fruta y un pu\xF1ado de almendras", [["manzana", 1], ["almendras", 0.6]]],
      ["Yogur proteico", [["yogur-proteico", 1]]],
      ["Bocadillo peque\xF1o de pavo", [["pulga", 1], ["pavo", 1]]],
      ["Pl\xE1tano y caf\xE9 con leche", [["platano", 1], ["cafe-leche", 1]]],
      ["Queso fresco con tomate", [["queso-fresco", 1], ["tomate", 1]]]
    ],
    comida: [
      ["Lentejas con verdura y una pieza de fruta", [["lentejas-verdura", 1], ["naranja", 1]]],
      ["Pechuga a la plancha con arroz y ensalada", [["pechuga-plancha", 1], ["arroz-blanco", 0.75], ["ensalada-verde", 1]]],
      ["Merluza a la plancha con patata cocida y verduras", [["merluza-plancha", 1], ["patata-cocida", 1], ["verduras-plancha", 1]]],
      ["Ensalada mixta y tortilla francesa", [["ensalada-mixta", 1], ["tortilla-francesa", 1]]],
      ["Garbanzos con espinacas y yogur", [["tapa-espinacas-garbanzos", 1.5], ["yogur-natural", 1]]],
      ["Pasta con tomate y at\xFAn", [["pasta-tomate", 0.8], ["atun-natural", 1]]],
      ["Salm\xF3n al horno con verduras", [["salmon-horno", 1], ["verduras-plancha", 1]]],
      ["Paella mixta (plato moderado) y ensalada", [["paella-mixta", 0.75], ["ensalada-verde", 1]]],
      ["Men\xFA: gazpacho, pollo asado y fruta", [["gazpacho", 1], ["pollo-asado", 1], ["melon", 1]]],
      ["Poke de salm\xF3n", [["poke-salmon", 0.8]]]
    ],
    merienda: [
      ["Yogur con un pu\xF1ado de nueces", [["yogur-natural", 1], ["nueces", 0.5]]],
      ["Tostada con queso fresco", [["tostada-queso-fresco", 1]]],
      ["Fruta y queso fresco batido", [["skyr", 1], ["fresas", 1]]],
      ["Caf\xE9 con leche y dos galletas", [["cafe-leche", 1], ["galletas-maria", 0.5]]],
      ["Hummus con crudit\xE9s", [["hummus-crudites", 1]]]
    ],
    cena: [
      ["Tortilla francesa con ensalada", [["tortilla-francesa", 1], ["ensalada-verde", 1]]],
      ["Merluza a la plancha con verduras", [["merluza-plancha", 1], ["verduras-plancha", 1]]],
      ["Crema de verduras y pechuga a la plancha", [["crema-verduras", 1], ["pechuga-plancha", 1]]],
      ["Revuelto de setas con pan", [["revuelto-setas", 1], ["pan-integral", 1]]],
      ["Ensalada con pollo", [["ensalada-pollo", 1]]],
      ["Sopa de verduras y huevo cocido", [["sopa-verduras", 1], ["huevo-cocido", 2]]],
      ["Salm\xF3n a la plancha con esp\xE1rragos", [["salmon", 1], ["esparragos-trigueros", 1]]],
      ["Pisto con huevo", [["pisto", 1], ["huevo-frito", 1]]],
      ["S\xE1ndwich de pavo y aguacate", [["sandwich-pavo-aguacate", 1]]],
      ["Yogur, fruta y un pu\xF1ado de frutos secos (cena ligera)", [["yogur-griego", 1], ["manzana", 1], ["almendras", 0.5]]]
    ]
  };
  function build2([name, parts]) {
    const items = parts.map(([id, mult]) => {
      const food = foodById(id);
      return food ? { food, mult, ...nutrients(food, mult) } : null;
    });
    if (items.some((x) => !x)) return null;
    const t = items.reduce((a, it) => ({ kcal: a.kcal + it.kcal, p: a.p + it.p, c: a.c + it.c, f: a.f + it.f }), { kcal: 0, p: 0, c: 0, f: 0 });
    return { name, items, ...t };
  }
  var SHARE = { desayuno: 0.25, almuerzo: 0.12, comida: 0.45, merienda: 0.15, cena: 1 };
  function suggestMeals(meal, left, protLeft = 0, seed = 0) {
    const pool = (IDEAS[meal] || IDEAS.cena).map(build2).filter(Boolean);
    const cap = Math.max(150, Math.round(meal === "cena" ? left : Math.min(left, left * SHARE[meal] * 1.6)));
    const fit = pool.filter((x) => x.kcal <= cap + 40);
    const list = fit.length ? fit : pool.slice().sort((a, b) => a.kcal - b.kcal).slice(0, 3);
    const score = (x) => (protLeft > 15 ? x.p / Math.max(1, x.kcal) * 400 : 0) - Math.abs(cap * 0.8 - x.kcal) / 100;
    const sorted = list.slice().sort((a, b) => score(b) - score(a));
    const n = sorted.length;
    const out = [];
    for (let i = 0; i < Math.min(3, n); i++) out.push(sorted[(i + seed * 3) % n]);
    return { cap, ideas: [...new Map(out.map((x) => [x.name, x])).values()], tight: !fit.length };
  }

  // src/native.js
  init_dist();

  // node_modules/@capacitor-community/speech-recognition/dist/esm/index.js
  init_dist();
  var SpeechRecognition2 = registerPlugin("SpeechRecognition", {
    web: () => Promise.resolve().then(() => (init_web2(), web_exports2)).then((m) => new m.SpeechRecognitionWeb())
  });

  // node_modules/@capacitor/local-notifications/dist/esm/index.js
  init_dist();

  // node_modules/@capacitor/local-notifications/dist/esm/definitions.js
  var Weekday;
  (function(Weekday2) {
    Weekday2[Weekday2["Sunday"] = 1] = "Sunday";
    Weekday2[Weekday2["Monday"] = 2] = "Monday";
    Weekday2[Weekday2["Tuesday"] = 3] = "Tuesday";
    Weekday2[Weekday2["Wednesday"] = 4] = "Wednesday";
    Weekday2[Weekday2["Thursday"] = 5] = "Thursday";
    Weekday2[Weekday2["Friday"] = 6] = "Friday";
    Weekday2[Weekday2["Saturday"] = 7] = "Saturday";
  })(Weekday || (Weekday = {}));

  // node_modules/@capacitor/local-notifications/dist/esm/index.js
  var LocalNotifications = registerPlugin("LocalNotifications", {
    web: () => Promise.resolve().then(() => (init_web3(), web_exports3)).then((m) => new m.LocalNotificationsWeb())
  });

  // node_modules/@capacitor-mlkit/barcode-scanning/dist/esm/index.js
  init_dist();
  init_definitions();
  var BarcodeScanner = registerPlugin("BarcodeScanner", {
    web: () => Promise.resolve().then(() => (init_web4(), web_exports4)).then((m) => new m.BarcodeScannerWeb())
  });

  // node_modules/@capacitor/haptics/dist/esm/index.js
  init_dist();
  init_definitions2();
  var Haptics = registerPlugin("Haptics", {
    web: () => Promise.resolve().then(() => (init_web5(), web_exports5)).then((m) => new m.HapticsWeb())
  });

  // src/config.js
  var APP_NAME = "Velan\u2019s Fitness";
  var APP_VERSION = "1.0.0";
  var AI_URL = "https://velans-fitness-ia.carmona86c.workers.dev";
  var AI_APP_KEY = true ? "" : "";
  var SUBSCRIPTION_ID = "premium";
  var PLANS = [
    { id: "semanal", label: "Semanal", price: "3,99 \u20AC", perMonth: "a la semana" },
    { id: "anual", label: "Anual", price: "49,99 \u20AC", perMonth: "4,17 \u20AC al mes", badge: "Ahorra 68 %" },
    { id: "mensual", label: "Mensual", price: "12,99 \u20AC", perMonth: "al mes" }
  ];
  var PRIVACY_URL = "https://velans.es/privacidad-app.html";

  // node_modules/@capacitor/preferences/dist/esm/index.js
  init_dist();
  var Preferences = registerPlugin("Preferences", {
    web: () => Promise.resolve().then(() => (init_web6(), web_exports6)).then((m) => new m.PreferencesWeb())
  });

  // node_modules/@capgo/capacitor-health/dist/esm/index.js
  init_dist();
  var Health = registerPlugin("Health", {
    web: () => Promise.resolve().then(() => (init_web7(), web_exports7)).then((m) => new m.HealthWeb())
  });

  // node_modules/@capacitor-community/in-app-review/dist/esm/index.js
  init_dist();
  var InAppReview = registerPlugin("InAppReview", {
    web: () => Promise.resolve().then(() => (init_web8(), web_exports8)).then((m) => new m.InAppReviewWeb())
  });

  // src/native.js
  var isNative = Capacitor.isNativePlatform();
  async function voiceAvailable() {
    if (isNative) {
      try {
        return (await SpeechRecognition2.available()).available;
      } catch {
        return false;
      }
    }
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }
  async function listen() {
    if (isNative) {
      let perm = await SpeechRecognition2.checkPermissions();
      if (perm.speechRecognition !== "granted") perm = await SpeechRecognition2.requestPermissions();
      if (perm.speechRecognition !== "granted") throw new Error("permiso");
      const r = await SpeechRecognition2.start({
        language: "es-ES",
        maxResults: 1,
        partialResults: false,
        popup: true,
        prompt: "Di lo que has comido"
      });
      return r.matches && r.matches[0] ? r.matches[0] : null;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) throw new Error("sin-voz");
    return new Promise((resolve, reject) => {
      const rec = new SR();
      rec.lang = "es-ES";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      let done = false;
      rec.onresult = (ev) => {
        done = true;
        resolve(ev.results[0][0].transcript);
      };
      rec.onerror = (ev) => {
        if (!done) {
          done = true;
          ev.error === "no-speech" || ev.error === "aborted" ? resolve(null) : reject(new Error(ev.error));
        }
      };
      rec.onend = () => {
        if (!done) resolve(null);
      };
      rec.start();
    });
  }
  var REMINDER_IDS = { desayuno: 101, almuerzo: 102, comida: 103, merienda: 104, cena: 105 };
  var REMINDER_TEXT = {
    desayuno: "\xBFQu\xE9 has desayunado? Dilo en voz alta y listo.",
    comida: "\xBFApuntas la comida? Te lleva cinco segundos.",
    cena: "\xBFQu\xE9 has cenado? Una frase y queda apuntado."
  };
  async function setReminders(enabled, times) {
    if (!isNative) return { ok: false, reason: "web" };
    try {
      const pending = await LocalNotifications.getPending();
      if (pending.notifications.length) await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
      if (!enabled) return { ok: true };
      let perm = await LocalNotifications.checkPermissions();
      if (perm.display !== "granted") perm = await LocalNotifications.requestPermissions();
      if (perm.display !== "granted") return { ok: false, reason: "permiso" };
      const notifications = Object.keys(REMINDER_TEXT).map((meal) => {
        const t = (times[meal] || 0) + 45;
        return {
          id: REMINDER_IDS[meal],
          title: "Comidas",
          body: REMINDER_TEXT[meal],
          schedule: { on: { hour: Math.floor(t / 60) % 24, minute: t % 60 }, allowWhileIdle: false },
          extra: { meal }
        };
      });
      await LocalNotifications.schedule({ notifications });
      return { ok: true };
    } catch (e) {
      console.warn(e);
      return { ok: false, reason: "error" };
    }
  }
  async function scanBarcode() {
    if (!isNative) return { web: !!(navigator.mediaDevices?.getUserMedia && window.isSecureContext), manual: !(navigator.mediaDevices?.getUserMedia && window.isSecureContext) };
    const { supported } = await BarcodeScanner.isSupported();
    if (!supported) return { manual: true };
    let perm = await BarcodeScanner.checkPermissions();
    if (perm.camera !== "granted") perm = await BarcodeScanner.requestPermissions();
    if (perm.camera !== "granted") throw new Error("permiso");
    const { barcodes } = await BarcodeScanner.scan({
      formats: [BarcodeFormat.Ean13, BarcodeFormat.Ean8, BarcodeFormat.UpcA, BarcodeFormat.UpcE]
    });
    return { code: barcodes[0]?.rawValue || null };
  }
  function productToFood(prod) {
    const grams = prod.serving > 0 ? prod.serving : 100;
    const k = grams / 100;
    const name = [prod.name || "Producto", prod.brand ? `(${prod.brand})` : ""].join(" ").trim();
    return {
      id: `vf-${prod.code}`,
      name,
      syn: [],
      barcode: prod.code,
      portion: prod.serving > 0 ? `1 raci\xF3n (${Math.round(grams)} g)` : "100 g",
      grams,
      kcal: Math.round(prod.per100.kcal * k),
      p: round1(prod.per100.p * k),
      c: round1(prod.per100.c * k),
      f: round1(prod.per100.f * k),
      cat: "producto",
      custom: true,
      source: "Velan\u2019s Fitness"
    };
  }
  async function lookupOwn(code, base = AI_URL) {
    if (!base) return null;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6e3);
    try {
      const r = await fetch(`${base.replace(/\/+$/, "")}/api/product/${encodeURIComponent(code)}`, { signal: ctrl.signal });
      if (!r.ok) return null;
      const j = await r.json();
      return j.product ? productToFood(j.product) : null;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }
  async function lookupProduct(code, base) {
    const own = await lookupOwn(code, base);
    if (own) return own;
    return lookupOFF(code);
  }
  async function lookupOFF(code) {
    const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,product_name_es,brands,nutriments,serving_size,serving_quantity,quantity`;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12e3);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) return null;
      const data = await res.json();
      if (data.status !== 1 || !data.product) return null;
      const p = data.product;
      const n = p.nutriments || {};
      const serving = parseFloat(p.serving_quantity) || 0;
      const per100 = {
        kcal: n["energy-kcal_100g"] ?? (n["energy_100g"] ? n["energy_100g"] / 4.184 : null),
        p: n.proteins_100g,
        c: n.carbohydrates_100g,
        f: n.fat_100g
      };
      if (per100.kcal == null) return null;
      const grams = serving > 0 && serving < 2e3 ? serving : 100;
      const k = grams / 100;
      const name = [p.product_name_es || p.product_name || "Producto", p.brands ? `(${String(p.brands).split(",")[0].trim()})` : ""].join(" ").trim();
      return {
        id: `off-${code}`,
        name,
        syn: [],
        barcode: code,
        portion: serving > 0 && serving < 2e3 ? `1 raci\xF3n (${Math.round(grams)} g)` : "100 g",
        grams,
        kcal: Math.round(per100.kcal * k),
        p: round1((per100.p || 0) * k),
        c: round1((per100.c || 0) * k),
        f: round1((per100.f || 0) * k),
        cat: "producto",
        custom: true,
        source: "Open Food Facts"
      };
    } catch (e) {
      return { error: true };
    } finally {
      clearTimeout(timer);
    }
  }
  function round1(n) {
    return Math.round(n * 10) / 10;
  }
  async function tap(strong = false) {
    if (!isNative) {
      if (navigator.vibrate) navigator.vibrate(strong ? 20 : 8);
      return;
    }
    try {
      await Haptics.impact({ style: strong ? ImpactStyle.Medium : ImpactStyle.Light });
    } catch {
    }
  }
  var BACKUP_KEY = "velans.backup";
  async function backupSave(json) {
    if (isNative) await Preferences.set({ key: BACKUP_KEY, value: json });
  }
  async function backupLoad() {
    if (!isNative) return null;
    try {
      return (await Preferences.get({ key: BACKUP_KEY })).value || null;
    } catch {
      return null;
    }
  }
  var HC_READ = ["steps", "workouts"];
  async function healthAvailable() {
    if (!isNative) return { ok: false, reason: "web" };
    try {
      const r = await Health.isAvailable();
      return { ok: !!r.available, reason: r.reason || (r.available ? "" : "no-instalado") };
    } catch {
      return { ok: false, reason: "error" };
    }
  }
  async function healthConnect() {
    const a = await healthAvailable();
    if (!a.ok) return { ok: false, reason: a.reason };
    try {
      const r = await Health.requestAuthorization({ read: HC_READ, write: [] });
      return { ok: (r.readAuthorized || []).includes("steps"), reason: "permiso" };
    } catch {
      return { ok: false, reason: "permiso" };
    }
  }
  async function healthSettings() {
    try {
      await Health.openHealthConnectSettings();
    } catch {
    }
  }
  var startOf = (d) => {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
  };
  var ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  async function healthRead(days = 7) {
    const end = /* @__PURE__ */ new Date();
    const start = startOf(new Date(Date.now() - (days - 1) * 864e5));
    const steps = {};
    const r = await Health.queryAggregated({ dataType: "steps", startDate: start.toISOString(), endDate: end.toISOString(), bucket: "day", aggregation: "sum" });
    for (const b of r.samples || []) steps[ymd(new Date(b.startDate))] = Math.round(b.value || 0);
    let workouts = [];
    try {
      const w = await Health.queryWorkouts({ startDate: start.toISOString(), endDate: end.toISOString(), limit: 50 });
      workouts = (w.workouts || []).map((x) => ({
        id: x.platformId || x.id || `${x.startDate}-${x.workoutType}`,
        type: x.workoutType,
        date: ymd(new Date(x.startDate)),
        minutes: Math.round((new Date(x.endDate) - new Date(x.startDate)) / 6e4),
        kcal: x.totalEnergyBurned ? Math.round(x.totalEnergyBurned) : null
      }));
    } catch {
    }
    return { steps, workouts };
  }
  async function requestReview() {
    if (!isNative) return false;
    try {
      await InAppReview.requestReview();
      return true;
    } catch {
      return false;
    }
  }

  // src/activity.js
  var RAW2 = [
    ["caminar", "Caminar", 3.5, "caminar|camine|caminado|caminata|andar|ande|andado|paseo|pasear|pasee|paseado|caminando|andando|paseando", 5],
    ["caminar-rapido", "Caminar r\xE1pido", 4.5, "caminar rapido|andar rapido|marcha rapida|paso ligero|caminata rapida|marcha nordica", 6],
    ["senderismo", "Senderismo", 6, "senderismo|ruta por el monte|monte|montana|trekking|excursion|subir al monte", 4],
    ["correr", "Correr", 9.8, "correr|corri|corrido|running|carrera|corriendo|footing|carrera continua|maraton|media maraton", 10],
    ["trotar", "Trotar suave", 7, "trotar|trote|correr suave|correr despacio|rodaje suave", 8],
    ["cinta", "Cinta de correr", 8, "cinta|cinta de correr|treadmill", 9],
    ["bici", "Bicicleta", 7.5, "bici|bicicleta|ciclismo|pedalear|bicicleta de carretera|rodar en bici", 20],
    ["bici-paseo", "Bici de paseo", 4, "paseo en bici|bici de paseo|bici tranquila|bici suave|bici electrica", 14],
    ["mtb", "Bici de monta\xF1a", 8.5, "bici de montana|btt|mtb|mountain bike", 14],
    ["spinning", "Spinning", 8.5, "spinning|ciclo indoor|bici estatica|indoor cycling|bike", 0],
    ["natacion", "Nataci\xF3n", 7, "nadar|nade|nadado|natacion|piscina|largos|nadando", 2.5],
    ["aquagym", "Aquagym", 5.3, "aquagym|aquaerobic|aquafitness", 0],
    ["padel", "P\xE1del", 7, "padel|partido de padel|pala", 0],
    ["tenis", "Tenis", 7.3, "tenis|partido de tenis", 0],
    ["badminton", "B\xE1dminton", 5.5, "badminton", 0],
    ["ping-pong", "Tenis de mesa", 4, "ping pong|pingpong|tenis de mesa", 0],
    ["squash", "Squash", 7.3, "squash|frontenis|fronton", 0],
    ["futbol", "F\xFAtbol", 7, "futbol|partido de futbol|pachanga|fut", 0],
    ["futbol-sala", "F\xFAtbol sala", 8, "futbol sala|futsal|futbito|fulbito|futbol 7|futbol siete", 0],
    ["baloncesto", "Baloncesto", 6.5, "baloncesto|basket|basquet", 0],
    ["balonmano", "Balonmano", 8, "balonmano", 0],
    ["voleibol", "Voleibol", 4, "voleibol|voley|volley|voley playa", 0],
    ["rugby", "Rugby", 8.3, "rugby", 0],
    ["gimnasio", "Gimnasio (pesas)", 5, "gimnasio|gym|gimnasia|pesas|musculacion|entrenar|entreno|entrenamiento|fuerza|maquinas|hacer pesas|ejercicio", 0],
    ["crossfit", "CrossFit o HIIT", 8, "crossfit|cross fit|hiit|tabata|funcional|entrenamiento funcional|circuito|bootcamp|body pump|bodypump", 0],
    ["eliptica", "El\xEDptica", 5, "eliptica|eliptico", 0],
    ["remo", "Remo", 7, "remo|remar|maquina de remo|kayak|piragua|piraguismo", 0],
    ["comba", "Saltar a la comba", 11, "comba|saltar a la comba|saltar la cuerda|cuerda", 0],
    ["yoga", "Yoga", 2.5, "yoga", 0],
    ["pilates", "Pilates", 3, "pilates", 0],
    ["estiramientos", "Estiramientos", 2.3, "estiramientos|estirar|movilidad", 0],
    ["baile", "Baile", 5, "bailar|baile|baile latino|salsa bailando|bachata|sevillanas", 0],
    ["zumba", "Zumba o aer\xF3bic", 6.5, "zumba|aerobic|aerobicos|step|body combat|bodycombat|cardio", 0],
    ["boxeo", "Boxeo", 7.8, "boxeo|boxear|kickboxing|muay thai|saco", 0],
    ["artes-marciales", "Artes marciales", 10, "karate|judo|taekwondo|jiu jitsu|bjj|artes marciales|mma|kung fu", 0],
    ["escalada", "Escalada", 8, "escalada|escalar|rocodromo|boulder|bulder", 0],
    ["patinar", "Patinar", 7, "patinar|patines|patinaje|skate", 0],
    ["esqui", "Esqu\xED o snow", 7, "esqui|esquiar|snowboard|snow", 0],
    ["surf", "Surf o p\xE1del surf", 3.5, "surf|surfear|paddle surf|padel surf|sup|bodyboard", 0],
    ["golf", "Golf", 4.8, "golf", 0],
    ["escaleras", "Subir escaleras", 8, "escaleras|subir escaleras|subir escaleras andando", 0],
    ["casa", "Tareas de casa", 3.3, "limpiar la casa|limpieza|tareas de casa|fregar|barrer|aspirar|limpiar", 0],
    ["jardin", "Jardiner\xEDa o huerto", 3.8, "jardineria|jardin|huerto|cortar el cesped|trabajar en el campo", 0],
    ["mudanza", "Trabajo f\xEDsico intenso", 6, "mudanza|cargar cajas|obra|trabajo fisico|descargar camion", 0]
  ];
  var ACTIVITIES = RAW2.map(([id, name, met, words, kmh]) => ({ id, name, met, kmh, words: words.split("|") }));
  var byLength = [...ACTIVITIES.flatMap((a) => a.words.map((w) => ({ w, a })))].sort((x, y) => y.w.length - x.w.length);
  var NUM = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15, veinte: 20, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, noventa: 90 };
  var num = (w) => w == null ? null : /^\d+([.,]\d+)?$/.test(w) ? parseFloat(w.replace(",", ".")) : NUM[w] ?? null;
  function kcalFor(met, minutes, kg) {
    return Math.max(0, Math.round((met - 1) * (kg || 70) * (minutes / 60)));
  }
  function stepsKcal(steps, kg) {
    return Math.max(0, Math.round(steps * 4e-4 * (kg || 70)));
  }
  var _foodPhrases = null;
  function foodPhrases() {
    if (!_foodPhrases) _foodPhrases = FOODS.flatMap((f) => f.syn.map((x) => normalize(x)));
    return _foodPhrases;
  }
  function findActivity(t) {
    for (const { w, a } of byLength) {
      const re = new RegExp(`(^|\\s)${w.replace(/ /g, "\\s+")}(\\s|$)`);
      if (re.test(t)) return a;
    }
    return null;
  }
  function readMinutes(t) {
    let m;
    if (m = /(\d+)\s*h(?:oras?)?\s*(?:y\s*)?(\d+)\s*(?:min|minutos|m)?\b/.exec(t)) return +m[1] * 60 + +m[2];
    if (/tres cuartos de hora/.test(t)) return 45;
    if (/(un|1)\s+cuarto de hora/.test(t)) return 15;
    if ((m = /(\S+)\s+horas?\s+y\s+media/.exec(t)) && num(m[1]) != null) return num(m[1]) * 60 + 30;
    if (/(^|\s)(una\s+)?hora\s+y\s+media/.test(t)) return 90;
    if (/(^|\s)media\s+hora/.test(t)) return 30;
    if ((m = /(\S+)\s*(?:horas?|h)(\s|$)/.exec(t)) && num(m[1]) != null) return Math.round(num(m[1]) * 60);
    if (/(^|\s)(una|la)\s+hora(\s|$)/.test(t) || /^hora(\s|$)/.test(t)) return 60;
    if ((m = /(\S+)\s*(?:minutos|minuto|mins|min|m)(\s|$)/.exec(t)) && num(m[1]) != null) return num(m[1]);
    return null;
  }
  function readSteps(t) {
    const m = /(\d+(?:[.\s]\d{3})*|\d+)\s*(mil\s+)?pasos/.exec(t);
    if (!m) return null;
    let n = parseInt(m[1].replace(/[.\s]/g, ""), 10);
    if (m[2]) n *= 1e3;
    return n > 0 && n < 1e5 ? n : null;
  }
  function readKm(t) {
    let m = /(\d+(?:[.,]\d+)?)\s*(?:km|kms|kilometros|kilometro)(\s|$)/.exec(t);
    if (m) return parseFloat(m[1].replace(",", "."));
    m = /(\d+)\s*(?:metros|m)\s/.exec(`${t} `);
    if (m && +m[1] >= 100) return +m[1] / 1e3;
    return null;
  }
  function parseExercise(text, kg = 70) {
    const t = normalize(text).replace(/[.,;:!?¡¿]/g, " ").replace(/\s+/g, " ").trim();
    if (!t) return null;
    const steps = readSteps(t);
    const act = findActivity(t);
    if (steps && (!act || act.id === "caminar" || act.id === "caminar-rapido")) {
      return { activity: "pasos", name: `${steps.toLocaleString("es-ES")} pasos`, minutes: Math.round(steps / 110), steps, kcal: stepsKcal(steps, kg), estimated: false };
    }
    if (!act) return null;
    if (foodPhrases().some((f) => f.includes(" ") && ` ${t} `.includes(` ${f} `) && act.words.some((w) => f.includes(w)))) return null;
    let minutes = readMinutes(t);
    const km = readKm(t);
    if (minutes == null && km && act.kmh) minutes = Math.round(km / act.kmh * 60);
    const verb = /(^|\s)(he|hice|hago|fui|fue|ido|jugado|jugue|jugar|entrenado|entrene|hacer|salido|sali|clase de|partido|sesion|rato de|un poco de|me he)(\s|$)/.test(t);
    const strong = !["paseo", "monte", "pala", "cuerda", "saco", "step", "cardio", "ejercicio", "carrera", "piscina", "limpiar", "jardin", "obra", "skate", "snow", "fut", "bike", "sup"].includes(t);
    if (minutes == null && !verb && !km && !(strong && t.split(" ").length <= 3)) return null;
    const estimated = minutes == null;
    if (minutes == null) minutes = act.id === "futbol" || act.id === "padel" || act.id === "tenis" ? 60 : 45;
    minutes = Math.max(1, Math.min(600, Math.round(minutes)));
    return { activity: act.id, name: act.name, met: act.met, minutes, km: km || null, kcal: kcalFor(act.met, minutes, kg), estimated };
  }
  function splitFoodAndExercise(text, kg) {
    const parts = text.split(/(\s*;\s*|(?<!\d)[,.](?!\d)\s*|\s+y\s+luego\s+|\s+y\s+despu[eé]s\s+|\s+luego\s+|\s+despu[eé]s\s+|\s+y\s+(?!media|cuarto))/i);
    const food = [];
    const ex = [];
    let buf = "";
    for (let i = 0; i < parts.length; i += 2) {
      const piece = parts[i] || "";
      const sep = parts[i + 1] || "";
      const e = piece.trim() ? parseExercise(piece, kg) : null;
      if (e) {
        if (buf.trim()) {
          food.push(buf);
          buf = "";
        }
        ex.push(e);
        continue;
      }
      buf += piece + (/^\s*y\s*$/i.test(sep) ? " y " : sep && i + 2 < parts.length ? ", " : "");
    }
    if (buf.trim()) food.push(buf);
    return { foodText: food.join(", ").replace(/(,\s*|\s+y\s*)+$/i, "").trim(), exercise: ex };
  }
  var GLASS = 250;
  function waterGoal(kg, custom) {
    if (custom) return custom;
    const ml = Math.round((kg || 70) * 35 / GLASS) * GLASS;
    return Math.max(1500, Math.min(3500, ml));
  }

  // src/ai.js
  function aiConfig() {
    const s = getState().settings || {};
    const key = s.aiKey || (getState().premium?.active ? AI_APP_KEY : "");
    const promo = s.promo?.ok ? s.promo.code : "";
    const prem2 = getState().premium || {};
    const play = prem2.active ? prem2.token || "" : "";
    const own = s.aiUrl && !/onrender\.com/i.test(s.aiUrl) ? s.aiUrl : "";
    return { url: (own || AI_URL || "").replace(/\/+$/, ""), key: key || "", promo, play };
  }
  var aiReady = () => {
    const c = aiConfig();
    return !!(c.url && (c.key || c.promo || c.play));
  };
  function deviceId() {
    const st = getState();
    if (!st.settings.deviceId) {
      st.settings.deviceId = Math.random().toString(36).slice(2) + Date.now().toString(36);
      save();
    }
    return st.settings.deviceId;
  }
  async function call(path, body, timeout = 2e4, raw = false, extra = {}) {
    const { url, key, promo, play } = aiConfig();
    if (!url) throw new Error("sin-servidor");
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeout);
    try {
      const r = await fetch(url + path, {
        method: "POST",
        signal: ctrl.signal,
        headers: { "Content-Type": "application/json", "X-App-Key": key, "X-Device": deviceId(), ...promo ? { "X-Promo": promo } : {}, ...play ? { "X-Play-Token": play } : {}, ...extra },
        body: JSON.stringify(body)
      });
      if (r.status === 429) {
        let j = {};
        try {
          j = await r.clone().json();
        } catch {
        }
        throw new Error(j.error === "limite_nevera" ? "limite_nevera" : "limite");
      }
      if (r.status === 402) {
        setGiftLeft(0);
        throw new Error("regalo_agotado");
      }
      if (!r.ok) {
        let code = `http-${r.status}`;
        try {
          code = (await r.json()).error || code;
        } catch {
        }
        if (code === "unauthorized" && promo && !key) {
          const st = getState();
          if (st.settings.promo) {
            st.settings.promo.ok = false;
            save();
          }
        }
        throw new Error(code);
      }
      const data = await r.json();
      if (data.giftLeft != null) setGiftLeft(data.giftLeft);
      if (raw) return data;
      return Array.isArray(data.items) ? data.items : [];
    } catch (e) {
      throw new Error(e.name === "AbortError" ? "tiempo" : e.message);
    } finally {
      clearTimeout(t);
    }
  }
  function toItems(aiItems, ctx2) {
    return aiItems.map((it) => {
      const food = {
        id: `ai-${normalize(it.name).replace(/ /g, "-")}`,
        name: it.name,
        syn: [],
        portion: it.portion || "1 raci\xF3n",
        grams: it.grams || 100,
        kcal: it.kcal,
        p: it.p,
        c: it.c,
        f: it.f,
        cat: "ia",
        ai: true
      };
      const alts = search(it.name, ctx2, 5).filter((f) => !f.estimated).slice(0, 3);
      return {
        text: it.name,
        key: normalize(it.name),
        food,
        mult: 1,
        alts,
        estimated: false,
        ai: true,
        lowConfidence: it.confidence != null && it.confidence < 0.6,
        label: food.portion,
        kcal: it.kcal,
        p: it.p,
        c: it.c,
        f: it.f
      };
    });
  }
  var aiParse = (text) => call("/api/parse", { text });
  var aiPhoto = (image, mime, note) => call("/api/photo", { image, mime, note }, 35e3, false, !aiReady() && giftLeft() > 0 ? { "X-Gift": "1" } : {});
  var GIFT_PHOTOS = 3;
  function giftLeft() {
    const g = getState().settings?.gift;
    return g && g.left != null ? g.left : GIFT_PHOTOS;
  }
  function setGiftLeft(n) {
    const st = getState();
    st.settings.gift = { left: Math.max(0, Math.min(GIFT_PHOTOS, +n || 0)) };
    save();
  }
  var giftAvailable = () => !aiReady() && !!aiConfig().url && giftLeft() > 0;
  var aiMenu = (image, mime) => call("/api/menu", { image, mime }, 5e4);
  var aiFridge = (image, mime, left, meal) => call("/api/fridge", { image, mime, left, meal }, 55e3, true);
  async function aiHealth() {
    const { url } = aiConfig();
    if (!url) return null;
    try {
      const r = await fetch(`${url}/health`);
      return r.ok ? await r.json() : null;
    } catch {
      return null;
    }
  }
  async function checkPromo(code) {
    const { url } = aiConfig();
    if (!url) throw new Error("sin-servidor");
    const clean = String(code || "").toUpperCase().replace(/\s+/g, "");
    const r = await fetch(url + "/api/promo/check", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Device": deviceId(), "X-Promo": clean },
      body: "{}"
    });
    if (r.status === 401) return false;
    if (!r.ok) throw new Error(`http-${r.status}`);
    const st = getState();
    st.settings.promo = { code: clean, ok: true, since: Date.now() };
    return true;
  }
  function aiErrorText(code, what = "la foto") {
    return {
      limite: "Has usado mucho la IA en la \xFAltima hora. Prueba m\xE1s tarde.",
      tiempo: "La IA ha tardado demasiado. Prueba otra vez.",
      timeout: "La IA ha tardado demasiado. Prueba otra vez.",
      rate_limited: "Has usado mucho la IA en la \xFAltima hora. Prueba m\xE1s tarde.",
      unauthorized: "Tu acceso a la IA no es v\xE1lido en este m\xF3vil. Revisa tu suscripci\xF3n o tu c\xF3digo de promotor.",
      clave: "El servidor de IA tiene un problema con la clave de Claude. Avisa al soporte de Velan\u2019s Fitness.",
      saldo: "La IA no est\xE1 disponible ahora mismo (saldo del servicio agotado). Prueba m\xE1s tarde.",
      modelo: "El servidor de IA est\xE1 mal configurado (modelo). Avisa al soporte de Velan\u2019s Fitness.",
      saturado: "La IA est\xE1 saturada ahora mismo. Prueba en un minuto.",
      imagen: "No se ha podido leer la imagen. Prueba con otra foto.",
      regalo_agotado: "Ya has usado tus 3 fotos de regalo. Con Premium puedes hacer todas las que quieras.",
      regalo_ocupado: "Hoy se han usado muchas fotos de regalo. Prueba ma\xF1ana.",
      limite_nevera: "Ya has usado tus 5 fotos de la nevera de hoy. Ma\xF1ana tendr\xE1s m\xE1s.",
      limite_dia: "Ya has usado tus 3 fotos de etiqueta gratis de hoy. Ma\xF1ana tendr\xE1s 3 m\xE1s, o con Premium tienes 20 al d\xEDa. Tambi\xE9n puedes a\xF1adirlo a mano.",
      limite_dia_premium: "Ya has usado tus 20 fotos de etiqueta de hoy. Ma\xF1ana tendr\xE1s m\xE1s. Tambi\xE9n puedes a\xF1adirlo a mano.",
      ilegible: "No he podido leer la tabla nutricional. Haz la foto m\xE1s cerca, recta y con buena luz.",
      too_big: "La foto es demasiado grande. Prueba con otra.",
      "sin-servidor": "No hay servidor de IA configurado."
    }[code] || `No se ha podido analizar ${what}. Revisa la conexi\xF3n. (${code})`;
  }
  async function readLabelPhoto(code, image, mime, name) {
    const { url, key, promo, play } = aiConfig();
    if (!url) throw new Error("sin-servidor");
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 4e4);
    try {
      const r = await fetch(`${url}/api/label`, {
        method: "POST",
        signal: ctrl.signal,
        headers: { "Content-Type": "application/json", "X-Device": deviceId(), ...key ? { "X-App-Key": key } : {}, ...promo ? { "X-Promo": promo } : {}, ...play ? { "X-Play-Token": play } : {} },
        body: JSON.stringify({ code, image, mime, name })
      });
      if (r.status === 429) {
        let j = {};
        try {
          j = await r.json();
        } catch {
        }
        throw new Error(j.error === "limite_dia" ? j.premium ? "limite_dia_premium" : "limite_dia" : "limite");
      }
      if (!r.ok) {
        let c = `http-${r.status}`;
        try {
          c = (await r.json()).error || c;
        } catch {
        }
        throw new Error(c);
      }
      return (await r.json()).product;
    } catch (e) {
      if (e.name === "AbortError") throw new Error("tiempo");
      throw e;
    } finally {
      clearTimeout(t);
    }
  }
  async function sendReport(data) {
    const { url } = aiConfig();
    if (!url) throw new Error("sin-servidor");
    const r = await fetch(`${url}/api/report`, { method: "POST", headers: { "Content-Type": "application/json", "X-Device": deviceId() }, body: JSON.stringify(data) });
    if (!r.ok) throw new Error("http-" + r.status);
    return true;
  }

  // node_modules/@capacitor/camera/dist/esm/index.js
  init_dist();

  // node_modules/@capacitor/camera/dist/esm/web.js
  init_dist();

  // node_modules/@capacitor/camera/dist/esm/definitions.js
  var CameraSource;
  (function(CameraSource2) {
    CameraSource2["Prompt"] = "PROMPT";
    CameraSource2["Camera"] = "CAMERA";
    CameraSource2["Photos"] = "PHOTOS";
  })(CameraSource || (CameraSource = {}));
  var CameraDirection;
  (function(CameraDirection2) {
    CameraDirection2["Rear"] = "REAR";
    CameraDirection2["Front"] = "FRONT";
  })(CameraDirection || (CameraDirection = {}));
  var CameraResultType;
  (function(CameraResultType2) {
    CameraResultType2["Uri"] = "uri";
    CameraResultType2["Base64"] = "base64";
    CameraResultType2["DataUrl"] = "dataUrl";
  })(CameraResultType || (CameraResultType = {}));
  var MediaType;
  (function(MediaType2) {
    MediaType2[MediaType2["Photo"] = 0] = "Photo";
    MediaType2[MediaType2["Video"] = 1] = "Video";
  })(MediaType || (MediaType = {}));
  var MediaTypeSelection;
  (function(MediaTypeSelection2) {
    MediaTypeSelection2[MediaTypeSelection2["Photo"] = 0] = "Photo";
    MediaTypeSelection2[MediaTypeSelection2["Video"] = 1] = "Video";
    MediaTypeSelection2[MediaTypeSelection2["All"] = 2] = "All";
  })(MediaTypeSelection || (MediaTypeSelection = {}));
  var EncodingType;
  (function(EncodingType2) {
    EncodingType2[EncodingType2["JPEG"] = 0] = "JPEG";
    EncodingType2[EncodingType2["PNG"] = 1] = "PNG";
  })(EncodingType || (EncodingType = {}));
  var CameraErrorCode;
  (function(CameraErrorCode2) {
    CameraErrorCode2["CameraPermissionDenied"] = "OS-PLUG-CAMR-0003";
    CameraErrorCode2["GalleryPermissionDenied"] = "OS-PLUG-CAMR-0005";
    CameraErrorCode2["NoCameraAvailable"] = "OS-PLUG-CAMR-0007";
    CameraErrorCode2["TakePhotoCancelled"] = "OS-PLUG-CAMR-0006";
    CameraErrorCode2["TakePhotoFailed"] = "OS-PLUG-CAMR-0010";
    CameraErrorCode2["TakePhotoInvalidArguments"] = "OS-PLUG-CAMR-0014";
    CameraErrorCode2["InvalidImageData"] = "OS-PLUG-CAMR-0008";
    CameraErrorCode2["EditPhotoFailed"] = "OS-PLUG-CAMR-0009";
    CameraErrorCode2["EditPhotoCancelled"] = "OS-PLUG-CAMR-0013";
    CameraErrorCode2["EditPhotoEmptyUri"] = "OS-PLUG-CAMR-0024";
    CameraErrorCode2["ImageNotFound"] = "OS-PLUG-CAMR-0011";
    CameraErrorCode2["ProcessImageFailed"] = "OS-PLUG-CAMR-0012";
    CameraErrorCode2["ChooseMediaFailed"] = "OS-PLUG-CAMR-0018";
    CameraErrorCode2["ChooseMediaCancelled"] = "OS-PLUG-CAMR-0020";
    CameraErrorCode2["MediaPathError"] = "OS-PLUG-CAMR-0021";
    CameraErrorCode2["FetchImageFromUriFailed"] = "OS-PLUG-CAMR-0028";
    CameraErrorCode2["RecordVideoFailed"] = "OS-PLUG-CAMR-0016";
    CameraErrorCode2["RecordVideoCancelled"] = "OS-PLUG-CAMR-0017";
    CameraErrorCode2["VideoNotFound"] = "OS-PLUG-CAMR-0025";
    CameraErrorCode2["PlayVideoFailed"] = "OS-PLUG-CAMR-0023";
    CameraErrorCode2["EncodeResultFailed"] = "OS-PLUG-CAMR-0019";
    CameraErrorCode2["FileNotFound"] = "OS-PLUG-CAMR-0027";
    CameraErrorCode2["InvalidArgument"] = "OS-PLUG-CAMR-0031";
    CameraErrorCode2["GeneralError"] = "OS-PLUG-CAMR-0026";
  })(CameraErrorCode || (CameraErrorCode = {}));

  // node_modules/@capacitor/camera/dist/esm/web.js
  var CameraWeb = class extends WebPlugin {
    async takePhoto(options) {
      return new Promise(async (resolve, reject) => {
        if (options.webUseInput) {
          this.takePhotoCameraInputExperience(options, resolve, reject);
        } else {
          this.takePhotoCameraExperience(options, resolve, reject);
        }
      });
    }
    async recordVideo(_options) {
      throw this.unimplemented("recordVideo is not implemented on Web.");
    }
    async playVideo(_options) {
      throw this.unimplemented("playVideo is not implemented on Web.");
    }
    async chooseFromGallery(options) {
      return new Promise(async (resolve, reject) => {
        this.galleryInputExperience(options, resolve, reject);
      });
    }
    async editPhoto(_options) {
      throw this.unimplemented("editPhoto is not implemented on Web.");
    }
    async editURIPhoto(_options) {
      throw this.unimplemented("editURIPhoto is not implemented on Web.");
    }
    async getPhoto(options) {
      return new Promise(async (resolve, reject) => {
        if (options.webUseInput || options.source === CameraSource.Photos) {
          this.fileInputExperience(options, resolve, reject);
        } else if (options.source === CameraSource.Prompt) {
          let actionSheet = document.querySelector("pwa-action-sheet");
          if (!actionSheet) {
            actionSheet = document.createElement("pwa-action-sheet");
            document.body.appendChild(actionSheet);
          }
          actionSheet.header = options.promptLabelHeader || "Photo";
          actionSheet.cancelable = false;
          actionSheet.options = [
            { title: options.promptLabelPhoto || "From Photos" },
            { title: options.promptLabelPicture || "Take Picture" }
          ];
          actionSheet.addEventListener("onSelection", async (e) => {
            const selection = e.detail;
            if (selection === 0) {
              this.fileInputExperience(options, resolve, reject);
            } else {
              this.cameraExperience(options, resolve, reject);
            }
          });
        } else {
          this.cameraExperience(options, resolve, reject);
        }
      });
    }
    async pickImages(_options) {
      return new Promise(async (resolve, reject) => {
        this.multipleFileInputExperience(resolve, reject);
      });
    }
    async cameraExperience(options, resolve, reject) {
      await this._setupPWACameraModal(options.direction, (photo) => this._getCameraPhoto(photo, options), () => this.fileInputExperience(options, resolve, reject), resolve, reject);
    }
    fileInputExperience(options, resolve, reject) {
      let input = document.querySelector("#_capacitor-camera-input");
      const cleanup = () => {
        var _a;
        (_a = input.parentNode) === null || _a === void 0 ? void 0 : _a.removeChild(input);
      };
      if (!input) {
        input = document.createElement("input");
        input.id = "_capacitor-camera-input";
        input.type = "file";
        input.hidden = true;
        document.body.appendChild(input);
        input.addEventListener("change", (_e) => {
          const file = input.files[0];
          let format = "jpeg";
          if (file.type === "image/png") {
            format = "png";
          } else if (file.type === "image/gif") {
            format = "gif";
          }
          if (options.resultType === "dataUrl" || options.resultType === "base64") {
            const reader = new FileReader();
            reader.addEventListener("load", () => {
              if (options.resultType === "dataUrl") {
                resolve({
                  dataUrl: reader.result,
                  format
                });
              } else if (options.resultType === "base64") {
                const b64 = reader.result.split(",")[1];
                resolve({
                  base64String: b64,
                  format
                });
              }
              cleanup();
            });
            reader.readAsDataURL(file);
          } else {
            resolve({
              webPath: URL.createObjectURL(file),
              format
            });
            cleanup();
          }
        });
        input.addEventListener("cancel", (_e) => {
          reject(new CapacitorException("User cancelled photos app"));
          cleanup();
        });
      }
      input.accept = "image/*";
      input.capture = true;
      if (options.source === CameraSource.Photos || options.source === CameraSource.Prompt) {
        input.removeAttribute("capture");
      } else if (options.direction === CameraDirection.Front) {
        input.capture = "user";
      } else if (options.direction === CameraDirection.Rear) {
        input.capture = "environment";
      }
      input.click();
    }
    multipleFileInputExperience(resolve, reject) {
      let input = document.querySelector("#_capacitor-camera-input-multiple");
      const cleanup = () => {
        var _a;
        (_a = input.parentNode) === null || _a === void 0 ? void 0 : _a.removeChild(input);
      };
      if (!input) {
        input = document.createElement("input");
        input.id = "_capacitor-camera-input-multiple";
        input.type = "file";
        input.hidden = true;
        input.multiple = true;
        document.body.appendChild(input);
        input.addEventListener("change", (_e) => {
          const photos = [];
          for (let i = 0; i < input.files.length; i++) {
            const file = input.files[i];
            let format = "jpeg";
            if (file.type === "image/png") {
              format = "png";
            } else if (file.type === "image/gif") {
              format = "gif";
            }
            photos.push({
              webPath: URL.createObjectURL(file),
              format
            });
          }
          resolve({ photos });
          cleanup();
        });
        input.addEventListener("cancel", (_e) => {
          reject(new CapacitorException("User cancelled photos app"));
          cleanup();
        });
      }
      input.accept = "image/*";
      input.click();
    }
    _getCameraPhoto(photo, options) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        const format = this._getFileFormat(photo);
        if (options.resultType === "uri") {
          resolve({
            webPath: URL.createObjectURL(photo),
            format,
            saved: false
          });
        } else {
          reader.readAsDataURL(photo);
          reader.onloadend = () => {
            const r = reader.result;
            if (options.resultType === "dataUrl") {
              resolve({
                dataUrl: r,
                format,
                saved: false
              });
            } else {
              resolve({
                base64String: r.split(",")[1],
                format,
                saved: false
              });
            }
          };
          reader.onerror = (e) => {
            reject(e);
          };
        }
      });
    }
    async takePhotoCameraExperience(options, resolve, reject) {
      await this._setupPWACameraModal(options.cameraDirection, (photo) => {
        var _a;
        return this._buildPhotoMediaResult(photo, (_a = options.includeMetadata) !== null && _a !== void 0 ? _a : false);
      }, () => this.takePhotoCameraInputExperience(options, resolve, reject), resolve, reject);
    }
    takePhotoCameraInputExperience(options, resolve, reject) {
      const input = this._createFileInput("_capacitor-camera-input-takephoto");
      const cleanup = () => {
        var _a;
        (_a = input.parentNode) === null || _a === void 0 ? void 0 : _a.removeChild(input);
      };
      input.onchange = async (_e) => {
        var _a;
        if (!this._validateFileInput(input, reject, cleanup)) {
          return;
        }
        const file = input.files[0];
        resolve(await this._buildPhotoMediaResult(file, (_a = options.includeMetadata) !== null && _a !== void 0 ? _a : false));
        cleanup();
      };
      input.oncancel = () => {
        reject(new CapacitorException("User cancelled photos app"));
        cleanup();
      };
      input.accept = "image/*";
      if (options.cameraDirection === CameraDirection.Front) {
        input.capture = "user";
      } else {
        input.capture = "environment";
      }
      input.click();
    }
    galleryInputExperience(options, resolve, reject) {
      var _a, _b;
      const input = this._createFileInput("_capacitor-camera-input-gallery");
      input.multiple = (_a = options.allowMultipleSelection) !== null && _a !== void 0 ? _a : false;
      const cleanup = () => {
        var _a2;
        (_a2 = input.parentNode) === null || _a2 === void 0 ? void 0 : _a2.removeChild(input);
      };
      input.onchange = async (_e) => {
        var _a2;
        if (!this._validateFileInput(input, reject, cleanup)) {
          return;
        }
        const results = [];
        for (let i = 0; i < input.files.length; i++) {
          const file = input.files[i];
          if (file.type.startsWith("image/")) {
            results.push(await this._buildPhotoMediaResult(file, (_a2 = options.includeMetadata) !== null && _a2 !== void 0 ? _a2 : false));
          } else if (file.type.startsWith("video/")) {
            const format = this._getFileFormat(file);
            let thumbnail;
            let resolution;
            let duration;
            try {
              const videoInfo = await this._getVideoMetadata(file);
              thumbnail = videoInfo.thumbnail;
              if (options.includeMetadata) {
                resolution = videoInfo.resolution;
                duration = videoInfo.duration;
              }
            } catch (e) {
              console.warn("Failed to get video metadata:", e);
            }
            const result = {
              type: MediaType.Video,
              thumbnail,
              webPath: URL.createObjectURL(file),
              saved: false
            };
            if (options.includeMetadata) {
              result.metadata = {
                format,
                resolution,
                size: file.size,
                creationDate: new Date(file.lastModified).toISOString(),
                duration
              };
            }
            results.push(result);
          }
        }
        resolve({ results });
        cleanup();
      };
      input.oncancel = () => {
        reject(new CapacitorException("User cancelled photos app"));
        cleanup();
      };
      const mediaType = (_b = options.mediaType) !== null && _b !== void 0 ? _b : MediaTypeSelection.Photo;
      if (mediaType === MediaTypeSelection.Photo) {
        input.accept = "image/*";
      } else if (mediaType === MediaTypeSelection.Video) {
        input.accept = "video/*";
      } else {
        input.accept = "image/*,video/*";
      }
      input.click();
    }
    _getFileFormat(file) {
      if (file.type === "image/png") {
        return "png";
      } else if (file.type === "image/gif") {
        return "gif";
      } else if (file.type.startsWith("video/")) {
        return file.type.split("/")[1];
      } else if (file.type.startsWith("image/")) {
        return "jpeg";
      }
      return file.type.split("/")[1] || "jpeg";
    }
    async _buildPhotoMediaResult(file, includeMetadata) {
      const format = this._getFileFormat(file);
      const thumbnail = await this._getBase64FromFile(file);
      const result = {
        type: MediaType.Photo,
        thumbnail,
        webPath: URL.createObjectURL(file),
        saved: false
      };
      if (includeMetadata) {
        const resolution = await this._getImageResolution(file);
        result.metadata = {
          format,
          resolution,
          size: file.size,
          creationDate: "lastModified" in file ? new Date(file.lastModified).toISOString() : (/* @__PURE__ */ new Date()).toISOString()
        };
      }
      return result;
    }
    _validateFileInput(input, reject, cleanup) {
      if (!input.files || input.files.length === 0) {
        const message = input.multiple ? "No files selected" : "No file selected";
        reject(new CapacitorException(message));
        cleanup();
        return false;
      }
      return true;
    }
    async _setupPWACameraModal(cameraDirection, onPhotoCallback, fallbackCallback, resolve, reject) {
      if (customElements.get("pwa-camera-modal")) {
        const cameraModal = document.createElement("pwa-camera-modal");
        cameraModal.facingMode = cameraDirection === CameraDirection.Front ? "user" : "environment";
        document.body.appendChild(cameraModal);
        try {
          await cameraModal.componentOnReady();
          cameraModal.addEventListener("onPhoto", async (e) => {
            const photo = e.detail;
            if (photo === null) {
              reject(new CapacitorException("User cancelled photos app"));
            } else if (photo instanceof Error) {
              reject(photo);
            } else {
              resolve(await onPhotoCallback(photo));
            }
            cameraModal.dismiss();
            document.body.removeChild(cameraModal);
          });
          cameraModal.present();
        } catch (_a) {
          fallbackCallback();
        }
      } else {
        console.error(`Unable to load PWA Element 'pwa-camera-modal'. See the docs: https://capacitorjs.com/docs/web/pwa-elements.`);
        fallbackCallback();
      }
    }
    _createFileInput(id) {
      let input = document.querySelector(`#${id}`);
      if (!input) {
        input = document.createElement("input");
        input.id = id;
        input.type = "file";
        input.hidden = true;
        document.body.appendChild(input);
      }
      return input;
    }
    async _getImageResolution(image) {
      try {
        const bitmap = await createImageBitmap(image);
        const resolution = `${bitmap.width}x${bitmap.height}`;
        bitmap.close();
        return resolution;
      } catch (e) {
        console.warn("Failed to get image resolution:", e);
        return void 0;
      }
    }
    _getBase64FromFile(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = reader.result;
          const base64 = dataUrl.split(",")[1];
          resolve(base64);
        };
        reader.onerror = (e) => {
          reject(e);
        };
        reader.readAsDataURL(file);
      });
    }
    _getVideoMetadata(videoFile) {
      return new Promise((resolve) => {
        const video = document.createElement("video");
        video.preload = "metadata";
        video.muted = true;
        video.onloadedmetadata = () => {
          const seekTime = Math.min(1, video.duration * 0.1);
          video.currentTime = seekTime;
        };
        video.onseeked = () => {
          const result = {
            resolution: `${video.videoWidth}x${video.videoHeight}`,
            duration: video.duration
          };
          try {
            const canvas = document.createElement("canvas");
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx2 = canvas.getContext("2d");
            if (ctx2) {
              ctx2.drawImage(video, 0, 0, canvas.width, canvas.height);
              result.thumbnail = canvas.toDataURL("image/jpeg", 0.8).split(",")[1];
            }
          } catch (e) {
            console.warn("Failed to generate video thumbnail:", e);
          }
          URL.revokeObjectURL(video.src);
          resolve(result);
        };
        video.onerror = () => {
          URL.revokeObjectURL(video.src);
          resolve({});
        };
        video.src = URL.createObjectURL(videoFile);
      });
    }
    async checkPermissions() {
      if (typeof navigator === "undefined" || !navigator.permissions) {
        throw this.unavailable("Permissions API not available in this browser");
      }
      try {
        const permission = await window.navigator.permissions.query({
          name: "camera"
        });
        return {
          camera: permission.state,
          photos: "granted"
        };
      } catch (_a) {
        throw this.unavailable("Camera permissions are not available in this browser");
      }
    }
    async requestPermissions() {
      throw this.unimplemented("Not implemented on web.");
    }
    async pickLimitedLibraryPhotos() {
      throw this.unavailable("Not implemented on web.");
    }
    async getLimitedLibraryPhotos() {
      throw this.unavailable("Not implemented on web.");
    }
  };
  var Camera = new CameraWeb();

  // node_modules/@capacitor/camera/dist/esm/index.js
  var Camera2 = registerPlugin("Camera", {
    web: () => new CameraWeb()
  });

  // src/photo.js
  async function shrink(src, max = 1024, quality = 0.75) {
    const img = new Image();
    img.decoding = "async";
    await new Promise((ok, ko) => {
      img.onload = ok;
      img.onerror = () => ko(new Error("imagen"));
      img.src = src;
    });
    if (!img.naturalWidth) throw new Error("imagen");
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    cv.getContext("2d").drawImage(img, 0, 0, w, h);
    const dataUrl = cv.toDataURL("image/jpeg", quality);
    return { dataUrl, base64: dataUrl.split(",")[1], mime: "image/jpeg" };
  }
  function pickFile(capture) {
    return new Promise((resolve) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      if (capture) input.setAttribute("capture", "environment");
      input.style.cssText = "position:fixed;left:-1000px;top:0;width:1px;height:1px;opacity:0;";
      document.body.appendChild(input);
      let done = false;
      const finish = (v) => {
        if (done) return;
        done = true;
        input.remove();
        resolve(v);
      };
      input.addEventListener("change", () => {
        const f = input.files && input.files[0];
        if (!f) return finish(null);
        const r = new FileReader();
        r.onload = () => finish(r.result);
        r.onerror = () => finish(null);
        r.readAsDataURL(f);
      });
      input.addEventListener("cancel", () => finish(null));
      input.click();
    });
  }
  async function getFoodPhoto(source) {
    let src = null;
    if (isNative) {
      try {
        if (source === "camera") {
          const r = await Camera2.takePhoto({ quality: 70, targetWidth: 1280, targetHeight: 1280, correctOrientation: true, editable: "no" });
          src = r.webPath || r.uri;
        } else {
          const r = await Camera2.chooseFromGallery({ quality: 70, targetWidth: 1280, targetHeight: 1280, correctOrientation: true, limit: 1 });
          src = r.results?.[0]?.webPath || r.results?.[0]?.uri;
        }
      } catch (e) {
        if (/cancel/i.test(e.message || "")) return null;
        throw e;
      }
    } else {
      src = await pickFile(source === "camera");
    }
    if (!src) return null;
    return shrink(src);
  }

  // node_modules/@capgo/native-purchases/dist/esm/index.js
  init_dist();

  // node_modules/@capgo/native-purchases/dist/esm/definitions.js
  var ATTRIBUTION_NETWORK;
  (function(ATTRIBUTION_NETWORK2) {
    ATTRIBUTION_NETWORK2[ATTRIBUTION_NETWORK2["APPLE_SEARCH_ADS"] = 0] = "APPLE_SEARCH_ADS";
    ATTRIBUTION_NETWORK2[ATTRIBUTION_NETWORK2["ADJUST"] = 1] = "ADJUST";
    ATTRIBUTION_NETWORK2[ATTRIBUTION_NETWORK2["APPSFLYER"] = 2] = "APPSFLYER";
    ATTRIBUTION_NETWORK2[ATTRIBUTION_NETWORK2["BRANCH"] = 3] = "BRANCH";
    ATTRIBUTION_NETWORK2[ATTRIBUTION_NETWORK2["TENJIN"] = 4] = "TENJIN";
    ATTRIBUTION_NETWORK2[ATTRIBUTION_NETWORK2["FACEBOOK"] = 5] = "FACEBOOK";
  })(ATTRIBUTION_NETWORK || (ATTRIBUTION_NETWORK = {}));
  var PURCHASE_TYPE;
  (function(PURCHASE_TYPE2) {
    PURCHASE_TYPE2["INAPP"] = "inapp";
    PURCHASE_TYPE2["SUBS"] = "subs";
  })(PURCHASE_TYPE || (PURCHASE_TYPE = {}));
  var BILLING_FEATURE;
  (function(BILLING_FEATURE2) {
    BILLING_FEATURE2[BILLING_FEATURE2["SUBSCRIPTIONS"] = 0] = "SUBSCRIPTIONS";
    BILLING_FEATURE2[BILLING_FEATURE2["SUBSCRIPTIONS_UPDATE"] = 1] = "SUBSCRIPTIONS_UPDATE";
    BILLING_FEATURE2[BILLING_FEATURE2["IN_APP_ITEMS_ON_VR"] = 2] = "IN_APP_ITEMS_ON_VR";
    BILLING_FEATURE2[BILLING_FEATURE2["SUBSCRIPTIONS_ON_VR"] = 3] = "SUBSCRIPTIONS_ON_VR";
    BILLING_FEATURE2[BILLING_FEATURE2["PRICE_CHANGE_CONFIRMATION"] = 4] = "PRICE_CHANGE_CONFIRMATION";
  })(BILLING_FEATURE || (BILLING_FEATURE = {}));
  var PRORATION_MODE;
  (function(PRORATION_MODE2) {
    PRORATION_MODE2[PRORATION_MODE2["UNKNOWN_SUBSCRIPTION_UPGRADE_DOWNGRADE_POLICY"] = 0] = "UNKNOWN_SUBSCRIPTION_UPGRADE_DOWNGRADE_POLICY";
    PRORATION_MODE2[PRORATION_MODE2["IMMEDIATE_WITH_TIME_PRORATION"] = 1] = "IMMEDIATE_WITH_TIME_PRORATION";
    PRORATION_MODE2[PRORATION_MODE2["IMMEDIATE_AND_CHARGE_PRORATED_PRICE"] = 2] = "IMMEDIATE_AND_CHARGE_PRORATED_PRICE";
    PRORATION_MODE2[PRORATION_MODE2["IMMEDIATE_WITHOUT_PRORATION"] = 3] = "IMMEDIATE_WITHOUT_PRORATION";
    PRORATION_MODE2[PRORATION_MODE2["DEFERRED"] = 4] = "DEFERRED";
  })(PRORATION_MODE || (PRORATION_MODE = {}));
  var PACKAGE_TYPE;
  (function(PACKAGE_TYPE2) {
    PACKAGE_TYPE2["UNKNOWN"] = "UNKNOWN";
    PACKAGE_TYPE2["CUSTOM"] = "CUSTOM";
    PACKAGE_TYPE2["LIFETIME"] = "LIFETIME";
    PACKAGE_TYPE2["ANNUAL"] = "ANNUAL";
    PACKAGE_TYPE2["SIX_MONTH"] = "SIX_MONTH";
    PACKAGE_TYPE2["THREE_MONTH"] = "THREE_MONTH";
    PACKAGE_TYPE2["TWO_MONTH"] = "TWO_MONTH";
    PACKAGE_TYPE2["MONTHLY"] = "MONTHLY";
    PACKAGE_TYPE2["WEEKLY"] = "WEEKLY";
  })(PACKAGE_TYPE || (PACKAGE_TYPE = {}));
  var INTRO_ELIGIBILITY_STATUS;
  (function(INTRO_ELIGIBILITY_STATUS2) {
    INTRO_ELIGIBILITY_STATUS2[INTRO_ELIGIBILITY_STATUS2["INTRO_ELIGIBILITY_STATUS_UNKNOWN"] = 0] = "INTRO_ELIGIBILITY_STATUS_UNKNOWN";
    INTRO_ELIGIBILITY_STATUS2[INTRO_ELIGIBILITY_STATUS2["INTRO_ELIGIBILITY_STATUS_INELIGIBLE"] = 1] = "INTRO_ELIGIBILITY_STATUS_INELIGIBLE";
    INTRO_ELIGIBILITY_STATUS2[INTRO_ELIGIBILITY_STATUS2["INTRO_ELIGIBILITY_STATUS_ELIGIBLE"] = 2] = "INTRO_ELIGIBILITY_STATUS_ELIGIBLE";
  })(INTRO_ELIGIBILITY_STATUS || (INTRO_ELIGIBILITY_STATUS = {}));

  // node_modules/@capgo/native-purchases/dist/esm/index.js
  var NativePurchases = registerPlugin("NativePurchases", {
    web: () => Promise.resolve().then(() => (init_web9(), web_exports9)).then((m) => new m.NativePurchasesWeb())
  });

  // src/premium.js
  function prem() {
    const st = getState();
    if (!st.premium) st.premium = { active: false, trialStart: null, plan: null };
    return st.premium;
  }
  function isPremium() {
    return !!prem().active || !!getState().settings?.promo?.ok;
  }
  function premiumStatus() {
    const p = prem();
    if (p.active) return { kind: "active", plan: p.plan };
    if (getState().settings?.promo?.ok) return { kind: "promo" };
    return { kind: "free" };
  }
  var billing = null;
  async function billingSupported() {
    if (!isNative) return false;
    if (billing != null) return billing;
    try {
      billing = (await NativePurchases.isBillingSupported()).isBillingSupported;
    } catch {
      billing = false;
    }
    return billing;
  }
  function trialDays(d) {
    if (!d || d.price > 0) return 0;
    const per = d.subscriptionPeriod || {};
    const n = (per.numberOfUnits || 1) * (d.numberOfPeriods || 1);
    const unit = per.unitString || ["day", "week", "month", "year"][per.unit] || "day";
    return n * ({ day: 1, week: 7, month: 30, year: 365 }[unit] || 1);
  }
  async function loadPlans() {
    if (!await billingSupported()) return PLANS.map((p) => ({ ...p, trial: 0 }));
    try {
      const { products } = await NativePurchases.getProducts({ productIdentifiers: [SUBSCRIPTION_ID], productType: PURCHASE_TYPE.SUBS });
      const out = PLANS.map((p) => {
        const lines = products.filter((x) => x.planIdentifier === p.id);
        const base = lines.find((x) => !x.offerId) || lines[0] || null;
        const offer = lines.find((x) => x.offerId && trialDays(x.introductoryPrice) > 0) || null;
        const prod = offer || base;
        if (!prod) return { ...p, trial: 0, missing: true };
        return { ...p, price: (base || prod).priceString, amount: (base || prod).price, currency: (base || prod).currencySymbol || "\u20AC", product: prod, trial: offer ? trialDays(offer.introductoryPrice) : 0 };
      });
      const fmt = (n, c) => `${n.toFixed(2).replace(".", ",")} ${c}`;
      const m = out.find((p) => p.id === "mensual");
      const a = out.find((p) => p.id === "anual");
      if (a?.amount) a.perMonth = `${fmt(a.amount / 12, a.currency)} al mes`;
      if (a?.amount && m?.amount) {
        const save2 = Math.round((1 - a.amount / (m.amount * 12)) * 100);
        a.badge = save2 >= 5 ? `Ahorra ${save2} %` : "";
      }
      return out;
    } catch {
      return PLANS.map((p) => ({ ...p, trial: 0 }));
    }
  }
  async function buy(plan) {
    if (!await billingSupported()) throw new Error("sin-facturacion");
    const opts = { productIdentifier: SUBSCRIPTION_ID, planIdentifier: plan.id, productType: PURCHASE_TYPE.SUBS };
    if (plan.product?.offerToken) opts.offerToken = plan.product.offerToken;
    await NativePurchases.purchaseProduct(opts);
    await refresh();
    return isPremium();
  }
  async function refresh() {
    if (!await billingSupported()) return;
    try {
      const { purchases } = await NativePurchases.getPurchases({ productType: PURCHASE_TYPE.SUBS });
      const live = purchases.find((t) => t.productIdentifier === SUBSCRIPTION_ID && (t.isActive || ["subscribed", "inGracePeriod"].includes(t.subscriptionState) || t.purchaseState === "PURCHASED" || t.purchaseState === "1"));
      const p = prem();
      p.active = !!live;
      p.plan = live?.planIdentifier || p.plan;
      p.checkedAt = Date.now();
      p.token = live ? live.purchaseToken || live.transactionId || "" : "";
      save();
    } catch {
    }
  }
  async function restore() {
    if (!await billingSupported()) return false;
    try {
      await NativePurchases.restorePurchases();
    } catch {
    }
    await refresh();
    return isPremium();
  }
  async function manage() {
    if (await billingSupported()) {
      try {
        await NativePurchases.manageSubscriptions();
      } catch {
      }
    }
  }

  // src/errors.js
  var sent = 0;
  var seen = /* @__PURE__ */ new Set();
  var whereFn = () => "";
  var clip = (t, n) => String(t || "").replace(/https?:\/\/[^\s)]+\/([^/\s):]+)/g, "$1").slice(0, n);
  function report(msg, stack) {
    if (!AI_URL || sent >= 3) return;
    const m = clip(msg, 200);
    if (!m || seen.has(m)) return;
    if (/ResizeObserver loop|Script error\.?$|AbortError|Load failed|Failed to fetch|NetworkError/i.test(m)) return;
    seen.add(m);
    sent++;
    let device = "";
    try {
      device = JSON.parse(localStorage.getItem("comidas.v1") || "{}").settings?.deviceId || "";
    } catch {
    }
    const body = JSON.stringify({ msg: m, stack: clip(stack, 600), where: clip(whereFn(), 60), v: APP_VERSION, p: window.Capacitor?.getPlatform?.() || "web" });
    try {
      fetch(`${AI_URL}/api/error`, { method: "POST", headers: { "Content-Type": "application/json", "X-Device": device }, body, keepalive: true }).catch(() => {
      });
    } catch {
    }
  }
  function initErrorReports(where) {
    if (where) whereFn = where;
    window.addEventListener("error", (e) => report(e.message || e.error?.message, e.error?.stack || `${e.filename || ""}:${e.lineno || ""}`));
    window.addEventListener("unhandledrejection", (e) => {
      const r = e.reason;
      report(r?.message || String(r), r?.stack || "");
    });
  }
  var sentUnknown = /* @__PURE__ */ new Set();
  function reportUnknown(names) {
    if (!AI_URL) return;
    let day = "", n = 0;
    try {
      [day, n] = JSON.parse(localStorage.getItem("velans.unk") || '["",0]');
    } catch {
    }
    const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    if (day !== today) {
      day = today;
      n = 0;
    }
    const list = [...new Set((names || []).map((x) => String(x || "").toLowerCase().replace(/\s+/g, " ").trim()))].filter((x) => x.length >= 3 && x.length <= 60 && /[a-zñáéíóúü]{3}/.test(x) && !sentUnknown.has(x)).slice(0, 3);
    if (!list.length || n >= 10) return;
    list.forEach((x) => sentUnknown.add(x));
    n += list.length;
    try {
      localStorage.setItem("velans.unk", JSON.stringify([day, n]));
    } catch {
    }
    try {
      fetch(`${AI_URL}/api/unknown`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: list }), keepalive: true }).catch(() => {
      });
    } catch {
    }
  }

  // src/icons.js
  var P = {
    home: '<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    camera: '<path d="M4 8h3l1.6-2.5h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    left: '<path d="m14.5 6-6 6 6 6"/>',
    right: '<path d="m9.5 6 6 6-6 6"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    barcode: '<path d="M4 5v14M7 5v14M10.5 5v14M14 5v14M16.5 5v14M20 5v14"/>',
    fridge: '<rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M6 9.5h12M9 5.5v2M9 12.5v3"/>',
    pot: '<path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 10h2M20 10h2M9 6.5c0-1 1-1 1-2M13 6.5c0-1 1-1 1-2"/>',
    menu: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>',
    pencil: '<path d="M15.5 4.5 19.5 8.5 9 19H5v-4z"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    gallery: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    repeat: '<path d="M4 12a8 8 0 0 1 13.7-5.6L20 9M20 4v5h-5M20 12a8 8 0 0 1-13.7 5.6L4 15M4 20v-5h5"/>',
    crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
    // comidas
    desayuno: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M7 3.5c0 1.2 1 1.3 1 2.5M11 3.5c0 1.2 1 1.3 1 2.5"/>',
    almuerzo: '<path d="M3 11.5c0-3 4-5.5 9-5.5s9 2.5 9 5.5zM3 14.5h18M4 17.5h16a0 0 0 0 1 0 0 2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/>',
    comida: '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="3.5"/><path d="M2.5 4v5a1.5 1.5 0 0 0 3 0V4M4 9v11M21.5 4c-1.6 0-2.5 2-2.5 5h2.5v11"/>',
    merienda: '<path d="M12 7.5c-1.5-1-4.5-1.2-6 .8-1.7 2.3-.5 6.6 1.5 9.2 1.3 1.7 2.6 2 4.5 1.2 1.9.8 3.2.5 4.5-1.2 2-2.6 3.2-6.9 1.5-9.2-1.5-2-4.5-1.8-6-.8zM12 7.5c0-2 1-3.5 3-4"/>',
    cena: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
    // ── iconos finos para medallas, récords y alimentos ──
    flame: '<path d="M12 21c-3.6 0-6-2.4-6-5.7 0-3.3 2.3-5 3.4-7.6.5 1.6 1.4 2.6 2.4 3.1C12 7 13.4 4.6 15.3 3c-.3 3 3 5.5 3 9.9 0 4.6-2.7 8.1-6.3 8.1z"/><path d="M12 21c-1.6 0-2.7-1.1-2.7-2.6 0-1.7 1.6-2.6 2.3-4 .9 1.1 3.1 2 3.1 4 0 1.5-1.1 2.6-2.7 2.6z"/>',
    send: '<path d="M4.5 12 20 4.5l-4.2 15-4.3-6.2z"/><path d="M11.5 13.3 20 4.5"/>',
    party: '<path d="M4 20.5 8.6 7.8l7.6 7.6zM14 4.2c.9 1.1.9 2.5 0 3.6M18.6 9.2c1.1-.6 2.3-.6 3.2.2M16.2 2.8l.6 1.4M20.3 5l-1.4.6M12.2 11.8c1.4-1.9 3.4-3 5.6-3.1"/>',
    drop: '<path d="M12 3.2c3.3 4 6 7.4 6 10.6a6 6 0 0 1-12 0c0-3.2 2.7-6.6 6-10.6z"/>',
    star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8L3.5 9.7l5.9-.8z"/>',
    run: '<circle cx="14.5" cy="4.8" r="1.8"/><path d="m9 21 2.6-5.6 2.9 2.4V22M7 11.5l3-3.3 3.6.6 2.3 3.2 2.6.7M11.6 15.4 10.2 9"/>',
    heart: '<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z"/>',
    steps: '<path d="M8.5 3.5c1.6 0 2.4 1.8 2.4 4s-.9 4-2.4 4-2.4-1.5-2.4-3.6.8-4.4 2.4-4.4zM6.5 14h4l-.4 2.5a2 2 0 0 1-3.5.2zM15.5 8c1.6 0 2.4 1.8 2.4 4s-.9 4-2.4 4-2.4-1.5-2.4-3.6S13.9 8 15.5 8zM13.5 18.5h4l-.4 2a2 2 0 0 1-3.6.1z"/>',
    bolt: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
    pen: '<path d="M4 20l1.2-4.6L16 4.6a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8z"/><path d="M14.5 6.1l3.4 3.4M4 20h7"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    calcheck: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M8.8 15.2l2.2 2.2 4.3-4.6"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    muscle: '<path d="M6.5 20c-1.8-2.4-2.6-5.3-2-8.3.4-2 1.7-3.4 3.4-3.6L9.6 4h3.2l-.9 3.6-2.2.6c.8 1.5 2.5 2.2 4.3 1.8 2.9-.7 5.8.9 6.4 3.7.7 3.2-1.3 6.3-4.6 6.3z"/>',
    plate: '<circle cx="12" cy="12.5" r="6.5"/><circle cx="12" cy="12.5" r="3.6"/><path d="M2.5 4v5a1.5 1.5 0 0 0 3 0V4M4 9v11M21.5 4c-1.6 0-2.5 2-2.5 5h2.5v11"/>',
    scale: '<path d="M12 4v16M7 20h10M5 7h14M5 7l-2.5 6a2.8 2.8 0 0 0 5 0zM19 7l-2.5 6a2.8 2.8 0 0 0 5 0z"/><circle cx="12" cy="4" r="1"/>',
    lotus: '<path d="M12 19c-4.5 0-8-2.4-9-5.5 2.6-.4 5 .4 6.5 2M12 19c4.5 0 8-2.4 9-5.5-2.6-.4-5 .4-6.5 2M12 19c-2.6-1.8-3.8-4.6-3-8.2.8-2.4 1.8-3.9 3-5.3 1.2 1.4 2.2 2.9 3 5.3.8 3.6-.4 6.4-3 8.2z"/>',
    trend: '<path d="M3.5 17.5l5.5-5.5 4 4 7.5-8"/><path d="M15.5 8h5v5"/>',
    compass: '<circle cx="12" cy="12" r="8.5"/><path d="m15.6 8.4-2.1 5.1-5.1 2.1 2.1-5.1z"/>',
    chef: '<path d="M7 13.5V19h10v-5.5M7 13.5a4 4 0 0 1-1.3-7.6 4.5 4.5 0 0 1 8.5-1.2 4 4 0 0 1 4.1 6.4 3.9 3.9 0 0 1-1.3 2.4M7 16h10"/>',
    lens: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5M8 10.5a2.5 2.5 0 0 1 2.5-2.5"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5v1.5A3.5 3.5 0 0 0 8 11M16 6h3.5v1.5A3.5 3.5 0 0 1 16 11M12 13v3.5M8.5 20h7M9.5 20l.5-3.5h4l.5 3.5"/>',
    coffee: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M7 3.5c0 1.2 1 1.3 1 2.5M11 3.5c0 1.2 1 1.3 1 2.5"/>',
    glass: '<path d="M6.5 4h11l-1.5 15a1.6 1.6 0 0 1-1.6 1.5H9.6A1.6 1.6 0 0 1 8 19z"/><path d="M7.3 9.5h9.4"/>',
    wine: '<path d="M8 3.5h8c.4 3.6-.2 6.8-4 7.6-3.8-.8-4.4-4-4-7.6zM12 11v8.5M8.5 20.5h7M8.2 7h7.6"/>',
    beer: '<path d="M6 7.5h9.5V19a1.5 1.5 0 0 1-1.5 1.5H7.5A1.5 1.5 0 0 1 6 19zM15.5 10h2a1.5 1.5 0 0 1 1.5 1.5V15a1.5 1.5 0 0 1-1.5 1.5h-2M6 7.5c-.3-2 1-3.5 3-3.5.6-1 1.6-1.5 2.8-1.2 1 .3 1.6 1 1.8 1.8 1.6 0 2.4 1.4 1.9 2.9"/>',
    bread: '<path d="M4.5 11.5c-1.4-.6-2-1.7-2-2.9C2.5 6.3 5.5 4.5 12 4.5s9.5 1.8 9.5 4.1c0 1.2-.6 2.3-2 2.9V19a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1z"/>',
    egg: '<path d="M12 3.5c3.3 0 6 5.4 6 9.8a6 6 0 0 1-12 0c0-4.4 2.7-9.8 6-9.8z"/>',
    fish: '<path d="M3 12c3-4 6.5-5.5 10-5.5 3.4 0 5.7 2.3 7 5.5-1.3 3.2-3.6 5.5-7 5.5-3.5 0-7-1.5-10-5.5zM3 12l-1 3.5M3 12 2 8.5"/><circle cx="16.5" cy="11" r=".9"/>',
    meat: '<path d="M14.5 4.5c3.3 0 5.5 2.6 5.5 5.6 0 4.3-4.8 9.4-10.2 9.4-3 0-5.3-2.1-5.3-4.9 0-3 2.3-4.6 3.8-6.8 1.4-2 3.3-3.3 6.2-3.3z"/><circle cx="14" cy="10" r="2"/>',
    leaf: '<path d="M5 19c-.5-7.5 4-14 15-14.5C19.8 15 13 19.6 5 19zM5 19c3-5 6.5-8 10-10"/>',
    pot2: '<path d="M4 10h16v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM2 10h2M20 10h2M9 6.5c0-1 1-1 1-2M13 6.5c0-1 1-1 1-2"/>',
    apple: '<path d="M12 7.5c-1.5-1-4.5-1.2-6 .8-1.7 2.3-.5 6.6 1.5 9.2 1.3 1.7 2.6 2 4.5 1.2 1.9.8 3.2.5 4.5-1.2 2-2.6 3.2-6.9 1.5-9.2-1.5-2-4.5-1.8-6-.8zM12 7.5c0-2 1-3.5 3-4"/>',
    cheese: '<path d="M3 17.5V11l13-6.5 5 6.5v6.5z"/><path d="M3 11h18"/><circle cx="8" cy="14.5" r="1.2"/><circle cx="15" cy="15" r="1.5"/>',
    cake: '<path d="M4 20.5h16V13a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2zM4 15.5c1.3 1 2.7 1 4 0s2.7-1 4 0 2.7 1 4 0 2.7-1 4 0M12 11V8M12 8c-.9 0-1.3-.7-1.3-1.4 0-.9 1.3-2.1 1.3-2.1s1.3 1.2 1.3 2.1c0 .7-.4 1.4-1.3 1.4z"/>',
    sandwich: '<path d="M3 10.5 12 5l9 5.5zM3.5 13.5h17M4 16.5h16l-1 2.5H5z"/>',
    burger: '<path d="M4 11a8 8 0 0 1 16 0zM3.5 14h17M4.5 17h15a1.5 1.5 0 0 1-1.5 2h-12a1.5 1.5 0 0 1-1.5-2z"/>',
    bowl: '<path d="M3 11h18a9 9 0 0 1-18 0zM8 20h8M9 7.5c0-1 1-1 1-2M13 7.5c0-1 1-1 1-2"/>',
    olive: '<ellipse cx="9.5" cy="14" rx="4" ry="5.5" transform="rotate(-25 9.5 14)"/><path d="M12 8.5c1.5-3 4-4.5 8-4.5-.5 3-2.5 5-6 5.5"/>'
  };
  function icon(name, cls = "") {
    return `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ""}</svg>`;
  }
  function plateArt(cls = "") {
    return `<svg class="${cls}" viewBox="0 0 240 180" aria-hidden="true">
    <ellipse cx="120" cy="160" rx="92" ry="10" fill="var(--shadow-c)"/>
    <circle cx="120" cy="92" r="78" fill="var(--plate)"/>
    <circle cx="120" cy="92" r="60" fill="var(--plate-in)"/>
    <path d="M80 70c10-14 30-16 44-6-6 16-26 22-44 6z" fill="#7FA046"/>
    <path d="M82 70c14 0 28-2 40-6" stroke="#5D7A2E" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="146" cy="82" r="20" fill="#E0522F"/>
    <circle cx="146" cy="82" r="13" fill="#F07050"/>
    <path d="M141 64c3-4 8-4 11 0-3 3-8 3-11 0z" fill="#5D7A2E"/>
    <ellipse cx="104" cy="112" rx="8" ry="6" fill="#3E4A2A"/>
    <ellipse cx="120" cy="120" rx="8" ry="6" fill="#56662F"/>
    <ellipse cx="96" cy="96" rx="7" ry="5.5" fill="#3E4A2A"/>
    <path d="M136 108h34a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6h-34a6 6 0 0 1-6-6v-8a6 6 0 0 1 6-6z" fill="#E7B66A" transform="rotate(-12 153 118)"/>
    <path d="M140 112h26" stroke="#C99448" stroke-width="2.5" stroke-linecap="round" transform="rotate(-12 153 118)"/>
    <circle cx="190" cy="40" r="5" fill="#F2B544"/><circle cx="48" cy="52" r="3.5" fill="#E98A4D"/><circle cx="206" cy="128" r="3" fill="#8DA65A"/>
  </svg>`;
  }

  // src/main.js
  var $root = document.getElementById("app");
  var $sheet = document.getElementById("sheet");
  var $toast = document.getElementById("toast");
  var $fx = document.getElementById("fx");
  var ui = {
    tab: "hoy",
    date: todayStr(),
    sheet: null,
    searchQ: "",
    composer: "",
    forcedMeal: null,
    busy: false,
    thinking: false,
    step: 0,
    lastKcal: null,
    confirmReset: false
  };
  var esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  var n0 = (n) => Math.round(n).toLocaleString("es-ES");
  var ctx = () => ({ custom: getState().custom, learned: getState().learned });
  var mealName = (id) => MEALS.find((m) => m.id === id)?.name || id;
  var nowTime = () => {
    const d = /* @__PURE__ */ new Date();
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  };
  var defaultMeal = () => ui.forcedMeal || (ui.date === todayStr() ? mealForTime() : "comida");
  var PORTIONS = [1, 2, 3];
  var WHOLE_UNITS = /^(taza|tazas|tacita|lata|latas|cana|canas|tercio|tercios|botellin|botella|botellita|copa|copas|copita|chupito|vaso|vasos|jarra|catavino|unidad|unidades|pieza|piezas|huevo|bolsa|bolsita|barrita|sobre|capsula|cucharada|cucharadas|cucharadita|onza|onzas|rebanada|rebanadas|loncha|lonchas|tapa|montadito|pincho|bombon|termo|dosis|tarrina|cucurucho|cono|bote|tarro|vaso grande|vaso mediano)$/;
  var DIVISIBLE_UNITS = /^(plato|platos|plato grande|platito|racion|raciones|racion grande|racion mediana|media racion|porcion|porciones|bol|bol pequeno|cuenco|cazuela|g|kg|ml|l|cl|gramos|litro|litros|punado|punados|punadito|cucharon|cacito|chorrito|tazon|bandeja|parte|filete|tajada|rodajas|trozos|mitades|cuarto|menu|taper|racimo|paquete|cubo mediano|pollo|cucharada de alioli)$/;
  var HALF_FOODS = /bocadillo|bocata|s[aá]ndwich|tostada|tosta|pizza|tortilla|empanada|hamburguesa|kebab|d[uü]r[uü]m|burrito|wrap|barra|mollete|serranito|pepito|baguette|bagel|chapata|croissant mixto|napolitana|ensaimada|bizcocho|tarta|pastel/i;
  function portionMode(food) {
    if (!food) return { mode: "free", n: 1 };
    const m = /^(\d+)\s+(.+)$/.exec(normalize(String(food.portion || "").replace(/\s*\(.*\)\s*$/, "")));
    const n = m ? +m[1] : 1;
    const unit = m ? m[2].replace(/\s*\(.*\)$/, "").trim() : "";
    if (food.cat === "bocadillo" || HALF_FOODS.test(food.name)) return { mode: "half", n: 1 };
    if (unit && (WHOLE_UNITS.test(unit) || !DIVISIBLE_UNITS.test(unit))) return { mode: "whole", n, unit: m[2].replace(/\s*\(.*\)$/, "") };
    return { mode: "free", n: 1 };
  }
  function portionSteps(food) {
    const pm = portionMode(food);
    if (pm.mode === "half") return [0.5, 1, 2, 3];
    if (pm.mode === "whole") {
      if (pm.n > 1) {
        const counts = [.../* @__PURE__ */ new Set([1, 2, 3, pm.n, pm.n * 2])].filter((k) => k <= pm.n * 2).sort((a, b) => a - b).slice(0, 6);
        return counts.map((k) => Math.round(k / pm.n * 1e3) / 1e3);
      }
      return [1, 2, 3, 4, 5];
    }
    return PORTIONS;
  }
  function portionLabel(food) {
    const pm = portionMode(food);
    if (pm.mode === "whole" && pm.n > 1) return `\xBFCu\xE1ntas ${pm.unit}?`;
    return `Cantidad (1 raci\xF3n = ${food.portion})`;
  }
  var CAT_ICON = {
    bebida: "glass",
    desayuno: "coffee",
    pan: "bread",
    bolleria: "cake",
    lacteo: "glass",
    embutido: "meat",
    huevo: "egg",
    basico: "olive",
    bocadillo: "sandwich",
    plato: "bowl",
    arroz: "bowl",
    cuchara: "pot2",
    pasta: "bowl",
    verdura: "leaf",
    carne: "meat",
    pescado: "fish",
    tapa: "olive",
    snack: "olive",
    rapida: "burger",
    fruta: "apple",
    postre: "cake",
    dulce: "cake",
    receta: "chef",
    producto: "barcode",
    propio: "pen",
    ia: "spark"
  };
  var DRINK_ICONS = [
    [/caf|cortado|t[eé] |infusi|chocolate|cacao|colacao/i, "coffee"],
    [/cerveza|caña|tercio/i, "beer"],
    [/vino|tinto|vermut|cava|gin|cubata|copa/i, "wine"]
  ];
  var FOOD_ICONS = [
    [/gamba|langostino|marisco|carabinero|mejill|almeja|berberecho|navaja|ostra|vieira|pulpo|calamar|sepia|chipir|choco|merluza|bacalao|atún|salmón|boquer|sardina|pescado|dorada|lubina/i, "fish"],
    [/judías|alubias|lentejas|garbanzos|fabada|potaje|cocido|sopa|crema|caldo/i, "pot2"],
    [/huevo|tortilla|revuelto/i, "egg"],
    [/hamburguesa|pizza|perrito|kebab/i, "burger"],
    [/pollo|alitas|nuggets|lomo|filete|entrecot|secreto|chuleta|jamón|chorizo/i, "meat"],
    [/helado|tarta|flan|natillas|bizcocho|turrón|polvorón|roscón|churro/i, "cake"],
    [/queso/i, "cheese"],
    [/pan |tostada|baguette/i, "bread"],
    [/ensalada|verdura|menestra|pimiento/i, "leaf"],
    [/plátano|naranja|mandarina|fresa|sandía|melón|uva|manzana|pera|kiwi|fruta/i, "apple"],
    [/aceituna|aguacate/i, "olive"],
    [/bocadillo|montadito|sándwich|bocata/i, "sandwich"]
  ];
  var catIcon = (f) => {
    const name = `${f?.name || ""} `;
    let k = null;
    if (f?.cat === "bebida" || f?.ai || f?.cat === "ia") k = DRINK_ICONS.find(([re]) => re.test(name))?.[1] || (/infusi|manzanilla|poleo|(^|\s)t[eé](\s|$)|zumo|agua|leche|batido|refresco|cola/i.test(name) ? /infusi|manzanilla|poleo|(^|\s)t[eé](\s|$)/i.test(name) ? "coffee" : "glass" : null);
    if (!k) k = FOOD_ICONS.find(([re]) => re.test(name))?.[1];
    return icon(k || CAT_ICON[f?.cat] || "plate", "gi");
  };
  function greeting() {
    const h = (/* @__PURE__ */ new Date()).getHours();
    const name = getState().profile?.name;
    const g = h < 6 ? "Buenas noches" : h < 13 ? "Buenos d\xEDas" : h < 21 ? "Buenas tardes" : "Buenas noches";
    return name ? `${g}, ${name}` : g;
  }
  function dateLabel(d) {
    const t = todayStr();
    const long = dateObj(d).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });
    if (d === t) return `Hoy \xB7 ${long}`;
    if (d === addDays(t, -1)) return `Ayer \xB7 ${long}`;
    return long;
  }
  var toastTimer;
  function toast(msg, undo) {
    clearTimeout(toastTimer);
    $toast.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button data-act="undo">Deshacer</button>' : ""}`;
    $toast.classList.add("show");
    toast.undo = undo || null;
    toastTimer = setTimeout(() => $toast.classList.remove("show"), undo ? 5e3 : 2800);
  }
  function confetti() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const colors = ["#F6E7C1", "#D9BC82", "#A9884B", "#E6E8EB", "#B9BCC2", "#F2D78E"];
    $fx.innerHTML = Array.from({ length: 60 }, (_, i) => {
      const x = Math.random() * 100, d = 1.6 + Math.random() * 1.4, delay = Math.random() * 0.4, r = Math.random() * 360, s = 6 + Math.random() * 6;
      return `<i style="left:${x}%;width:${s}px;height:${s * 0.45}px;background:${colors[i % colors.length]};animation-duration:${d}s;animation-delay:${delay}s;transform:rotate(${r}deg)"></i>`;
    }).join("");
    setTimeout(() => {
      $fx.innerHTML = "";
    }, 3500);
  }
  function maybeAskReview() {
    const st = getState();
    const r = st.settings.review || { n: 0, at: 0 };
    if (!isNative || ui.sheet || r.n >= 3 || Date.now() - r.at < 120 * 864e5) return;
    const days = new Set(st.entries.map((e) => e.date)).size;
    if (days < 5 || streak() < 3) return;
    st.settings.review = { n: r.n + 1, at: Date.now() };
    save();
    setTimeout(() => requestReview(), 1200);
  }
  function celebrate() {
    const fresh = checkAchievements();
    if (!fresh.length) {
      maybeAskReview();
      return;
    }
    confetti();
    tap(true);
    const a = fresh[0];
    openSheet({ type: "achievement", a, more: fresh.length - 1 });
  }
  function entryFromItem(item, meal, date, src) {
    const f = item.food;
    const food = { id: f.id, name: f.name, portion: f.portion, grams: f.grams, kcal: f.kcal, p: f.p, c: f.c, f: f.f, cat: f.cat };
    if (item.estimated || f.estimated) food.estimated = true;
    if (f.estimatedFrom) food.estimatedFrom = f.estimatedFrom;
    if (f.ai) food.ai = true;
    const e = {
      id: uid(),
      date,
      meal,
      time: date === todayStr() ? nowTime() : null,
      ts: Date.now(),
      food,
      mult: item.mult,
      label: item.label || describe(f, item.mult),
      ...nutrients(f, item.mult)
    };
    if (src) e.src = src;
    return e;
  }
  var WATER_IDS = /* @__PURE__ */ new Set(["agua", "agua-botella", "agua-litro", "agua-grande"]);
  function addEntries(items, meal, date = ui.date, src) {
    const st = getState();
    const water = items.filter((it) => WATER_IDS.has(it.food?.id));
    if (water.length) {
      const ml = water.reduce((a, it) => a + Math.round((it.food.grams || 250) * it.mult), 0);
      setWater(date, waterFor(date) + ml);
      items = items.filter((it) => !WATER_IDS.has(it.food?.id));
      if (!items.length) {
        tap(true);
        toast(`+${(ml / 1e3).toLocaleString("es-ES", { maximumFractionDigits: 2 })} L de agua`);
        return;
      }
    }
    const added = items.map((it) => entryFromItem(it, meal, date, src));
    st.entries.push(...added);
    save();
    tap(true);
    const kcal = added.reduce((a, e) => a + e.kcal, 0);
    toast(`${added.length === 1 ? added[0].food.name : `${added.length} alimentos`} \xB7 ${n0(kcal)} kcal en ${mealName(meal).toLowerCase()}`, () => {
      const ids = new Set(added.map((e) => e.id));
      st.entries = st.entries.filter((e) => !ids.has(e.id));
      save();
    });
    ui.flash = new Set(added.map((e) => e.id));
    setTimeout(celebrate, 450);
  }
  var FIELD_NAMES = { age: "la edad", height: "la altura", weight: "el peso", target: "el peso objetivo" };
  function validityText(el) {
    const v = el.validity;
    const n = FIELD_NAMES[el.name] || "este dato";
    if (v.valueMissing) return `Escribe ${n}.`;
    if (v.rangeUnderflow || v.rangeOverflow) return `Pon ${n} entre ${el.min} y ${el.max}.`;
    if (v.badInput || v.stepMismatch) return `Revisa ${n}: escribe solo el n\xFAmero.`;
    return `Revisa ${n}.`;
  }
  var goalLabel = { lose: "Perder peso", keep: "Mantenerme", gain: "Ganar peso" };
  function profileForm(p = {}, inSheet = false) {
    const v = { sex: "h", age: "", height: "", weight: "", activity: "ligero", goal: "lose", pace: 0.5, name: "", ...p };
    const preview = validProfile(v) ? computeTarget(v) : null;
    return `
  <form class="pform ${inSheet ? "all" : ""}" data-form="profile" data-insheet="${inSheet ? 1 : 0}" data-step="${inSheet ? "all" : ui.step}">
    <section class="step" data-s="1">
      <h2 class="step-h">Cu\xE9ntanos un poco de ti</h2>
      <label class="fl">\xBFC\xF3mo te llamas? <small>(opcional)</small><input name="name" value="${esc(v.name)}" autocomplete="given-name" maxlength="30" placeholder="Tu nombre"></label>
      <div class="fl">Sexo
        <div class="seg">${[["h", "Hombre"], ["m", "Mujer"]].map(([k, t]) => `<label><input type="radio" name="sex" value="${k}" ${v.sex === k ? "checked" : ""}><span>${t}</span></label>`).join("")}</div>
        <small>Solo para calcular tu gasto de energ\xEDa.</small>
      </div>
      <div class="row3">
        <label class="fl">Edad<input name="age" type="number" inputmode="numeric" min="14" max="100" value="${esc(v.age)}" required></label>
        <label class="fl">Altura <small>cm</small><input name="height" type="number" inputmode="numeric" min="120" max="230" value="${esc(v.height)}" required></label>
        <label class="fl">Peso <small>kg</small><input name="weight" type="text" inputmode="decimal" pattern="[0-9]{2,3}([.,][0-9])?" value="${esc(String(v.weight).replace(".", ","))}" required></label>
      </div>
    </section>
    <section class="step" data-s="2">
      <h2 class="step-h">\xBFCu\xE1nto te mueves?</h2>
      <div class="cards">${ACTIVITY.map((a, i) => `<label class="card-radio"><input type="radio" name="activity" value="${a.id}" ${v.activity === a.id ? "checked" : ""}><span><b>${a.name}</b><small>${a.desc}</small></span></label>`).join("")}</div>
      <div class="fl strength">\xBFHaces entrenamiento de fuerza?
        <div class="cards compact">${[["no", "No"], ["si", "S\xED, de forma habitual"], ["masa", "S\xED, para ganar masa muscular"]].map(([k, t]) => `<label class="card-radio"><input type="radio" name="strength" value="${k}" ${(v.strength || "no") === k ? "checked" : ""}><span><b>${t}</b></span></label>`).join("")}</div>
        <small>As\xED ajustamos la prote\xEDna y tu objetivo de peso.</small>
      </div>
    </section>
    <section class="step" data-s="3">
      <h2 class="step-h">\xBFCu\xE1l es tu objetivo?</h2>
      <div class="seg">${["lose", "keep", "gain"].map((k) => `<label><input type="radio" name="goal" value="${k}" ${v.goal === k ? "checked" : ""}><span>${goalLabel[k]}</span></label>`).join("")}</div>
      <div class="fl pace" ${v.goal === "keep" ? "hidden" : ""}>Ritmo
        <div class="seg">${[[0.25, "Suave"], [0.5, "Normal"], [0.75, "R\xE1pido"]].map(([k, t]) => `<label><input type="radio" name="pace" value="${k}" ${+v.pace === k ? "checked" : ""}><span>${t}<small class="pace-kg" data-k="${k}">${String(paceKg({ goal: v.goal, pace: k })).replace(".", ",")} kg/sem</small></span></label>`).join("")}</div>
        <label class="fl goalkg">Peso al que quieres llegar <small>kg \xB7 opcional</small><input name="goalKg" type="text" inputmode="decimal" pattern="[0-9]{2,3}([.,][0-9])?" value="${v.goalKg ? esc(String(v.goalKg).replace(".", ",")) : ""}" placeholder="Por ejemplo, 66"></label>
      </div>
      <div class="preview-slot">${previewHtml(preview)}</div>
      <p class="fine">Son estimaciones orientativas. Si tienes una enfermedad, est\xE1s embarazada o tomas medicaci\xF3n que afecte al peso, consulta antes con un profesional sanitario.</p>
    </section>
    ${inSheet ? '<button class="btn primary wide" type="submit">Guardar cambios</button>' : `
    <div class="step-nav">
      <button class="btn ghost" type="button" data-act="step" data-d="-1">Atr\xE1s</button>
      <button class="btn primary" type="${ui.step === 3 ? "submit" : "button"}" data-act="${ui.step === 3 ? "" : "step"}" data-d="1">${ui.step === 3 ? "Empezar" : "Siguiente"}</button>
    </div>`}
  </form>`;
  }
  function previewHtml(preview) {
    if (!preview) return '<p class="hint">Rellena edad, altura y peso para ver tu objetivo.</p>';
    return `<div class="preview">
    <div class="pv-top"><span>Tu objetivo diario</span><b>${n0(preview.kcal)}<small> kcal</small></b></div>
    <div class="pv-macros">
      <div><i class="dot pr"></i>Prote\xEDna<b>${preview.p} g</b></div>
      <div><i class="dot hc"></i>Hidratos<b>${preview.c} g</b></div>
      <div><i class="dot gr"></i>Grasa<b>${preview.f} g</b></div>
    </div>
    ${preview.notes.map((x) => `<p class="note">${esc(x)}</p>`).join("")}
  </div>`;
  }
  function validProfile(v) {
    return +v.age >= 14 && +v.age <= 100 && +v.height >= 120 && +v.height <= 230 && +v.weight >= 35 && +v.weight <= 300;
  }
  function readProfileForm(form) {
    const v = Object.fromEntries(new FormData(form).entries());
    if (v.weight != null) v.weight = String(v.weight).replace(",", ".").trim();
    if (!v.pace) v.pace = 0.5;
    return v;
  }
  function updateProfilePreview(form) {
    const v = readProfileForm(form);
    const ok = validProfile(v);
    const gc = goalCheck(v);
    const eta = ok && gc.kg ? goalEta(+String(v.weight).replace(",", "."), gc.kg, paceKg(v)) : null;
    form.querySelector(".preview-slot").innerHTML = previewHtml(ok ? computeTarget(v) : null) + (gc.info ? `<p class="note">${esc(gc.info)}</p>` : "") + (gc.err ? `<p class="note warn">${esc(gc.err)}</p>` : eta ? `<p class="note good">${icon("target")} Al ritmo elegido llegar\xEDas a ${fmtNum(gc.kg)} kg hacia el ${fmtLong(eta)}.</p>` : "");
    const sub = form.querySelector("button[type=submit]");
    if (sub) sub.disabled = !ok;
    form.querySelector(".pace").hidden = v.goal === "keep";
    form.querySelectorAll(".pace-kg").forEach((el) => {
      el.textContent = `${String(paceKg({ goal: v.goal, pace: +el.dataset.k })).replace(".", ",")} kg/sem`;
    });
  }
  function renderOnboarding() {
    if (ui.step === 0) {
      $root.innerHTML = `
    <div class="welcome">
      <div class="w-art">${plateArt("plate")}</div>
      <div class="w-text">
        <div class="brand">${esc(APP_NAME)}</div>
        <h1>Apunta lo que comes en cinco segundos</h1>
        <p>Dilo como en un bar: <em>\xABun caf\xE9 con leche y una tostada con tomate\xBB</em>. La app lo entiende y calcula el resto.</p>
        <ul class="w-points">
          <li>${icon("mic")} Por voz, por texto o con una foto</li>
          <li>${icon("check")} Comida espa\xF1ola de verdad: tapas, bocatas, men\xFA del d\xEDa</li>
          <li>${icon("spark")} Corriges con un toque y aprende de ti</li>
        </ul>
        <button class="btn primary wide big" data-act="step" data-d="1">Empezar</button>
      </div>
    </div>`;
      return;
    }
    const draft = ui.draft || getState().profile || {};
    $root.innerHTML = `
  <div class="onboard">
    <div class="progress"><i style="width:${ui.step / 3 * 100}%"></i></div>
    <div class="step-count">Paso ${ui.step} de 3</div>
    ${profileForm(draft)}
  </div>`;
    const first = $root.querySelector(`.step[data-s="${ui.step}"] input:not([type=radio])`);
    if (first && !first.value) setTimeout(() => first.focus(), 50);
  }
  function ring(pct) {
    const r = 54, c = 2 * Math.PI * r;
    const p = Math.max(0, Math.min(1, pct));
    return `<svg viewBox="0 0 128 128" class="ring ${pct > 1.05 ? "over" : ""}" aria-hidden="true">
    <defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6E7C1"/><stop offset=".55" stop-color="#D9BC82"/><stop offset="1" stop-color="#A9884B"/></linearGradient></defs>
    <circle cx="64" cy="64" r="${r}" class="track"/>
    <circle cx="64" cy="64" r="${r}" class="bar" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" transform="rotate(-90 64 64)"/>
  </svg>`;
  }
  function macroBar(label, val, target, cls) {
    const pct = target ? Math.min(100, val / target * 100) : 0;
    return `<div class="mb ${cls}"><div class="mb-top"><span>${label}</span><span>${Math.round(val)}<small>/${target} g</small></span></div><div class="mb-track"><i style="width:${pct}%"></i></div></div>`;
  }
  function vMark(size = 22) {
    return `<svg class="vmark" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="vm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FAFAF8"/><stop offset=".3" stop-color="#B9BCC2"/><stop offset=".52" stop-color="#5E636B"/><stop offset=".72" stop-color="#DCDEE2"/><stop offset="1" stop-color="#7E838B"/></linearGradient></defs><path d="M10 12h12l10 29 10-29h12L38 53H26z" fill="url(#vm)"/></svg>`;
  }
  var STEP_BASE = { sedentario: 3e3, ligero: 5e3, moderado: 7e3, alto: 9e3 };
  function stepsExtra(steps) {
    if (!isPremium()) return 0;
    const p = getState().profile || {};
    return stepsKcal(Math.max(0, steps - (STEP_BASE[p.activity] ?? 5e3)), p.weight);
  }
  var liters = (ml) => (Math.round(ml / 50) / 20).toLocaleString("es-ES", { maximumFractionDigits: 2 });
  function waterCard() {
    const ml = waterFor(ui.date);
    const goal = waterTarget();
    const n = Math.min(14, Math.round(goal / GLASS));
    const filled = Math.floor(ml / GLASS);
    return `<section class="card water">
    <div class="w-h"><span class="wt">${icon("drop")} Agua</span><b>${liters(ml)} <small>/ ${liters(goal)} L</small></b></div>
    <div class="glasses">${Array.from({ length: Math.max(n, filled) }, (_, i) => `<button class="gl ${i < filled ? "on" : ""}" data-act="water" data-n="${i + 1}" aria-label="${i + 1} ${i ? "vasos" : "vaso"}">${icon("glass")}</button>`).join("")}</div>
    <p class="hint">Toca un vaso por cada 250 ml${ml >= goal ? " \xB7 \xA1objetivo cumplido!" : ""}</p>
  </section>`;
  }
  function activityCard(b) {
    const list = exerciseFor(ui.date);
    const st = getState();
    const hc = st.health?.on && isPremium();
    return `<section class="card activity">
    <div class="w-h"><span class="wt">${icon("run")} Ejercicio</span><b>${b.ex + b.stepK ? `+${n0(b.ex + b.stepK)} <small>kcal</small>` : "<small>Nada a\xFAn</small>"}</b></div>
    ${list.map((x) => `<button class="entry" data-act="ex-edit" data-id="${x.id}"><span class="ce">${icon(x.src === "health" ? "heart" : "run")}</span><span class="en">${esc(x.name)}</span><span class="el">${x.minutes} min</span><span class="ek">${n0(x.kcal)}</span></button>`).join("")}
    ${hc ? `<div class="steps-row">${icon("steps")}<span><b>${n0(b.steps)}</b> pasos${b.stepK ? ` \xB7 +${n0(b.stepK)} kcal extra` : ""}</span><button class="linkish" data-act="health-sync">Actualizar</button></div>` : ""}
    <div class="row2">
      <button class="btn" data-act="ex-new">${icon("plus")} A\xF1adir ejercicio</button>
      ${hc ? "" : `<button class="btn ${isPremium() ? "" : "locked"}" data-act="health-on">${icon("steps")} Contar pasos${isPremium() ? "" : ' <i class="lock-mini">Premium</i>'}</button>`}
    </div>
    ${b.extra && b.share < 1 ? `<p class="hint">Se suma ${b.share ? "la mitad" : "nada"} de lo quemado a tu objetivo (lo puedes cambiar en Ajustes).</p>` : ""}
  </section>`;
  }
  function feastNote() {
    const y = addDays(ui.date, -1);
    if (ui.date !== todayStr() || isFeast(ui.date) || !isFeast(y)) return "";
    return `<section class="card note-card">${icon("party")}<p><b>Ayer fue d\xEDa de fiesta.</b> Hoy, a lo de siempre: sin compensar ni saltarte comidas. Tu racha sigue intacta.</p></section>`;
  }
  function seasonChips() {
    const se = seasonFor(ui.date);
    const feast = isFeast(ui.date);
    if (!se && !feast) return "";
    const ids = [.../* @__PURE__ */ new Set([...se?.foods || [], ...feast ? ANY_TIME : []])];
    const foods = ids.map((id) => foodById(id)).filter(Boolean).slice(0, 12);
    if (!foods.length) return "";
    return `<section class="sugg season"><div class="sec-h">${icon("party")} ${se ? `T\xEDpico de ${esc(se.title)}` : "Para un d\xEDa de fiesta"}</div>
    <div class="chips scroll">${foods.map((f) => `<button class="chip add" data-act="pick" data-food="${f.id}" data-name="${esc(f.name)}">${icon("plus")} ${esc(f.name)} <small>${f.kcal}</small></button>`).join("")}</div></section>`;
  }
  function favChips() {
    const favs = getState().favorites || [];
    if (!favs.length) return "";
    return `<section class="sugg"><div class="sec-h">${icon("star")} Tus favoritas</div>
    <div class="chips scroll">${favs.map((f) => `<button class="chip add fav" data-act="fav-add" data-id="${f.id}">${icon("plus")} ${esc(f.name)} <small>${n0(f.items.reduce((a, it) => a + nutrients(it.food, it.mult).kcal, 0))}</small></button>`).join("")}</div></section>`;
  }
  function renderHoy() {
    const st = getState();
    const tg = st.profile.target;
    const list = entriesFor(ui.date);
    const t = totals(list);
    const b = dayBudget(ui.date, stepsExtra);
    const left = b.budget - t.kcal;
    const curMeal = defaultMeal();
    const sugg = habitSuggestions(curMeal, ui.date);
    const s = streak();
    const ps = premiumStatus();
    return `
  <div class="brandbar">${vMark()}<span class="metal-text">VELAN\u2019S</span><span class="bt">FITNESS</span></div>
  <header class="hello">
    <div>
      <h1>${esc(greeting())}</h1>
      <div class="dnav">
        <button class="icon-btn" data-act="day" data-d="-1" aria-label="D\xEDa anterior">${icon("left")}</button>
        <span class="dl">${esc(dateLabel(ui.date))}</span>
        <button class="icon-btn" data-act="day" data-d="1" aria-label="D\xEDa siguiente" ${ui.date >= todayStr() ? "disabled" : ""}>${icon("right")}</button>
      </div>
      <button class="feast-btn ${isFeast(ui.date) ? "on" : ""}" data-act="feast" aria-pressed="${isFeast(ui.date)}">${icon("party")} ${isFeast(ui.date) ? "D\xEDa de fiesta" : "\xBFD\xEDa de fiesta?"}</button>
    </div>
    <div class="pills">
      ${s > 0 ? `<span class="pill fire" title="D\xEDas seguidos apuntando">${icon("flame")} ${s}</span>` : ""}
      ${ps.kind === "active" || ps.kind === "trial" || ps.kind === "promo" ? `<span class="pill gold">${icon("crown")} ${ps.kind === "trial" ? `${ps.left} d` : "Premium"}</span>` : `<button class="pill gold" data-act="paywall">${icon("crown")} Premium</button>`}
    </div>
  </header>
  <section class="summary">
    <div class="ring-wrap ${isFeast(ui.date) ? "feast" : ""}">${ring(isFeast(ui.date) ? Math.min(1, t.kcal / (b.budget || tg.kcal)) : t.kcal / (b.budget || tg.kcal))}
      <div class="ring-text"><b data-count="${Math.round(Math.abs(left))}">${n0(Math.abs(left))}</b><span>${left >= 0 ? "kcal disponibles" : isFeast(ui.date) ? "de m\xE1s \xB7 \xA1es fiesta!" : "kcal de m\xE1s"}</span></div>
    </div>
    <div class="sum-side">
      <div class="kv"><span>Comido</span><b>${n0(t.kcal)}</b></div>
      <div class="kv"><span>Objetivo</span><b>${n0(tg.kcal)}</b></div>
      ${b.extra ? `<div class="kv ex"><span>Ejercicio</span><b>+${n0(b.extra)}</b></div>` : ""}
      <div class="kv"><span>${left >= 0 ? "Te quedan" : "Te has pasado"}</span><b>${n0(Math.abs(left))}</b></div>
    </div>
    <div class="macros">${macroBar("Prote\xEDna", t.p, tg.p, "pr")}${macroBar("Hidratos", t.c, tg.c, "hc")}${macroBar("Grasa", t.f, tg.f, "gr")}</div>
    ${ui.date === todayStr() ? `<button class="btn suggest" data-act="suggest">${icon("spark")} \xBFQu\xE9 como ahora?${isPremium() ? "" : ' <i class="lock-mini">Premium</i>'}</button>` : ""}
  </section>
  ${feastNote()}
  ${seasonChips()}
  ${favChips()}
  ${sugg.length ? `<section class="sugg">
    <div class="sec-h">Lo de siempre en ${esc(mealName(curMeal).toLowerCase())}</div>
    <div class="chips scroll">${sugg.map((e) => `<button class="chip add" data-act="habit" data-id="${e.id}">${icon("plus")} ${esc(e.food.name)} <small>${e.kcal}</small></button>`).join("")}</div>
  </section>` : ""}
  ${list.length === 0 && ui.date === todayStr() ? `<section class="empty">
    ${plateArt("plate small")}
    <h3>\xBFQu\xE9 has comido hoy?</h3>
    <p>Pulsa el micr\xF3fono y dilo como te salga. O prueba con un ejemplo:</p>
    <div class="chips center">${["Un caf\xE9 con leche y una tostada con tomate", "Lentejas, pan y un yogur", "Una ca\xF1a y una raci\xF3n de bravas"].map((x) => `<button class="chip ex" data-act="example" data-t="${esc(x)}">\xAB${esc(x)}\xBB</button>`).join("")}</div>
  </section>` : ""}
  <section class="meals">${MEALS.map((m) => renderMeal(m, list.filter((e) => e.meal === m.id))).join("")}</section>
  ${waterCard()}
  ${activityCard(b)}`;
  }
  function renderMeal(m, list) {
    const t = totals(list);
    const y = entriesFor(addDays(ui.date, -1)).filter((e) => e.meal === m.id);
    return `<div class="meal m-${m.id}">
    <div class="meal-h">
      <span class="mi">${icon(m.id)}</span>
      <div class="mt"><b>${m.name}</b>${list.length ? `<small>${n0(t.kcal)} kcal \xB7 P ${Math.round(t.p)} \xB7 HC ${Math.round(t.c)} \xB7 G ${Math.round(t.f)}</small>` : "<small>Sin apuntar</small>"}</div>
      ${list.length ? `<button class="icon-btn soft" data-act="fav-from-meal" data-meal="${m.id}" aria-label="Guardar ${m.name.toLowerCase()} como favorita">${icon("star")}</button>` : ""}
      <button class="icon-btn soft" data-act="meal-add" data-meal="${m.id}" aria-label="A\xF1adir a ${m.name}">${icon("plus")}</button>
    </div>
    ${list.map((e) => `<button class="entry ${ui.flash?.has(e.id) ? "flash" : ""}" data-act="edit" data-id="${e.id}">
        <span class="ce">${catIcon(e.food)}</span>
        <span class="en">${esc(e.food.name)}${e.food.estimated ? ' <i class="badge">\u2248 estimado</i>' : ""}${e.food.ai ? ' <i class="badge ai">\u2728 IA</i>' : ""}</span>
        <span class="el">${esc(e.label)}</span>
        <span class="ek">${n0(e.kcal)}</span>
      </button>`).join("")}
    ${!list.length && y.length ? `<button class="repeat" data-act="repeat" data-meal="${m.id}">${icon("repeat")} Repetir lo de ayer \xB7 ${n0(totals(y).kcal)} kcal</button>` : ""}
  </div>`;
  }
  function renderBuscar() {
    const q = ui.searchQ;
    const res = q ? search(q, ctx()) : [];
    const custom = getState().custom;
    return `
  <header class="page-h"><h1>Buscar y a\xF1adir</h1></header>
  <div class="searchbar">${icon("search")}<input id="q" type="search" placeholder="Croquetas, bocata de lomo, k\xE9fir\u2026" value="${esc(q)}" autocomplete="off"></div>
  ${!q ? `<div class="tools">
    <button class="tool t1" data-act="photo">${icon("camera")}<b>Foto del plato</b><small>La IA lo reconoce</small>${aiReady() ? "" : giftAvailable() ? `<i class="lock gift">${giftLeft()} de regalo</i>` : '<i class="lock">Premium</i>'}</button>
    <button class="tool t2" data-act="scan">${icon("barcode")}<b>C\xF3digo de barras</b><small>Gratis y sin anuncios</small></button>
    <button class="tool t3" data-act="recipe">${icon("pot")}<b>Receta casera</b><small>Calcula cada raci\xF3n</small></button>
    <button class="tool t4" data-act="menu">${icon("menu")}<b>\xBFQu\xE9 pido?</b><small>Foto de la carta del restaurante</small></button>
    <button class="tool t5 span2" data-act="fridge">${icon("fridge")}<b>\xBFQu\xE9 cocino?</b><small>Foto de tu nevera: platos que te caben hoy</small>${isPremium() ? "" : '<i class="lock">Premium</i>'}</button>
  </div>
  <button class="linkish" data-act="newfood">${icon("pencil")} Crear un alimento a mano</button>
  ${custom.length ? `<div class="sec-h">Mis comidas, recetas y productos</div>${custom.slice().reverse().map(foodRow).join("")}` : ""}` : res.map(foodRow).join("")}`;
  }
  function foodRow(f) {
    const tag = f.estimated ? '<i class="badge">\u2248 estimado</i>' : f.recipe ? '<i class="badge rcp">receta</i>' : f.barcode ? '<i class="badge rcp">producto</i>' : "";
    return `<div class="frow">
    <span class="ce">${catIcon(f)}</span>
    <button class="fmain" data-act="pick" data-food="${esc(f.id)}" data-name="${esc(f.name)}">
      <span class="en">${esc(f.name)} ${tag}</span><span class="el">${esc(f.portion)} \xB7 P ${fmtNum(f.p)} \xB7 HC ${fmtNum(f.c)} \xB7 G ${fmtNum(f.f)}</span>
    </button>
    <span class="ek">${n0(f.kcal)}</span>
    <button class="icon-btn add" data-act="quick" data-food="${esc(f.id)}" data-name="${esc(f.name)}" aria-label="A\xF1adir ${esc(f.name)}">${icon("plus")}</button>
  </div>`;
  }
  function findFood(id, name) {
    const all = [...getState().custom, ...search(name || id, ctx(), 60)];
    return all.find((f) => f.id === id) || search(name || "", ctx(), 1)[0];
  }
  function goalCheck(v) {
    const raw = String(v.goalKg ?? "").replace(",", ".").trim();
    if (!raw || v.goal === "keep") return { kg: null };
    const g = parseFloat(raw);
    const w = +String(v.weight).replace(",", ".");
    const h = +v.height;
    if (!(g >= 30 && g <= 300) || !(w > 0) || !(h > 0)) return { kg: null, err: "Escribe el peso en kilos, por ejemplo 66." };
    const minKg = Math.ceil(18.5 * (h / 100) ** 2 * 10) / 10;
    if (v.goal === "lose") {
      if (+v.age < 18) return { kg: null };
      if (g >= w) return { kg: null, err: "Para perder peso, el objetivo tiene que ser menor que tu peso actual." };
      if (g < minKg) return { kg: null, err: `Ese peso est\xE1 por debajo de un peso saludable para tu altura. Como m\xEDnimo, ${fmtNum(minKg)} kg.` };
    } else if (v.goal === "gain") {
      const strong = v.strength === "si" || v.strength === "masa";
      const maxKg = Math.floor((strong ? 30 : 25) * (h / 100) ** 2 * 10) / 10;
      const healthyKg = Math.floor(25 * (h / 100) ** 2 * 10) / 10;
      if (g <= w) return { kg: null, err: "Para ganar peso, el objetivo tiene que ser mayor que tu peso actual." };
      if (g > maxKg) return { kg: null, err: strong ? `Ese objetivo es demasiado alto para tu altura, incluso ganando m\xFAsculo. Como m\xE1ximo, ${fmtNum(maxKg)} kg.` : `Ese peso est\xE1 por encima de un peso saludable para tu altura. Como m\xE1ximo, ${fmtNum(maxKg)} kg. Si haces entrenamiento de fuerza, m\xE1rcalo en el paso anterior.` };
      if (strong && g > healthyKg) return { kg: Math.round(g * 10) / 10, info: "Si ganas m\xFAsculo es normal pasar del IMC saludable (25): el IMC no distingue m\xFAsculo de grasa. Vigila sobre todo la cintura y c\xF3mo te sientes." };
    }
    return { kg: Math.round(g * 10) / 10 };
  }
  var paceKg = (v) => v.goal === "gain" ? { 0.25: 0.23, 0.5: 0.36, 0.75: 0.45 }[+v.pace] || 0.36 : +v.pace || 0.5;
  var fmtLong = (d) => d.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: d.getFullYear() !== (/* @__PURE__ */ new Date()).getFullYear() ? "numeric" : void 0 });
  function goalEta(fromKg, goalKg, kgPerWeek) {
    if (!(kgPerWeek > 0.05)) return null;
    const weeks = Math.abs(fromKg - goalKg) / Math.min(kgPerWeek, 1);
    if (weeks > 156) return null;
    return new Date(Date.now() + weeks * 7 * 864e5);
  }
  function goalProgress(st) {
    const p = st.profile || {};
    const g = p.goalKg;
    if (!g) return null;
    const ws = (st.weights || []).slice().sort((a, b) => a.date.localeCompare(b.date));
    const cur = ws.length ? ws[ws.length - 1].kg : p.weight;
    const start = p.goalStart?.kg || ws[0]?.kg || p.weight;
    const dir = g < start ? -1 : 1;
    const done = Math.max(0, (start - cur) * -dir);
    const total = Math.abs(start - g) || 1;
    const reached = dir < 0 ? cur <= g : cur >= g;
    let rate = null, real = false;
    const recent = ws.filter((w) => Date.now() - dateObj(w.date) <= 42 * 864e5);
    if (recent.length >= 2) {
      const a = recent[0], b = recent[recent.length - 1];
      const days = (dateObj(b.date) - dateObj(a.date)) / 864e5;
      if (days >= 10) {
        const r = (b.kg - a.kg) / days * 7 * dir;
        if (r > 0.05) {
          rate = r;
          real = true;
        }
      }
    }
    if (rate == null) rate = paceKg({ goal: dir > 0 ? "gain" : "lose", pace: p.pace });
    return { dir, goal: g, cur, start, left: Math.abs(cur - g), pct: Math.max(0, Math.min(1, done / total)), reached, eta: reached ? null : goalEta(cur, g, rate), real, rate };
  }
  function goalCard(st) {
    const p = st.profile || {};
    if (p.target?.goal === "keep" || p.goal === "keep") return "";
    const gp = goalProgress(st);
    if (!gp) return `<section class="card goal-card empty"><div class="card-h"><h3>${icon("target")} Peso objetivo</h3></div>
    <p class="hint">Pon el peso al que quieres llegar y te diremos cu\xE1nto te falta y cu\xE1ndo, a tu ritmo, lo conseguir\xE1s.</p>
    <button class="btn wide" data-act="profile">Poner mi peso objetivo</button></section>`;
    return `<section class="card goal-card">
    <div class="card-h"><h3>${icon("target")} Peso objetivo</h3><small>${fmtNum(gp.goal)} kg</small></div>
    ${gp.reached ? `<p class="goal-big">\xA1Objetivo conseguido! \u{1F389}</p><p class="hint">Has llegado a ${fmtNum(gp.cur)} kg. Si quieres, ponte un objetivo nuevo o pasa a \xABMantenerme\xBB.</p><button class="btn wide" data-act="profile">Cambiar objetivo</button>` : `<p class="goal-big">Te quedan <b>${fmtNum(Math.round(gp.left * 10) / 10)} kg</b></p>
    <div class="goal-bar"><i style="width:${Math.round(gp.pct * 100)}%"></i></div>
    <div class="goal-ends"><span>${fmtNum(gp.start)} kg</span><span>Ahora ${fmtNum(gp.cur)} kg</span><span>${fmtNum(gp.goal)} kg</span></div>
    ${gp.real && gp.dir > 0 && gp.rate > 0.5 ? `<p class="note warn">Est\xE1s subiendo m\xE1s de medio kilo por semana. Es m\xE1s r\xE1pido de lo recomendable y buena parte ser\xE1 grasa: mejor un ritmo m\xE1s suave, con prote\xEDna y ejercicio de fuerza.</p>` : ""}
    ${gp.real && gp.dir < 0 && (gp.rate > 1 || gp.rate > gp.cur * 0.01) ? `<p class="note warn">Est\xE1s bajando m\xE1s de 1 kg por semana. Es m\xE1s r\xE1pido de lo recomendable: aseg\xFArate de comer lo suficiente para no perder m\xFAsculo ni energ\xEDa. Si sigue as\xED, cons\xFAltalo con un profesional.</p>` : ""}
    <p class="hint">${gp.eta ? `${gp.real ? "A tu ritmo de estas semanas" : "Al ritmo que elegiste"} (${fmtNum(Math.round(gp.rate * 100) / 100)} kg/sem), llegar\xEDas hacia el <b>${fmtLong(gp.eta)}</b>.` : "P\xE9sate una vez por semana y te diremos cu\xE1ndo llegar\xE1s."} Es una estimaci\xF3n: cada cuerpo va a su ritmo.</p>`}
  </section>`;
  }
  function renderProgreso() {
    const st = getState();
    const ws = weekSummary();
    const tg = st.profile.target;
    const max = Math.max(tg.kcal * 1.3, ...ws.days.map((d) => d.kcal));
    const px = progressStats();
    const medals = medalStatus(px);
    const earned = medals.reduce((a, s) => a + s.level, 0);
    const weights = st.weights.slice(-30);
    return `
  <header class="page-h"><h1>Tu semana</h1></header>
  <section class="card">
    <div class="bars">${ws.days.map((d) => {
      const h = Math.round(d.kcal / max * 100);
      const cls = !d.kcal ? "none" : d.kcal > tg.kcal * 1.1 ? "hi" : "ok";
      const lbl = dateObj(d.date).toLocaleDateString("es-ES", { weekday: "short" }).replace(".", "");
      return `<div class="bar-col ${d.date === todayStr() ? "today" : ""}"><div class="bt"><span class="bv">${d.kcal ? n0(d.kcal) : ""}</span><i class="${cls}" style="height:${Math.max(h, d.kcal ? 3 : 0)}%"></i></div><span class="bl">${lbl}</span></div>`;
    }).join("")}<div class="goal-line" style="bottom:calc(22px + (100% - 22px) * ${(tg.kcal / max).toFixed(3)})"><span>Objetivo ${n0(tg.kcal)}</span></div></div>
    ${ws.lines.map((l) => `<p>${esc(l)}</p>`).join("")}
    ${ws.tip ? `<p class="tip">${icon("spark")} ${esc(ws.tip)}</p>` : ""}
  </section>
  ${goalCard(st)}
  <section class="card">
    <div class="card-h"><h3>R\xE9cords personales</h3></div>
    ${recordsGrid(px)}
  </section>
  <section class="card vitrina">
    <div class="card-h"><h3>Vitrina de medallas</h3><small>${earned} de ${medals.length * 4}</small></div>
    <div class="tier-legend">${TIERS.map((t) => `<span><i class="tdot ${t.id}"></i>${t.name}</span>`).join("")}</div>
    <div class="medals">${medals.map(medalRow).join("")}</div>
  </section>
  <section class="card">
    <h3>Peso</h3>
    <form class="weight-form" data-form="weight">
      <input name="kg" type="text" inputmode="decimal" pattern="[0-9]{2,3}([.,][0-9]{1,2})?" placeholder="Peso de hoy (kg)" required>
      <button class="btn primary" type="submit">Guardar</button>
    </form>
    ${weights.length >= 2 ? weightChart(weights) : `<p class="hint">${weights.length ? `\xDAltimo registro: ${fmtNum(weights[weights.length - 1].kg)} kg.` : ""} P\xE9sate una vez por semana, a la misma hora. Con dos registros ver\xE1s la gr\xE1fica.</p>`}
  </section>`;
  }
  function weightChart(ws) {
    const W = 320, H = 120;
    const vals = ws.map((w) => w.kg);
    const lo = Math.min(...vals) - 0.5, hi = Math.max(...vals) + 0.5;
    const pts = ws.map((w, i) => [12 + i * (W - 24) / (ws.length - 1), 12 + (hi - w.kg) / (hi - lo) * (H - 28)]);
    const first = ws[0], last = ws[ws.length - 1];
    const diff = Math.round((last.kg - first.kg) * 10) / 10;
    const area = `M${pts[0][0]},${H - 8} L${pts.map((p) => p.join(",")).join(" L")} L${pts[pts.length - 1][0]},${H - 8} Z`;
    return `<svg viewBox="0 0 ${W} ${H}" class="wchart" role="img" aria-label="Evoluci\xF3n del peso">
      <defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".28"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>
      <path d="${area}" fill="url(#wg)"/>
      <polyline points="${pts.map((p) => p.join(",")).join(" ")}" class="wline"/>
      ${pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" class="wdot"/>`).join("")}
    </svg>
    <p>${fmtNum(first.kg)} \u2192 <b>${fmtNum(last.kg)} kg</b> \xB7 ${diff > 0 ? "+" : ""}${fmtNum(diff)} kg desde el ${dateObj(first.date).toLocaleDateString("es-ES", { day: "numeric", month: "short" })}</p>`;
  }
  function renderAjustes() {
    const st = getState();
    const p = st.profile;
    const ps = premiumStatus();
    const ai = aiConfig();
    const premText = ps.kind === "promo" ? "Tienes Premium de promotor: todo gratis, para siempre en este m\xF3vil. \xA1Gracias por recomendarnos!" : ps.kind === "active" ? "Tienes Premium activo. \xA1Gracias!" : ps.kind === "trial" ? `Prueba gratis: te quedan ${ps.left} ${ps.left === 1 ? "d\xEDa" : "d\xEDas"}.` : ps.kind === "expired" ? "Tu prueba gratis ha terminado." : "Foto del plato e IA que entiende cualquier frase.";
    return `
  <header class="page-h"><h1>Ajustes</h1></header>
  <section class="card prem-card">
    <div class="card-h"><h3>${icon("crown")} ${esc(APP_NAME)} Premium</h3></div>
    <p>${premText}</p>
    ${ps.kind === "active" ? '<button class="btn" data-act="manage">Gestionar suscripci\xF3n</button>' : ps.kind === "promo" ? "" : '<button class="btn primary" data-act="paywall">Ver Premium</button>'}
    ${ps.kind === "promo" ? "" : '<button class="linkish" data-act="promo">\xBFEres promotor? Activa tu c\xF3digo</button>'}
  </section>
  <section class="card">
    <h3>${p.name ? esc(p.name) : "Tu perfil"}</h3>
    <p>${goalLabel[p.target.goal]} \xB7 ${n0(p.target.kcal)} kcal/d\xEDa \xB7 ${fmtNum(p.weight)} kg \xB7 ${p.height} cm</p>
    <button class="btn" data-act="edit-profile">Cambiar datos y objetivo</button>
  </section>
  <section class="card">
    <h3>${icon("run")} Ejercicio y agua</h3>
    <div class="lbl">Calor\xEDas del ejercicio que se suman a tu objetivo</div>
    <div class="chips">${[[1, "Todas"], [0.5, "La mitad"], [0, "Ninguna"]].map(([v, l]) => `<button class="chip ${(st.settings.exShare ?? 1) === v ? "on" : ""}" data-act="exshare" data-v="${v}">${l}</button>`).join("")}</div>
    <p class="hint">\xABLa mitad\xBB es m\xE1s prudente: los c\xE1lculos de ejercicio suelen pasarse un poco.</p>
    <div class="lbl">Objetivo de agua al d\xEDa</div>
    <div class="chips">${[[0, `Autom\xE1tico (${liters(waterGoal(st.profile?.weight))} L)`], [1500, "1,5 L"], [2e3, "2 L"], [2500, "2,5 L"], [3e3, "3 L"]].map(([v, l]) => `<button class="chip ${(st.settings.waterGoal || 0) === v ? "on" : ""}" data-act="water-goal" data-v="${v}">${l}</button>`).join("")}</div>
    <div class="lbl">Pasos y entrenamientos (Health Connect)</div>
    ${!isPremium() ? `<button class="btn locked" data-act="health-on">${icon("steps")} Conectar <i class="lock-mini">Premium</i></button>` : st.health?.on ? `<p class="hint">Conectado. ${st.health.last ? `\xDAltima lectura: ${new Date(st.health.last).toLocaleString("es-ES", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}.` : ""}</p><div class="row2"><button class="btn" data-act="health-sync">Actualizar ahora</button><button class="btn" data-act="health-off">Desconectar</button></div><button class="linkish" data-act="health-settings">Permisos en Health Connect</button>` : `<button class="btn" data-act="health-on">${icon("steps")} Conectar</button>`}
  </section>
  ${(st.favorites || []).length ? `<section class="card">
    <h3>${icon("star")} Comidas favoritas</h3>
    ${st.favorites.map((f) => `<div class="fav-row"><span>${esc(f.name)} <small>${f.items.length} ${f.items.length === 1 ? "alimento" : "alimentos"}</small></span><button class="icon-btn" data-act="fav-del" data-id="${f.id}" aria-label="Borrar ${esc(f.name)}">${icon("close")}</button></div>`).join("")}
  </section>` : ""}
  <section class="card">
    <h3>Avisos</h3>
    <label class="switch"><input type="checkbox" data-act="reminders" ${st.settings.reminders ? "checked" : ""} ${isNative ? "" : "disabled"}><span>Recordarme apuntar desayuno, comida y cena</span></label>
    <p class="hint">${isNative ? "Llegan un rato despu\xE9s de tu hora habitual y se ajustan solos con el tiempo." : "Los avisos funcionan en la app instalada."}</p>
  </section>
  ${st.settings.dev ? `<section class="card">
    <h3>Opciones de desarrollador</h3>
    <p class="hint">${ai.url ? "Servidor configurado." : "Sin servidor."}</p>
    <label class="fl">Direcci\xF3n del servidor<input id="aiurl" value="${esc(st.settings.aiUrl || "")}" placeholder="${esc(ai.url || "https://\u2026")}" autocomplete="off" inputmode="url"></label>
    <label class="fl">Clave de la app<input id="aikey" value="${esc(st.settings.aiKey || "")}" autocomplete="off"></label>
    <div class="row2"><button class="btn" data-act="ai-save">Guardar</button><button class="btn" data-act="ai-test">Probar conexi\xF3n</button></div>
    <button class="linkish" data-act="dev-off">Ocultar estas opciones</button>
  </section>` : ""}
  <section class="card">
    <h3>Copia de seguridad</h3>
    <p class="hint">Tus datos se guardan solo en este m\xF3vil. Exporta una copia si vas a cambiar de tel\xE9fono.</p>
    <div class="row2"><button class="btn" data-act="export">Exportar</button><button class="btn" data-act="import">Importar</button></div>
  </section>
  <section class="card">
    <h3>Sobre las cifras</h3>
    <p class="hint">Las calor\xEDas son estimaciones de raciones habituales en Espa\xF1a; los productos escaneados vienen de Open Food Facts y las fotos las analiza la IA. Sirven para orientarte, no para un control m\xE9dico.</p>
    ${PRIVACY_URL ? `<p><a href="${esc(PRIVACY_URL)}" target="_blank" rel="noopener">Pol\xEDtica de privacidad</a></p>` : ""}
    <button class="btn danger ${ui.confirmReset ? "armed" : ""}" data-act="reset">${ui.confirmReset ? "Pulsa otra vez para borrarlo todo" : "Borrar todos los datos"}</button>
  </section>
  <p class="fine center" data-act="ver-tap">${esc(APP_NAME)} \xB7 versi\xF3n 1.0</p>`;
  }
  var EX_MINUTES = [15, 30, 45, 60, 90, 120];
  var QUICK_EX = ["caminar", "correr", "padel", "gimnasio", "bici", "natacion", "futbol", "spinning", "senderismo", "yoga", "baile", "casa"];
  function sheetExercise(s) {
    const tot = s.items.reduce((a, x) => a + x.kcal, 0);
    return `<h2>\xBFEst\xE1 bien as\xED?</h2>
  ${s.text ? `<p class="said">\xAB${esc(s.text)}\xBB</p>` : ""}
  <div class="items">${s.items.map((x, i) => `<div class="item">
    <div class="item-h"><span class="ce big">${icon("run")}</span><div><b>${esc(x.name)}</b>${x.estimated ? ' <i class="badge">\u2248 duraci\xF3n estimada</i>' : ""}<div class="el">${x.minutes} min</div></div>
      <div class="ik">${n0(x.kcal)}<small>kcal</small></div>
      <button class="icon-btn" data-act="ex-item-del" data-i="${i}" aria-label="Quitar">${icon("close")}</button></div>
    ${x.steps ? "" : `<div class="lbl">Duraci\xF3n</div><div class="chips">${EX_MINUTES.map((m) => `<button class="chip ${m === x.minutes ? "on" : ""}" data-act="ex-min" data-i="${i}" data-m="${m}">${m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60}` : `${m / 60} h`}</button>`).join("")}</div>`}
  </div>`).join("")}</div>
  <p class="hint">Calor\xEDas estimadas con tu peso (${fmtNum(getState().profile?.weight || 70)} kg) y el tipo de actividad.</p>
  ${s.items.length ? `<button class="btn primary wide big" data-act="ex-ok">A\xF1adir ejercicio \xB7 ${n0(tot)} kcal</button>` : ""}`;
  }
  function sheetExNew() {
    return `<h2>A\xF1adir ejercicio</h2>
  <p class="hint">Elige la actividad, o escr\xEDbela abajo como la dir\xEDas: \xABuna hora de p\xE1del\xBB, \xABcorrer 5 km\xBB, \xAB10.000 pasos\xBB.</p>
  <div class="chips">${QUICK_EX.map((id) => ACTIVITIES.find((a) => a.id === id)).filter(Boolean).map((a) => `<button class="chip" data-act="ex-pick" data-id="${a.id}">${esc(a.name)}</button>`).join("")}</div>`;
  }
  function sheetExEdit(s) {
    const x = (getState().exercise || []).find((e) => e.id === s.id);
    if (!x) return "<p>Ya no existe.</p>";
    return `<h2>${icon("run")} ${esc(x.name)}</h2><p class="el">${x.minutes} min \xB7 ${n0(x.kcal)} kcal${x.src === "health" ? " \xB7 desde Health Connect" : ""}</p>
  ${x.activity && x.activity !== "pasos" && x.src !== "health" ? `<div class="lbl">Duraci\xF3n</div><div class="chips">${EX_MINUTES.map((m) => `<button class="chip ${m === x.minutes ? "on" : ""}" data-act="ex-set" data-m="${m}">${m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} h ${m % 60}` : `${m / 60} h`}</button>`).join("")}</div>` : ""}
  <button class="btn danger wide" data-act="ex-remove">Quitar</button>`;
  }
  function sheetFavSave(s) {
    const kcal = s.items.reduce((a, it) => a + nutrients(it.food, it.mult).kcal, 0);
    return `<h2>${icon("star")} Guardar como favorita</h2>
  <p class="hint">${s.items.map((it) => esc(it.food.name)).join(" \xB7 ")} \xB7 ${n0(kcal)} kcal</p>
  <label class="fl">Nombre<input id="favname" value="${esc(s.name || "")}" placeholder="Mi desayuno" maxlength="40" autocomplete="off"></label>
  <button class="btn primary wide big" data-act="fav-do">Guardar</button>`;
  }
  function sheetSuggest(s) {
    const st = getState();
    const t = totals(entriesFor(ui.date));
    const b = dayBudget(ui.date, stepsExtra);
    const left = Math.max(0, b.budget - t.kcal);
    const protLeft = Math.max(0, (st.profile?.target?.p || 0) - t.p);
    const r = suggestMeals(s.meal, left, protLeft, s.seed || 0);
    s.ideas = r.ideas;
    return `<h2>${icon("spark")} \xBFQu\xE9 como ahora?</h2>
  <p class="hint">Te quedan <b>${n0(left)} kcal</b>${protLeft > 10 ? ` y te faltan <b>${n0(protLeft)} g de prote\xEDna</b>` : ""}. Para ${esc(mealName(s.meal).toLowerCase())} te propongo:</p>
  ${mealChips(s.meal, "sug-meal")}
  ${r.tight ? '<p class="note">Te queda poco margen hoy: estas son las opciones m\xE1s ligeras.</p>' : ""}
  <div class="items">${r.ideas.map((x, i) => `<div class="item idea">
    <div class="item-h"><span class="ce big">${icon("plate")}</span><div><b>${esc(x.name)}</b><div class="el">${x.items.map((it) => esc(it.food.name)).join(" \xB7 ")}</div><div class="el">P ${fmtNum(x.p)} \xB7 HC ${fmtNum(x.c)} \xB7 G ${fmtNum(x.f)}</div></div>
      <div class="ik">${n0(x.kcal)}<small>kcal</small></div></div>
    <button class="btn wide" data-act="sug-add" data-i="${i}">${icon("plus")} Apuntar en ${esc(mealName(s.meal).toLowerCase())}</button>
  </div>`).join("")}</div>
  <div class="row2"><button class="btn" data-act="sug-more">Otras ideas</button><button class="btn" data-act="menu">${icon("menu")} Estoy en un restaurante</button></div>
  <button class="btn wide" data-act="fridge">${icon("fridge")} Mira mi nevera</button>`;
  }
  function sheetHealth() {
    return `<h2>${icon("steps")} Pasos y entrenamientos</h2>
  <p>Con tu permiso, ${esc(APP_NAME)} lee de <b>Health Connect</b> los pasos y los entrenamientos que registran tu m\xF3vil o tu reloj.</p>
  <ul class="plain"><li>Solo se leen <b>pasos</b> y <b>entrenamientos</b>. No se escribe nada.</li>
  <li>Los datos se quedan en tu m\xF3vil: no se env\xEDan a ning\xFAn servidor.</li>
  <li>Solo suman los pasos que pasan de lo normal para tu nivel de actividad, que ya est\xE1 en tu objetivo.</li>
  <li>Puedes quitar el permiso cuando quieras desde Health Connect.</li></ul>
  <button class="btn primary wide big" data-act="health-do">Conectar con Health Connect</button>`;
  }
  function openSheet(s) {
    if (ui.sheet?.type === "webscan" && s?.type !== "webscan") window.VelansScanner?.stop();
    ui.sheet = s;
    renderSheet();
  }
  function closeSheet() {
    if (ui.sheet?.type === "webscan") window.VelansScanner?.stop();
    ui.sheet = null;
    renderSheet();
  }
  var scannerLoading = null;
  function loadScanner() {
    if (window.VelansScanner) return Promise.resolve();
    if (!scannerLoading) scannerLoading = new Promise((ok, ko) => {
      const sc = document.createElement("script");
      sc.src = "scanner.js";
      sc.onload = ok;
      sc.onerror = () => {
        scannerLoading = null;
        ko(new Error("carga"));
      };
      document.head.appendChild(sc);
    });
    return scannerLoading;
  }
  function sheetWebScan(s) {
    return `<h2>${icon("barcode")} Escanear c\xF3digo</h2>
  <div class="scan-box"><video id="scanvid" playsinline muted autoplay></video><span class="scan-frame"></span>${s.loading ? '<p class="scan-msg">Abriendo la c\xE1mara\u2026</p>' : ""}</div>
  <p class="hint center">Apunta al c\xF3digo de barras del envase. Se lee solo.</p>
  <button class="linkish center" data-act="barcode-manual">Escribir el n\xFAmero a mano</button>`;
  }
  function renderSheet() {
    const s = ui.sheet;
    document.body.classList.toggle("has-sheet", !!s);
    if (!s) {
      $sheet.innerHTML = "";
      return;
    }
    const views = {
      review: sheetReview,
      edit: sheetEdit,
      recipe: sheetRecipe,
      menu: sheetMenu,
      barcode: sheetBarcode,
      newfood: sheetNewFood,
      paywall: sheetPaywall,
      promo: sheetPromo,
      exercise: sheetExercise,
      exnew: sheetExNew,
      exedit: sheetExEdit,
      favsave: sheetFavSave,
      health: sheetHealth,
      suggest: sheetSuggest,
      webscan: sheetWebScan,
      medalla: sheetMedal,
      thinking: sheetThinking,
      photosrc: sheetPhotoSource,
      report: sheetReport,
      fridge: sheetFridge,
      achievement: sheetAchievement,
      profile: () => `<h2>Tus datos</h2>${profileForm(s.draft || getState().profile, true)}`,
      export: () => `<h2>Exportar datos</h2><p class="hint">Copia este texto y gu\xE1rdalo (por ejemplo, env\xEDatelo por correo).</p><textarea class="code" readonly>${esc(JSON.stringify(getState()))}</textarea><button class="btn primary wide" data-act="copy-export">Copiar</button>`,
      import: () => `<h2>Importar datos</h2><p class="hint">Pega aqu\xED una copia exportada. Sustituir\xE1 los datos actuales.</p><textarea class="code" id="importtxt"></textarea><button class="btn primary wide ${s.armed ? "armed" : ""}" data-act="do-import">${s.armed ? "Pulsa otra vez: se sustituir\xE1n los datos" : "Importar"}</button>`
    };
    $sheet.innerHTML = `<div class="backdrop" data-act="${s.type === "thinking" ? "" : "close"}"></div><div class="panel ${s.type}" role="dialog" aria-modal="true">
    ${s.type === "thinking" ? "" : `<button class="close" data-act="close" aria-label="Cerrar">${icon("close")}</button>`}${views[s.type](s)}</div>`;
  }
  function portionChips(cur, act, extra = "", open = false, said = null, food = null) {
    const steps = portionSteps(food);
    const pm = portionMode(food);
    const lab = (m) => pm.mode === "whole" && pm.n > 1 ? String(Math.round(m * pm.n)) : fmtNum(m);
    const custom = !!said || !steps.some((m) => Math.abs(cur - m) < 0.01);
    return `<div class="chips">${said ? `<button class="chip on spoken" data-act="${act}" data-m="custom" ${extra}>\u2713 ${esc(said)}</button>` : ""}${steps.map((m) => `<button class="chip ${!said && Math.abs(cur - m) < 0.01 ? "on" : ""}" data-act="${act}" data-m="${m}" ${extra}>${lab(m)}</button>`).join("")}
    ${said ? "" : `<button class="chip ${custom ? "on" : ""}" data-act="${act}" data-m="custom" ${extra}>${custom ? lab(cur) : "Otra"}</button>`}</div>
    ${open ? `<div class="custom-mult"><input id="cm" type="text" inputmode="decimal" placeholder="${pm.mode === "whole" && pm.n > 1 ? `N\xFAmero de ${esc(pm.unit)}` : "Raciones, p. ej. 1,25"}" value="${String(pm.mode === "whole" && pm.n > 1 ? Math.round(cur * pm.n) : cur).replace(".", ",")}" data-per="${pm.mode === "whole" && pm.n > 1 ? pm.n : 1}">
      <button class="btn primary" data-act="${act}" data-m="apply" ${extra}>Aplicar</button></div>` : ""}`;
  }
  function readCustomMult() {
    const el = document.getElementById("cm");
    const n = parseFloat(String(el?.value || "").replace(",", ".")) / (+el?.dataset.per || 1);
    return n > 0 && n <= 40 ? Math.round(n * 1e3) / 1e3 : null;
  }
  function mealChips(cur, act) {
    return `<div class="chips meals-chips">${MEALS.map((m) => `<button class="chip ${cur === m.id ? "on" : ""}" data-act="${act}" data-meal="${m.id}">${m.name}</button>`).join("")}</div>`;
  }
  var SWEETENABLE = /caf[eé]|cortado|capuch|chai|matcha|(^|\s)mate(\s|$)|(^|\s)t[eé](\s|$)|infusi|manzanilla|poleo|rooibos|chocolate|cacao|colacao|leche|batido|zumo|limonada|tila/i;
  var canSweeten = (it) => !!it?.food && it.food.id !== "azucar" && (it.food.cat === "bebida" || it.food.cat === "ia" || it.food.ai) && SWEETENABLE.test(it.food.name) && !/zero|sin az[uú]car|light/i.test(it.food.name);
  var SUGAR_STEPS = [0, 1, 2, 3];
  function sugarRow(it, i, items = []) {
    if (!canSweeten(it) || items.some((x) => x.food?.id === "azucar")) return "";
    const n = it.sugar || 0;
    return `<div class="lbl">\xBFAz\xFAcar? (cucharaditas o sobres)</div>
  <div class="chips sugar">${SUGAR_STEPS.map((k) => `<button class="chip ${n === k ? "on" : ""}" data-act="review-sugar" data-i="${i}" data-n="${k}">${k === 0 ? "Sin az\xFAcar" : k}</button>`).join("")}
  <button class="chip ${n > 3 ? "on" : ""}" data-act="review-sugar" data-i="${i}" data-n="more">${n > 3 ? n : "M\xE1s"}</button></div>`;
  }
  var sugarKcal = (items) => items.some((x) => x.food?.id === "azucar") ? 0 : items.reduce((a, it) => a + (canSweeten(it) && it.sugar ? Math.round(32 * it.sugar) : 0), 0);
  function sheetReview(s) {
    const items = s.items;
    const tot = items.reduce((a, it) => a + it.kcal, 0) + sugarKcal(items);
    return `<h2>${items.length ? "\xBFEst\xE1 bien as\xED?" : "No he encontrado nada que apuntar"}</h2>
  ${s.photo ? `<img class="shot" src="${s.photo}" alt="Tu foto">` : ""}
  ${s.text ? `<p class="said">\xAB${esc(s.text)}\xBB</p>` : ""}
  ${s.aiUsed ? `<p class="ai-note">${icon("spark")}<span>Interpretado con IA. Revisa las cantidades: son estimaciones. <button class="linkish ai-report" data-act="report-open">\xBFAlgo mal? Av\xEDsanos</button></span></p>` : ""}
  ${mealChips(s.meal, "review-meal")}
  <div class="items">
  ${items.map((it, i) => `<div class="item">
      <div class="item-h">
        <span class="ce big">${catIcon(it.food)}</span>
        <div><b>${esc(it.food.name)}</b>${it.estimated ? ` <i class="badge">\u2248 estimado como ${esc((it.food.estimatedFrom || "").toLowerCase())}</i>` : ""}${it.lowConfidence ? ' <i class="badge">revisa</i>' : ""}
          <div class="el">${esc(it.label)} \xB7 P ${fmtNum(it.p)} \xB7 HC ${fmtNum(it.c)} \xB7 G ${fmtNum(it.f)}</div></div>
        <div class="ik">${n0(it.kcal)}<small>kcal</small></div>
        <button class="icon-btn" data-act="review-del" data-i="${i}" aria-label="Quitar">${icon("close")}</button>
      </div>
      <div class="lbl">${it.gramsLabel ? `Cantidad que has dicho \xB7 o c\xE1mbiala (1 raci\xF3n = ${esc(it.food.portion)})` : esc(portionLabel(it.food))}</div>
      ${portionChips(it.mult, "review-mult", `data-i="${i}"`, s.customFor === i, it.gramsLabel ? it.label.split(" \xB7 ")[0] : null, it.food)}
      ${sugarRow(it, i, items)}
      ${it.alts && it.alts.length ? `<div class="lbl">\xBFEra otra cosa?</div><div class="chips">${it.alts.map((a, j) => `<button class="chip alt" data-act="review-alt" data-i="${i}" data-j="${j}">${esc(a.name)}</button>`).join("")}<button class="chip ghost" data-act="review-find" data-i="${i}">Buscar\u2026</button></div>` : `<div class="chips"><button class="chip ghost" data-act="review-find" data-i="${i}">Cambiar por otro\u2026</button></div>`}
      ${s.finding === i ? `<div class="inline-search"><input id="rq" placeholder="Escribe el alimento" value="${esc(s.findQ || "")}" autocomplete="off"><div class="rres">${(s.findQ ? search(s.findQ, ctx(), 6) : []).map((f, k) => `<button class="rr" data-act="review-set" data-i="${i}" data-k="${k}">${esc(f.name)} <small>${esc(f.portion)} \xB7 ${f.kcal} kcal</small></button>`).join("")}</div></div>` : ""}
    </div>`).join("")}
  </div>
  ${items.length ? `<button class="btn primary wide big" data-act="review-ok">A\xF1adir a ${esc(mealName(s.meal).toLowerCase())} \xB7 ${n0(tot)} kcal</button>
    ${items.length ? `<button class="linkish center" data-act="fav-from-review">${icon("star")} Guardar como favorita</button>` : ""}` : '<p class="hint">Prueba con algo como \xABun bocadillo de jam\xF3n y una ca\xF1a\xBB o b\xFAscalo en la pesta\xF1a Buscar.</p>'}`;
  }
  function sheetEdit(s) {
    const e = getState().entries.find((x) => x.id === s.id);
    if (!e) return "<p>Ya no existe.</p>";
    return `<h2>${catIcon(e.food)} ${esc(e.food.name)}</h2>
  <p class="el">${esc(e.label)} \xB7 ${n0(e.kcal)} kcal \xB7 P ${fmtNum(e.p)} \xB7 HC ${fmtNum(e.c)} \xB7 G ${fmtNum(e.f)}</p>
  ${e.food.estimated ? `<p class="note">Es una estimaci\xF3n como \xAB${esc((e.food.estimatedFrom || "plato casero").toLowerCase())}\xBB. Si lo cambias por el alimento correcto, los n\xFAmeros ser\xE1n m\xE1s precisos y la app lo recordar\xE1.</p>` : ""}
  <div class="lbl">${esc(portionLabel(e.food))}</div>
  ${portionChips(e.mult, "edit-mult", "", s.customFor === "e", null, e.food)}
  <div class="lbl">Comida</div>
  ${mealChips(e.meal, "edit-meal")}
  <div class="lbl">Cambiar alimento</div>
  <div class="inline-search"><input id="eq" placeholder="Escribe el alimento correcto" value="${esc(s.findQ || "")}" autocomplete="off">
    <div class="rres">${(s.findQ ? search(s.findQ, ctx(), 6) : []).map((f, k) => `<button class="rr" data-act="edit-set" data-k="${k}">${esc(f.name)} <small>${esc(f.portion)} \xB7 ${f.kcal} kcal</small></button>`).join("")}</div></div>
  <div class="row2"><button class="btn danger" data-act="edit-del">Borrar</button><button class="btn primary" data-act="close">Listo</button></div>`;
  }
  function sheetRecipe(s) {
    const r = s.result;
    return `<h2>Receta casera</h2>
  <p class="hint">Escribe los ingredientes de la olla entera, uno por l\xEDnea. La app calcula cu\xE1nto lleva cada raci\xF3n.</p>
  <label class="fl">Nombre<input id="rname" value="${esc(s.name || "")}" placeholder="Ej.: Lentejas de mi madre" maxlength="60"></label>
  <label class="fl">\xBFPara cu\xE1ntas raciones?<input id="rserv" type="number" min="1" max="30" inputmode="numeric" value="${esc(s.servings || 4)}"></label>
  <label class="fl">Ingredientes<textarea id="ring" rows="6" placeholder="500 g de lentejas cocidas&#10;1 chorizo&#10;2 zanahorias&#10;1 cebolla&#10;2 cucharadas de aceite">${esc(s.text || "")}</textarea></label>
  <p class="fine">Consejo: si una cantidad no cuadra, escr\xEDbela en gramos (\xAB150 g de chorizo\xBB).</p>
  <button class="btn wide" data-act="recipe-calc">Calcular</button>
  ${r ? `<div class="items">${r.items.map((it) => `<div class="rline"><span>${catIcon(it.food)} ${esc(it.food.name)} <small>${esc(it.label)}${it.estimated ? " \xB7 \u2248 estimado" : ""}</small></span><b>${n0(it.kcal)}</b></div>`).join("")}</div>
    <div class="preview"><div class="pv-top"><span>Por raci\xF3n</span><b>${n0(r.perServing.kcal)}<small> kcal</small></b></div>
    <div class="macros-mini">P ${fmtNum(r.perServing.p)} g \xB7 HC ${fmtNum(r.perServing.c)} g \xB7 G ${fmtNum(r.perServing.f)} g \xB7 olla entera ${n0(r.total.kcal)} kcal</div></div>
    <button class="btn primary wide" data-act="recipe-save" ${r.items.length ? "" : "disabled"}>Guardar receta</button>` : ""}`;
  }
  function sheetMenu(s) {
    const t = totals(entriesFor(ui.date));
    const b = dayBudget(ui.date, stepsExtra);
    const left = Math.round(b.budget - t.kcal);
    const res = s.result || [];
    const feast = isFeast(ui.date);
    const ranked = res.map((d, i) => ({ i, d })).filter(({ d }) => d.kcal > 120);
    const best = new Set((left > 150 ? ranked.filter(({ d }) => d.kcal <= left).sort((a, b2) => b2.d.food.p / b2.d.kcal - a.d.food.p / a.d.kcal) : ranked.sort((a, b2) => a.d.kcal - b2.d.kcal)).slice(0, 3).map((x) => x.i));
    return `<h2>${icon("menu")} \xBFQu\xE9 pido?</h2>
  <p class="hint">Haz una foto a la carta o a la pizarra del men\xFA del d\xEDa y te digo qu\xE9 platos te caben en lo que te queda hoy (<b>${n0(Math.max(0, left))} kcal</b>).</p>
  <div class="row2"><button class="btn primary" data-act="menu-photo" data-src="camera">${icon("camera")} Hacer foto${isPremium() ? "" : ' <i class="lock-mini">Premium</i>'}</button><button class="btn" data-act="menu-photo" data-src="gallery">${icon("gallery")} Elegir foto</button></div>
  <details class="adv" ${s.text ? "open" : ""}><summary>O escribe o dicta los platos</summary>
  <textarea id="mtxt" rows="5" placeholder="Ensalada de la casa&#10;Lentejas estofadas&#10;Merluza a la romana&#10;Secreto ib\xE9rico con patatas&#10;Tarta de queso">${esc(s.text || "")}</textarea>
  <div class="row2"><button class="btn" data-act="menu-voice">${icon("mic")} Dictar</button><button class="btn primary" data-act="menu-calc">Analizar</button></div></details>
  ${s.result ? `<div class="items menu-res">${res.length ? res.map((d, i) => {
      const over = d.kcal - left;
      const fit = feast || left <= 150 ? d.kcal < 400 ? ["ligero", "l1"] : d.kcal < 750 ? ["medio", "l2"] : ["contundente", "l3"] : over <= 0 ? ["te cabe", "l1"] : over <= 150 ? ["justo", "l2"] : [`te pasas ${n0(over)}`, "l3"];
      return `<div class="frow ${best.has(i) ? "best" : ""}"><div class="fmain"><span class="en">${best.has(i) ? `${icon("star")} ` : ""}${esc(d.line)}</span><span class="el"><i class="lvl ${fit[1]}">${fit[0]}</i> ${d.estimated ? "\u2248 " : ""}${d.ai ? `P ${fmtNum(d.food.p)} \xB7 ${esc(d.food.portion)}` : esc(d.food.estimatedFrom || d.food.combo || d.food.name)}</span></div>
      <span class="ek">${d.estimated ? "\u2248" : ""}${n0(d.kcal)}</span><button class="icon-btn add" data-act="menu-add" data-i="${i}" aria-label="A\xF1adir">${icon("plus")}</button></div>`;
    }).join("") : '<p class="hint">No he encontrado platos.</p>'}</div>
  ${best.size ? `<p class="hint">${icon("star")} ${feast ? "Es d\xEDa de fiesta: disfruta. Si quieres algo m\xE1s ligero, los marcados." : left > 150 ? "Recomendados: te caben y llevan m\xE1s prote\xEDna." : "Hoy ya vas justo: los marcados son los m\xE1s ligeros."}</p>` : ""}` : ""}`;
  }
  function sheetBarcode(s) {
    return `<h2>C\xF3digo de barras</h2>
  ${s.loading ? '<p class="hint">Buscando el producto\u2026</p>' : ""}
  ${s.error ? `<p class="note">${esc(s.error)}</p>` : ""}
  ${s.notFound ? `<div class="label-box">
    <p><b>A\xF1\xE1delo con una foto de la etiqueta</b> y quedar\xE1 guardado para ti y para todos los que lo escaneen despu\xE9s. ${isPremium() ? "Con Premium tienes 20 al d\xEDa." : "Gratis: 3 fotos al d\xEDa."}</p>
    <label class="fl">Nombre del producto (opcional)<input id="pname" value="${esc(s.pname || "")}" placeholder="Galletas de avena Hacendado" maxlength="60" autocomplete="off"></label>
    <div class="row2"><button class="btn primary" data-act="label-photo" data-src="camera">${icon("camera")} Hacer foto</button><button class="btn" data-act="label-photo" data-src="gallery">${icon("gallery")} Elegir foto</button></div>
    <p class="hint">Haz la foto a la tabla de \xABInformaci\xF3n nutricional\xBB, recta y con buena luz.</p>
  </div>` : ""}
  <label class="fl">N\xFAmero del c\xF3digo<input id="bcode" inputmode="numeric" value="${esc(s.code || "")}" placeholder="8410000000000"></label>
  <button class="btn ${s.notFound ? "" : "primary"} wide" data-act="barcode-lookup">Buscar producto</button>
  ${s.notFound ? '<button class="linkish center" data-act="newfood">O cr\xE9alo a mano</button>' : ""}`;
  }
  function sheetNewFood(s) {
    const v = s.v || {};
    return `<h2>Crear alimento</h2>
  <form data-form="newfood" class="pform all">
    <label class="fl">Nombre<input name="name" required maxlength="60" value="${esc(v.name || "")}"></label>
    <label class="fl">Raci\xF3n<input name="portion" required maxlength="30" value="${esc(v.portion || "1 raci\xF3n")}"></label>
    <div class="row3">
      <label class="fl">Kcal<input name="kcal" type="number" min="0" max="5000" inputmode="numeric" required></label>
      <label class="fl">Prote\xEDna <small>g</small><input name="p" type="number" step="0.1" min="0" max="500" inputmode="decimal" value="0"></label>
      <label class="fl">Hidratos <small>g</small><input name="c" type="number" step="0.1" min="0" max="500" inputmode="decimal" value="0"></label>
    </div>
    <label class="fl">Grasa <small>g</small><input name="f" type="number" step="0.1" min="0" max="500" inputmode="decimal" value="0"></label>
    <button class="btn primary wide" type="submit">Guardar</button>
  </form>`;
  }
  function sheetPaywall(s) {
    const plans = s.plans || [];
    const sel = s.sel || "anual";
    const ps = premiumStatus();
    const reason = { foto: "La foto del plato es Premium.", ia: "Entender frases dif\xEDciles con IA es Premium.", health: "Contar los pasos y entrenamientos del m\xF3vil es Premium.", suggest: "\xAB\xBFQu\xE9 como ahora?\xBB es Premium.", menu: "Leer la carta del restaurante con una foto es Premium.", fridge: "\xAB\xBFQu\xE9 cocino?\xBB con la foto de tu nevera es Premium.", regalo: "Ya has usado tus 3 fotos de regalo. Con Premium, haz todas las que quieras." }[s.reason] || "";
    const native = s.billing;
    const chosen = plans.find((p) => p.id === sel) || plans[0];
    let cta = native ? chosen?.trial ? `Empezar ${chosen.trial} d\xEDas gratis` : "Suscribirme" : "Pr\xF3ximamente en Google Play";
    return `<div class="prem-head"><div class="prem-v">${vMark(72)}</div><h2>${esc(APP_NAME)} Premium</h2>${reason ? `<p>${esc(reason)}</p>` : "<p>Apunta en segundos, sin pensar.</p>"}</div>
  <ul class="perks">
    <li><span>${icon("camera")}</span><div><b>Foto del plato</b><small>Haz una foto y la IA reconoce cada alimento y su cantidad.</small></div></li>
    <li><span>${icon("spark")}</span><div><b>IA que lo entiende todo</b><small>\xABMedio plato de fabada y un cul\xEDn de sidra\xBB: sin buscar nada.</small></div></li>
    <li><span>${icon("menu")}</span><div><b>\xBFQu\xE9 pido?, \xBFQu\xE9 cocino? y \xBFQu\xE9 como ahora?</b><small>Foto de la carta o de tu nevera, y platos que caben en tu d\xEDa.</small></div></li>
    <li><span>${icon("steps")}</span><div><b>Pasos y entrenamientos</b><small>Suma lo que registran tu m\xF3vil o tu reloj con Health Connect.</small></div></li>
    <li><span>${icon("chart")}</span><div><b>Todo lo gratis, sin l\xEDmites</b><small>Voz, esc\xE1ner, recetas, carta y logros siguen siendo gratis siempre.</small></div></li>
  </ul>
  <div class="plans">${plans.map((p) => `<button class="plan ${p.id === sel ? "on" : ""}" data-act="plan" data-id="${p.id}">
      ${p.badge ? `<i class="pbadge">${esc(p.badge)}</i>` : ""}<b>${esc(p.label)}</b><span class="pp">${esc(p.price)}</span><small>${esc(p.perMonth)}</small></button>`).join("")}</div>
  <button class="btn primary wide big" data-act="subscribe" ${native ? "" : "disabled"}>${cta}</button>
  <p class="fine center">${native ? `${chosen?.trial ? `${chosen.trial} d\xEDas gratis; despu\xE9s ` : ""}${esc(chosen?.price || "")} ${{ anual: "al a\xF1o", mensual: "al mes", semanal: "a la semana" }[chosen?.id] || ""}. Se renueva autom\xE1ticamente hasta que la canceles; puedes cancelarla cuando quieras desde Google Play (Suscripciones)${chosen?.trial ? ", sin coste antes de que acabe la prueba" : ""}.` : "Premium se contrata desde la app de Android en Google Play. Voz, esc\xE1ner, recetas y todo lo dem\xE1s siguen siendo gratis aqu\xED."}</p>
  ${native ? '<button class="linkish center" data-act="restore">Restaurar compras</button>' : ""}
  <button class="linkish center" data-act="promo">\xBFTienes un c\xF3digo de promotor?</button>`;
  }
  function sheetPromo(s) {
    const id = deviceId();
    return `<h2>C\xF3digo de promotor</h2>
  <p class="muted">Cada c\xF3digo es personal y funciona solo en este m\xF3vil. Si a\xFAn no lo tienes, env\xEDa este identificador a Velan\u2019s Fitness:</p>
  <div class="promo-id"><code>${esc(id)}</code><button class="btn small" data-act="copy-id">Copiar</button></div>
  <form data-form="promo" class="stack">
    <label class="field"><span>Tu c\xF3digo</span><input name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="VF-XXXXX-XXXXX" value="${esc(s.code || "")}"></label>
    ${s.err ? `<p class="err">${esc(s.err)}</p>` : ""}
    <button class="btn primary wide" ${s.busy ? "disabled" : ""}>${s.busy ? "Comprobando\u2026" : "Activar"}</button>
  </form>`;
  }
  function sheetThinking(s) {
    return `<div class="thinking">
    ${s.photo ? `<img class="shot" src="${s.photo}" alt="">` : plateArt("plate small spin")}
    <div class="dots"><i></i><i></i><i></i></div>
    <p>${esc(s.msg || "Pensando\u2026")}</p>
  </div>`;
  }
  function sheetReport(s) {
    return `<h2>Avisar de un error</h2>
  <p class="hint">Cu\xE9ntanos qu\xE9 ha salido mal o si algo es inapropiado. Lo revisamos para mejorar la IA.</p>
  <p class="fine">Lo que pusiste: ${esc(s.input || "(foto)")}<br>Lo que sali\xF3: ${esc(s.result || "")}</p>
  <label class="fl">Comentario (opcional)<textarea id="rnote" rows="3" maxlength="500" placeholder="Ej.: eran 2 croquetas, no 6"></textarea></label>
  <button class="btn primary wide" data-act="report-send">Enviar aviso</button>`;
  }
  function sheetFridge(s) {
    const t = totals(entriesFor(ui.date));
    const b = dayBudget(ui.date, stepsExtra);
    const left = Math.round(b.budget - t.kcal);
    const feast = isFeast(ui.date);
    const r = s.result;
    const fit = (k) => feast || left <= 150 ? k < 400 ? ["ligero", "l1"] : k < 750 ? ["medio", "l2"] : ["contundente", "l3"] : k <= left ? ["te cabe", "l1"] : k - left <= 150 ? ["justo", "l2"] : [`te pasas ${n0(k - left)}`, "l3"];
    return `<h2>${icon("fridge")} \xBFQu\xE9 cocino?</h2>
  <p class="hint">Haz una foto a tu nevera, la despensa o los ingredientes que tengas y te propongo platos que te caben en lo que te queda hoy (<b>${n0(Math.max(0, left))} kcal</b>).</p>
  <div class="row2"><button class="btn ${r ? "" : "primary"}" data-act="fridge-photo" data-src="camera">${icon("camera")} ${r ? "Otra foto" : "Hacer foto"}</button><button class="btn" data-act="fridge-photo" data-src="gallery">${icon("gallery")} Elegir foto</button></div>
  ${r ? `${r.ingredients?.length ? `<p class="fine">He visto: ${r.ingredients.map(esc).join(", ")}.</p>` : ""}
  <div class="items">${r.recipes?.length ? r.recipes.map((x, i) => {
      const f = fit(x.kcal);
      return `<div class="item idea">
    <div class="item-h"><span class="ce big">${icon("pot")}</span><div><b>${esc(x.name)}</b>
      <div class="el"><i class="lvl ${f[1]}">${f[0]}</i> ${esc(x.portion)}${x.minutes ? ` \xB7 ${x.minutes} min` : ""}</div>
      <div class="el">P ${fmtNum(x.p)} \xB7 HC ${fmtNum(x.c)} \xB7 G ${fmtNum(x.f)}</div></div>
      <div class="ik">${n0(x.kcal)}<small>kcal</small></div></div>
    <details class="adv"><summary>C\xF3mo se hace</summary>
      <p class="fine">Con: ${x.uses.map(esc).join(", ")}${x.extra?.length ? `. Adem\xE1s: ${x.extra.map(esc).join(", ")}` : ""}.</p>
      <ol class="steps">${x.steps.map((st) => `<li>${esc(st)}</li>`).join("")}</ol></details>
    <button class="btn wide" data-act="fridge-add" data-i="${i}">${icon("plus")} Apuntar</button>
  </div>`;
    }).join("") : '<p class="hint">No he visto ingredientes en la foto. Prueba con la nevera abierta y buena luz.</p>'}</div>
  <p class="fine">Valores estimados por la IA para una raci\xF3n.</p>` : ""}`;
  }
  function sheetPhotoSource() {
    return `<h2>Foto del plato</h2>
  <p class="hint">Haz la foto desde arriba, con todo el plato a la vista. Si hay algo que no se ve (aceite, salsa), a\xF1\xE1delo luego.</p>
  ${(getState().settings.photoTips || 0) < 2 ? '<p class="hint subtle">Para m\xE1s precisi\xF3n, pon el tenedor al lado del plato.</p>' : ""}
  <div class="row2 tall"><button class="tool t1" data-act="photo-go" data-src="camera">${icon("camera")}<b>Hacer foto</b></button>
  <button class="tool t3" data-act="photo-go" data-src="gallery">${icon("gallery")}<b>Elegir de la galer\xEDa</b></button></div>`;
  }
  var fmtD = (d) => d ? dateObj(d).toLocaleDateString("es-ES", { day: "numeric", month: "short" }) : "";
  function recordsGrid(x) {
    const recs = [
      ["flame", x.bestStreak, x.bestStreak === 1 ? "d\xEDa" : "d\xEDas", "Mejor racha", x.bestStreakEnd ? `hasta el ${fmtD(x.bestStreakEnd)}` : ""],
      ["bolt", x.streakNow, x.streakNow === 1 ? "d\xEDa" : "d\xEDas", "Racha actual", x.streakNow && x.streakNow >= x.bestStreak && x.streakNow > 1 ? "\xA1Es tu r\xE9cord!" : ""],
      ["target", x.bestTargetRun, x.bestTargetRun === 1 ? "d\xEDa" : "d\xEDas", "Seguidos en objetivo", x.bestTargetRunEnd ? `hasta el ${fmtD(x.bestTargetRunEnd)}` : ""],
      ["muscle", x.protMax, "g", "M\xE1s prote\xEDna en un d\xEDa", x.protMaxDay ? fmtD(x.protMaxDay) : ""],
      ["calcheck", x.bestWeek, "de 7", "Mejor semana en objetivo", ""],
      x.goal === "keep" ? ["lotus", x.stableWeeks, "semanas", "Peso estable", ""] : ["scale", fmtNum(x.weightProgress), "kg", x.goal === "gain" ? "Ganados" : "Perdidos", x.weighIns < 2 ? "P\xE9sate para verlo" : ""],
      ["calendar", x.days, "d\xEDas", "D\xEDas apuntados", ""],
      ["compass", x.foods, "alimentos", "Distintos", ""]
    ];
    return `<div class="records">${recs.map(([ic, v, u, l, sub]) => `<div class="rec"><span class="ri">${icon(ic)}</span><b>${v || 0}<small> ${esc(u)}</small></b><span class="rl">${esc(l)}</span>${sub ? `<span class="rs">${esc(sub)}</span>` : ""}</div>`).join("")}</div>`;
  }
  function medalRow(s) {
    const pct = s.next ? Math.min(100, Math.round(s.v / s.next * 100)) : 100;
    const tierNow = s.level ? TIERS[s.level - 1] : null;
    return `<button class="mrow" data-act="ach" data-id="${s.m.id}">
    <span class="medal ${tierNow ? tierNow.id : "none"}"><span>${icon(s.m.icon)}</span></span>
    <span class="mbody"><b>${esc(s.m.title)}</b>
      <span class="tiers">${TIERS.map((t, i) => `<i class="tdot ${i < s.level ? t.id : ""}"></i>`).join("")}<small>${s.next ? `${fmtNum(s.v)} / ${s.next} \xB7 ${TIERS[s.level].name}` : "Platino conseguido"}</small></span>
      <span class="mbar"><i style="width:${pct}%"></i></span>
    </span>
  </button>`;
  }
  function sheetMedal(s) {
    const st = medalStatus().find((x2) => x2.m.id === s.id);
    if (!st) return "";
    const x = progressStats();
    return `<div class="ach">
    <div class="medal big ${st.level ? TIERS[st.level - 1].id : "none"}"><span>${icon(st.m.icon)}</span></div>
    <h2>${esc(st.m.title)}</h2>
    <p class="muted">${st.next ? `Llevas ${fmtNum(st.v)}. Siguiente nivel: ${TIERS[st.level].name}.` : "\xA1Has llegado a platino!"}</p>
    <ul class="tier-list">${TIERS.map((t, i) => `<li class="${i < st.level ? "on" : ""}"><i class="tdot ${i < st.level ? t.id : ""}"></i><span><b>${t.name}</b> \xB7 ${esc(st.m.desc(st.m.goals[i], x))}</span><small>${st.dates[i] ? fmtD(st.dates[i]) : ""}</small></li>`).join("")}</ul>
    <button class="btn primary wide" data-act="close">Cerrar</button>
  </div>`;
  }
  function sheetAchievement(s) {
    return `<div class="ach">
    <div class="medal big ${s.a.tier || "oro"} shine"><span>${icon(s.a.icon)}</span></div>
    <p class="ach-k">\xA1Medalla conseguida!</p>
    <h2>${esc(s.a.title)}</h2>
    <p>${esc(s.a.desc)}</p>
    ${s.more > 0 ? `<p class="hint">Y ${s.more} ${s.more === 1 ? "medalla m\xE1s" : "medallas m\xE1s"}: m\xEDralas en tu vitrina, en Progreso.</p>` : ""}
    <button class="btn primary wide" data-act="close">\xA1Genial!</button>
  </div>`;
  }
  function render() {
    const st = getState();
    if (!st.onboarded || !st.profile) {
      renderOnboarding();
      return;
    }
    const focusId = document.activeElement?.id;
    const view = { hoy: renderHoy, buscar: renderBuscar, progreso: renderProgreso, ajustes: renderAjustes }[ui.tab]();
    const tabs = [["hoy", "home", "Hoy"], ["buscar", "search", "Buscar"], ["progreso", "chart", "Progreso"], ["ajustes", "gear", "Ajustes"]];
    $root.innerHTML = `
  <main class="view v-${ui.tab}">${view}</main>
  ${ui.tab === "hoy" || ui.tab === "buscar" ? `<form class="composer" data-form="compose">
    <div class="cin">
      <input id="say" name="say" placeholder="${ui.forcedMeal ? `A\xF1adir a ${esc(mealName(ui.forcedMeal).toLowerCase())}\u2026` : "\xBFQu\xE9 has comido?"}" value="${esc(ui.composer)}" autocomplete="off" enterkeyhint="send">
      ${isPremium() ? `<button type="button" class="cam ${ui.busy ? "busy" : ""}" data-act="voice" aria-label="Dictar">${icon("mic")}</button>` : `<button type="button" class="cam" data-act="photo" aria-label="Foto del plato">${icon("camera")}</button>`}
      <button type="submit" class="snd ${(ui.composer || "").trim() ? "on" : ""}" aria-label="Enviar">${icon("send")}</button>
    </div>
    ${isPremium() ? `<button type="button" class="mic main-cam" data-act="photo" aria-label="Foto del plato">${icon("camera")}</button>` : `<button type="button" class="mic ${ui.busy ? "busy" : ""}" data-act="voice" aria-label="Dictar">${icon("mic")}</button>`}
  </form>` : ""}
  <nav class="tabs">${tabs.map(([k, i, t]) => `<button class="${ui.tab === k ? "on" : ""}" data-act="tab" data-tab="${k}">${icon(i)}<span>${t}</span></button>`).join("")}</nav>`;
    ui.flash = null;
    if (focusId === "q") {
      const q = document.getElementById("q");
      q.focus();
      q.setSelectionRange(q.value.length, q.value.length);
    }
    if (focusId === "say") {
      const q = document.getElementById("say");
      if (q) {
        q.focus();
        q.setSelectionRange(q.value.length, q.value.length);
      }
    }
    countUp();
  }
  function countUp() {
    const el = $root.querySelector("[data-count]");
    if (!el) return;
    const to = +el.dataset.count;
    const from = ui.lastKcal == null ? to : ui.lastKcal;
    ui.lastKcal = to;
    if (from === to || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 600);
      el.textContent = n0(from + (to - from) * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  async function interpret(text, meal) {
    const m = meal || defaultMeal();
    const sp = splitFoodAndExercise(text, getState().profile?.weight);
    if (sp.exercise.length) {
      openSheet({ type: "exercise", text, items: sp.exercise, after: sp.foodText, meal: m });
      return;
    }
    const local = parseMeal(text, ctx());
    const doubtful = !local.length || local.some((it) => it.estimated);
    const dishName = (t) => readQuantity(String(t || "")).text.replace(/^(?:de|del|el|la|los|las)\s+/, "");
    if (doubtful) reportUnknown(local.length ? local.filter((it) => it.estimated).map((it) => dishName(it.text)) : [dishName(text)]);
    if (doubtful && aiReady()) {
      openSheet({ type: "thinking", msg: "Entendiendo lo que has comido\u2026" });
      try {
        const ai = toItems(await aiParse(text), ctx());
        if (ui.sheet?.type !== "thinking") return;
        if (ai.length) {
          openSheet({ type: "review", text, items: ai, meal: m, aiUsed: true });
          return;
        }
      } catch (e) {
        if (ui.sheet?.type !== "thinking") return;
        toast(e.message === "limite" ? "Has usado mucho la IA en la \xFAltima hora. Uso el modo r\xE1pido." : "Sin conexi\xF3n con la IA: uso el modo r\xE1pido.");
      }
    }
    openSheet({ type: "review", text, items: local, meal: m });
  }
  function recalc(it) {
    Object.assign(it, { label: describe(it.food, it.mult), gramsLabel: null }, nutrients(it.food, it.mult));
  }
  async function doVoice(onText) {
    if (ui.busy) return;
    try {
      if (!await voiceAvailable()) {
        toast("El dictado no est\xE1 disponible aqu\xED. Usa el micr\xF3fono del teclado.");
        document.getElementById("say")?.focus();
        return;
      }
      ui.busy = true;
      render();
      const text = await listen();
      ui.busy = false;
      render();
      if (text) onText(text);
    } catch (e) {
      ui.busy = false;
      render();
      const blocked = e.message === "permiso" || /not-allowed|service-not-allowed|audio-capture/.test(e.message);
      toast(blocked ? "No puedo usar el micr\xF3fono. Escribe la frase o da permiso al micr\xF3fono." : "No te he entendido. Prueba otra vez o escr\xEDbelo.");
    }
  }
  async function openPaywall(reason) {
    const plans = await loadPlans();
    const billing2 = await billingSupported() && plans.some((p) => p.product);
    openSheet({ type: "paywall", reason, billing: billing2, plans, sel: "anual" });
  }
  async function lookupAndShow(code) {
    const existing = getState().custom.find((f) => f.barcode === code);
    if (existing) {
      const it2 = { food: existing, mult: 1, alts: [] };
      recalc(it2);
      openSheet({ type: "review", items: [it2], meal: defaultMeal() });
      return;
    }
    openSheet({ type: "barcode", code, loading: true });
    const p = await lookupProduct(code, aiConfig().url);
    if (!p || p.error) {
      openSheet({ type: "barcode", code, notFound: !p, error: p?.error ? "No hay conexi\xF3n o el servicio no responde. Int\xE9ntalo m\xE1s tarde." : "Este producto a\xFAn no est\xE1 en la base de datos." });
      return;
    }
    getState().custom.push(p);
    save();
    const it = { food: p, mult: 1, alts: [] };
    recalc(it);
    openSheet({ type: "review", items: [it], meal: defaultMeal(), text: p.name });
  }
  var HC_MAP = {
    running: "correr",
    runningTreadmill: "cinta",
    walking: "caminar",
    hiking: "senderismo",
    cycling: "bici",
    bikingStationary: "spinning",
    swimming: "natacion",
    swimmingPool: "natacion",
    swimmingOpenWater: "natacion",
    soccer: "futbol",
    tennis: "tenis",
    paddleSports: "remo",
    racquetball: "padel",
    squash: "squash",
    basketball: "baloncesto",
    volleyball: "voleibol",
    yoga: "yoga",
    pilates: "pilates",
    dance: "baile",
    dancing: "baile",
    traditionalStrengthTraining: "gimnasio",
    functionalStrengthTraining: "gimnasio",
    strengthTraining: "gimnasio",
    weightlifting: "gimnasio",
    crossTraining: "crossfit",
    highIntensityIntervalTraining: "crossfit",
    elliptical: "eliptica",
    rowing: "remo",
    rowingMachine: "remo",
    boxing: "boxeo",
    martialArts: "artes-marciales",
    climbing: "escalada",
    rockClimbing: "escalada",
    golf: "golf",
    jumpRope: "comba",
    stairClimbing: "escaleras",
    skiing: "esqui",
    snowboarding: "esqui",
    surfing: "surf"
  };
  async function healthSync(quiet = true) {
    const st = getState();
    if (!st.health?.on || !isPremium()) return;
    try {
      const { steps, workouts } = await healthRead(7);
      st.health.steps = { ...st.health.steps || {}, ...steps };
      st.health.last = Date.now();
      const have = new Set((st.exercise || []).filter((x) => x.hcId).map((x) => x.hcId));
      const kg = st.profile?.weight;
      for (const w of workouts) {
        if (have.has(w.id) || !w.minutes) continue;
        const a = ACTIVITIES.find((x) => x.id === HC_MAP[w.type]) || { id: "otro", name: "Entrenamiento", met: 5 };
        st.exercise.push({ id: uid(), hcId: w.id, date: w.date, activity: a.id, name: a.name, minutes: w.minutes, kcal: kcalFor(a.met, w.minutes, kg), src: "health" });
      }
      save();
      if (!quiet) toast("Pasos actualizados");
    } catch {
      if (!quiet) toast("No se han podido leer los datos de Health Connect.");
    }
  }
  var actions = {
    water: (el) => {
      const n = +el.dataset.n;
      const filled = Math.floor(waterFor(ui.date) / GLASS);
      setWater(ui.date, (n === filled ? n - 1 : n) * GLASS);
      tap();
    },
    "ex-new": () => openSheet({ type: "exnew" }),
    feast: () => {
      const on = !isFeast(ui.date);
      setFeast(ui.date, on);
      tap();
      toast(on ? "\xA1D\xEDa de fiesta! Apunta igual: hoy no cuenta para tus rachas ni tu objetivo." : "D\xEDa normal");
    },
    suggest: () => {
      if (!isPremium()) {
        openPaywall("suggest");
        return;
      }
      openSheet({ type: "suggest", meal: defaultMeal(), seed: 0 });
    },
    "sug-meal": (el) => {
      ui.sheet.meal = el.dataset.meal;
      ui.sheet.seed = 0;
      renderSheet();
    },
    "sug-more": () => {
      ui.sheet.seed = (ui.sheet.seed || 0) + 1;
      renderSheet();
    },
    "sug-add": (el) => {
      const x = ui.sheet.ideas[+el.dataset.i];
      const meal = ui.sheet.meal;
      const items = x.items.map((it) => {
        const y = { food: it.food, mult: it.mult, alts: [] };
        recalc(y);
        return y;
      });
      closeSheet();
      addEntries(items, meal);
    },
    "menu-photo": async (el) => {
      if (!isPremium() || !aiReady()) {
        openPaywall("menu");
        return;
      }
      try {
        const pic = await getFoodPhoto(el?.dataset.src || "camera");
        if (!pic) return;
        const keep = { ...ui.sheet };
        openSheet({ type: "thinking", photo: pic.dataUrl, msg: "Leyendo la carta\u2026" });
        const items = toItems(await aiMenu(pic.base64, pic.mime), ctx());
        if (ui.sheet?.type !== "thinking") return;
        openSheet({ ...keep, type: "menu", result: items.map((it) => ({ line: it.food.name, food: it.food, kcal: it.kcal, ai: true, alts: it.alts })) });
        if (!items.length) toast("No he podido leer platos en la foto. Prueba con m\xE1s luz o m\xE1s cerca.");
      } catch (e) {
        closeSheet();
        toast(aiErrorText(e.message, "la carta"));
      }
    },
    "ex-pick": (el) => {
      const a = ACTIVITIES.find((x) => x.id === el.dataset.id);
      const kg = getState().profile?.weight;
      openSheet({ type: "exercise", items: [{ activity: a.id, name: a.name, met: a.met, minutes: 30, kcal: kcalFor(a.met, 30, kg) }], meal: defaultMeal() });
    },
    "ex-min": (el) => {
      const x = ui.sheet.items[+el.dataset.i];
      const a = ACTIVITIES.find((y) => y.id === x.activity);
      x.minutes = +el.dataset.m;
      x.estimated = false;
      if (a) x.kcal = kcalFor(a.met, x.minutes, getState().profile?.weight);
      renderSheet();
    },
    "ex-item-del": (el) => {
      ui.sheet.items.splice(+el.dataset.i, 1);
      renderSheet();
    },
    "ex-ok": () => {
      const s = ui.sheet;
      addExercise(s.items, ui.date);
      tap(true);
      toast(`${s.items.length === 1 ? s.items[0].name : `${s.items.length} actividades`} \xB7 +${n0(s.items.reduce((a, x) => a + x.kcal, 0))} kcal`);
      if (s.after) interpret(s.after, s.meal);
      else {
        closeSheet();
        setTimeout(celebrate, 450);
      }
    },
    "ex-edit": (el) => openSheet({ type: "exedit", id: el.dataset.id }),
    "ex-set": (el) => {
      const x = getState().exercise.find((e) => e.id === ui.sheet.id);
      const a = ACTIVITIES.find((y) => y.id === x.activity);
      x.minutes = +el.dataset.m;
      if (a) x.kcal = kcalFor(a.met, x.minutes, getState().profile?.weight);
      save();
      renderSheet();
    },
    "ex-remove": () => {
      const st = getState();
      st.exercise = st.exercise.filter((e) => e.id !== ui.sheet.id);
      save();
      closeSheet();
    },
    "fav-from-review": () => {
      const s = ui.sheet;
      const items = s.items.map((it) => ({ food: it.food, mult: it.mult }));
      openSheet({ type: "favsave", items, meal: s.meal, back: s });
    },
    "fav-from-meal": (el) => {
      const list = entriesFor(ui.date).filter((e) => e.meal === el.dataset.meal);
      openSheet({ type: "favsave", items: list.map((e) => ({ food: e.food, mult: e.mult })), meal: el.dataset.meal, name: mealName(el.dataset.meal) });
    },
    "fav-do": () => {
      const s = ui.sheet;
      const name = (document.getElementById("favname").value || "").trim() || mealName(s.meal);
      const st = getState();
      if (!st.favorites) st.favorites = [];
      st.favorites.push({ id: uid(), name, meal: s.meal, items: s.items.map((it) => ({ food: it.food, mult: it.mult })) });
      save();
      toast(`Guardada: ${name}`);
      if (s.back) openSheet(s.back);
      else closeSheet();
    },
    "fav-add": (el) => {
      const f = (getState().favorites || []).find((x) => x.id === el.dataset.id);
      if (!f) return;
      const items = f.items.map((it) => {
        const x = { food: it.food, mult: it.mult, alts: [] };
        recalc(x);
        return x;
      });
      addEntries(items, defaultMeal());
    },
    "fav-del": (el) => {
      const st = getState();
      st.favorites = (st.favorites || []).filter((x) => x.id !== el.dataset.id);
      save();
    },
    "health-on": () => {
      if (!isPremium()) {
        openPaywall("health");
        return;
      }
      openSheet({ type: "health" });
    },
    "health-do": async () => {
      const r = await healthConnect();
      if (!r.ok) {
        closeSheet();
        if (r.reason === "web") toast("Los pasos solo se leen en la app instalada.");
        else if (r.reason === "permiso") toast("Sin permiso para leer los pasos. Puedes darlo desde Health Connect.");
        else {
          toast("Instala o actualiza Health Connect para usar esta funci\xF3n.");
          healthSettings();
        }
        return;
      }
      const st = getState();
      st.health = { ...st.health || {}, on: true };
      save();
      closeSheet();
      await healthSync(false);
    },
    "health-sync": () => healthSync(false),
    "health-off": () => {
      const st = getState();
      st.health = { ...st.health || {}, on: false };
      save();
      toast("Pasos desconectados");
    },
    "health-settings": () => healthSettings(),
    exshare: (el) => {
      const st = getState();
      st.settings.exShare = +el.dataset.v;
      save();
    },
    "water-goal": (el) => {
      const st = getState();
      st.settings.waterGoal = +el.dataset.v || 0;
      save();
    },
    tab: (el) => {
      ui.tab = el.dataset.tab;
      ui.forcedMeal = null;
      ui.confirmReset = false;
      window.scrollTo(0, 0);
      render();
    },
    step: (el) => {
      const d = +el.dataset.d;
      const form = $root.querySelector('form[data-form="profile"]');
      if (form) ui.draft = readProfileForm(form);
      if (d > 0 && form) {
        const fields = [...form.querySelectorAll(`.step[data-s="${ui.step}"] input`)];
        const bad = fields.find((f) => !f.checkValidity());
        if (bad) {
          bad.setCustomValidity(validityText(bad));
          bad.reportValidity();
          bad.addEventListener("input", () => bad.setCustomValidity(""), { once: true });
          return;
        }
      }
      ui.step = Math.max(0, Math.min(3, ui.step + d));
      renderOnboarding();
      window.scrollTo(0, 0);
    },
    day: (el) => {
      const d = addDays(ui.date, +el.dataset.d);
      if (d <= todayStr()) {
        ui.date = d;
        render();
      }
    },
    close: () => closeSheet(),
    undo: () => {
      if (toast.undo) {
        toast.undo();
        toast.undo = null;
        $toast.classList.remove("show");
      }
    },
    voice: () => doVoice((t) => {
      ui.composer = "";
      interpret(t, ui.forcedMeal);
      ui.forcedMeal = null;
    }),
    example: (el) => interpret(el.dataset.t),
    "meal-add": (el) => {
      ui.forcedMeal = el.dataset.meal;
      render();
      document.getElementById("say")?.focus();
    },
    habit: (el) => {
      const e = getState().entries.find((x) => x.id === el.dataset.id);
      if (e) addEntries([{ food: e.food, mult: e.mult, label: e.label, estimated: e.food.estimated }], defaultMeal());
    },
    repeat: (el) => {
      const y = entriesFor(addDays(ui.date, -1)).filter((e) => e.meal === el.dataset.meal);
      addEntries(y.map((e) => ({ food: e.food, mult: e.mult, label: e.label, estimated: e.food.estimated })), el.dataset.meal);
    },
    edit: (el) => openSheet({ type: "edit", id: el.dataset.id }),
    "edit-mult": (el) => {
      const e = getState().entries.find((x) => x.id === ui.sheet.id);
      if (el.dataset.m === "custom") {
        ui.sheet.customFor = "e";
        renderSheet();
        document.getElementById("cm")?.select();
        return;
      }
      const m = el.dataset.m === "apply" ? readCustomMult() : +el.dataset.m;
      if (!m) return;
      ui.sheet.customFor = null;
      Object.assign(e, { mult: m, label: describe(e.food, m) }, nutrients(e.food, m));
      save();
      tap();
      renderSheet();
    },
    "edit-meal": (el) => {
      const e = getState().entries.find((x) => x.id === ui.sheet.id);
      e.meal = el.dataset.meal;
      save();
      tap();
      renderSheet();
    },
    "edit-set": (el) => {
      const e = getState().entries.find((x) => x.id === ui.sheet.id);
      const f = search(ui.sheet.findQ, ctx(), 6)[+el.dataset.k];
      if (!f) return;
      if (e.food.estimated && f.id && !f.estimated) getState().learned[normalize(e.food.name)] = f.id;
      const ne = entryFromItem({ food: f, mult: 1, estimated: f.estimated }, e.meal, e.date);
      Object.assign(e, { food: ne.food, mult: 1, label: ne.label, kcal: ne.kcal, p: ne.p, c: ne.c, f: ne.f });
      ui.sheet.findQ = "";
      save();
      tap();
      renderSheet();
    },
    "edit-del": () => {
      const st = getState();
      const e = st.entries.find((x) => x.id === ui.sheet.id);
      st.entries = st.entries.filter((x) => x.id !== ui.sheet.id);
      save();
      closeSheet();
      toast(`Borrado: ${e.food.name}`, () => {
        st.entries.push(e);
        save();
      });
    },
    "review-meal": (el) => {
      ui.sheet.meal = el.dataset.meal;
      renderSheet();
    },
    "review-mult": (el) => {
      const i = +el.dataset.i;
      const it = ui.sheet.items[i];
      if (el.dataset.m === "custom") {
        ui.sheet.customFor = i;
        renderSheet();
        document.getElementById("cm")?.select();
        return;
      }
      const m = el.dataset.m === "apply" ? readCustomMult() : +el.dataset.m;
      if (!m) return;
      ui.sheet.customFor = null;
      it.mult = m;
      recalc(it);
      tap();
      renderSheet();
    },
    "review-sugar": (el) => {
      const it = ui.sheet.items[+el.dataset.i];
      if (el.dataset.n === "more") {
        it.sugar = Math.min(10, Math.max(4, (it.sugar || 3) + 1));
      } else it.sugar = +el.dataset.n;
      tap();
      renderSheet();
    },
    "review-alt": (el) => {
      const it = ui.sheet.items[+el.dataset.i];
      const nf = it.alts[+el.dataset.j];
      it.alts = [it.food, ...it.alts.filter((a) => a !== nf)].filter((a) => !a.generic);
      it.food = nf;
      it.estimated = false;
      it.corrected = true;
      it.lowConfidence = false;
      recalc(it);
      tap();
      renderSheet();
    },
    "review-find": (el) => {
      ui.sheet.finding = +el.dataset.i;
      ui.sheet.findQ = "";
      renderSheet();
      document.getElementById("rq")?.focus();
    },
    "review-set": (el) => {
      const it = ui.sheet.items[+el.dataset.i];
      const f = search(ui.sheet.findQ, ctx(), 6)[+el.dataset.k];
      if (!f) return;
      it.food = f;
      it.estimated = !!f.estimated;
      it.mult = 1;
      it.corrected = true;
      it.alts = [];
      it.lowConfidence = false;
      recalc(it);
      ui.sheet.finding = null;
      tap();
      renderSheet();
    },
    "review-del": (el) => {
      ui.sheet.items.splice(+el.dataset.i, 1);
      renderSheet();
    },
    "review-ok": () => {
      const s = ui.sheet;
      const st = getState();
      s.items.forEach((it) => {
        if (it.corrected && it.key && !it.estimated && !it.food.ai) st.learned[it.key] = it.food.id;
      });
      closeSheet();
      const sugar = foodById("azucar", ctx());
      const extra = sugar && !s.items.some((x) => x.food?.id === "azucar") ? s.items.filter((it) => canSweeten(it) && it.sugar > 0).map((it) => {
        const x = { food: sugar, mult: it.sugar };
        recalc(x);
        x.label = `${it.sugar} ${it.sugar === 1 ? "cucharadita" : "cucharaditas"} \xB7 ${it.food.name.toLowerCase()}`;
        return x;
      }) : [];
      addEntries([...s.items, ...extra], s.meal, ui.date, s.photo ? "foto" : s.aiUsed ? "ia" : void 0);
      render();
    },
    pick: (el) => {
      const f = findFood(el.dataset.food, el.dataset.name);
      if (!f) return;
      const it = { food: f, mult: 1, alts: [], estimated: !!f.estimated };
      recalc(it);
      openSheet({ type: "review", items: [it], meal: defaultMeal() });
    },
    quick: (el) => {
      const f = findFood(el.dataset.food, el.dataset.name);
      if (f) addEntries([{ food: f, mult: 1, estimated: f.estimated }], defaultMeal());
    },
    photo: () => {
      if (!aiReady() && !giftAvailable()) {
        openPaywall(getState().settings?.gift ? "regalo" : "foto");
        return;
      }
      openSheet({ type: "photosrc" });
    },
    "photo-go": async (el) => {
      try {
        const pic = await getFoodPhoto(el.dataset.src);
        if (!pic) {
          closeSheet();
          return;
        }
        {
          const st = getState();
          st.settings.photoTips = (st.settings.photoTips || 0) + 1;
          save();
        }
        openSheet({ type: "thinking", photo: pic.dataUrl, msg: "Mirando tu plato\u2026" });
        const wasGift = !aiReady();
        const items = toItems(await aiPhoto(pic.base64, pic.mime), ctx());
        if (ui.sheet?.type !== "thinking") return;
        openSheet({ type: "review", items, meal: defaultMeal(), photo: pic.dataUrl, aiUsed: true, gift: wasGift ? giftLeft() : null });
        if (wasGift) toast(giftLeft() > 0 ? `Foto de regalo: te ${giftLeft() === 1 ? "queda 1" : `quedan ${giftLeft()}`}.` : "Era tu \xFAltima foto de regalo. Con Premium, todas las que quieras.");
      } catch (e) {
        closeSheet();
        if (e.message === "regalo_agotado") {
          openPaywall("regalo");
          return;
        }
        toast(aiErrorText(e.message, "la foto"));
      }
    },
    paywall: () => openPaywall(),
    promo: () => openSheet({ type: "promo" }),
    "copy-id": async () => {
      try {
        await navigator.clipboard.writeText(deviceId());
        toast("Identificador copiado");
      } catch {
        toast("Mant\xE9n pulsado el identificador para copiarlo");
      }
    },
    plan: (el) => {
      ui.sheet.sel = el.dataset.id;
      renderSheet();
    },
    subscribe: async () => {
      const s = ui.sheet;
      if (!s.billing) {
        return;
      }
      try {
        const plan = s.plans.find((p) => p.id === (s.sel || "anual")) || s.plans[0];
        if (plan.missing || !plan.product) {
          toast("Este plan a\xFAn no est\xE1 disponible. Prueba m\xE1s tarde.");
          return;
        }
        const ok = await buy(plan);
        closeSheet();
        if (ok) {
          confetti();
          toast("\xA1Bienvenido a Premium!");
        } else toast("Compra recibida. Si Premium no se activa en unos minutos, toca \xABRestaurar compras\xBB.");
        render();
      } catch (e) {
        if (e.code === "USER_CANCELED" || /cancel/i.test(e.message || "")) return;
        toast(e.code === "PURCHASE_PENDING" ? "El pago est\xE1 pendiente. Se activar\xE1 en cuanto se confirme." : "No se ha podido completar la compra.");
      }
    },
    restore: async () => {
      const ok = await restore();
      toast(ok ? "Compras restauradas" : "No hay ninguna suscripci\xF3n activa");
      if (ok) closeSheet();
      render();
    },
    manage: () => manage(),
    scan: async () => {
      try {
        const r = await scanBarcode();
        if (r.web) {
          openSheet({ type: "webscan", loading: true });
          await loadScanner();
          if (ui.sheet?.type !== "webscan") return;
          ui.sheet.loading = false;
          renderSheet();
          await window.VelansScanner.start(document.getElementById("scanvid"), (code) => {
            tap(true);
            lookupAndShow(code);
          });
          return;
        }
        if (r.manual) {
          openSheet({ type: "barcode" });
          return;
        }
        if (r.code) lookupAndShow(r.code);
      } catch (e) {
        window.VelansScanner?.stop();
        const denied = e.message === "permiso" || /NotAllowed|Permission/i.test(e.name || e.message || "");
        toast(denied ? "Necesito permiso para usar la c\xE1mara. Puedes escribir el n\xFAmero a mano." : "No se ha podido abrir la c\xE1mara. Escribe el n\xFAmero a mano.");
        openSheet({ type: "barcode" });
      }
    },
    "barcode-manual": () => openSheet({ type: "barcode" }),
    "report-open": () => {
      const s = ui.sheet || {};
      ui.reportBack = s;
      openSheet({ type: "report", input: s.text || "(foto)", result: (s.items || []).map((it) => it.food?.name).filter(Boolean).join(", "), kind: "ia" });
    },
    "report-send": async () => {
      const s = ui.sheet;
      const note = (document.getElementById("rnote")?.value || "").trim();
      try {
        await sendReport({ kind: s.kind, input: s.input, result: s.result, note });
        toast("Gracias. Lo revisaremos.");
      } catch {
        toast("No se ha podido enviar. Prueba m\xE1s tarde.");
        return;
      }
      if (ui.reportBack?.type) openSheet(ui.reportBack);
      else closeSheet();
    },
    "label-photo": async (el) => {
      const s = ui.sheet;
      const code = s.code || (document.getElementById("bcode")?.value || "").replace(/\D/g, "");
      const pname = (document.getElementById("pname")?.value || "").trim();
      if (!code) {
        toast("Falta el n\xFAmero del c\xF3digo.");
        return;
      }
      try {
        const pic = await getFoodPhoto(el.dataset.src);
        if (!pic) return;
        openSheet({ type: "thinking", photo: pic.dataUrl, msg: "Leyendo la etiqueta\u2026" });
        const prod = await readLabelPhoto(code, pic.base64, pic.mime, pname);
        if (ui.sheet?.type !== "thinking") return;
        const food = productToFood(prod);
        getState().custom.push(food);
        save();
        const it = { food, mult: 1, alts: [] };
        recalc(it);
        openSheet({ type: "review", items: [it], meal: defaultMeal(), text: food.name });
        toast("Producto guardado. \xA1Gracias! Ya est\xE1 disponible para todos.");
      } catch (e) {
        openSheet({ type: "barcode", code, notFound: true, pname, error: aiErrorText(e.message, "la etiqueta") });
      }
    },
    "barcode-lookup": () => {
      const code = (document.getElementById("bcode")?.value || "").replace(/\D/g, "");
      if (code.length < 8) {
        ui.sheet.error = "El c\xF3digo debe tener al menos 8 cifras.";
        renderSheet();
        return;
      }
      lookupAndShow(code);
    },
    recipe: () => openSheet({ type: "recipe" }),
    "recipe-calc": () => {
      const s = ui.sheet;
      s.name = document.getElementById("rname").value.trim();
      s.servings = Math.max(1, Math.min(30, parseInt(document.getElementById("rserv").value, 10) || 1));
      s.text = document.getElementById("ring").value;
      s.result = parseRecipe(s.text, s.servings, ctx());
      renderSheet();
    },
    "recipe-save": () => {
      const s = ui.sheet;
      const name = s.name || "Mi receta";
      const r = s.result;
      const food = { id: `rec-${uid()}`, name, syn: [name], portion: "1 raci\xF3n", grams: 300, ...r.perServing, cat: "receta", custom: true, recipe: { text: s.text, servings: s.servings } };
      getState().custom.push(food);
      save();
      closeSheet();
      toast(`Receta guardada. Ya puedes decir \xABun plato de ${name.toLowerCase()}\xBB.`);
      render();
      setTimeout(celebrate, 300);
    },
    menu: () => openSheet({ type: "menu" }),
    fridge: () => {
      if (!isPremium() || !aiReady()) {
        openPaywall("fridge");
        return;
      }
      openSheet({ type: "fridge" });
    },
    "fridge-photo": async (el) => {
      if (!isPremium() || !aiReady()) {
        openPaywall("fridge");
        return;
      }
      try {
        const pic = await getFoodPhoto(el?.dataset.src || "camera");
        if (!pic) return;
        const t = totals(entriesFor(ui.date));
        const b = dayBudget(ui.date, stepsExtra);
        const left = Math.max(0, Math.round(b.budget - t.kcal));
        const meal = defaultMeal();
        openSheet({ type: "thinking", photo: pic.dataUrl, msg: "Mirando tu nevera\u2026" });
        const r = await aiFridge(pic.base64, pic.mime, left, mealName(meal).toLowerCase());
        if (ui.sheet?.type !== "thinking") return;
        const recipes = (r.recipes || []).map((x) => ({ ...x, p: x.p, c: x.c, f: x.f }));
        openSheet({ type: "fridge", result: { ingredients: r.ingredients || [], recipes } });
      } catch (e) {
        openSheet({ type: "fridge" });
        toast(aiErrorText(e.message, "la foto"));
      }
    },
    "fridge-add": (el) => {
      const x = ui.sheet.result.recipes[+el.dataset.i];
      const food = { id: `ai-${normalize(x.name).replace(/ /g, "-")}`, name: x.name, syn: [], portion: x.portion || "1 raci\xF3n", grams: x.grams || 300, kcal: x.kcal, p: x.p, c: x.c, f: x.f, cat: "ia", ai: true };
      const it = { food, mult: 1, alts: [] };
      recalc(it);
      openSheet({ type: "review", items: [it], meal: defaultMeal(), text: x.name, aiUsed: true });
    },
    "menu-voice": () => doVoice((t) => {
      const ta = document.getElementById("mtxt");
      ui.sheet.text = `${ta.value ? `${ta.value}
` : ""}${t.replace(/,| y /g, "\n")}`;
      renderSheet();
    }),
    "menu-calc": () => {
      const s = ui.sheet;
      s.text = document.getElementById("mtxt").value;
      s.result = parseMenu(s.text, ctx());
      renderSheet();
    },
    "menu-add": (el) => {
      const d = ui.sheet.result[+el.dataset.i];
      const it = { food: d.food, mult: 1, alts: d.alts || [], estimated: d.estimated, key: d.key };
      recalc(it);
      openSheet({ type: "review", items: [it], meal: defaultMeal(), text: d.line });
    },
    newfood: () => openSheet({ type: "newfood", v: { name: ui.searchQ }, code: ui.sheet?.code }),
    "edit-profile": () => openSheet({ type: "profile" }),
    ach: (el) => openSheet({ type: "medalla", id: el.dataset.id }),
    reminders: async (el) => {
      const on = el.checked;
      const r = await setReminders(on, typicalTimes());
      if (!r.ok && on) {
        el.checked = false;
        toast(r.reason === "permiso" ? "Activa las notificaciones para esta app en los ajustes del m\xF3vil." : "No se han podido programar los avisos.");
        return;
      }
      getState().settings.reminders = on;
      save();
      toast(on ? "Avisos activados" : "Avisos desactivados");
    },
    "ver-tap": () => {
      const now = Date.now();
      ui.verTaps = (ui.verTapAt && now - ui.verTapAt < 1500 ? ui.verTaps || 0 : 0) + 1;
      ui.verTapAt = now;
      if (ui.verTaps >= 7) {
        ui.verTaps = 0;
        const st = getState();
        st.settings.dev = true;
        save();
        render();
        toast("Opciones de desarrollador activadas");
      }
    },
    "dev-off": () => {
      const st = getState();
      st.settings.dev = false;
      save();
      render();
    },
    "ai-save": () => {
      const st = getState();
      st.settings.aiUrl = document.getElementById("aiurl").value.trim();
      st.settings.aiKey = document.getElementById("aikey").value.trim();
      save();
      toast("Guardado");
    },
    "ai-test": async () => {
      actions["ai-save"]();
      const h = await aiHealth();
      toast(h ? `Conectado${h.mock ? " (modo de prueba, sin clave)" : ""}.` : "No responde. Revisa la direcci\xF3n.");
    },
    export: () => openSheet({ type: "export" }),
    "copy-export": async () => {
      const txt = JSON.stringify(getState());
      try {
        await navigator.clipboard.writeText(txt);
        toast("Copiado");
      } catch {
        document.querySelector("textarea.code")?.select();
        toast("Selecciona y copia el texto");
      }
    },
    import: () => openSheet({ type: "import" }),
    "do-import": () => {
      try {
        const raw = document.getElementById("importtxt").value || ui.sheet.raw;
        const data = JSON.parse(raw);
        if (!data || !Array.isArray(data.entries) || !data.profile) throw new Error();
        if (!ui.sheet.armed) {
          ui.sheet.armed = true;
          ui.sheet.raw = raw;
          renderSheet();
          document.getElementById("importtxt").value = raw;
          return;
        }
        replaceState(data);
        closeSheet();
        toast("Datos importados");
      } catch {
        toast("Ese texto no es una copia v\xE1lida.");
      }
    },
    reset: () => {
      if (!ui.confirmReset) {
        ui.confirmReset = true;
        render();
        setTimeout(() => {
          if (ui.confirmReset) {
            ui.confirmReset = false;
            render();
          }
        }, 5e3);
        return;
      }
      ui.confirmReset = false;
      ui.step = 0;
      ui.draft = null;
      resetAll();
      ui.tab = "hoy";
      closeSheet();
      render();
    }
  };
  document.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-act]");
    if (!el || el.tagName === "INPUT" || !el.dataset.act) return;
    const fn = actions[el.dataset.act];
    if (fn) {
      ev.preventDefault();
      fn(el);
    }
  });
  document.addEventListener("change", (ev) => {
    const el = ev.target;
    if (el.matches("input[type=checkbox][data-act]")) actions[el.dataset.act](el);
    const form = el.closest('form[data-form="profile"]');
    if (form) updateProfilePreview(form);
  });
  var qTimer;
  document.addEventListener("input", (ev) => {
    const el = ev.target;
    if (el.id === "q") {
      clearTimeout(qTimer);
      qTimer = setTimeout(() => {
        ui.searchQ = el.value;
        render();
      }, 180);
    }
    if (el.id === "say") {
      const had = !!(ui.composer || "").trim();
      ui.composer = el.value;
      if (had !== !!el.value.trim()) el.form?.querySelector(".snd")?.classList.toggle("on", !!el.value.trim());
    }
    if (el.id === "rq" || el.id === "eq") {
      ui.sheet.findQ = el.value;
      const pos = el.selectionStart;
      renderSheet();
      const again = document.getElementById(el.id);
      again.focus();
      again.setSelectionRange(pos, pos);
    }
    const pform = el.closest('form[data-form="profile"]');
    if (pform) updateProfilePreview(pform);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && ui.sheet && ui.sheet.type !== "thinking") closeSheet();
    if (e.key === "Enter" && e.target.closest?.(".onboard") && ui.step < 3 && e.target.tagName === "INPUT") {
      e.preventDefault();
      actions.step({ dataset: { d: "1" } });
    }
  });
  document.addEventListener("submit", (ev) => {
    const form = ev.target;
    ev.preventDefault();
    const kind = form.dataset.form;
    if (kind === "promo") {
      const code = String(new FormData(form).get("code") || "").trim();
      const s = ui.sheet;
      if (!/^VF-?[A-Z0-9]{5}-?[A-Z0-9]{5}$/i.test(code.replace(/\s+/g, ""))) {
        s.code = code;
        s.err = "El c\xF3digo tiene esta forma: VF-XXXXX-XXXXX.";
        renderSheet();
        return;
      }
      s.code = code;
      s.err = "";
      s.busy = true;
      renderSheet();
      checkPromo(code).then((ok) => {
        if (ui.sheet?.type !== "promo") return;
        if (ok) {
          save();
          closeSheet();
          confetti();
          toast("\xA1Premium de promotor activado!");
          render();
        } else {
          s.busy = false;
          s.err = "Ese c\xF3digo no vale para este m\xF3vil. Revisa que est\xE9 bien escrito o pide uno nuevo con tu identificador.";
          renderSheet();
        }
      }).catch(() => {
        if (ui.sheet?.type !== "promo") return;
        s.busy = false;
        s.err = "No hay conexi\xF3n con el servidor. Prueba otra vez en un minuto.";
        renderSheet();
      });
      return;
    }
    if (kind === "compose") {
      const text = (ui.composer || "").trim();
      if (!text) {
        actions.voice();
        return;
      }
      ui.composer = "";
      const m = ui.forcedMeal;
      ui.forcedMeal = null;
      render();
      interpret(text, m);
    } else if (kind === "profile") {
      const v = readProfileForm(form);
      if (!validProfile(v)) {
        ui.step = 1;
        renderOnboarding();
        return;
      }
      const st = getState();
      const target = computeTarget(v);
      const gc = goalCheck(v);
      if (gc.err) {
        toast(gc.err);
        return;
      }
      const prevGoal = st.profile?.goalKg;
      const prevStart = st.profile?.goalStart;
      st.profile = { ...v, age: +v.age, height: +v.height, weight: +v.weight, pace: +v.pace, target, goalKg: gc.kg };
      if (target.goal === "keep") st.profile.goalKg = null;
      if (st.profile.goalKg && st.profile.goalKg !== prevGoal) st.profile.goalStart = { kg: +v.weight, date: todayStr() };
      else if (prevGoal && st.profile.goalKg === prevGoal && prevStart) st.profile.goalStart = prevStart;
      if (!st.onboarded) st.weights.push({ date: todayStr(), kg: +v.weight });
      st.onboarded = true;
      ui.draft = null;
      save();
      if (form.dataset.insheet === "1") {
        closeSheet();
        toast("Objetivo actualizado");
      } else {
        confetti();
      }
      render();
    } else if (kind === "weight") {
      const kg = parseFloat(String(new FormData(form).get("kg")).replace(",", "."));
      if (!(kg >= 30 && kg <= 300)) {
        toast("Escribe tu peso en kilos, por ejemplo 72,5");
        return;
      }
      const st = getState();
      st.weights = st.weights.filter((w) => w.date !== todayStr());
      st.weights.push({ date: todayStr(), kg });
      st.weights.sort((a, b) => a.date.localeCompare(b.date));
      st.profile.weight = kg;
      st.profile.target = computeTarget(st.profile);
      save();
      tap(true);
      toast("Peso guardado");
      render();
      setTimeout(celebrate, 300);
    } else if (kind === "newfood") {
      const v = Object.fromEntries(new FormData(form).entries());
      const food = {
        id: `mine-${uid()}`,
        name: v.name.trim(),
        syn: [v.name.trim()],
        portion: v.portion.trim() || "1 raci\xF3n",
        grams: 100,
        kcal: +v.kcal || 0,
        p: +v.p || 0,
        c: +v.c || 0,
        f: +v.f || 0,
        cat: "propio",
        custom: true
      };
      if (ui.sheet.code) food.barcode = ui.sheet.code;
      getState().custom.push(food);
      save();
      const it = { food, mult: 1, alts: [] };
      recalc(it);
      openSheet({ type: "review", items: [it], meal: defaultMeal() });
    }
  });
  if (isNative) {
    App.addListener("backButton", () => {
      if (ui.sheet) {
        if (ui.sheet.type !== "thinking") closeSheet();
      } else if (!getState().onboarded && ui.step > 0) {
        ui.step--;
        renderOnboarding();
      } else if (ui.tab !== "hoy") {
        ui.tab = "hoy";
        render();
      } else App.exitApp();
    });
    App.addListener("appStateChange", ({ isActive }) => {
      if (!isActive) return;
      refresh().then(() => {
        render();
        healthSync();
      });
      if (ui.date !== todayStr() && ui.date === addDays(todayStr(), -1)) {
        ui.date = todayStr();
        render();
      }
    });
    refresh().then(() => render());
  }
  initErrorReports(() => `${ui.tab || ""}${ui.sheet?.type ? "/" + ui.sheet.type : ""}`);
  setMirror((json) => backupSave(json));
  if (isNative) {
    if (hasLocalData()) backupSave(JSON.stringify(getState()));
    else backupLoad().then((json) => {
      if (json && restoreFromJson(json)) {
        render();
        toast("Datos recuperados de tu copia de seguridad");
      }
    });
    healthSync();
  }
  onChange(() => {
    if (!ui.sheet || ui.sheet.type !== "profile") render();
  });
  if (getState().onboarded && !getState().medalsInit) checkAchievements();
  render();
  if (aiReady()) aiHealth();
})();
/*! Bundled license information:

@capacitor/core/dist/index.js:
  (*! Capacitor: https://capacitorjs.com/ - MIT License *)
*/
