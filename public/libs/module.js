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
var $body = document.querySelector('body'), $main = document.querySelector('main'),
$ = document.querySelector.bind(document), $$ = document.querySelectorAll.bind(document),
$n = document.createElement.bind(document);

const { version } = (await import('../../package.json', { with: { type: 'json' } })).default;

if (parent !== window && location.pathname.includes('/public/index.html')) {
  document.body.querySelectorAll(':not(.global-actions)').forEach(item => item.remove());
  const el = document.createElement('div');
  el.className = 'loading error';
  el.innerHTML = '<i class="mdi mdi-alert-circle"></i> This app cannot be run in a frame.'+
    '<button class="btn-neutral" onclick="window.close()">Close</button>';
  document.body.append(el);
  let error = new (class IFrameError extends Error{})('This app cannot be run in a frame.');
  throw error;
}
const o = {
  generateUID() {
    return [...crypto.getRandomValues(new Uint8Array(12))].map(a => a.toString(16).padStart(2, 0)).with(0, 'id-').join('');
  },
  /**
   * @template D @template T
   *
   * @param {T} name
   * @param {D} value
   * @returns {D & { [Symbol.toStringTag]: T }}
   */
  createObject(name = 'Object', value) {
    Reflect.defineProperty(value, Symbol.toStringTag, {
      enumerable: false, value: name,
    });
    return value;
  },
  /**
   * @param {string} name
   * @param {Array} value
   * @returns {Array<any>}
   */
  createArray(name, value = []) {
    const className = name.replace(/[\x20-\x2F\x3A-\x40\x5B-\x5E\x60\x7B-\x7E]/gi, '') || 'CustomArray';

    const dynamicClass = new Function(
      'items',
      `class ${className} extends Array{};return new ${className}(...items);`
    );

    return dynamicClass(value);
  },
  rgb(r = 0, g = 0, b = 0) { return `rgb(${r}, ${g}, ${b})` },
  hsl(h = 0, s = 100, l = 50) {
    s = s / 100; l = l / 100;

    let c = s * (1 - Math.abs(2 * l - 1));
    let huePrime = h / 60;
    let x = c * (1 - Math.abs((huePrime % 2) - 1));
    let arr = (
      0 <= huePrime <= 1 ? [c, x, 0] :
      1 <= huePrime <= 2 ? [x, c, 0] :
      2 <= huePrime <= 3 ? [0, c, x] :
      3 <= huePrime <= 4 ? [0, x, c] :
      4 <= huePrime <= 5 ? [x, 0, c] :
      5 <= huePrime <= 6 ? [c, 0, x] : [c, x, 0]
    );
    let m = l - (c / 2);
    return o.rgb(...arr.map(a => 255 * (a + m)));
  },
  syncTitle() {
    const target = $('title');
    const observer = new MutationObserver(() => {
      $('.title').innerHTML = document.title
        .split(/\s[\|–]\s/)
        .map(a => a.toSafeHTML())
        .join('<m>|</m>');
    });
    observer.observe(target, { characterData: true, subtree: true, childList: true });
    delete o.syncTitle;
  },
  syncTheme() {
    function hslUnparsedToHex(hsl) {
      return (
        '#' +
        o.hsl(
            ...hsl
              .toString()
              .replaceAll(/\s|%/g, '')
              .match(/\([^\)]*\)/g)[0]
              .slice(1, -1)
              .split(',')
              .slice(0, 3)
          ).match(/\d+\.\d+|\d+/g)
          .map(a => parseInt(a).toString(16).padStart(2, 0))
          .join('')
      );
    }
    matchMedia('(prefers-color-scheme: dark)').onchange = event => {
      $('html').dataset.theme = event.matches ? 'dark' : 'light';
      uc.changeOverlayColor(
        hslUnparsedToHex($('html').computedStyleMap().get('--bg-light')),
        hslUnparsedToHex($('html').computedStyleMap().get('--text')),
        32
      );
    };
    $('html').dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    uc.changeOverlayColor(
      hslUnparsedToHex($('html').computedStyleMap().get('--bg-light')),
      hslUnparsedToHex($('html').computedStyleMap().get('--text')),
      32
    );
    delete o.syncTheme;
  },
  syncContrast() {
    const stripContrast = theme => theme.endsWith('-contrast') ? theme.slice(0, -9) : theme;
    const apply = () => {
      const base = stripContrast($('html').dataset.theme);
      $('html').dataset.theme = matchMedia('(prefers-contrast: more)').matches ? (base + '-contrast') : base;
    };
    matchMedia('(prefers-contrast: more)').onchange = () => apply();
    apply();
    delete o.syncContrast;
  },
  formatTime: seconds => {
    const format = function(s, n, m, p) { return Math.floor((seconds * n) % m).toString().padStart(p, 0); };
    if (!seconds && seconds !== 0) return '–:––.–';
    else return (
      seconds < 3600 ?
      `${Math.floor(seconds / 60)}:${format(seconds, 1, 60, 2)}.${format(seconds, 1e3, 1e3, 3)}`
      : `${Math.floor(seconds / 3600)}:${format(seconds, 1/60, 60, 2)}:${format(seconds, 1, 60, 2)}.${format(seconds, 1e3, 1e3, 3)}`
    )},
  formatUnit: (number, unit, interval = 1000) => {
    if (!Number.isFinite(number)) return '-- ' + unit;
    const units = [unit, 'k' + unit, 'M' + unit, 'G' + unit, 'T' + unit];
    let unitIndex = 0;
    let value = number;
    while (value >= interval && unitIndex < units.length - 1) {
      value /= interval;
      unitIndex++;
    }
    return `${value.toFixed(2)} ${units[unitIndex]}`;
  },
  getCursorNodeInfo() {
    const sel = window.getSelection();
    if (!sel.rangeCount) return null;

    const range = sel.getRangeAt(0);
    return {
      startContainer: range.startContainer,
      startOffset: range.startOffset,
      endContainer: range.endContainer,
      endOffset: range.endOffset,
      // The actual text node and offset
      node: range.startContainer,
      offset: range.startOffset,
    };
  },
  setCursorPosition(element, position) {
    if (!element?.isContentEditable) return false;

    const range = document.createRange();
    const sel = window.getSelection();

    // Walk through text nodes to find the right position
    let charCount = 0;
    let foundNode = null;
    let foundOffset = 0;

    function walk(node) {
      if (foundNode) return;

      if (node.nodeType === Node.TEXT_NODE) {
        const length = node.textContent.length;
        if (charCount + length >= position) {
          foundNode = node;
          foundOffset = position - charCount;
          return;
        }
        charCount += length;
      } else {
        for (const child of node.childNodes) {
          walk(child);
          if (foundNode) return;
        }
      }
    }

    walk(element);

    if (foundNode) {
      range.setStart(foundNode, Math.max(Math.min(foundOffset, foundNode.textContent.length), 0));
      range.collapse(true);
      sel.removeAllRanges();
      sel.addRange(range);
      return true;
    }

    // Fallback: put cursor at the end
    range.selectNodeContents(element);
    range.collapse(false);
    sel.removeAllRanges();
    sel.addRange(range);
    return false;
  },
  /**
   * Builds and shows a context menu for a button, given an Electron `MenuItemConstructorOptions`-style template.
   * Supported fields per item: `label`, `type` (`'normal'|'separator'|'submenu'|'checkbox'|'radio'`),
   * `click`/`radioGroup`, `enabled`, `checked`, `accelerator`, `submenu`.
   *
   * @typedef {Button | HTMLElement | PointerEvent} ContextMenuTarget
   * @typedef {Electron.MenuItemConstructorOptions | 'separator' | null | undefined} ContextMenuItem
   *
   * @param {ContextMenuTarget} target
   * @param {Array<ContextMenuItem>} items
   * @returns {() => void} a function that closes the menu
   */
  contextMenu(target, items) {
    const existing = $('.context-menu');
    const anchor = target.constructor.name === 'Button' ? target.button : target;
    const /** @type {Set<HTMLDivElement>} */ openPopovers = new Set();
    let submenuTimer = null;
    let /** @type {HTMLDivElement | null} */ activeSub = null;

    let closeAll = () => {
      clearTimeout(submenuTimer);
      activeSub = null;
      for (const subPop of openPopovers) {
        if (subPop.className !== 'context-menu') subPop.remove?.();
      }
      openPopovers.clear();
      existing.hidePopover?.();
      existing.innerHTML = '';
    };

    /**
     * @param {HTMLDivElement} pop
     * @param {number} x
     * @param {number} y
     */
    const positionMenu = (pop, x, y) => {
      pop.style.visibility = 'hidden';
      // measure, then clamp
      const w = pop.offsetWidth;
      const h = pop.offsetHeight;
      pop.style.visibility = '';
      const nx = Math.min(x, window.innerWidth - w - 4);
      const ny = Math.min(y, window.innerHeight - h - 4);
      pop.style.left = Math.max(0, nx) + 'px';
      pop.style.top = Math.max(0, ny) + 'px';
    };

    /**
     * @param {ContextMenuItem} item
     * @param {HTMLDivElement} pop
     */
    const buildRow = (item, pop) => {
      if (item === 'separator' || item?.type === 'separator') {
        pop.append(Object.assign($n('hr'), { className: 'hr' }));
        return;
      }
      if (item === null || item === undefined) return;

      const isLabel =
        item.type === 'label' &&
          (item.label && item.click === undefined && !item.submenu &&
          item.type !== 'checkbox' && item.type !== 'radio' && !('enabled' in item));

      if (isLabel) {
        const label = Object.assign($n('div'), { className: 'label' });
        label.textContent = item.label ?? '';
        pop.append(label);
        return;
      }

      const row = $n('button');
      row.className = 'item';
      row.type = 'button';
      if (item.enabled === false) { row.classList.add('disabled'); row.disabled = true; }

      // checkbox / radio marker
      if (item.type === 'checkbox' || item.type === 'radio') {
        const marker = $n('span');
        marker.className = 'marker';
        marker.innerHTML = item.checked
          ? '<i class="mdi mdi-checkbox-marked-outline"></i>'
          : '<i class="mdi mdi-checkbox-blank-outline"></i>';
        marker.style.minWidth = '1.1em';
        marker.style.textAlign = 'center';
        row.append(marker);
        if (item.checked) row.classList.add('checked');
      }

      const text = Object.assign($n('span'), { className: 'text' });
      text.textContent = item.label ?? item.role ?? '';
      text.style.flex = '1';
      row.append(text);

      if (item.accelerator) {
        const acc = Object.assign($n('span'), { className: 'accelerator shortcut' });
        acc.title = (item.accelerator ?? []).join(' + ');
        let subElements = [];
        item.accelerator?.forEach?.(shortcut => {
          let subEl = $n('div');
          if (['ctrl','shift','alt','super','left','right','up','down','space'].includes((shortcut ?? '').toLowerCase()))
            subEl.setAttribute('key', shortcut.toLowerCase());
          else subEl.setAttribute('key', shortcut);
          subElements.push(subEl);
        });
        acc.innerHTML = subElements.map(a => a.outerHTML).join('\n');;

        row.append(acc);
      }

      // submenu
      if (item.submenu) {
        const chevron = $n('span');
        chevron.innerHTML = '<i class="mdi mdi-chevron-right"></i>';
        chevron.style.opacity = '0.5';
        row.append(chevron);
        row.classList.add('has-submenu');

        let subPop = null;
        const closeSub = () => {
          if (subPop) {
            // only hide this row's submenu if it's still the active one
            if (activeSub === subPop) activeSub = null;
            subPop.remove();
            openPopovers.delete(subPop);
            subPop = null;
          }
        };
        const openSub = () => {
          // clearTimeout(submenuTimer);
          // a different row's submenu is already showing -> replace it
          if (activeSub && activeSub !== subPop) {
            activeSub.remove();
            openPopovers.delete(activeSub);
            activeSub = null;
          }
          if (subPop) return;
          subPop = Object.assign($n('div'), { className: 'context-menu sub' });
          document.body.append(subPop);
          for (const subItem of item.submenu) buildRow(subItem, subPop);
          openPopovers.add(subPop);
          activeSub = subPop;
          const pr = row.getBoundingClientRect();
          positionMenu(subPop, pr.right + 8, pr.top - 4);
          // keep it open while hovering over the submenu itself
          subPop.addEventListener('mouseenter', () => clearTimeout(submenuTimer));
          subPop.addEventListener('mouseleave', () => {
            submenuTimer = setTimeout(closeSub, 250);
          });
        };
        row.addEventListener('click', () => {
          openSub(); clearTimeout(submenuTimer);
        });
        row.addEventListener('mouseenter', openSub);
        row.addEventListener('mouseleave', () => {
          submenuTimer = setTimeout(closeSub, 400);
        });
      }

      const enabled = item.enabled !== false;
      if (enabled) {
        row.addEventListener('click', () => {
          if (item.type === 'checkbox' || item.type === 'radio') item.checked = !item.checked;
          if (item.role) {
            switch (item.role) {
              case 'cut': document.execCommand('cut'); break;
              case 'copy': document.execCommand('copy'); break;
              case 'paste': document.execCommand('paste'); break;
              case 'reload': case 'forceReload': location.reload(); break;
              case 'close': case 'quit': window.close(); break;
              default: break;
            }
          } else item.click?.(item);

          if (!item.submenu || (!!item.type && item.type !== 'submenu')) closeAll();
        });
      }

      row.role = 'menuitem';
      pop.append(row);
    };

    const open = () => {
      closeAll();
      const pop = existing;
      pop.innerHTML = '';
      pop.setAttribute('popover', 'manual');
      if (!pop.isConnected) document.body.append(pop);
      for (const item of items) buildRow(item, pop);
      openPopovers.add(pop);
      pop.showPopover();
      const rect = anchor?.getBoundingClientRect?.() ?? {
        left: anchor.x ?? (window.innerWidth / 2), bottom: anchor.y ?? (window.innerHeight / 2)
      };
      positionMenu(pop, rect.left, rect.bottom + 6);

      const isInsideMenu = (e) => e.composedPath?.().some(n =>
        openPopovers.has(n) || (n instanceof Element && n.classList?.contains('context-menu'))
      );
      const onDocDown = (e) => { if (!isInsideMenu(e)) closeAll(); };
      const onDocKeydown = (e) => {
        if (e.key === 'Escape') closeAll();
      };
      document.addEventListener('mousedown', onDocDown, true);
      document.addEventListener('keydown', onDocKeydown);
      let focus = () => {
        let el = [...pop.children].find(a => !a.disabled)
        if (el)
          el.focus();
      };
      focus();
      const origClose = closeAll;
      closeAll = () => {
        document.removeEventListener('mousedown', onDocDown, true);
        document.removeEventListener('keydown', onDocKeydown);
        origClose();
      };
    };

    open();
    return () => closeAll();
  },
  async sleep(time = 0) { return await new Promise(r => setTimeout(r, time)); },
};
const codeStyle = 'background-color: canvas; padding: 1.5px 6px; border-radius: 4px';
console.debug('Starting %cmodule.js%c', codeStyle, '');
const /** @type {Array<{ label: ContextMenuItemName; submenu: any[] }>} */ menu = [
  {
    label: 'File',
    submenu: [
      { label: 'Zoom: 0 (100%)', enabled: false, id: 'zoom-indicator' },
      { label: 'Zoom in', accelerator: ['Ctrl', '='], role: 'zoomIn', enabled: uc },
      { label: 'Zoom out', accelerator: ['Ctrl', '-'], role: 'zoomOut', enabled: uc },
      { label: 'Zoom reset', accelerator: ['Ctrl', '0'], role: 'resetZoom', enabled: uc },
      { type: 'separator' },
      { label: 'Cut', accelerator: ['Ctrl', 'X'], role: 'cut' },
      { label: 'Copy', accelerator: ['Ctrl', 'C'], role: 'copy' },
      { label: 'Paste', accelerator: ['Ctrl', 'V'], role: 'paste' },
      { type: 'separator' },
      { label: 'Reload', accelerator: ['Ctrl', 'R'], role: 'reload' },
      { label: 'Force reload', accelerator: ['Ctrl', 'Shift', 'R'], role: 'forceReload' },
      { label: 'Preferences', click: () => uc.openNewWindow('./settings.html'), accelerator: ['Ctrl', ','] },
      { type: 'separator' },
      { label: 'Quit', accelerator: ['Ctrl', 'Q'], role: 'close' },
    ],
  },
  { label: 'Debug', submenu: [{ label: 'Toggle DevTools', accelerator: ['F12'], role: 'toggleDevTools' }] },
  {
    label: 'Help', submenu: [],
  },
  {
    label: 'About',
    submenu: [
      { label: 'Manual', click: () => uc.openNewWindow('./manual.html'), accelerator: ['Shift', 'F1'] },
      { get label() { return 'Version: ' + uc.version }, enabled: false },
      { type: 'separator' },
      { label: 'About this app', click: () => uc.openNewWindow(location.protocol === 'uc:' ? '//file/index.html' : '../index.html'), accelerator: ['Ctrl', 'F1'] },
    ],
  },
];

/**
 * @typedef {import('./module+math.js').Button} Button
 *
 * @typedef {(button: Button, text: string) => void} ButtonCallback
 * @typedef {(
 *  'Ctrl' | 'Shift' | 'Alt' | 'F1' | 'F2' | 'F3' | 'F4' | 'F5' | 'F6' | 'F7' | 'F8' | 'F9' | 'F10' |
 *  'F11' | 'F12' | 'Escape' | 'Enter' | 'Tab' | 'Backspace' | 'Delete' | 'ArrowUp' | 'ArrowDown' |
 *  'ArrowLeft' | 'ArrowRight' | 'Home' | 'End' | 'PageUp' | 'PageDown' | 'A' | 'B' | 'C' | 'D' | 'E' |
 *  'F' | 'G' | 'H' | 'I' | 'J' | 'K' | 'L' | 'M' | 'N' | 'O' | 'P' | 'Q' | 'R' | 'S' | 'T' | 'U' |
 *  'V' | 'W' | 'X' | 'Y' | 'Z' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '0' | '-' |
 *  '=' | '\[' | '\]' | '\\' | ';' | "'" | ',' | '.' | '/' | '`' | '!' | '@' | '#' | '$' | '%' | '^' |
 *  '&' | '*' | '\(' | '\)' | '_' | '+' | '{' | '}' | '|' | ':' | '"' | '<' | '>' | '?' | '~'
 * )} Shortcut
 */
try {
  if (location.hash === '#embed') {
    console.debug('Running in %ciframe%c mode', codeStyle, '');
    document.querySelector('.global-actions').style.background = 'linear-gradient(\
      to bottom,\
      var(--button-o) 0%, var(--button-o) 5%,\
      var(--button) 5%, transparent 80%) !important'.replaceAll('  ', '');
    document.querySelector('main').style.paddingTop = 'auto';
  }
  if (!('queryLocalFonts' in window)) {
    window.queryLocalFonts = async () => [];
  };
  Object.defineProperty(window, 'legacyUC', {
    get: function() {
      if (('ultimate-calculator' in navigator.app) && navigator.userAgent.includes('ultimate-calculator'))
        console.warn('Please avoid using %clegacyUC%c, use it specifically for other browsers.', codeStyle, '');
      let obj = {
        close: function() { window.close() },
        getMenuNames: async function() { return menu.map(a => a.label); },
        getZoom: async function() { return 1 },
        getZoomLevel: async function() { return ((window?.devicePixelRatio ?? 1).toFixed(4) - 0) * 20 - 20 },
        isAlwaysOnTop: async function() { return false },
        isFullscreen: async function() { return false },
        isMaximized: async function() { return false },
        maximize: async function() { console.warn('Cannot maximize') },
        minHeight: 0,
        minWidth: 0,
        minimize: async function() { console.warn('Cannot minimize') },
        onWindowState: async function() {},
        _openNewWindow: async function(loc) {
          let parentFrame = $n('section');
          let frame = $n('iframe');

          parentFrame.className = 'iframe-section';
          parentFrame.innerHTML = '<button class="btn-neutral dragger"></button>';
          parentFrame.style.width = '0';
          parentFrame.style.height = '0';

          let frameButtons = Object.assign($n('div'), { className: 'frame-buttons' });
          frameButtons.append(
            Object.assign($n('span'), {
              className: 'frame-title',
              innerHTML: '<i dim>Subwindow – Loading…</i>'
            }),
            Object.assign($n('button'), {
              className: 'btn-neutral reload-iframe',
              onclick: () => frame.contentWindow.location.reload(),
              innerHTML: '<i class="mdi mdi-reload"></i>',
              title: 'Reload frame',
            }),
            Object.assign($n('button'), {
              className: 'btn-neutral force-close-iframe',
              onclick: () => { frame.contentWindow.close(); parentFrame.remove(); },
              innerHTML: '<i class="mdi mdi-window-close"></i>',
              title: 'Close frame',
            }),
          );
          parentFrame.append(frameButtons);
          parentFrame.append(frame);

          frame.src = loc + '#embed';
          frame.className = 'iframe-window';
          frame.addEventListener('load', () => {
            frameButtons.$('.frame-title').innerHTML =
              (frame.contentDocument?.title ?? 'Window').toSafeHTML();
            const observer = new MutationObserver(() => {
              frameButtons.$('.frame-title').textContent = frame.contentDocument?.title ?? 'Window';
            });

            try {
              observer.observe(frame.contentDocument?.querySelector?.('title'), {
                childList: true,
                characterData: true,
                subtree: true,
              });
            } catch { console.warn('Cannot get title of subwindow'); }
          });
          $body.append(parentFrame);

          let handle = parentFrame.$('.dragger'),
          offsetX = 0, offsetY = 0, isDragging = false;

          parentFrame.addEventListener('click', () => {
            frame.focus();
          });
          handle.addEventListener('pointerdown', (e) => {
            if (e.button !== 0) return;
            isDragging = true;
            handle.style.cursor = 'grabbing';
            const rect = parentFrame.getBoundingClientRect();
            offsetX = e.clientX - rect.left;
            offsetY = e.clientY - rect.top;
            handle.setPointerCapture(e.pointerId);
            e.preventDefault();
          });
          handle.addEventListener('pointermove', (e) => {
            if (!isDragging) return;
            const width = parentFrame.offsetWidth;
            const height = parentFrame.offsetHeight;
            let newLeft = e.clientX - offsetX;
            let newTop = e.clientY - offsetY;
            newLeft = Math.max(4, Math.min(newLeft, window.innerWidth - width));
            newTop = Math.max(32+4, Math.min(newTop, window.innerHeight - height));
            parentFrame.style.left = `${newLeft}px`;
            parentFrame.style.top = `${newTop}px`;
          });
          handle.addEventListener('pointerup', (e) => {
            isDragging = false;
            handle.style.cursor = 'grab';
            handle.releasePointerCapture(e.pointerId);
          });
          handle.addEventListener('pointercancel', () => {
            isDragging = false;
            handle.style.cursor = 'grab';
          });
        },
        openNewWindow: async function(loc) {
          return window.open(loc);
        },
        openNewFunctionPreviewWindow: function(fn) { return this.openNewWindow(`./function-preview.html?function=${encodeURIComponent(String(fn))}`) },
        pid: function() { return 0 },
        screenshot: async function() {
          async function downloadExternalFile(url, filename) {
            try {
              const response = await fetch(url);
              const blob = await response.blob();
              const blobUrl = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = blobUrl;
              a.download = filename || 'download';
              document.body.appendChild(a);
              a.click();
              document.body.removeChild(a);
              URL.revokeObjectURL(blobUrl);
            } catch (error) {
              new Toast('An error has occured:\n'.concat(error.message), 'error');
              console.error('Download failed:', error);
            }
          }
          return downloadExternalFile(dataURI, `Screenshot at ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`);
        },
        // setMinSize: async function() { console.warn('Cannot set minimum size') },
        showContextMenu: async function() {
          /** @typedef {'File' | 'Debug' | 'Help' | 'About'} ContextMenuItemName */
          let position = { x: Math.trunc(arguments[0]) - 8, y: Math.trunc(arguments[1]) - 8 };
          let /** @type {ContextMenuItemName} */ chosen = arguments[2];
          const decoyEl = {
            offsetWidth: position.x,
            offsetHeight: position.y,
            getBoundingClientRect() {
              return { left: position.x, bottom: position.y };
            },
          };
          if (!chosen) {
            o.contextMenu(decoyEl, menu);
            return;
          }
          o.contextMenu(decoyEl, menu.find(a => a.label === chosen).submenu);
        },
        simulateBackspace: async function() { window.dispatchEvent(new KeyboardEvent('keydown', {altKey:false,code:'Backspace',key:'Backspace'})) },
        simulateChar: async function(e) { window.dispatchEvent(new KeyboardEvent('keydown', {altKey:false,key:e,code:`${!/\d/i.test(e) ? 'Digit' : 'Key'}${e}`})) },
        simulateKey: async function(e) { console.warn('Cannot simulate key %c' + e, codeStyle) },
        getSystemInfo: function() { return { platform: navigator.platform.toLowerCase(), distro: null, wm: null, kernel: null, desktop: null } },
        toggleDevTools: async function() { console.warn('Cannot open DevTools') },
        toggleKeepOnTop: async function() { console.warn('Cannot toggle Always On Top') },
        toggleMaximize: async function() { console.warn('Cannot maximize/restore') },
        versions: async function() {
          return {
            node: null, chrome: navigator.app?.Chrome ?? navigator.app?.Firefox,
            electron: null, v8: null, uc: this.version
          }
        },
        zoom: function(e) { console.warn('Cannot zoom ' + e) },
        uptime: function() { return performance.now() },
        refresh: function() { location.reload(true); },
        isOpenedByParent: async function() { return location.hash === '#embed' },
        changeOverlayColor: async function(color, symbolColor, height) {
          $('.global-actions').style.backgroundColor = color;
          $('.global-actions').style.color = symbolColor;
          $('html').style.setProperty('--global-actions-height', height + 'px');
        },
        appUptime: function() {
          return performance.now();
        },
        updateHelp: async function(v) {
          let m = menu.find(a => a.label === 'Help');
          if (!m) return;
          m.submenu = v;
          return;
        },
        version,
        env: {},
      };
      let proto = Object.create(null);
      Object.defineProperty(proto, Symbol.toStringTag, {
        value: 'LegacyUltimateCalculatorAPI', configurable: false
      });
      return Object.setPrototypeOf(obj, proto);
    }
  });
  Object.defineProperty(navigator, 'app', {
    get() {
      return Object.setPrototypeOf({
        ...Object.fromEntries([
          ...((navigator?.userAgent ?? '').replace(/\([^\)]*\)/g, '').match(/[\w\-_\.]*\/[0-9\-\._]+/gi) ?? []).map(a =>
            a.split('/')
          ),
          [
            '_Other',
            ...(navigator?.userAgent ?? '').match(/\(([\w\-_\.\;\s])*\)/g).map(a => a.slice(1, -1).split(/[;,]\s*/)),
          ],
        ]),
        _isMobile() { return (navigator?.userAgent ?? '').toLowerCase().includes('mobile') }
      }, null);
    },
    configurable: false
  });
  if (!('uc' in window) || window.uc?.isNull) {
    window.uc = legacyUC;
  };
} catch (e) { console.warn(e); }
if (!('ultimate-calculator' in navigator.app)) {
  setTimeout(() => {
    document.querySelector('.global-actions').style.display = 'none !important';
    document.querySelector('main').style.paddingTop = '6px !important';
  }, 500);
}

class CompressedStorage extends EventTarget {
  /**
   * @param {string} namespace
   * @param {Compressor} compressor
   */
  constructor(namespace = 'app', compressor) {
    super();
    if (arguments.length < 2) throw new TypeError(`Failed to construct '${this.constructor.name}': 2 argument required, but only ${arguments.length} present.`);
    this.namespace = new (class Namespace extends String{})(namespace);
    this.compressor = compressor;

    Object.defineProperties(this, {
      namespace: { configurable: false },
      compressor: { configurable: false },
    });
  }

  get size() {
    return Object.keys(localStorage).filter(a => a.startsWith(this.namespace.concat(':'))).length;
  }
  async set(key, value) {
    const json = JSON.stringify(value);
    const oldValue = await this.get(key);
    const compressed = await this.compressor.compressText(json);
    localStorage.setItem(`${this.namespace}:${key}`, compressed);
    this.dispatchEvent(
      new CompressedStorageEvent('change', {
        detail: { key, namespace: this.namespace, oldValue, newValue: JSON.parse(JSON.stringify(value)) },
      })
    );
  }
  async get(key) {
    const compressed = localStorage.getItem(`${this.namespace}:${key}`);
    if (!compressed) return null;

    const json = await this.compressor.decompressText(compressed);
    return JSON.parse(json);
  }
  async remove(key) {
    const oldValue = await this.get(key);
    localStorage.removeItem(`${this.namespace}:${key}`);
    this.dispatchEvent(
      new CompressedStorageEvent('remove', {
        detail: { key, namespace: this.namespace, oldValue, newValue: null },
      })
    );
  }
}
class CompressedStorageEvent extends CustomEvent {
  /**
   * @template {'change' | 'remove'} T
   * @param {T} type
   * @param {CustomEventInit<{ key: string; oldValue: any; newValue: any; namespace: string; }>} eventInitDict
   */
  constructor(type, eventInitDict) {
    if (!eventInitDict.detail || typeof eventInitDict.detail !== 'object')
      throw new TypeError("Failed to construct 'CompressedStorageEvent': eventInitDict.detail must be an object.");

    if (typeof eventInitDict.detail.key !== 'string' || eventInitDict.detail.key.length === 0)
      throw new TypeError("Failed to construct 'CompressedStorageEvent': 'key' must be a non-empty string.");

    if (typeof eventInitDict.detail.namespace.valueOf() !== 'string' || eventInitDict.detail.namespace.valueOf().length === 0)
      throw new TypeError("Failed to construct 'CompressedStorageEvent': 'namespace' must be a non-empty string.");

    if (!Object.hasOwn(eventInitDict.detail, 'oldValue') || !Object.hasOwn(eventInitDict.detail, 'newValue'))
      throw new TypeError("Failed to construct 'CompressedStorageEvent': 'oldValue' and 'newValue' are required.");

    super(type, eventInitDict);
  }
}
class Compressor {
  /**
   * @param {Object} options
   * @param {'gzip' | 'deflate' | 'deflate-raw'} [options.format='gzip']
   * @param {'base64' | 'uint8' | 'blob'} [options.output='base64']
   */
  constructor(options = {}) {
    this.format = options.format ?? 'gzip';
    this.output = options.output ?? 'base64';
    // Validate format
    const validFormats = ['gzip', 'deflate', 'deflate-raw'];
    if (!validFormats.includes(this.format)) {
      throw new Error(`Invalid format: ${this.format}. Use: ${validFormats.join(', ')}`);
    }
    // Validate output
    const validOutputs = ['base64', 'uint8', 'blob'];
    if (!validOutputs.includes(this.output)) {
      throw new Error(`Invalid output: ${this.output}. Use: ${validOutputs.join(', ')}`);
    }
    // Check for CompressionStream support
    if (typeof CompressionStream === 'undefined') {
      throw new Error('CompressionStream is not supported in this environment');
    }
  }
  /**
   * Compress data
   * @param {string | Uint8Array | Blob | ArrayBuffer} data
   * @returns {Promise<string | Uint8Array | Blob>}
   */
  async compress(data) {
    const buffer = await this.#toUint8Array(data);

    const stream = new Blob([buffer]).stream();
    const compressedStream = stream.pipeThrough(new CompressionStream(this.format));
    const compressed = await new Response(compressedStream).arrayBuffer();

    return this.#formatOutput(new Uint8Array(compressed));
  }
  /**
   * Decompress data
   * @param {string | Uint8Array | Blob | ArrayBuffer} data
   * @returns {Promise<Uint8Array>}
   */
  async decompress(data) {
    const buffer = await this.#toUint8Array(data);

    const stream = new Blob([buffer]).stream();
    const decompressedStream = stream.pipeThrough(new DecompressionStream(this.format));
    const decompressed = await new Response(decompressedStream).arrayBuffer();

    return new Uint8Array(decompressed);
  }
  /**
   * Decompress and decode as text
   * @param {string | Uint8Array | Blob | ArrayBuffer} data
   * @returns {Promise<string>}
   */
  async decompressToText(data) {
    const bytes = await this.decompress(data);
    return new TextDecoder().decode(bytes);
  }
  /**
   * Compress a string and return a URL-safe base64 string
   * @param {string} text
   * @returns {Promise<string>}
   */
  async compressText(text) {
    const bytes = new TextEncoder().encode(text);
    const compressed = await this.compress(bytes);
    // Convert to base64
    if (typeof compressed === 'string') return compressed;

    return this.#uint8ToBase64(compressed).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  /**
   * Decompress a URL-safe base64 string back to text
   * @param {string} base64
   * @returns {Promise<string>}
   */
  async decompressText(base64) {
    // Restore base64 padding and characters
    let normalized = base64.replace(/-/g, '+').replace(/_/g, '/');

    const padding = 4 - (normalized.length % 4);
    if (padding !== 4) {
      normalized += '='.repeat(padding);
    }

    const bytes = this.#base64ToUint8(normalized);
    return this.decompressToText(bytes);
  }
  // ============================================================
  // Private helpers
  // ============================================================
  /**
   * @private
   */
  async #toUint8Array(data) {
    if (data instanceof Uint8Array) return data;
    if (data instanceof ArrayBuffer) return new Uint8Array(data);
    if (data instanceof Blob) return new Uint8Array(await data.arrayBuffer());
    if (typeof data === 'string') return new TextEncoder().encode(data);
    throw new TypeError(`Unsupported data type: ${typeof data}`);
  }
  /**
   * @private
   */
  #formatOutput(bytes) {
    switch (this.output) {
      case 'uint8':
        return bytes;
      case 'blob':
        return new Blob([bytes], { type: 'application/octet-stream' });
      case 'base64':
        return this.#uint8ToBase64(bytes);
      default:
        return bytes;
    }
  }
  /**
   * @private
   */
  #uint8ToBase64(bytes) {
    // Handle large arrays in chunks to avoid call stack overflow
    const CHUNK_SIZE = 0x8000;
    let result = '';

    for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
      const chunk = bytes.subarray(i, i + CHUNK_SIZE);
      result += String.fromCharCode(...chunk);
    }

    return btoa(result);
  }
  /**
   * @private
   */
  #base64ToUint8(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    return bytes;
  }
}
class Null {constructor(){this.valueOf=()=>null;this.toString=()=>'null';}}

let storage = new CompressedStorage('ultimate-calculator', new Compressor);

document.querySelector('.global-actions img').addEventListener('click', (e) => {
  if (e.ctrlKey) { uc.toggleDevTools(); return; }
  let rect = e.target.getBoundingClientRect();
  o.contextMenu(e.target, menu);
});

const favicon = document.getElementById('app-favicon');
if (favicon) favicon.src = location.protocol === 'uc:' ? '//file/favicon.svg' : '../favicon.svg';
console.debug('Added %cfavicon%c image', codeStyle, '');

window.addEventListener('blur', () => document.querySelector('.global-actions').style.opacity = 0.5);
window.addEventListener('focus', () => document.querySelector('.global-actions').style.opacity = 1);
if (!document.hasFocus()) window.dispatchEvent(new Event('blur'));
resizeTo(innerWidth, innerHeight);

var lastCursorNode;
var colors = {
  red: 'var(--color-red)',
  orange: 'var(--color-orange)',
  yellow: 'var(--color-yellow)',
  lime: 'var(--color-lime)',
  green: 'var(--color-green)',
  cyan: 'var(--color-cyan)',
  blue: 'var(--color-blue)',
  purple: 'var(--color-purple)',
  pink: 'var(--color-pink)',
};
Object.setPrototypeOf(colors, null);
let /** @type {string[]} */ fonts = [];
try {
  fonts = [...new Set((await queryLocalFonts()).map(a => a.family))];
} catch {};

const message = new BroadcastChannel('ultimate-calculator:settings');
class Settings extends EventTarget {
  entries = o.createObject('SettingsEntries', {
    /** @type {string} */ fontFamily: 'system-ui',
    /** @type {string} */ fontFamilyMonospace: 'monospace',
    /** @type {number} */ accentColor: 190,
    /** @type {'a11y-dark' | 'a11y-light' | 'androidstudio' | 'arduino-light' | 'atom-one-dark' | 'atom-one-light' | 'color-brewer' | 'github-dark' | 'github' | 'gml' | 'googlecode-light' | 'idea' | 'intellij-light' | 'lightfair' | 'lioshi' | 'monokai' | 'night-owl' | 'nord' | 'panda-syntax-dark' | 'shades-of-purple' | 'tokyo-night-dark' | 'vs-light' | 'vs2015' | 'xcode-light'} */ javascriptTheme:
      'a11y-dark',
    // /** @type {'dark' | 'light'} */
    // theme: 'dark',

    /** @type {boolean} */ colorButtons: true,
    /** @type {number} */ fontSize: 14,
    /** @type {'reduce' | 'no-reduce' | 'auto'} */ reduceMotion: 'auto',
    math: {
      /** @type {number} */ precision: 15,
      /** @type {'number' | 'BigNumber'} */ numberMode: 'number',
      /** @type {'rectangular' | 'polar'} */ complexMode: 'rectangular',
      /** @type {'"' | '\''} */ quoteNotation: "'",
      /** @type {',' | "'" | ' ' | ''} */ thousandsSeparator: ' ',
      /** @type {',' | "'" | ' ' | ''} */ thousandthsSeparator: ' ',
      /** @type {boolean} */ livePreview: true,
      /** @type {'deg' | 'rad' | 'grad'} */ angleMode: 'rad',
      /** @type {'auto'|'fixed'|'exponential'|'engineering'|'bin'|'oct'|'hex'} */ notation: 'auto',
      /** @type {number} */ maxSignificantDigits: 512,
    },
    history: { /** @type {number} */ maxEntries: 100 },
  });
  /**
   * @typedef {{
   *   label?: string; description?: string; type: 'list' | 'check' | 'number' | 'content';
   *   values: ({ label: string; value: string } | SettingsContent)[]; min?: number; max?: number; default: number;
   *   id: string;
   * }} SettingsContent
   * @type {Object<string, SettingsContent>}
   */
  html = {
    general: {
      label: 'General',
      type: 'content',
      values: [
        (async () => {
          return {
            label: 'Application font',
            values: [
              { label: 'System', value: 'system-ui' },
              { label: 'Sans serif', value: 'sans-serif' },
              { label: 'Serif', value: 'serif' },
              { label: 'Monospace', value: 'monospace' },
              ...fonts.map((/** @type {string} */ a) => {
                return { label: a, value: a };
              }),
            ],
            type: 'list',
            default: 0,
            id: 'fontFamily',
          };
        })(),
        (async () => {
          return {
            label: 'Expressions font',
            values: [
              { label: 'System', value: 'system-ui' },
              { label: 'Sans serif', value: 'sans-serif' },
              { label: 'Serif', value: 'serif' },
              { label: 'Monospace', value: 'monospace' },
              ...fonts.map((/** @type {string} */ a) => {
                return { label: a, value: a };
              }),
            ],
            type: 'list',
            default: 3,
            id: 'fontFamilyMonospace',
          };
        })(),
        { label: 'Accent color', type: 'number', min: 0, max: 360, default: 220, id: 'accentColor' },
        {
          label: 'JS theme',
          values: [
            { label: 'A11Y Dark', value: 'a11y-dark' },
            { label: 'A11Y Light', value: 'a11y-light' },
            { label: 'Android Studio', value: 'androidstudio' },
            { label: 'Arduino Light', value: 'arduino-light' },
            { label: 'Atom One Dark', value: 'atom-one-dark' },
            { label: 'Atom One Light', value: 'atom-one-light' },
            { label: 'Color Brewer', value: 'color-brewer' },
            { label: 'GitHub Dark', value: 'github-dark' },
            { label: 'GitHub Light', value: 'github' },
            { label: 'GML', value: 'gml' },
            { label: 'Googlecode', value: 'googlecode-light' },
            { label: 'Idea Light', value: 'idea' },
            { label: 'Intellij Light', value: 'intellij-light' },
            { label: 'Lightfair', value: 'lightfair' },
            { label: 'Lioshi', value: 'lioshi' },
            { label: 'Monokai', value: 'monokai' },
            { label: 'Night Owl', value: 'night-owl' },
            { label: 'Nord', value: 'nord' },
            { label: 'Panda Syntax Dark', value: 'panda-syntax-dark' },
            { label: 'Shades Of Purple', value: 'shades-of-purple' },
            { label: 'Tokyo Night Dark', value: 'tokyo-night-dark' },
            { label: 'Visual Studio', value: 'vs-light' },
            { label: 'Visual Studio 2015', value: 'vs2015' },
            { label: 'Xcode', value: 'xcode-light' },
          ],
          type: 'list',
          default: 7,
          id: 'javascriptTheme',
        },
        { description: "Color the keys' background", type: 'check', default: 1, id: 'colorButtons' },
        { label: 'Font size', type: 'number', min: 4, max: 48, default: 14, id: 'fontSize' },
        {
          label: 'Reduce motion',
          type: 'list',
          values: [
            { label: 'Auto', value: 'auto' },
            { label: 'Reduce', value: 'reduce' },
            { label: 'Normal', value: 'no-reduce' },
          ],
          default: 0,
          id: 'reduceMotion',
        },
      ],
    },
    math: {
      label: 'Math',
      type: 'content',
      values: [
        { label: 'Number precision', type: 'number', min: 0, max: 100, default: 15, id: 'math.precision' },
        {
          label: 'Number mode',
          type: 'list',
          values: [
            { label: 'Big number', value: 'BigNumber' },
            { label: 'Number', value: 'number' },
          ],
          default: 0,
          id: 'math.numberMode',
        },
        {
          label: 'Complex mode',
          type: 'list',
          values: [
            { label: `Rectangular (a+bi)`, value: 'rectangular' },
            { label: `Polar (r∠θ)`, value: 'polar' },
          ],
          default: 0,
          id: 'math.complexMode',
        },
        {
          label: 'Quote notation',
          type: 'list',
          values: [
            { label: "Single (')", value: "'" },
            { label: 'Double (")', value: '"' },
          ],
          default: 0,
          id: 'math.quoteNotation',
        },
        {
          label: 'Thousands separator (123 456)',
          type: 'list',
          values: [
            { label: 'Comma (,)', value: ',' },
            { label: "Quote (')", value: "'" },
            { label: 'Space (" ")', value: ' ' },
            { label: 'None', value: '' },
          ],
          default: 2,
          id: 'math.thousandsSeparator',
        },
        {
          label: 'Thousandths separator (0.123 456)',
          type: 'list',
          values: [
            { label: 'Comma (,)', value: ',' },
            { label: "Quote (')", value: "'" },
            { label: 'Space (" ")', value: ' ' },
            { label: 'None', value: '' },
          ],
          default: 2,
          id: 'math.thousandthsSeparator',
        },
        {
          label: 'Live preview',
          description: "Evaluate the expression while you're typing",
          type: 'check',
          default: 0,
          id: 'math.livePreview',
        },
        {
          label: 'Angle mode',
          type: 'list',
          values: [
            { label: `Degrees (sin(π/2) = 1)`, value: 'deg' },
            { label: `Radians (sin(90) = 1)`, value: 'rad' },
            { label: `Degrees (sin(100) = 1)`, value: 'grad' },
          ],
          default: 1,
          id: 'math.angleMode',
        },
        {
          label: 'Result notation',
          type: 'list',
          values: [
            { label: 'Automatic', value: 'auto' },
            { label: 'Fixed', value: 'fixed' },
            { label: 'Scientific (2.55e+2)', value: 'exponential' },
            { label: 'Engineering (255e+0)', value: 'engineering' },
            { label: 'Binary (0b…)', value: 'bin' },
            { label: 'Octal (0o…)', value: 'oct' },
            { label: 'Hexadecimal (0x…)', value: 'hex' },
          ],
          default: 0,
          id: 'math.notation',
        },
        {
          label: 'Max significant digits',
          description: 'Shows the result in scientific format after 10<sup>n</sup> on any format',
          type: 'number',
          min: 100,
          max: 2048,
          default: 512,
          id: 'math.maxSignificantDigits',
        },
      ],
    },
    history: {
      label: 'History',
      type: 'content',
      values: [{ label: 'Max entries', type: 'number', min: 100, max: 1000, default: 100, id: 'history.maxEntries' }],
    },
  };
  constructor() {
    super();
    Object.defineProperties(this, { html: { enumerable: false, writable: false }, entries: { configurable: false } });
    Object.defineProperties(Object.getPrototypeOf(this), {
      [Symbol.toStringTag]: { enumerable: false, writable: false, value: 'Settings' },
    });
  }

  /**
   * Set a value and emit the event
   */
  set(key, value) {
    const oldValue = this.get(key);
    const newValue = this.#setByPath(key, value);
    this.dispatchEvent(
      new SettingsEvent('change', { detail: o.createObject('SettingsEventDetail', { key, oldValue, newValue }) })
    );
    return this;
  }
  /**
   * Get a value by path
   */
  get(key) {
    return key.split('.').reduce((obj, k) => obj?.[k], this.entries);
  }
  #setByPath(key, value) {
    const parts = key.split('.');
    const last = parts.pop();
    const target = parts.reduce((obj, k) => obj[k], this.entries);
    target[last] = value;
    return value;
  }

  refresh() {
    message.postMessage({ type: 'ultimate-calculator-settings-changed', changed: true, settings: this.toJSON() });
    return this;
  }

  toJSON() {
    return structuredClone(this.entries);
  }
  async load() {
    const res = (await storage.get('settings')) ?? new Settings().entries;
    const instance = Settings.fromJSON(res);
    console.debug('Loaded settings');
    instance.addEventListener('change', async () => {
      message.postMessage({ type: 'ultimate-calculator-settings-changed', changed: true, settings: this.toJSON() });
      setSettings();
      await storage.set('settings', instance.toJSON());
      console.debug('Saved settings');
    });
    this.entries = o.createObject('SettingsEntries', res);
    return this;
  }
  apply() {
    setSettings();
    return this;
  }
  async save() {
    await storage.set('settings', this.toJSON());
    return this;
  }
  reset() {
    Object.assign(this.entries, new Settings().entries);
    return this;
  }
  /** @returns {Settings} */
  static fromJSON(json) {
    let newSettings = new this();
    Object.assign(newSettings.entries, o.createObject('SettingsEntries', structuredClone(json)));
    return newSettings;
  }
  static TEMPLATE_ENTRIES = o.createObject(
    'SettingsEntriesReadOnly',
    Object.create(null, {
      /** @type {string} */ fontFamily: { enumerable: true, value: 'system-ui' },
      /** @type {string} */ fontFamilyMonospace: { enumerable: true, value: 'monospace' },
      /** @type {number} */ accentColor: { enumerable: true, value: 190 },
      /** @type {'a11y-dark' | 'a11y-light' | 'androidstudio' | 'arduino-light' | 'atom-one-dark' | 'atom-one-light' | 'color-brewer' | 'github-dark' | 'github' | 'gml' | 'googlecode' | 'idea' | 'intellij-light' | 'lightfair' | 'lioshi' | 'monokai' | 'night-owl' | 'nord' | 'panda-syntax-dark' | 'shades-of-purple' | 'tokyo-night-dark' | 'vs' | 'vs2015' | 'xcode'} */ javascriptTheme:
        { enumerable: true, value: 'a11y-dark' },
      // /** @type {'dark' | 'light'} */
      // theme: 'dark',

      /** @type {boolean} */ colorButtons: { enumerable: true, value: true },
      /** @type {number} */ fontSize: { enumerable: true, value: 14 },
      /** @type {'reduce' | 'no-reduce' | 'auto'} */ reduceMotion: { enumerable: true, value: 'auto' },
      math: {
        enumerable: true,
        value: Object.create(null, {
          /** @type {number} */ precision: { enumerable: true, value: 15 },
          /** @type {'number' | 'BigNumber'} */ numberMode: { enumerable: true, value: 'number' },
          /** @type {'rectangular' | 'polar'} */ complexMode: { enumerable: true, value: 'rectangular' },
          /** @type {'"' | '\''} */ quoteNotation: { enumerable: true, value: "'" },
          /** @type {',' | "'" | ' ' | ''} */ thousandsSeparator: { enumerable: true, value: ' ' },
          /** @type {',' | "'" | ' ' | ''} */ thousandthsSeparator: { enumerable: true, value: ' ' },
          /** @type {boolean} */ livePreview: { enumerable: true, value: true },
          /** @type {'deg' | 'rad' | 'grad'} */ angleMode: { enumerable: true, value: 'rad' },
          /** @type {'auto'|'fixed'|'exponential'|'engineering'|'bin'|'oct'|'hex'} */ notation: {
            enumerable: true,
            value: 'auto',
          },
          /** @type {number} */ maxSignificantDigits: { enumerable: true, value: 512 },
        }),
      },
      history: {
        enumerable: true,
        value: Object.create(null, { /** @type {number} */ maxEntries: { enumerable: true, value: 100 } }),
      },
    })
  );
}
class SettingsEvent extends CustomEvent {
  /**
   * @param {string} type
   * @param {CustomEventInit<{ key: string; oldValue: any; newValue: any; }>} eventInitDict
   */
  constructor(type, eventInitDict) {
    if (!eventInitDict.detail || typeof eventInitDict.detail !== 'object')
      throw new TypeError("Failed to construct 'SettingsEvent': eventInitDict.detail must be an object.");

    if (typeof eventInitDict.detail.key !== 'string' || eventInitDict.detail.key.length === 0)
      throw new TypeError("Failed to construct 'SettingsEvent': 'key' must be a non-empty string.");

    if (!Object.hasOwn(eventInitDict.detail, 'oldValue') || !Object.hasOwn(eventInitDict.detail, 'newValue'))
      throw new TypeError("Failed to construct 'SettingsEvent': 'oldValue' and 'newValue' are required.");

    super(type, eventInitDict);
  }
}

// #region | Settings
function setSettings() {
  $('html').style.setProperty('--accent', settings.get('accentColor'));
  $('html').dataset.colorButtons = settings.get('colorButtons');
  $('html').dataset.reduceMotion = settings.get('reduceMotion');
  // Theme is automatic (from system)
  // $('html').setAttribute('data-theme', settings.get('theme'));
  $body.style.fontSize = CSS.px(settings.get('fontSize'));
  $('html').style.setProperty('--font-main', JSON.stringify(settings.get('fontFamily')) + ', system-ui, sans-serif');
  $('html').style.setProperty('--font-mono', JSON.stringify(settings.get('fontFamilyMonospace')) + ', system-ui, sans-serif');

  $body.setAttribute('quote', settings.get('math.quoteNotation') === "'" ? 'single' : 'double');
  try {
    math.config({ precision: settings.get('math.precision') - 0, number: settings.get('math.numberMode') });
  } catch (e) { console.warn('Failed to configure mathjs:\n', e); }
};
var settings = new Settings();
(await settings.load()).apply();

message.addEventListener('message', async (/** @type {MessageEvent<{ type: string; }>} */ mes) => {
  if (
    mes.data?.type === 'ultimate-calculator-settings-changed'
    && mes.data?.changed === true
  ) settings.load().then(() => settings.apply());
});
window.addEventListener('beforeunload', () => {
  message.close();
});
// #endregion | Settings

var N = null;
Array.prototype.forEachAsync = async function(predicate) {
  let i = 0;
  for (const item of this) {
    if (await predicate(item, i, this)) return item;
    i++
  }
  return undefined
};
Array.prototype.mapAsync = async function(callback) {
  const result = [];
  for (let i = 0; i < this.length; i++) {
    result.push(await callback(this[i], i, this))
  }
  return result
};
Object.defineProperty(Array.prototype, 'forEachAsync', { enumerable: false, configurable: false, writable: false });
Object.defineProperty(Array.prototype, 'mapAsync', { enumerable: false, configurable: false, writable: false });
Object.defineProperty(Math, 'sum', {
  enumerable: false, writable: false, configurable: false,
  value: function() {
    let arr = [...arguments].flat(Infinity);
    let sum = 0; for (const entry of arr) sum += Number(entry);
    return sum;
  }
})

Object.defineProperty(window, 'o', {
  value: Object.assign(Object.create(null), {
    contextMenu: (target, items) =>
      o.contextMenu(target, typeof items === 'string' ? menu.find(a => a.label === items).submenu : items),
  }),
  configurable: false,
  enumerable: false,
  writable: false,
});
Object.defineProperty(window.o, 'contextMenu', {
  configurable: false, enumerable: false, writable: false,
})

// const /** @type {Set<[string, string, FontFaceDescriptors]>} */ fonts = new Set([
//   ['--font-sans', 'fonts/notosans.woff2'],
//   ['--font-sans', 'fonts/notosans-italic.woff2', { style: 'italic' }],
//   ['--font-sans', 'fonts/notosans-bold.woff2', { weight: '700' }],
//   ['--font-sans', 'fonts/notosans-bolditalic.woff2', { weight: '400', style: 'italic' }],

//   ['--font-mono', 'fonts/notosans-mono.woff2'],
//   ['--font-mono', 'fonts/notosans-mono-bold.woff2', { weight: 'bold' }],

//   ['--font-mono-2', 'fonts/main-mono.ttf'],
//   ['--font-mono-2', 'fonts/main-mono-italic.ttf', { style: 'italic' }],
// ]);
// [...fonts].forEach(font => o.loadFont(...font));

Object.defineProperties(Object.prototype, {
  toSafeHTML: {
    enumerable: false,
    configurable: false,
    writable: false,
    value: function() {
      // return Object.assign($n('_'), { textContent: this }).innerHTML.replace(/"/g, '&quot;');
      return [...String(this)].map(a => '&#' + a.codePointAt() + ';').join('');
    },
  },
});
Object.defineProperty(BigInt, 'isInteger', {
  enumerable: false, configurable: false, writable: false,
  value: function (number) {
    try {
      BigInt(number);
      return true;
    } catch {
      return false;
    }
  },
});
Object.defineProperties(Element.prototype, {
  $: {
    writable: false, configurable: false, writable: false,
    value: Element.prototype.querySelector,
  },
  $$: {
    writable: false, configurable: false, writable: false,
    value: Element.prototype.querySelectorAll,
  },
});

class Toast {
  /**
   * @param {string} text
   * @param {'info' | 'warning' | 'error' | 'success'} type
   * @param {string} icon
   * @param {number} timeout
   */
  constructor(text = 'This is a toast', type, icon, timeout) {
    const toasts = $('.toasts');
    const toast = $n('div');
    text = String(text);
    type ??= 'info';
    icon ??= './assets/icons/'.concat(type, '.svg');
    icon = String(icon);
    timeout ??= 5000;
    toast.innerHTML =
      `<img src="${icon.toSafeHTML()}" alt="Icon" class="icon">`+
      `<div class="title">${text.toSafeHTML()}</div>`+
      '<div class="actions">'+
        '<button class="btn-transparent close-all" title="Close all">'+
          '<i class="mdi mdi-close-box-multiple-outline"></i>'+
        '</button>'+
        '<button class="btn-transparent close" title="Close">'+
          '<i class="mdi mdi-close"></i>'+
        '</button>'+
        '<button class="btn-transparent copy" title="Copy">'+
          '<i class="mdi mdi-content-copy"></i>'+
        '</button>'+
      '</div>';
    toast.className = 'toast toast-'.concat(type);

    toast.$('.close').onclick = e => {
      toast.remove();
    };
    toast.$('.close-all').onclick = e => {
      for (const item of toasts.children) {
        item.classList.add('removing');
        item.addEventListener('animationend', () => {
          item.remove();
          removed = true;
        });
      }
    };
    toast.$('.copy').onclick = async () => {
      try {
        await navigator.clipboard?.writeText?.(`${type.toUpperCase()}: ${text}`);
      } catch (e) {
        new Toast('Failed to copy input of selected entry:\n'.concat(e.message ?? 'Unknown reason'), 'error');
      }
    };

    toast.id = o.generateUID();
    toasts.append(toast);

    this.text = text; this.type = type; this.icon = icon; this.timeout = timeout;
    this.node = toast; this.id = toast.id;
    let removed = false;
    Object.defineProperties(this, {
      isRemoved: {
        configurable: false,
        enumerable: true,
        get() { return removed; },
      },
      node: { enumerable: false },
    });
    this.remove = function() { toast.remove(); };
    setTimeout(() => {
      toast.classList.add('removing');
      toast.addEventListener('animationend', () => {
        toast.remove();
        removed = true;
      });
    }, timeout);
  }
  toString() { return `${this.type.toUpperCase()}: ${this.text}`; }
  valueOf() { return `${this.type.toUpperCase()}: ${this.text}`; }
}
// class Console {
//   constructor() {
//     this.logs = []; this.warnings = []; this.errors = [];
//     this.debugs = [];
//   }
//   log(...args) {
//     console.log('[ GLOBAL CONSOLE ]\n', ...args);
//     return this.logs.push({ type: 'log', message: args, timestamp: new Date() })
//   };
//   warn(...args) {
//     console.warn('[ GLOBAL CONSOLE ]\n', ...args);
//     return this.warnings.push({ type: 'warn', message: args, timestamp: new Date() })
//   };
//   error(...args) {
//     console.error('[ GLOBAL CONSOLE ]\n', ...args);
//     return this.errors.push({ type: 'error', message: args, timestamp: new Date() })
//   };
//   debug(...args) {
//     console.debug('[ GLOBAL CONSOLE ]\n', ...args);
//     return this.debugs.push({ type: 'debug', message: args, timestamp: new Date() })
//   }
//   clear() {
//     console.clear();
//     this.logs = []; this.warnings = []; this.errors = []; this.debugs = [];
//     return 0;
//   }
//   toString(opts = { includeTimeStamp: false }) {
//     return this.all
//       .map(log =>
//         `[${log.type.toUpperCase().padStart(5)}${opts.includeTimeStamp ? ` | ${log.timestamp.toTimeString()}` : ''}] ${[...log.message].map(a => String(a).split('\n').join('\n' + ' '.repeat(7 + (opts.includeTimeStamp ? 15 : 0)))).join(' ')}`
//       ).join('\n');
//   };
//   toPretty(opts = { includeTimeStamp: false }) {
//     const uuid = o.generateUID();
//     console.log(...
//       this.all.map(log => {
//         return [
//           [
//             `%c${log.type.toUpperCase().padStart(5)
//             }${opts.includeTimeStamp ? `%c${log.timestamp.toTimeString().match(/(\d+:){2}\d+/g)[0]}` : '%c'
//             }\n%c${[...log.message,]
//               .map(a => {
//                 if (typeof a !== 'object' || a === null) return a === null ? 'null' : a;
//                 if (Array.isArray(a)) return 'Array ' + JSON.stringify(a, null, 2);
//                 const tag = Object.prototype.toString.call(a).slice(8, -1);
//                 const name = tag === 'Object' ? (a.constructor?.name || 'Object') : tag;
//                 try { return name + ' ' + JSON.stringify(a, null, 2); }
//                 catch { return name + ' ' + String(a); }
//               })
//               .join(' ')}`,
//           ],
//           [
//             `${uuid}: padding: 2px 8px; border-radius: 4px 0 0 4px; background-color: ${log.type === 'log' ? '#2a612c' : log.type === 'warn' ? '#915700' : '#82231d'}; color: #fff; font-weight: bold;`,
//             ...(opts.includeTimeStamp
//               ? [`${uuid}: padding: 2px 8px; background-color: #061725; color: #4794e6; font-weight: bold; border-radius: 0 4px 4px 0;`]
//               : [`${uuid}: `]),
//             `${uuid}: padding: 2px 8px; border-radius: 0 4px 4px 0; background-color: #000; color: #e0e0e0;`,
//           ],
//         ];
//       }).flat(10).sort((a) => a.startsWith(uuid) ? 1 : -1).divide().map((a, i) => !i ? a.join('\n') : a.map(b => b.replace(uuid + ': ', ''))).flat(10)
//     );
//   };
//   toConsole() {
//     return [...this.all].forEach(item => console[item.type](...item.message));
//   };
//   /**
//    * @returns { { type: 'log' | 'warn' | 'error' | 'debug'; message: any[]; timestamp: Date }[] }
//    */
//   get all() { return [...this.logs, ...this.warnings, ...this.errors, ...this.debugs] }
//   get size() { return this.all.length }
// };
/**
 * @typedef {Object} KeyLevel
 * @property {{
 *  name: string; value: any | Null;
 *  descriptor: { enumerable: boolean; configurable: boolean; writable: boolean }
 * }[]} keys                       - All own keys at this level
 * @property {string[]} prototype  - The prototype chain entry (or empty)
 */
class KeyInspector {
  /**
   * @param {Object} obj - The object to inspect
   * @param {Object} [options]
   * @param {boolean} [options.includeSymbols=false] - Include Symbol keys
   * @param {boolean} [options.stringifySymbols=true]  - Convert Symbols to strings
   */
  constructor(obj, options = {}) {
    this.obj = obj;
    this.options = { includeSymbols: false, stringifySymbols: true, ...options };
  }

  /**
   * Get ALL keys from the object and its prototype chain.
   * @returns {KeyLevel[]}
   */
  inspect() {
    const levels = [];
    let current = this.obj;

    while (current !== null) {
      const keys = this.#getKeys(current);
      const proto = Object.getPrototypeOf(current);
      levels.push({ keys: o.createArray('KeyInspectorKeys', keys), prototype: proto ? [this.#getName(proto)] : [] });
      current = proto;
    }

    return o.createArray('KeyInspectorArray', levels);
  }

  /**
   * @private
   */
  #getKeys(obj) {
    let keys = Reflect.ownKeys(obj);

    if (!this.options.includeSymbols) {
      keys = keys.filter(k => typeof k === 'string');
    } else if (this.options.stringifySymbols) {
      keys = keys.map(k => (typeof k === 'symbol' ? k.toString() : k));
    }
    keys = keys.map(k => {
      let prop = Object.getOwnPropertyDescriptor(obj, k);
      let stringProp = {};
      stringProp.toString = () =>
        `${prop.enumerable ? 'e' : '-'}${prop.configurable ? 'c' : '-'}${prop.writable ? 'w' : '-'}`;
      stringProp.valueOf = () =>
        `${prop.enumerable ? 'e' : '-'}${prop.configurable ? 'c' : '-'}${prop.writable ? 'w' : '-'}`;

      return Object.setPrototypeOf({
        name: k, value: prop.value ?? new Null, descriptor: {
          enumerable: prop.enumerable ?? false,
          configurable: prop.configurable ?? false,
          writable: prop.writable ?? false,
          string: `${prop.enumerable ? 'e' : '-'}${prop.configurable ? 'c' : '-'}${prop.writable ? 'w' : '-'}`,
        }
      }, stringProp);
    });

    return keys;
  }

  /**
   * @private
   */
  #getName(obj) {
    if (obj === null) return '<null>';
    // 1) Symbol.toStringTag-aware tag (built-ins, custom tags) via Object.prototype.toString
    const tag = toString.call(obj).slice(8, -1);
    if (tag && tag !== 'Object') return tag;
    // 2) Fallback to constructor (covers mathjs classes, which set no @@toStringTag)
    const ctor = obj.constructor;
    if (ctor && ctor.name) return `${ctor.name}.prototype`;
    // 3) Nothing found
    return 'Unknown';
  }

  /**
   * Flatten all keys into a single array.
   * @returns {string[]}
   */
  allKeys() { return this.inspect().flatMap(level => level.keys); }

  /**
   * Check if a key exists anywhere in the chain.
   * @param {string} key
   * @returns {boolean}
   */
  has(key) { return this.allKeys().includes(key); }

  /**
   * Pretty-print the result.
   * @returns {string}
   */
  toString() {
    return this.inspect()
      .map((level, i) => {
        const indent = '  '.repeat(i + 1);
        const proto = level.prototype.length ? level.prototype[0] : 'null';
        const keys = level.keys.length
          ? level.keys
              .map(
                (l, j) =>
                  `${String(l.name)} (${(typeof l.value).slice(0, 3)} | ${l.descriptor})${(j + 1) % 3 === 0 ? ',\n' + indent : ', '}`
              )
              .join('')
          : '(none)';
        return `${indent.slice(2)}${proto}\n${indent}${keys}`;
      })
      .join('\n');
  }
}
// NOT TODO
// class ContextMenu {
//   constructor() {
//     let menu = $('.context-menu');
//     this.element = menu;
//   }
//   /**
//    * @param {...ContextMenuItem} items
//    */
//   append(...items) {
//     this.element.append(...items.map(item => item.element));
//   }
// }
// class ContextMenuItem {
//   /**
//    * @param {{ label: string; shortcut?: Shortcut[]; enabled?: boolean; }} options
//    */
//   constructor(options) {
//     if (arguments.length === 0) throw new TypeError(`Failed to construct 'ContextMenuItem': 1 argument required, but only 0 present.`);
//     this.label = options.label;
//     this.shortcut = options.shortcut;

//     { label ??= '', shortcut ??= [''] }

//     let element = $n('button');
//     this.element = element;
//     element.className = 'item btn-transparent';
//     let items = {
//       label: $n('span'), shortcut: $n('div'),
//     };

//     items.label.className = 'text';
//     items.label.textContent = options.label;
//   }
// }

try {
  let dialog = $n('dialog');
  uc.updates.onShowUpdateDialog((data, respond) => {
    dialog.id = 'update-menu';
    dialog.innerHTML =
      '<span class="header">Update available</span>'+
      `<span class="text">Version ${String(data.version).toSafeHTML()} is available to download.</span>`+
      '<span class="buttons">'+
        '<button class="btn-normal restart"><i class="mdi mdi-download"></i> Update</button>'+
        '<button class="btn-neutral cancel" command="close" commandfor="update-menu"><i class="mdi mdi-close"></i> Cancel</button>'+
      '</span>';
    $body.append(dialog);
    dialog.$('.restart').addEventListener('click', () => {
      respond('update');
      dialog.$('.text').textContent = 'Updating\u2026. The app is restarting after the download.';
      dialog.$('.buttons').remove();
      dialog.append(
        Object.assign($n('div'), {
          className: 'input',
          innerHTML:
            '<label class="percentage" for="update-progress">0%</label>'+
            '<div class="progress" id="update-progress" style="--value: 0"><span class="value">0%</span></progress>'+
            '<span class="bytes-per-second">&ndash; B/s</span>',
        })
      );
    });
    dialog.$('.cancel').addEventListener('click', () => {
      respond('later');
      dialog.remove();
    });

    dialog.showModal();
  });
  /**
   * @typedef {({
   *  total: number;
   *  delta?: number;
   *  transferred: number;
   *  percent: number;
   *  bytesPerSecond: number;
   * })} Progress
   */
  uc.updates.onDownloadProgress((/** @type {Progress} */ data) => {
    let input = dialog.$('.input');
    [input.$('.percentage'), input.$('.value')].forEach(el => el.textContent = data.percent.toFixed(1).concat('%'));
    input.$('.bytes-per-second').textContent = o.formatUnit(data.bytesPerSecond, 'B/s');
    input.$('.progress').style.setProperty('--value', data.percent / 100);
  });
  uc.updates.onDownloadComplete(() => {
    dialog.innerHTML =
      '<span class="header">Update download complete</span>'+
      `<span class="text">Update download is complete, the app is restarting after <span class="time">5.0s</span>.</span>`;
    let after5s = performance.now() + 5000;
    setInterval(() => {
      dialog.$('.time').textContent = ((after5s - performance.now()) / 1000).toFixed(1);
    }, 200);
  });
} catch {}

let removeLoading = () => {
  document.querySelector('main > .loading')?.remove?.();
  o.syncTheme();
  o.syncTitle();
  o.syncContrast();
  console.log(`DOM loading completed in %c${performance.now().toFixed(4).padStart(10)}%cms`, codeStyle, '');
};
if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', () => {
    removeLoading();
  }, { once: true });
} else {
  removeLoading();
}
if (!location.pathname.includes('index.html') && location.hash === '#embed') {
  let _close = close;
  window.close = () => {
    window.parent.postMessage({ type: 'close-iframe', id: navigation.currentEntry.key }, '*');
    _close();
  };
} else if (location.pathname.includes('index.html')) {
  window.addEventListener('message', event => {
    if (event.data?.type === 'close-iframe') {
      // Find the iframe that sent the message
      const iframeWindow = [...document.querySelectorAll('iframe')].find(
        f => f.contentWindow === event.source && f.contentWindow.navigation.currentEntry.key === event.data?.id
      )?.parentElement;
      if (iframeWindow) iframeWindow.remove();
    }
  });
}

console.debug('Finished %cmodule.js%c', codeStyle, '');
export {
  codeStyle, storage, message,
  $body, $main, $, $$, $n, lastCursorNode,
  colors, settings, N, o, menu,
  CompressedStorage, Compressor,
  Toast, KeyInspector, Settings, SettingsEvent
}
