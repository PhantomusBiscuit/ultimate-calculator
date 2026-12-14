/**
 * Required Notice: Copyright Ⓒ 2026 PhantomusBiscuit (https://phantomusbiscuit.github.io/ultimate-calculator)
 */

(function() {
  const consoleTypes = ['log', 'info', 'warn', 'error', 'debug'];
  const stamp = () => (performance.now() / 1000).toFixed(4).padStart(10);
  const orig = () => location.pathname.toString().split(/\.|\//).slice(-2, -1)[0].slice(0, 8).padStart(8);
  const stampStyle = type =>
    `border-bottom: 2px solid ${
      type === 'info' ? '#26d' :
      type === 'warn' ? '#db1' :
      type === 'error' ? '#c22' :
      type === 'debug' ? '#3bd' : '#888'
    };`;
  console.raw = {};
  Object.defineProperty(console.raw, Symbol.toStringTag, {
    enumerable: false, value: 'raw console'
  });
  for (const type of consoleTypes) {
    const original = console[type];
    if (typeof original !== 'function') continue;
    console.raw[type] = console[type];
    console[type] = (...args) => {
      if (args.length === 0) return;
      const fmt = typeof args[0] === 'string' ? args.shift() : '';
      return original.apply(console, [`${orig()} %c${stamp()}%c ${fmt}`, stampStyle(type), '', ...args]);
    };
  };
})();
(async () => {

const { contextBridge, ipcRenderer, webFrame } = require('electron');
const { versions, env, pid, platform } = process;
const version = (await (await fetch('uc://file/package.json')).json()).version;
const uptimeOrigin = await ipcRenderer.invoke('handle-window', 'uptime');
function getUptime() {
  return Date.now() - uptimeOrigin;
}

const uc = {
  versions() {
    return { node: versions.node, chrome: versions.chrome, electron: versions.electron, v8: versions.v8, uc: version };
  },
  pid() {
    return pid;
  },
  toggleDevTools() {
    ipcRenderer.send('window', 'toggleDevTools');
  },
  minimize() {
    ipcRenderer.send('window', 'minimize');
  },
  maximize() {
    ipcRenderer.send('window', 'maximize');
  },
  toggleMaximize() {
    ipcRenderer.send('window', 'toggleMaximize');
  },
  close() {
    ipcRenderer.send('window', 'close');
  },
  toggleKeepOnTop() {
    if (env?.XDG_SESSION_TYPE === 'wayland')
      console.warn(
        'Keep On Top may %cnot%c be supported on Wayland sessions.',
        'font-weight: bold; font-style: italic;',
        ''
      );
    ipcRenderer.invoke('handle-window', 'toggleKeepOnTop');
  },
  isAlwaysOnTop() {
    return ipcRenderer.invoke('handle-window', 'isAlwaysOnTop');
  },
  isMaximized() {
    return ipcRenderer.invoke('handle-window', 'isMaximized');
  },
  isFullscreen() {
    return ipcRenderer.invoke('handle-window', 'isFullscreen');
  },
  onWindowState(callback) {
    ipcRenderer.on('window:stateCallback', (_, state) => callback(state));
  },
  /**
   * @param {number | undefined} x
   * @param {number | undefined} y
   * @param {string} menu
   */
  showContextMenu(x = 0, y = 0, menu) {
    // ipcRenderer.send('window:showContextMenu', { x: Math.trunc(x), y: Math.trunc(y) }, menu);
    menu ??= '';
    contextBridge.executeInMainWorld({
      func: (x, y, menu) => {
        console.debug(x, y, menu);
        o.contextMenu({
          offsetWidth: x,
          offsetHeight: y,
          getBoundingClientRect() { return { left: x, bottom: y }; },
        }, menu);
      },
      args: [x, y, menu]
    })
  },
  /**
   * @returns {string[]}
   */
  getMenuNames() {
    return ipcRenderer.invoke('window:getMenuNames');
  },
  simulateBackspace() {
    ipcRenderer.send('debug:simulateBackspace');
  },
  simulateKey(key) {
    ipcRenderer.send('keyboard:simulateKey', key);
  },
  simulateChar(char) {
    ipcRenderer.send('keyboard:simulateChar', char);
  },
  openNewWindow(loc) {
    loc = new URL(loc, window.location).toString();
    ipcRenderer.send('window', 'openNewWindow', loc);
  },
  openNewFunctionPreviewWindow(loc) {
    loc = new URL(loc, window.location).toString();
    ipcRenderer.send('window', 'openNewFunctionPreviewWindow', loc);
  },
  screenshot(dataURI) {
    async function downloadExternalFile(url, filename) {
      try {
        // 1. Fetch the file as a blob
        const response = await fetch(url);
        const blob = await response.blob();

        // 2. Create a temporary URL for the blob
        const blobUrl = URL.createObjectURL(blob);

        // 3. Create a hidden link and click it to trigger the browser download
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = filename || 'download';
        document.body.appendChild(a);
        a.click();

        // 4. Clean up
        document.body.removeChild(a);
        URL.revokeObjectURL(blobUrl);
      } catch (error) {
        console.error('Download failed:', error);
      }
    }
    return downloadExternalFile(dataURI, `Screenshot at ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`);
    // return ipcRenderer.invoke('handle-window', 'screenshot', dataURI);
  },
  // setMinSize(x, y) {
  //   ipcRenderer.send('window', 'setMinSize', { x: x || 750, y: y || 600 });
  // },
  getSystemInfo: async function() {
    const sessionType = env?.XDG_SESSION_TYPE;
    const isWayland = sessionType === 'wayland' || !!env?.WAYLAND_DISPLAY;

    let extraInfo = await ipcRenderer.invoke('handle-window', 'getSystemInfo');

    let res = {
      platform: platform,
      wm: isWayland ? 'wayland' : 'x11',
      distro: extraInfo.distro,
      kernel: extraInfo.kernel,
      desktop: env?.XDG_CURRENT_DESKTOP ?? null,
    }
    return res;
  },
  /**
   * @param {string} bg
   * @param {string} symbolColor
   * @param {number} height
   */
  changeOverlayColor: function(bg, symbolColor, height) {
    height = Math.max(32, parseInt(String(height)) || 32);
    ipcRenderer.send('window', 'changeColorOfOverlay', { color: bg, symbolColor, height });
  },
  minWidth: 750,
  minHeight: 600,

  getZoom() {
    return ipcRenderer.invoke('handle-window', 'zoom');
  },
  getZoomLevel() {
    return ipcRenderer.invoke('handle-window', 'zoomLevel');
  },

  zoom(/** @type {'in' | 'out' | 'reset'} */ type) {
    ipcRenderer.send('window', 'zoom', type);
  },
  uptime() {
    return performance.now();
  },
  appUptime() {
    return getUptime();
  },
  refresh() {
    ipcRenderer.send('window', 'refresh');
  },
  isOpenedByParent() {
    return process.argv.includes('--opened-by-parent');
  },
  /**
   * @param {object} obj
   */
  updateHelp(obj) {
    return ipcRenderer.invoke('update-help', obj);
  },
  // exec() {
  //   console.warn('Consider %cnot%c using `uc.exec` in the renderer process for security reasons.\nThis is only for development purposes.', 'font-weight: bold; font-style: italic;', '');
  //   return ipcRenderer.invoke('exec', arguments[0]);
  // },
  env,
  version, id: webFrame.frameToken,
  updates: {
    onShowUpdateDialog: (callback) => {
      ipcRenderer.on('show-update-dialog', (_, data) => {
        const respond = (result) => {
          ipcRenderer.send('update-dialog-response', result);
        };
        callback(data, respond);
      });
    },
    onDownloadProgress: (callback) => {
      let cb = (_, data) => {
        callback(data);
      };
      ipcRenderer.on('download-progress', cb);
      ipcRenderer.once('update-downloaded', () => {
        ipcRenderer.removeListener('download-progress', cb);
      })
    },
    onDownloadComplete: (callback) => {
      ipcRenderer.once('update-downloaded', () => {
        callback();
      });
    },
  },
  browserView: {
    // This function can be called from the renderer (window.browserView.open(...))
    open: async function(url, options) {
      if (arguments.length < 2)
        throw new TypeError(`Failed to execute open: 2 arguments required, but only ${arguments.length} present`)
      // Basic security check (optional but recommended)
      if (typeof url !== 'string' || !url.startsWith('https://')) {
        throw new Error('Only secure HTTPS URLs are allowed.');
      }
      const res = await ipcRenderer.invoke('open-browser-view', url, options);
      const setFn = function(key, value, _arguments) {
        if (_arguments.length < _arguments.callee?.length && arguments.length !== 1)
          throw new TypeError(`Failed to set value ${key}: ${_arguments.callee?.length ?? 'unknown # of'} arguments required, but only ${_arguments.length} present`);
        ipcRenderer.send('browser-view-settings', key, [value], res.id);
      };
      return {
        bounds: res.bounds, url: res.url,
        x(value) { setFn('x', value, arguments); },
        y(value) { setFn('y', value, arguments); },
        width(value) { setFn('width', value, arguments); },
        height(value) { setFn('height', value, arguments); },
        loadURL(url) { setFn('loadURL', url, arguments); },
        reload() { setFn('reload'); },
        destroy() { setFn('destroy'); },
        id: res.id, zoom() { return ipcRenderer.invoke('browser-view-settings-handle', 'zoom', undefined, res.id); },
        [Symbol.toStringTag]: 'BrowserView',
      };
    },
    async getAll() {
      /**
       * @typedef {{
       *  x: number; y: number; width: number; height: number;
       * }} Rectangle
       * @typedef {{
       *  id: number; url: string; title: string;
       *  bounds: Rectangle; isDestroyed: boolean;
       * }} View
       */
      const /** @type {View[]} */ views = await ipcRenderer.invoke('handle-window', 'getAllViews');
      return views;
    }
  },

  [Symbol.toStringTag]: 'UltimateCalculatorAPI',
};
contextBridge.exposeInMainWorld('uc', uc);

// const symbolType = Object.getOwnPropertySymbols(new Dirent()).find(a => a.description === 'type');
// contextBridge.exposeInMainWorld('fs', {
//   readFileSync(path, ...args) {
//     return readFileSync(__dirname + '/' + new URL(path, 'example://./').pathname, ...args);
//   },
//   readdirSync(path, ...args) {
//     return readdirSync(__dirname + '/' + new URL(path, 'example://./').pathname, ...args);
//   },
//   existsSync(path, ...args) {
//     return existsSync(__dirname + '/' + new URL(path, 'example://./').pathname, ...args);
//   },
//   statSync(path, ...args) {
//     return statSync(__dirname + '/' + new URL(path, 'example://./').pathname, ...args);
//   },
//   statfsSync(path, ...args) {
//     return statfsSync(__dirname + '/' + new URL(path, 'example://./').pathname, ...args);
//   },
//   symbolType
// });

window.addEventListener('DOMContentLoaded', () => {
  if (!document.querySelector('[class^=\'global-actions\']')) {
    location.href = 'uc://file/external-website.html?url='.concat(encodeURIComponent(location.href));

    // const maximizeBtn = shadowRoot.querySelector('.maximize [class^=mdi]');
    // const alwaysOnTopBtn = shadowRoot.querySelector('.keep-above');

    // shadowRoot.querySelector('.keep-above').onclick = () => uc?.toggleKeepOnTop?.();
    // uc?.onWindowState?.(state => {
    //   alwaysOnTopBtn.setAttribute('data-on', `${state?.isAlwaysOnTop ?? false}`);
    //   maximizeBtn.className = state?.isMaximized ? 'mdi-window-restore' : 'mdi-window-maximize';
    //   maximizeBtn.setAttribute('data-on', state.isFullScreen);
    // });
    // uc?.isAlwaysOnTop?.()?.then(state => {
    //   alwaysOnTopBtn.setAttribute('data-on', `${state ?? false}`);
    // });
    // uc?.isMaximized?.()?.then(state => {
    //   maximizeBtn.className = state ? 'mdi-window-restore' : 'mdi-window-maximize';
    // });
  }
});

let prevZoomLevel = webFrame.getZoomFactor();
window.addEventListener('resize', () => {
  const newZoomLevel = webFrame.getZoomFactor();
  if (newZoomLevel !== prevZoomLevel) {
    uc.changeOverlayColor(null, null, webFrame.getZoomFactor() * 32);
    prevZoomLevel = newZoomLevel;
  }
});
window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    uc.changeOverlayColor(null, null, webFrame.getZoomFactor() * 32);
  }, 500);
});
window.addEventListener('beforeunload', () => ipcRenderer.send('window', 'removeAllViews'));

})();