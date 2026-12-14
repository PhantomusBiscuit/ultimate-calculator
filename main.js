/**
 * Required Notice: Copyright Ⓒ 2026 PhantomusBiscuit (https://phantomusbiscuit.github.io/ultimate-calculator)
 */

try {
const { readFileSync, writeFileSync } = require('fs');
const os = require('node:os');
if (process.argv.includes('--version')) {
  let versions = process.versions;
  console.log(
    Object.entries(versions)
      .map(a => `\x1b[1;2;94m${a[0]}\x1b[0m: ${a[1] ?? '\x1b[0;2;3munknown\x1b[0m'}`)
      .join('\n')
  );
  process.exit(0);
}
if (process.argv.includes('--builtin-modules')) {
  const { builtinModules } = require('node:module');
  console.log(
    builtinModules.map(a => `\x1b[1;34m${a}\x1b[0m`).join(
      '\x1b[0;2m,\x1b[0m' + (process.argv.includes('-1') ? '\n' : ' ')
    )
  );
  process.exit(0);
}
if (process.argv.includes('--system')) {
  const sessionType = process.env?.XDG_SESSION_TYPE;
  const isWayland = sessionType === 'wayland' || !!process.env?.WAYLAND_DISPLAY;

  let distro = null;
  try {
    const content = readFileSync('/etc/os-release', 'utf8');
    distro = content.match(/^ID=(.+)$/m)?.[1]?.replace(/"/g, '') ?? null;
  } catch {}

  let systemStats = {
    platform: process.platform,
    wm: isWayland ? 'wayland' : 'x11',
    distro,
    kernel: os.release(),
    desktop: process.env?.XDG_CURRENT_DESKTOP,
  };
  console.log(
    Object.entries(systemStats)
      .map(a => `\x1b[1;2;94m${a[0]}\x1b[0m: ${a[1] ?? '\x1b[0;2;3munknown\x1b[0m'}`)
      .join('\n')
  );
  process.exit(0);
}
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  const C = {
    reset:   '\x1b[0m',
    bold:    '\x1b[1m',
    dim:     '\x1b[2m',
    italic:  '\x1b[3m',
    blue:    '\x1b[1;2;94m',
    cyan:    '\x1b[1;36m',
    yellow:  '\x1b[1;33m',
    gray:    '\x1b[0;2m',
    white:   '\x1b[1;97m',
    lime:    '\x1b[1;92m'
  };

  const help = `
${C.white}USAGE${C.reset}
  `/* ${C.lime}$${C.reset} node ${C.yellow}<main.js>${C.reset} ${C.gray}[options]${C.reset} */ + `
  ${C.lime}$${C.reset} ./start ${C.gray}[options]${C.reset}

${C.white}OPTIONS${C.reset}
  ${C.yellow}-h${C.reset}, ${C.yellow}--help${C.reset}              ${C.gray}Show this help message${C.reset}
  ${C.yellow}--version${C.reset}               ${C.gray}Print Node.js version info${C.reset}
  ${C.yellow}--builtin-modules${C.reset}       ${C.gray}List all built-in Node.js modules${C.reset}
      ${C.yellow}-1${C.reset}                  ${C.gray}Print modules one per line (with --builtin-modules)${C.reset}
  ${C.yellow}--system${C.reset}                ${C.gray}Print OS, WM, distro, kernel, and desktop info${C.reset}

${C.white}EXAMPLES${C.reset}
  ${C.lime}$${C.reset} ./start ${C.cyan}--version${C.reset}
  ${C.lime}$${C.reset} ./start ${C.cyan}--builtin-modules${C.reset} ${C.gray}-1${C.reset}
  ${C.lime}$${C.reset} ./start ${C.cyan}--system${C.reset}

${C.white}ABOUT${C.reset}
  A small CLI utility for inspecting the Node.js environment.
  Detects platform, Wayland/X11, Linux distro, and lists built-in modules.
`.trimStart();

  console.log(help);
  process.exit(0);
}

const {
  app,
  BrowserWindow,
  protocol,
  ipcMain,
  Menu,
  dialog,
  MenuItem,
  nativeImage,
  WebContentsView
} = require('electron');
const { lookup } = require('mime-types');
const { extname, join } = require('path');
const { platform } = require('process');
const { version } = require('./package.json');
const { autoUpdater } = require('electron-updater');
const { release } = require('os');
autoUpdater.allowPrerelease = false;
autoUpdater.autoDownload = false;

app.on('window-all-closed', () => {
  if (platform === 'darwin') return;
  app.quit();
});
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length !== 0) return;
  createWindow();
});

protocol.registerSchemesAsPrivileged([
  { scheme: 'uc', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, } }
]);

const serveFile = filePath => {
  try {
    const data = readFileSync(filePath);
    const ext = extname(filePath).toLowerCase();
    return new Response(data, {
      headers: {
        'Content-Type': lookup(ext) || 'application/octet-stream',
        /* only for developing */ 'Cache-Control': 'no-cache',
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
};
let /** @type {Electron.BrowserWindow} */ globalWin;
// function getHelpMenuItems(fn) {
// const grouped = {};
// const scope = math.expression.mathWithTransform;
// for (const key of Object.keys(scope)) {
//   const doc = mathjs.docs[key];
//   if (!doc) continue;
//   const category = doc.category || 'Other';
//   const isFunction = typeof scope[key] === 'function';
//   const prefix = isFunction ? '(ƒ) ' : '(c) ';
//   if (!grouped[category]) grouped[category] = [];
//   grouped[category].push({ label: `${prefix}${key}`, id: key, click: a=>fn(a.id), });
// }
// return Object.keys(grouped)
//   .sort()
//   .map(categoryName => ({
//     label: categoryName,
//     submenu: grouped[categoryName].sort(
//       (a, b) => a.label.localeCompare(b.label)
//     ),
//   }));
// }

app?.disableHardwareAcceleration();
app?.commandLine?.appendSwitch('enable-low-end-device-mode');
app?.commandLine?.appendSwitch('disable-gpu');
app?.commandLine?.appendSwitch('js-flags', '--max-old-space-size=512');
app.whenReady().then(() => {
  app.setAsDefaultProtocolClient('uc');
  protocol.handle('uc', async request => {
    const url = new URL(request.url);
    switch (url.hostname) {
      case 'file':
        return serveFile(join(__dirname, url.pathname));
      case 'other': {
        switch (url.pathname) {
          case '/uc-version':
            let newVersion = (await fetch(
              'https://github.com/PhantomusBiscuit/ultimate-calculator/raw/refs/heads/main/package.json'
            ).then(t => t.json())).version;
            return new Response(JSON.stringify({ newVersion, currentVersion: version }), {
              'Content-Type': 'application/json',
            });
          default: break;
        }
      }
      default:
        return new Response(null, { status: 404 });
    }
  });
  createWindow();

  // 1. Only check for updates if the app is packaged (not in dev)
  if (app.isPackaged) {
    // This checks for updates and shows a native notification when downloaded
    autoUpdater.checkForUpdatesAndNotify();

    // 2. Handle the "update downloaded" event to prompt the user
    autoUpdater.on('update-available', (info) => {
      // 1. Send the event to the renderer
      globalWin.webContents.send('show-update-dialog', { version: info.version });

      // 2. Wait for the response using a one-time listener
      ipcMain.once('update-dialog-response', (_, result) => {
        if (result === 'update') {
          autoUpdater.downloadUpdate();
          autoUpdater.on('download-progress', (progress) => {
            globalWin.webContents.send('download-progress', { ...progress });
          });
          autoUpdater.on('update-downloaded', (e) => {
            globalWin.webContents.send('update-downloaded');
            setTimeout(() => {
              autoUpdater.quitAndInstall();
            }, 5000);
          });
        } else {
          console.log('User chose to update later.');
        }
      });
    });

    // 3. Handle errors gracefully
    autoUpdater.on('error', (err) => {
      console.error('Update error:', err);
    });
  }
});

const /** @type {Electron.BrowserWindowConstructorOptions} */ presetWindow = {
  width: 750, height: 600,
  // resizable: false,
  // minWidth: 750, minHeight: 600,
  fullscreenable: false,
  frame: true, center: true,
  roundedCorners: false,
  backgroundColor: '#000000',
  hasShadow: true, icon: nativeImage.createFromPath(join(__dirname, 'favicon.svg')),
  titleBarStyle: 'hidden',
  ...(
    process.platform !== 'darwin' ? {
      titleBarOverlay: {
        color: '#000000',
        symbolColor: '#ffffff',
        height: 32,
      }
    } : {}
  ),
  // transparent: true,
  webPreferences: {
    preload: join(__dirname, 'preload.js'),
    contextIsolation: true,
    nodeIntegration: false,
    // devTools: false,
    backgroundThrottling: true,
    webgl: true,
  },
};
function createWindow(url) {
  console.debug('create window with url:', url);
  const win = new BrowserWindow(presetWindow);
  win.loadURL(url ?? 'uc://file/public/index.html');
  globalWin = win;

  const /** @type {Map<Number, Electron.WebContentsView>} */ browserViews = new Map();
  ipcMain.handle('open-browser-view', function(event, url, options) {
    if (arguments.length < 3)
      throw new TypeError('Failed to construct a web view: 2 arguments required, but only '.concat(arguments.length - 1, ' present'));
    if (!Object.hasOwn(options, 'x') && !Object.hasOwn(options, 'y') && !Object.hasOwn(options, 'width') && !Object.hasOwn(options, 'height'))
      throw new TypeError('Failed to construct a web view: Some options are missing');

    const localWin = BrowserWindow.fromWebContents(event.sender);
    if (!localWin) return;

    // Create the safe browser view
    const view = new WebContentsView({
      webPreferences: {
        sandbox: true,
        nodeIntegration: false,
        contextIsolation: true,
        devTools: false,
      }
    });

    // Add to window and position it
    localWin.contentView.addChildView(view);
    view.setBounds(options);

    // Load the URL (e.g., github.com)
    view.webContents.loadURL(url);

    browserViews.set(view.webContents.id, view);
    return {
      bounds: {
        x: options.x, y: options.y,
        width: options.width, height: options.height,
        [Symbol.toStringTag]: 'Rectangle',
      }, url, id: view.webContents.id
    };
  });
  ipcMain.on('browser-view-settings', (_, fn, args, id) => {
    const view = browserViews.get(id);
    if (!view)
      throw new TypeError('BrowserView<'.concat(id, '> is not present'));
    switch (fn) {
      case 'loadURL':
        view.webContents.loadURL(args[0]);
        break;
      case 'reload':
        view.webContents.reload();
        break;
      case 'x': view.setBounds({ ...view.getBounds(), x: Math.floor(args[0]) }); break;
      case 'y': view.setBounds({ ...view.getBounds(), y: Math.floor(args[0]) }); break;
      case 'width': view.setBounds({ ...view.getBounds(), width: Math.floor(args[0]) }); break;
      case 'height': view.setBounds({ ...view.getBounds(), height: Math.floor(args[0]) }); break;
      case 'destroy': view.webContents.close(); break;
      default: break;
    }
  });
  ipcMain.handle('browser-view-settings-handle', (_, fn, __, id) => {
    const view = browserViews.get('id');
    if (!view)
      throw new TypeError('BrowserView<'.concat(id, '> is not present'));
    switch (fn) {
      case 'zoom':
        return view.webContents.getZoomFactor();
      default: break;
    }
  })

  ipcMain.on('window', (_, action, ...args) => {
    switch (action) {
      case 'toggleDevTools':
        win.webContents.toggleDevTools();
        break;
      case 'minimize':
        win.minimize();
        break;
      case 'maximize':
        win.maximize();
        break;
      case 'toggleMaximize':
        win.isMaximized() ? win.unmaximize() : win.maximize();
        break;
      case 'close':
        win.close();
        break;
      case 'openNewWindow':
        newWindow(
          { maximizable: false, minimizable: true },
          args[0]
        )
        break;
      case 'openNewFunctionPreviewWindow':
        functionPreviewWindow(args[0]);
        break;
      // case 'setMinSize': {
      //   let localWin = BrowserWindow.fromWebContents(_.sender);
      //   if (!localWin) return console.warn('Queried window is not present or undefined / null.');

      //   localWin.setMinimumSize(args[0].x, args[0].y);
      //   break;
      // }
      case 'zoom':
        win.webContents.setZoomLevel(
          win.webContents.getZoomLevel() +
            (args[0] === 'in' ? 0.5 : args[0] === 'out' ? -0.5 : -win.webContents.getZoomLevel())
        );
        break;
      case 'refresh':
        win.webContents.reloadIgnoringCache();
        break;
      case 'changeColorOfOverlay':
        let localWin = BrowserWindow.fromWebContents(_.sender);
        if (!localWin) return console.warn('Queried window is not present or undefined / null.');

        localWin.setTitleBarOverlay({
          color: args[0]?.color,
          symbolColor: args[0]?.symbolColor,
          height: parseFloat(args[0]?.height) || 32,
        });
        break;
      case 'removeAllViews':
        for (const item of browserViews) {
          item[1].webContents.close(); browserViews.delete(item[0]);
        };
        break;
      default:
        break;
    }
  });
  function helpWindow(fn) {
    newWindow(
      { maximizable: false, minimizable: true },
      `uc://file/public/help.html?function=${encodeURIComponent(fn)}`
    );
  }
  /**
   * @param {Function | string} fn
   */
  function functionPreviewWindow(fn) {
    newWindow(
      { maximizable: true, minimizable: true },
      `uc://file/public/function-preview.html?function=${encodeURIComponent(String(fn))}`
    );
  }
  /**
   * @param {Electron.BrowserWindowConstructorOptions} options
   * @param {string} url
   */
  function newWindow(options, url) {
    const subwin = new BrowserWindow({
      ...presetWindow,
      width: 500, height: 600,
      // minWidth: 500, minHeight: 600,
      resizable: true, icon: join(__dirname, 'favicon.svg'),
      ...options,
      webPreferences: {
        ...presetWindow.webPreferences, additionalArguments: ['--opened-by-parent'],
        ...options,
      }
    });
    subwin.loadURL(url); subwin.focus(); subwin.setMenu(otherMenu);
  }
  ipcMain.on('debug:simulateBackspace', () => {
    win.webContents.sendInputEvent({
      type: 'keyDown',
      keyCode: 'Backspace', // The key to simulate
    });
  });
  ipcMain.on('keyboard:simulateChar', (_, char) => {
    console.log({ _, key: char });
    win.webContents.sendInputEvent({ type: 'char', keyCode: char });
  });
  ipcMain.on('keyboard:simulateKey', (_, key) => {
    console.log({ _, key });
    win.webContents.sendInputEvent({ type: 'keyDown', keyCode: key });
  });
  // ipcMain.handle('exec', async (_, command) => {
  //   /**
  //    * Consider **not** using `uc.exec` in the renderer process for security reasons.
  //    * This is only for development purposes.
  //    */
  //   console.warn('Consider %cnot%c using `uc.exec` in the renderer process for security reasons.\n'+
  //     'This is only for development purposes.', 'font-weight: bold; font-style: italic;', '');
  //   return await eval(command);
  // });

  ipcMain.handle('handle-window', async (_, action, ...args) => {
    switch (action) {
      case 'toggleKeepOnTop':
        win.setAlwaysOnTop(!win.isAlwaysOnTop(), 'screen-saver');
        return win.isAlwaysOnTop();
      case 'isAlwaysOnTop':
        return win.isAlwaysOnTop();
      case 'isMaximized':
        return win.isMaximized();
      case 'isFullscreen':
        return win.isFullScreen();
      case 'zoom':
        return win.webContents.getZoomFactor();
      case 'zoomLevel':
        return win.webContents.getZoomLevel() * 2;
      case 'screenshot':
        let path = await saveScreenshot(args[0], `Code screenshot at ${new Date().toISOString()}.png`);
        return path;
      case 'getAllViews':
        return [...browserViews].map(([id, view]) => ({
          id,
          url: view.webContents.getURL(),
          title: view.webContents.getTitle(),
          bounds: view.getBounds(),
          isLoading: view.webContents.isLoading(),
          isDestroyed: view.webContents.isDestroyed(),
        }));
      case 'getSystemInfo':
        let distro = null; let kernel = release();
        try {
          const content = readFileSync('/etc/os-release', 'utf8');
          distro = content.match(/^ID=(.+)$/m)?.[1]?.replace(/"/g, '') ?? null;
        } catch {}

        return {
          distro, kernel
        };
      case 'uptime': return Date.now() - process.uptime();
      default:
        break;
    }
  });
  async function saveScreenshot(imageData, defaultName = 'screenshot.png') {
    const win = BrowserWindow.getFocusedWindow();
    const result = await dialog.showSaveDialog(win, {
      title: 'Save Screenshot',
      defaultPath: join(process.env.HOME || process.env.USERPROFILE, 'Pictures', defaultName),
      filters: [{ name: 'PNG Image', extensions: ['png'] }],
    });
    if (!result.canceled && result.filePath) {
      const base64Data = imageData.replace(/^data:image\/\w+;base64,/, '');
      const buffer = Buffer.from(base64Data, 'base64');
      writeFileSync(result.filePath, buffer);
      return result.filePath;
    }
    return null;
  }

  ipcMain.handle('window:getMenuNames', () => {
    return menu.items.filter(item => item.visible).map(item => item.label);
  });
  function sendWindowStateCallback() {
    win.webContents.send('window:stateCallback', {
      isAlwaysOnTop: win.isAlwaysOnTop(),
      isMaximized: win.isMaximized(),
      isFullscreen: win.isFullScreen(),
    });
  };
  let template = [
    {
      label: 'File',
      submenu: [
        { label: 'Zoom: 0 (100%)', enabled: false, id: 'zoom-indicator' },
        { label: 'Zoom in', accelerator: 'CmdOrCtrl+=', role: 'zoomIn' },
        { label: 'Zoom out', accelerator: 'CmdOrCtrl+-', role: 'zoomOut' },
        { label: 'Zoom reset', accelerator: 'CmdOrCtrl+0', role: 'resetZoom' },
        { type: 'separator' },
        { label: 'Cut', accelerator: 'CmdOrCtrl+X', role: 'cut' },
        { label: 'Copy', accelerator: 'CmdOrCtrl+C', role: 'copy' },
        { label: 'Paste', accelerator: 'CmdOrCtrl+V', role: 'paste' },
        { type: 'separator' },
        { label: 'Reload', accelerator: 'CmdOrCtrl+R', role: 'reload' },
        { label: 'Force reload', accelerator: 'CmdOrCtrl+Shift+R', role: 'forceReload' },
        { label: 'Preferences', click: () => newWindow({}, 'uc://file/public/settings.html'), accelerator: 'CmdOrCtrl+,' },
        { type: 'separator' },
        { label: 'Quit', accelerator: 'CmdOrCtrl+Q', role: 'close' },
      ],
    },
    { label: 'Debug', submenu: [{ label: 'Toggle DevTools', accelerator: 'F12', role: 'toggleDevTools' }] },
    {
      label: 'Help', id: 'help-entry',
      submenu: [{ label: 'Loading...', enabled: false }],
    },
    {
      label: 'About',
      submenu: [
        { label: 'Manual', click: () => newWindow({}, 'uc://file/public/manual.html'), accelerator: 'Shift+F1' },
        { get label() { return 'Version: ' + version }, enabled: false },
        { type: 'separator' },
        { label: 'About this app', click: () => newWindow({}, 'uc://file/index.html'), accelerator: 'CmdOrCtrl+F1' },
      ],
    },
  ];
  let menu = Menu.buildFromTemplate(template);

  const serialize = function(obj) {
    const structured = Object.entries(obj).map(([key, value]) => {
      return [
        key,
        typeof value === 'function'
          ? value
          : typeof value === 'object' && value !== null
            ? serialize(value)
            : structuredClone(value),
      ];
    });
    return Array.isArray(obj) ? structured.map(a => a[1]) : Object.fromEntries(structured);
  };
  let otherMenu = serialize(template);
  delete otherMenu.find(a => a.label === 'Help');
  otherMenu = Menu.buildFromTemplate(otherMenu);

  ipcMain.handle('update-help', (_, str) => {
    const helpEntry = menu.getMenuItemById('help-entry');
    if (helpEntry.submenu.items.length !== 0) return;
    helpEntry.submenu.items = [];
    str = str.split(';').map(item => {
      let splitItem = item.split(/:|,/);
      let obj = {
        label: splitItem[0], submenu: splitItem.slice(1).map(subitem => {
          return { label: subitem, id: subitem, click: () => helpWindow(subitem) }
        })
      };

      helpEntry.submenu.append(new MenuItem(obj));
    });
  });
  win.setMenu(menu);
  win.webContents.on('ipc-message', (_, channel, params, submenuString) => {
    switch (channel) {
      case 'window:showContextMenu':
        if (!submenuString) {
          menu.popup({ window: win, x: Math.ceil(params.x), y: Math.ceil(params.y) });
          return;
        }
        let submenu = menu.items.find(item => item.label === submenuString).submenu;
        const newSubmenu = Menu.buildFromTemplate(submenu.items);
        newSubmenu.popup({ window: win, x: Math.ceil(params.x), y: Math.ceil(params.y) });
        break;
      default:
        break;
    }
  });

  win.on('always-on-top-changed', sendWindowStateCallback);

  win.on('maximize', sendWindowStateCallback);
  win.on('unmaximize', sendWindowStateCallback);

  win.on('enter-full-screen', sendWindowStateCallback);
  win.on('leave-full-screen', sendWindowStateCallback);
  win.webContents.on('enter-html-full-screen', sendWindowStateCallback);
  win.webContents.on('leave-html-full-screen', sendWindowStateCallback);
  win.on('unresponsive', async () => {
    let d = await dialog.showMessageBox(
      win, {
        title: 'Ultimate Calculator',
        message: 'It looks like Ultimate Calculator is frozen.',
        detail: 'Do you want to:',
        buttons: ['Force close', 'Wait'],
        cancelId: 1, defaultId: 1, type: 'warning'
      }
    );
    if (!d.response) {
      win.destroy(); win.close();
      process.exit(1);
    }
  });

  let lastState = {
    isAlwaysOnTop: win.isAlwaysOnTop(),
    isMaximized: win.isMaximized(),
    isFullscreen: win.isFullScreen(),
    zoom: win.webContents.zoomLevel * 2,
  };
  setInterval(() => {
    try {
      if (!win) return;
      const currentState = {};
      currentState.isAlwaysOnTop = win.isAlwaysOnTop();
      currentState.isMaximized = win.isMaximized();
      currentState.isFullscreen = win.isFullScreen();
      currentState.zoom = win.webContents.zoomLevel * 2;
      if (
        currentState.isAlwaysOnTop !== lastState.isAlwaysOnTop ||
        currentState.isMaximized !== lastState.isMaximized ||
        currentState.isFullscreen !== lastState.isFullscreen
      ) {
        lastState = currentState;
        sendWindowStateCallback();
      }
      if (currentState.zoom !== lastState.zoom)
        menu.getMenuItemById('zoom-indicator').label =
          `Zoom: ${currentState.zoom} (${(100 * win.webContents.zoomFactor).toFixed(2)}%)`;
    } catch {}
  }, 500);
}

// setInterval(() => {
//   let memory = memoryUsage();
//   console.log(
//     '\x1b[H\x1b[2K\x1b[44m Memory \x1b[0m\x1b[1;94m %s MiB \x1b[0m\n',
//     ((memory.arrayBuffers + memory.external + memory.heapUsed + memory.rss) / 1048576).toFixed(2)
//   );
// }, 50);


// const windows = new Map();
// ipcMain.handle('create-window', async (event, options) => {
//   const win = new BrowserWindow({
//     ...presetWindow,
//     width: options?.width || 450,
//     height: options?.height || 300,
//     frame: options?.frame !== undefined ? options?.frame : true,
//     webPreferences: {
//       nodeIntegration: false,
//       contextIsolation: true,
//       preload: join(__dirname, 'preload.js')
//     },
//   });

//   win.loadURL(options?.file ?? 'uc://file/public/index.html');

//   const windowId = win.id;
//   windows.set(windowId, win);

//   return `{
//     id: ${windowId},
//     close: function() {
//       const w = windows.get(windowId);
//       if (!w && w.isDestroyed()) return;
//       w.close();
//       windows.delete(windowId);
//     },
//     minimize: function() {
//       const w = windows.get(windowId);
//       if (w && !w.isDestroyed()) w.minimize();
//     },
//     maximize: function() {
//       const w = windows.get(windowId);
//       if (!w && w.isDestroyed()) return;
//       w.isMaximized() ? w.unmaximize() : w.maximize();
//     },
//     focus: function() {
//       const w = windows.get(windowId);
//       if (w && !w.isDestroyed()) w.focus();
//     },
//     isClosed: function() {
//       const w = windows.get(windowId);
//       return !w || w.isDestroyed();
//     },
//     getBounds: function() {
//       const w = windows.get(windowId);
//       if (w && !w.isDestroyed()) return null;
//       return w.getBounds();
//     }
//   }`;
// });

} catch (e) {
  console.error(e);
  app.exit(1);
  process.exit(1);
}