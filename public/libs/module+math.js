/**
 * Required Notice: Copyright Ⓒ 2026 PhantomusBiscuit (https://phantomusbiscuit.github.io/ultimate-calculator)
 */

import { $n, o, $main, $, storage, settings, $body, N, $$, Toast, codeStyle, menu } from './module.js';

import { create, all, docs } from './math+esm.js';
(function() {
  window.math = create(all);
  window.math.docs = docs;
  Object.defineProperty(math, Symbol.toStringTag, {
    value: 'MathJSInstance',
    enumerable: false,
    configurable: false,
  });
  Object.defineProperty(window, 'math', {
    configurable: false
  });
  console.debug(
    '%cmath%c library is imported at %c%s%cs', codeStyle, '',
    codeStyle, (performance.now() / 1000).toFixed(4).padStart(10), ''
  );
})();
const { renderToString } = await import('./katex+esm.js');

console.debug('Starting %cmodule+math.js%c', codeStyle, '');
try {
  math.import({
    ln: math.log,
    Sigma: math.typed('Sum', {
      'any, number | BigNumber, number | BigNumber, SymbolNode | string': (x, start, end, t) => {
        x = x.toString();
        t = t.toString();
        let a = math.parse('0').value;
        let type = math.config().number.toLowerCase();
        for (let i = start; i < end; i++) {
          a = math.add(a, math.evaluate(x, { [t]: math.bignumber(i) }));
        };
        return a
      }
    }),
    get Sum() { return this.Sigma },
    trunc: math.typed('trunc', {
      'any': n => math.chain(n).abs().floor().multiply(math.sign(n)).done()
    }),
    timestamp: math.typed('timestamp', {
      '': () => Date.now()
    }),
    now: math.typed('now', {
      '': () => new Date
    }),
    timeToDate: math.typed('timetodate', {
      number: n => new Date(n),
      BigNumber: n => new Date(n - 0),
      bigint: n => new Date(Number(n)),
    }),
    noUnit: math.typed('nounit', {
      Unit: x => x.toNumeric()
    }),
    // nerdamer,
    cis: math.typed('cis', {
      'number | BigNumber | Complex': theta => {
        let cos = math.cos(theta);
        let sin = math.sin(theta);
        return math.add(cos, math.multiply(math.i, sin));
      },
    }),
    fourthRoot: math.typed('fourthRoot', {
      'number | BigNumber | Complex': function(n) {
        return math.nthRoot(n, 4);
      }
    }),
    intDiv: math.typed('intDiv', {
      'number | BigNumber, number | BigNumber': function(a, b) {
        return math.trunc(math.divide(a, b));
      }
    }),
    unicode: math.typed('unicode', {
      '...any': function(...n) {
        return String.fromCodePoint(...n[0].map(Number));
      }
    }),
    codePoint: math.typed('codepoint', {
      'string': function(str) {
        return Array.from(str).map(a => a.codePointAt(0));
      }
    }),
    pol: math.typed('pol', {
      'number | BigNumber, number | BigNumber': function(x, y) {
        const r = math.sqrt(math.add(math.pow(x, 2), math.pow(y, 2)));
        const θ = math.atan2(y, x);
        return { r, θ };
      }
    }),
    rec: math.typed('rec', {
      'number | BigNumber, number | BigNumber': function(r, theta) {
        return {
          x: math.multiply(r, math.cos(theta)),
          y: math.multiply(r, math.sin(theta))
        };
      }
    }),
    sqrt: math.typed('sqrt', {
      'number | BigNumber | Complex, number | BigNumber': function(n, m) {
        return math.nthRoot(n, m ?? 2);
      },
    })
  });
  // #region - Adding `mu` (µ) support
  let p = math.Unit.PREFIXES;
  p.CUBIC.μ = p.CUBIC.u; p.CUBIC.μ.name = 'μ';
  p.SHORT.μ = p.SHORT.u; p.SHORT.μ.name = 'μ';
  p.SHORTLONG.μ = p.SHORTLONG.u; p.SHORTLONG.μ.name = 'μ';
  p.SQUARED.μ = p.SQUARED.u; p.SQUARED.μ.name = 'μ';

  p.CUBIC.µ = p.CUBIC.u; p.CUBIC.µ.name = 'µ';
  p.SHORT.µ = p.SHORT.u; p.SHORT.µ.name = 'µ';
  p.SHORTLONG.µ = p.SHORTLONG.u; p.SHORTLONG.µ.name = 'µ';
  p.SQUARED.µ = p.SQUARED.u; p.SQUARED.µ.name = 'µ';
  // #endregion
  math.Unit.isValidAlpha = e => /^[\p{L}_$]$/u.test(e) && !/[×÷+\-=<>^*/!@#%&|~`?]/.test(e);
  math.createUnit({
    turn: { definition: '360deg', prefixes: 'long', aliases: ['tr', 'trn', 'trs', 'trns'] },
    gon: { definition: '1grad', prefixes: 'short' },
    Ω: { definition: 'ohm' },
    px: { definition: '0.026458333333333333 cm', aliases: ['pixel', 'pixels'], prefixes: 'short' },
    point: { definition: '0.03527777777777777 cm', aliases: ['points', 'pts'], prefixes: 'none' },
    pica: { definition: '0.42333333333333333 cm', aliases: ['picas', 'pcs'], prefixes: 'none' },
    Q: { definition: '0.25 mm', aliases: ['quartermm', 'qtmm', 'quartermillimeter'], prefixes: 'none' },
    permille: { definition: '0.001', aliases: ['ppk'] },
    pertenk: { definition: '0.0001', aliases: ['pp10k', 'per10k', 'pptenk', 'ppmyriad', 'permyriad'] },
    permillion: { definition: '0.000001', aliases: ['ppm', 'permilo'] },
    perbillion: { definition: '0.000000001', aliases: ['ppb', 'perbil'] },
    pertrillion: { definition: '0.000000000001', aliases: ['ppt', 'pertril'] },
  });
} catch (e) { console.warn('Failed to import functions/units:\n', e); }
var fullUnicodeMap = {
  // ─── Roots ───
  '√': 'sqrt', '∛': 'cbrt', '∜': 'fourthRoot',

  // ─── Greek Letters ───
  // α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta',
  // ε: 'epsilon', ζ: 'zeta', η: 'eta', θ: 'theta',
  // ι: 'iota', κ: 'kappa', λ: 'lambda', μ: 'mu',
  // ν: 'nu', ξ: 'xi', ο: 'omicron', π: 'pi',
  // ρ: 'rho', σ: 'sigma', τ: 'tau', υ: 'upsilon',
  // φ: 'phi', χ: 'chi', ψ: 'psi', ω: 'omega',
  // Α: 'Alpha', Β: 'Beta', Γ: 'Gamma', Δ: 'Delta',
  // Ε: 'Epsilon', Ζ: 'Zeta', Η: 'Eta', Θ: 'Theta',
  // Ι: 'Iota', Κ: 'Kappa', Λ: 'Lambda', Μ: 'Mu',
  // Ν: 'Nu', Ξ: 'Xi', Ο: 'Omicron', Π: 'Pi',
  // Ρ: 'Rho', Σ: 'Sigma', Τ: 'Tau', Υ: 'Upsilon',
  // Φ: 'Phi', Χ: 'Chi', Ψ: 'Psi', Ω: 'Omega',
  // µ: 'mu',

  // ─── Superscripts ───
  '⁰': '^0', '¹': '^1', '²': '^2', '³': '^3',
  '⁴': '^4', '⁵': '^5', '⁶': '^6', '⁷': '^7',
  '⁸': '^8', '⁹': '^9', '⁻': '^-', '⁺': '^+',

  // ─── Subscripts ───
  '₀': '_0', '₁': '_1', '₂': '_2', '₃': '_3',
  '₄': '_4', '₅': '_5', '₆': '_6', '₇': '_7',
  '₈': '_8', '₉': '_9',

  // ─── Fractions ───
  '½': '1/2', '⅓': '1/3', '⅔': '2/3', '¼': '1/4',
  '¾': '3/4', '⅕': '1/5', '⅖': '2/5', '⅗': '3/5',
  '⅘': '4/5', '⅙': '1/6', '⅚': '5/6', '⅛': '1/8',
  '⅜': '3/8', '⅝': '5/8', '⅞': '7/8',

  // ─── Operators ───
  '×': '*', '⋅': '*', '·': '*', '÷': '/',
  '⁄': '/', '−': '-', '–': '-', '—': '-',
  '≠': '!=', '≤': '<=', '≥': '>=', '≈': '~=',
  '∞': 'Infinity', '∠': 'cis ',

  // ─── Others ───
  '→': ' to ',
  '←': '<-',
  '↔': '<->',
  '∂': 'derivative',
  '∫': 'integral',
  '∑': 'Sum',
  '∏': 'Product',
  '⊥': 'perp',
  '∥': 'parallel',
  '∘': 'circle',
  '•': 'dot',
  '◦': 'smallcircle',
  '‰': 'ppk', '‱': 'pp10k',
};
var /** @type {HTMLDialogElement} */ resultTypesDialog = $('#result-types-dialog');
let /** @type {math.Parser} */ parser = null;
try {
  parser = math.parser();
  parser.set('ans', 0);
  parser.set('mem', 0);
} catch (e) { console.warn('Failed to initialize parser:\n', e); }
const m = Object.setPrototypeOf({
  /**
   * @param {string | any} text
   * @param {FormatOptions} debug
   *
   * @typedef {{
   *  formatSymbols: boolean;
   *  notation: 'auto' | 'fixed' | 'exponential' | 'engineering' | 'hex' | 'bin' | 'oct';
   *  debug: boolean;
   * }} FormatOptions
   * @returns {string}
   */
  format: function(text, debug) {
    debug ??= false;
    let localConsole = { log: () => {} };
    if (debug === true || debug.debug === true) localConsole = console;
    let parsedText = text;
    function formatNumber(str, interval = 3) {
      str = String(str);

      // Matches: optional sign, integer, optional decimal, optional exponent
      // Lookbehinds/lookaheads ensure it's a standalone number, not part of a word.
      const numberRegex = /(?<![\w.])([-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)(?![\w.])/g;

      return str.replace(numberRegex, (match) => {
        try {
          return _formatNumber(match, interval);
        } catch (e) {
          return match; // Fallback to original if formatting fails
        }
      });
    }
    function _formatNumber(n, interval = 3) {
      n = String(n);
      const sign = n.startsWith('-') ? '-' : (n.startsWith('+') ? '+' : '');
      if (sign) n = n.slice(1);

      const eIndex = n.search(/[eE]/);
      let exponent = '';
      if (eIndex !== -1) {
        exponent = n.slice(eIndex);
        n = n.slice(0, eIndex);
      }

      const dotIndex = n.indexOf('.');
      let intPart = dotIndex === -1 ? n : n.slice(0, dotIndex);
      let fracPart = dotIndex === -1 ? '' : n.slice(dotIndex + 1);

      let formattedInt = '';
      if (intPart) {
        const chunks = intPart.match(new RegExp(`\\d{1,${interval}}(?=(\\d{${interval}})*$)`, 'g'));
        formattedInt = chunks ? chunks.join(settings.get('math.thousandsSeparator')) : intPart;
      }
      let formattedFrac = '';
      if (fracPart) {
        const chunks = fracPart.match(new RegExp(`\\d{1,${interval}}`, 'g'));
        formattedFrac = chunks ? chunks.join(settings.get('math.thousandthsSeparator')) : fracPart;
      }
      return sign + formattedInt + (dotIndex !== -1 ? '.' : '') + formattedFrac + exponent;
    }

    // let parsedText = {};
    // if (typeof text !== 'string') parsedText = text;
    // else parsedText = math.parse(String(text).replaceAll('...', '___three_dots___ '));
    const constants = {
      greek: {
        Alpha: 'Α', Beta: 'Β', Gamma: 'Γ',
        Delta: 'Δ', Epsilon: 'Ε', Zeta: 'Ζ',
        Eta: 'Η', Theta: 'Θ', Iota: 'Ι',
        Kappa: 'Κ', Lambda: 'Λ', Mu: 'Μ',
        Nu: 'Ν', Xi: 'Ξ', Omicron: 'Ο',
        Pi: 'Π', Rho: 'Ρ', Sigma: 'Σ',
        Tau: 'Τ', Upsilon: 'Υ', Phi: 'Φ',
        Chi: 'Χ', Psi: 'Ψ', Omega: 'Ω',
        alpha: 'α', beta: 'β', gamma: 'γ',
        delta: 'δ', epsilon: 'ε', zeta: 'ζ',
        eta: 'η', theta: 'θ', iota: 'ι',
        kappa: 'κ', lambda: 'λ', mu: 'μ',
        nu: 'ν', xi: 'ξ', omicron: 'ο',
        pi: 'π', rho: 'ρ', sigma: 'σ',
        tau: 'τ', upsilon: 'υ', phi: 'φ',
        chi: 'χ', psi: 'ψ', omega: 'ω',
      },
      LN2: 'LN2',
      LN10: 'LN10',
      LOG2E: 'LOG2E',
      LOG10E: 'LOG10E',
      SQRT2: 'SQRT2',
      SQRT1_2: `SQRT1/2`,
      Infinity: '∞',
      NaN: 'NaN',
      null: 'null',
      undefined: 'undefined',

      ___three_dots___: '…',
    };
    /**
     * @param {math.MathNode} arg
     * @param {string} type
     * @returns {string}
     */
    function check(arg, ...args) {
      let type = (arg?.type ?? typeof arg).replace(/\d/gi, '').toLowerCase();
      const is = function(...types) {
        return types.some(a => arg?.['is'.concat(a)] && Object.getPrototypeOf(arg) === math[a].prototype);
      };
      const nativeIs = function(...types) {
        return types.some(type => {
          if (arg === undefined) return type === 'undefined';
          if (arg === null) return type === 'null';
          if (typeof arg !== 'object' && typeof arg !== 'function')
            return typeof arg === type;
          let targetConstructor;
          try { targetConstructor = globalThis[type]; }
          catch (e) { return false; }
          if (typeof targetConstructor === 'function')
            return arg instanceof targetConstructor;
          return arg.constructor?.name === type;
        });
      };
      localConsole.log('(ƒ) check', 'type', type);
      if (is('FunctionNode')) return checkFunctionNode(arg, ...args);
      if (is('OperatorNode')) return checkOperatorNode(arg, ...args);
      if (is('BigNumber', 'Complex', 'ConstantNode') || nativeIs('boolean', 'bigint', 'string', 'number'))
        return checkConstantNode(arg, ...args);
      if (is('SymbolNode')) return checkSymbolNode(arg, ...args);
      if (is('ParenthesisNode')) return `<calc-op>(</calc-op>${check(arg.content, ...args)}<calc-op>)</calc-op>`;
      if (is('AssignmentNode')) return checkAssignmentNode(arg, ...args);
      if (is('FunctionAssignmentNode')) return checkFunctionAssignmentNode(arg, ...args);
      if (nativeIs('Array')) return checkArray(arg, ...args);
      if (is('ArrayNode')) return checkArrayNode(arg, ...args);
      if (is('Matrix', 'DenseMatrix', 'SparseMatrix')) return checkMatrix(arg, ...args);
      if (is('RangeNode')) return checkRangeNode(arg, ...args);
      if (is('ConditionalNode')) return checkConditionalNode(arg, ...args);
      if (is('Fraction')) return checkFraction(arg, ...args);
      if (is('Unit')) return checkUnit(arg, ...args);
      if (is('ObjectNode')) return checkObjectNode(arg, ...args);
      if (is('Index')) return checkArray(arg.toArray());
      if (is('AccessorNode')) return checkAccessorNode(arg, ...args);
      if (is('IndexNode')) return checkIndexNode(arg, ...args);
      if (is('ResultSet'))
        return [1, 0].includes(arg.entries.length) ? check(arg.entries[0], ...args) : checkArray(arg.entries, ...args);
      if (is('Help')) return checkHelp(arg, ...args);
      if (is('BlockNode')) return checkBlockNode(arg, ...args);

      if (nativeIs('Date')) return checkDate(arg, ...args);
      if (nativeIs('Function')) return checkFunction(arg, ...args);
      if (nativeIs('Object')) return checkObject(arg, ...args);
      if (arg === null) return '<calc-null></calc-null>';
      if (arg === undefined) return '<calc-undef></calc-undef>';
      else
        return `<calc-i><calc-obj>${math.typeOf(arg).replace(/\d/gi, '').toSafeHTML()}</calc-obj></calc-i><calc-op>{</calc-op>${checkConstantNode(arg)}<calc-op>}</calc-op>`;
    }
    /**
     * @param {math.FunctionNode} arg
     * @returns {string}
     */
    function checkFunctionNode(arg) {
      let el = $n('calc-func');
      el.innerHTML =
        `<span class="func-name">${check(arg.fn)}</span><calc-op>(</calc-op>`+
        arg.args
          .map((a, i) => {
            localConsole.log(`(ƒ) functionNode #${i}`, 'type', a.type);
            return check(a);
          })
          .join('<calc-sep>,</calc-sep>') +
        '<calc-op>)</calc-op>';
      return el.outerHTML;
    }
    /**
     * @param {math.OperatorNode} arg
     * @returns {string}
     */
    function checkOperatorNode(arg) {
      localConsole.log('(ƒ) operatorNode', 'arg', arg);
      if (arg.args.length === 1) {
        const op = arg.op || arg.fn || '-';
        const child = check(arg.args[0]);
        let result = `<calc-op unary>${op === '*' ? '×' : op}</calc-op>`;
        if (['+','-','~','not'].includes(op)) result += child;
        else result = [child, result].join('');
        return result;
      }
      if (arg.args.length === 2) {
        const left = check(arg.args[0]);
        const op = arg.op || arg.fn || '?';
        const right = check(arg.args[1]);
        return op === '/'
          ? `<calc-div div-type="divide"><calc>${left}</calc><hr><calc>${right}</calc></calc-div>`
          : op === '^'
            ? `<calc-pow><calc>${left}</calc><calc>${right}</calc></calc-pow>`
            : // : arg.args[1]?.args?.[1]?.name === 'i' || arg.args[1]?.args?.[0]?.name === 'i'
              // : math.complex(arg.toString().replace(/\s/g,'')).im !== 0
              // ? `<calc-op>(</calc-op>${
              //   checkConstantNode(math.complex(arg.toString().replace(/\s/g,'')).re)
              // }<calc-sep>,</calc-sep>${
              //   checkConstantNode(math.complex(arg.toString().replace(/\s/g,'')).im)
              // }<calc-op>)</calc-op>`
              `${left}${op === '*' ? (arg.implicit ? '' : '<calc-op>×</calc-op>') : `<calc-op>${op}</calc-op>`}${right}`;
      }
      // if (arg.args.length > 2) {
      //   const op = arg.op || arg.fn || '+';
      //   return arg.args
      //     .map(a => check(a, a.type))
      //     .join(`<calc-op>${op === '*' ? '×' : op}</calc-op>`);
      // }

      return `<calc-error error-level="parse"><span>Unknown operator: ${arg}<span></calc-error>`;
    }
    /**
     * @param {(
     *  math.ConstantNode<bigint | number | math.BigNumber | math.Complex | string | boolean> |
     *  bigint | number | math.BigNumber | math.Complex | string | boolean
     * )} arg
     * @returns {string}
     */
    function checkConstantNode(arg) {
      localConsole.log('(ƒ) constantNode', 'arg', arg);
      const value = String(arg?.value ?? arg);
      const argType = ((arg?.value ?? arg).type ?? (
        typeof arg?.value === 'undefined' ? typeof arg : typeof arg?.value
      )).toLowerCase();
      // Only notations mathjs understands are accepted; anything else is 'auto'.
      // The settings fallback only applies when the caller passes an options
      // object, matching the previous `debug.notation ??= settings…` behaviour
      // (`debug` is usually `false`/`true`, where that assignment was a no-op).
      const requestedNotation = debug && typeof debug === 'object'
        ? (debug.notation ?? settings?.get?.('math.notation'))
        : undefined;
      const notation = ['auto', 'fixed', 'exponential', 'engineering', 'bin', 'oct', 'hex'].includes(requestedNotation)
        ? requestedNotation
        : 'auto';
      const radixBase = { bin: 2, oct: 8, hex: 16 }[notation];
      const isRadix = radixBase !== undefined;
      const expSettings = { upperExp: 10, lowerExp: -9 };
      localConsole.log('(ƒ) constantNode', 'argValueType', argType, 'notation', notation);

      /** `mantissa × 10^exponent`, e.g. `7.4735 × 10^4`; `× 10^0` is dropped. */
      function replacedText(mantissa, exponent) {
        const power = exponent - 0;
        if (!power) return mantissa;
        const pow = `<calc-pow><calc><calc-num num-type="number">10</calc-num></calc><calc><calc-num num-type="number">${formatNumber(power)}</calc-num></calc></calc-pow>`;
        return mantissa - 0 === 1 ? pow : `${mantissa}<calc-op>×</calc-op>${pow}`;
      }

      if (['number', 'bignumber', 'bigint'].includes(argType)) {
        const bignum = math.bignumber(value);
        const absTolReached = bignum.dp() > math.config().precision;

        let text;
        const maxSignificantDigits = settings?.get?.('math.maxSignificantDigits') ?? 512;
        if (['fixed', 'bin', 'oct', 'hex'].includes(notation) && bignum.isFinite()
          && Math.abs(bignum.e) >= maxSignificantDigits) {
          // Very long values are split into `mantissa × base^exponent`. The
          // magnitude is used together with `floor` (it is non-negative, so this
          // equals truncation): a negative input would otherwise take log(-n)
          // and produce a Complex/garbage result.
          const base = math.bignumber(radixBase ?? 10);
          const [fraction, exponent] = math.evaluate('[b^(log(n, b) % 1), floor(log(n, b))]', {
            n: bignum.abs(),
            b: base,
          }).toArray();
          const mantissa = isRadix
            ? String(math.format(fraction, { notation }))
            : formatNumber(math.format(fraction, { notation }), 3);
          const head = math.equal(fraction, 1) ? '' : `${mantissa}<calc-op>×</calc-op>`;
          text = `${bignum.isNegative() ? '-' : ''}${head}`
            + `<calc-pow><calc>${base}</calc><calc>${math.format(exponent, { notation: 'fixed' })}</calc></calc-pow>`;
        } else {
          text = String(math.format(absTolReached ? (arg?.value ?? arg) : bignum, {
            notation,
            ...expSettings,
          }));
          if (isRadix) {
            // Radix digits are not decimal: `0x123ef` is a single number whose `e`
            // is a digit, and decimal separators must never be inserted into it.
          } else {
            // Split the exponent *before* formatting, so separators only ever
            // touch the mantissa (`1.5e+10`, not `1.5e +10`).
            const exponentMatch = /^(.*?)[eE]([+-]?\d+)$/.exec(text);
            text = exponentMatch
              ? replacedText(formatNumber(exponentMatch[1], 3), exponentMatch[2])
              : formatNumber(text, 3);
          }
        }
        return `<calc-num${absTolReached ? ` title="${value.toSafeHTML()}"` : ''} num-type="${argType}">${text}</calc-num>`;
      } else if (['string'].includes(argType)) {
        function escapeInvisibleChars(str) {
          return [...str].map(char => {
            if (/[\p{C}]/gu.test(char)) {
              const code = char.codePointAt(0);
              switch (code) {
                case 8: case 9: case 10: case 12: case 13: case 92: {
                  const hex = code.toString(16).toUpperCase();
                  return `<unicode cp="${code}" prefix="x"><span>${hex.padStart(2, 0)}</span></unicode>`;
                }
                default:
                  return `<unicode cp="${code}"><span>${
                    code < 0x10000 ?
                    Math.trunc(code / 0x100).toString(16).padStart(2, 0).toUpperCase() :
                    Math.trunc(code / 0x1000).toString(16).padStart(3, 0).toUpperCase()
                  }</span><span>${
                    code < 0x10000 ?
                    (code % 0x100).toString(16).padStart(2, 0).toUpperCase() :
                    (code % 0x1000).toString(16).padStart(3, 0).toUpperCase()
                  }</span></unicode>`;
              }
            } else return char.toSafeHTML();
          }).join('');
        }
        return `<calc-str${
          Array.from(value).length > 100 ? ` underline oncontextmenu="event.preventDefault();${
            `o.contextMenu(event.target,[{label:'Show expanded string',click:async()=>{let res=await storage.compressor.compressText(${JSON.stringify(JSON.stringify(arg))});uc.openNewWindow('./function-preview.html?function='+encodeURIComponent(res))}}])`.toSafeHTML()
          }"` : ''
        }>${escapeInvisibleChars(Array.from(value).slice(0, 100).join('')).concat(Array.from(value).length > 100 ? '\u2026' : '')}</calc-str>`;
      }
      else if (['boolean'].includes(argType)) return `<calc-cond>${value.toSafeHTML()}</calc-cond>`;
      else if (['complex'].includes(argType)) {
        if (settings.get('math.complexMode') === 'rectangular')
          return check(math.parse(arg.toString()));
        let polar = arg.toPolar();
        return `${check(new math.ConstantNode(polar.r))}<calc-op>∠</calc-op>${check(new math.ConstantNode(polar.phi))}`;
      } else if (['fraction'].includes(argType)) return check(arg.value);
      else return check(arg.value);
    }
    /**
     * @param {math.Unit} arg
     * @returns {string}
     */
    function checkUnit(arg) {
      arg.skipAutomaticSimplification = true;
      let value = check(math.parse(math.string(arg.toNumeric() ?? '')));
      let unit = check(math.parse(arg.formatUnits()));
      return `${value === '<calc-undef></calc-undef>' ? '' : value} ${unit}`.trim();
    }
    /**
     * @param {math.SymbolNode} arg
     * @returns {string}
     */
    function checkSymbolNode(arg) {
      localConsole.log('(ƒ) symbolNode', 'arg', arg);
      return `<calc-i>${
        debug?.formatSymbols === true
          ? ((arg.name ?? '').replaceAll(
              new RegExp(`(?<![a-zA-Z0-9])(${Object.keys(constants.greek).join('|')})(?![a-zA-Z0-9])`, 'g'),
              a => constants.greek[a]
            ))
          : (constants[arg.name] ?? arg.name?.toSafeHTML?.())
      }</calc-i>`;
    }
    /**
     * @param {math.AssignmentNode} arg
     */
    function checkAssignmentNode(arg) {
      return `${check(arg.object)}<calc-op>=</calc-op>${check(arg.value)}`;
      // return `${check(arg.value)}<calc-op>→</calc-op>${check(arg.object)}`;
    }
    /**
     * @param {math.FunctionAssignmentNode} arg
     * @returns {string}
     */
    function checkFunctionAssignmentNode(arg) {
      return `${check(new math.SymbolNode(arg.name))}<calc-op>(</calc-op>${arg.params
        .map(a => new math.SymbolNode(a))
        .join('<calc-sep>,</calc-sep>')}<calc-op>)</calc-op><calc-op>=</calc-op>${check(arg.expr)}`;
    }
    /**
     * @param {math.ArrayNode} arg
     * @returns {string}
     */
    function checkArrayNode(arg) {
      if (arg.items.toString().length > 100)
        return `<calc-op>[</calc-op><span underline oncontextmenu="event.preventDefault();${
          `o.contextMenu(event.target,[{label:\'Show expanded array node\',click:async()=>{let res=await storage.compressor.compressText(${JSON.stringify(JSON.stringify(arg))});uc.openNewWindow(\'./show-array.html?array=\'+encodeURIComponent(res))}}])`.toSafeHTML()
        }">…</span>${arg.items.length}<calc-op>]</calc-op>`;
      return `<calc-op>[</calc-op>${arg.items.map(subarg => check(subarg)).join('<calc-sep>,</calc-sep>')}<calc-op>]</calc-op>`;
    }
    /**
     * @param {math.MathNode[]} arg
     * @returns {string}
     */
    function checkArray(arg) {
      if (arg.join(', ').length + 2 > 100)
        return `<calc-op>[</calc-op><span underline oncontextmenu="${`
          o.contextMenu(event.target, [
            {
              label: 'Show expanded array',
              click: async () => {
                let res = await storage.compressor.compressText(${JSON.stringify(JSON.stringify(arg))});
                uc.openNewWindow('./show-array.html?array=' + encodeURIComponent(res));
              }
            }
          ]);
        `.toSafeHTML()}">…</span>${arg.length}<calc-op>]</calc-op>`;
      return `<calc-op>[</calc-op>${arg.map(subarg => check(subarg)).join('<calc-sep>,</calc-sep>')}<calc-op>]</calc-op>`;
    }
    /**
     * @param {math.RangeNode} arg
     * @returns {string}
     */
    function checkRangeNode(arg) {
      // if (debug?.raw)
      return `${check(arg.start)}<calc-op>:</calc-op>${arg.step ? `${check(arg.step)}<calc-op>:</calc-op>` : ''}${check(arg.end ?? 1)}`;
      // return `<calc-op>{</calc-op>${check(arg.start)}<calc-op>:</calc-op>${check(arg.end)}<calc-op>@</calc-op>${check(arg.step ?? 1)}<calc-op>}</calc-op>`;
    }
    /**
     * @param {math.Matrix} arg
     * @returns {string}
     */
    function checkMatrix(arg) {
      if (arg.toString().length > 100)
        return `<calc-op>[</calc-op><span underline oncontextmenu="event.preventDefault();${
          `o.contextMenu(event.target,[{label:\'Show expanded matrix\',click:async()=>{let res=await storage.compressor.compressText(${JSON.stringify(JSON.stringify(arg))});uc.openNewWindow(\'./show-array.html?array=\'+encodeURIComponent(res))}}])`.toSafeHTML()
        }">…</span>${arg.size().join('×')}<calc-op>]</calc-op>`;
      return `<calc-op>[</calc-op>${arg
        .toArray()
        .map(subarg => check(subarg))
        .join('<calc-sep>,</calc-sep>')}<calc-op>]</calc-op>`;
    }
    /**
     * @param {{ s: -1n | 1n; n: bigint; d: bigint } | math.Fraction} arg
     */
    function checkFraction(arg) {
      return `<calc-div div-type="fraction"><calc><calc-num num-type="number">${(
        arg.n * arg.s).toSafeHTML()}</calc-num></calc><hr><calc><calc-num num-type="number">${
          arg.d.toSafeHTML()}</calc-num></calc></calc-div>`;
    }
    /**
     * @param {Date} arg
     * @returns {string}
     */
    function checkDate(arg) {
      let arr = arg.toString().split(/\s\(|\)/).filter(Boolean);
      if (arr[1])
        return `<calc-date><span class="date">${arr[0]}</span><i class="tz">${arr[1]}</i></calc-date>`;
      return `<calc-date><span class="date">${arr[0]}</span></calc-date>`;
    }
    /**
     * @param {math.IndexNode} arg
     * @param {boolean} optionalChaining
     * @returns {string}
     */
    function checkIndexNode(arg, optionalChaining) {
      return arg.dotNotation
        ? `<calc-op>${
          optionalChaining ? '?.' : '.'
        }</calc-op>${check(new math.SymbolNode(arg.dimensions[0].value))}`
        : `<calc-op>${
          optionalChaining ? '?.[' : '['
        }</calc-op>${check(arg.dimensions[0])}<calc-op>]</calc-op>`;
    }
    /**
     * @param {math.AccessorNode} arg
     * @returns {string}
     */
    function checkAccessorNode(arg) {
      return `${check(arg.object)}${checkIndexNode(arg.index, arg.optionalChaining)}`;
    }
    /**
     * @param {math.Help} arg
     * @returns {string}
     */
    function checkHelp(arg) {
      return `<calc-help><span underline oncontextmenu="event.preventDefault();${
        `o.contextMenu(event.target,[{label:\'Show help\',click:()=>{uc.openNewWindow(\'./help.html?function=\'+encodeURIComponent(${JSON.stringify(arg.doc.name)}))}}])`.toSafeHTML()
      }">${arg.doc.name}</span></calc-help>`;
    }
    /**
     * @param {Function} arg
     * @returns {string}
     */
    function checkFunction(arg) {
      return `<calc-f>${
        arg.toString().startsWith('async') ? '<i class="mdi mdi-sync-off" title="async"></i>' : ''
      }<i class="mdi mdi-function"></i> ${
        arg.name.toSafeHTML() == '' ? '<calc-undef></calc-undef>' : arg.name.toSafeHTML()
      }</calc-f>`;
    }
    /**
     * @param {math.ConditionalNode} arg
     */
    function checkConditionalNode(arg) {
      return `<calc-op>&lt;</calc-op><calc-obj>if</calc-obj>&nbsp;${
        check(arg.condition)
      }&nbsp;<calc-obj>do</calc-obj>&nbsp;${
        check(arg.trueExpr)
      }&nbsp;<calc-obj>else</calc-obj>&nbsp;${
        check(arg.falseExpr)
      }<calc-op>&gt;</calc-op>`;
    }
    /**
     * @param {math.ObjectNode} arg
     * @returns {string}
     */
    function checkObjectNode(arg) {
      let finalText = '<calc-op>{</calc-op>';
      try {
        Object.entries(arg.properties).forEach(([property, value], index, { length }) => {
          finalText += `<calc-i>${property.toSafeHTML()}</calc-i><calc-sep>:</calc-sep>${check(value)}${
            length - index !== 1 ? '<calc-sep>,</calc-sep>' : ''
          }`;
        });
      } catch (error) {
        if (error instanceof RangeError && error.message === 'Maximum call stack size exceeded')
          finalText += `<calc-obj><i class="mdi mdi-alert-circle"></i></calc-obj>`
      }
      finalText += '<calc-op>}</calc-op>';
      return finalText;
    }
    /**
     * @param {Object<string, any>} arg
     * @returns {string}
     */
    function checkObject(arg) {
      let finalText = '<calc-op>{</calc-op>';
      try {
        Object.entries(arg).forEach(([property, value], index, { length }) => {
          finalText += `<calc-i>${property.toSafeHTML()}</calc-i><calc-sep>:</calc-sep>${check(value)}${
            length - index !== 1 ? '<calc-sep>,</calc-sep>' : ''
          }`;
        });
      } catch (error) {
        if (error instanceof RangeError && error.message === 'Maximum call stack size exceeded')
          finalText += `<calc-obj><i class="mdi mdi-alert-circle"></i></calc-obj>`
      }
      finalText += '<calc-op>}</calc-op>';
      return finalText;
    }
    /**
     * @param {math.BlockNode} arg
     * @returns {string}
     */
    function checkBlockNode(arg) {
      let final = '';
      arg.blocks.forEach((node, i) => {
        if (!node.visible) return;
        final += check(node.node) + (i === arg.blocks.length - 1 ? '' : '<calc-op>;&nbsp;</calc-op>');
      });
      return final;
    }
    const result = check(parsedText) + (parsedText?.comment ? `<calc-comment>${(parsedText?.comment ?? '').slice(1).trimStart().toSafeHTML()}</calc-comment>` : '');
    return `<calc>${result}</calc>`;
  },
  normalizeMathExpression: function(input = '') {
    let result = input;
    const multiCharMap = {
      eˣ: 'e^x',
      'e²': 'e^2',
      'e³': 'e^3',
      '×10ˣ': '*10^',
      '×10²': '*10^2',
      '×10³': '*10^3',
      ħ: 'hbar',
      ε: 'epsilon',
      ₑ: '_e',
      ₚ: '_p',
      ₘ: '_m',
      ₙ: '_n',
      ᵤ: '_u',
    };
    for (const [key, value] of [...Object.entries(multiCharMap), ...Object.entries(fullUnicodeMap)]) {
      result = result.replaceAll(key, value);
    }
    result = result.replace(/cis[\s]([^\s]*)/gi, 'cis($1)');

    return result;
  },
  hasForbiddenConfigCall: function(input) {
    try {
      if (input.type === 'FunctionNode') {
        const funcName = input.fn.name || input.fn.toString();
        if (funcName === 'config') throw new Error('Access to config() is disabled in expressions');
      }
      input.forEach(child => m.hasForbiddenConfigCall(child));
    } catch (/** @type {Error} */ e) {
      if (e.message.includes('Access to config()')) return true;
      else throw e;
    }
    return false;
  },
  toggleResultTypesDialog: async function() {
    if (resultTypesDialog.open) {
      resultTypesDialog.close();
      return;
    }
    let output = $n('div');
    output.style.display = 'grid';
    output.style.gridTemplateColumns = 'auto 1fr';
    output.style.gridTemplateRows = 'auto';
    output.style.gap = '4px 8px';
    const value = calcDisplay.content[2];
    const safe = (fn, fallback = '&mdash;') => { try { return fn(); } catch { return fallback; } };
    /**
     * Sign-aware 0x/0o/0b cell: strips the radix prefix, groups the digits in
     * blocks of 16, and escapes the digits only (so <br>/<sub> survive).
     * Non-prefixed output (Infinity, 3/4, booleans, …) falls back to plain text.
     */
    const baseCell = notation => safe(() => {
      const prefix = { hex: '0x', oct: '0o', bin: '0b' }[notation];
      const text = m.format(value, { notation });
      const sign = text.startsWith('-') ? '-' : '';
      const body = sign ? text.slice(1) : text;
      if (!body.startsWith(prefix)) return text;
      const digits = body.slice(prefix.length);
      const grouped = (digits.match(/.{1,16}(?=(.{16})*$)/g) ?? [digits])
        .join('<br>');
      const base = notation === 'hex' ? 16 : notation === 'oct' ? 8 : 2;
      console.log({prefix, text, sign, body, digits, grouped, base});

      return `${sign}${grouped}`;
    });

    let infos = [
      ['Hex', baseCell('hex')],
      ['Bin', baseCell('bin')],
      ['Oct', baseCell('oct')],
      ['Exponential', safe(() => m.format(value, { notation: 'exponential' }))],
      ['Engineering', safe(() => m.format(value, { notation: 'engineering' }))],
      ['Simplified', safe(() => m.format(math.parse(math.format(math.simplifyConstant(calcDisplay.content[1]), { fraction: 'ratio' }))))],
      ['Prime factorisation', safe(() => {
        let orig = math.config();
        try {
          math.config({ number: 'number' });

          const counts = new Map();
          for (const f of m.factorize(
            BigInt(
              math.evaluate(calcDisplay.content[2])?.toFixed?.() ?? math.evaluate(calcDisplay.content[2])?.toString?.()
            )
          )) counts.set(f, (counts.get(f) ?? 0n) + 1n);
          const result = [];
          for (const [base, count] of counts) result.push(count > 1n ? [base, count] : base);
          const res = result.map(a => !a[0] ? a.toString() : a.join('^')).join('*');

          let text = m.format(math.parse(res));
          return text;
        } catch {
          return m.format(null);
        } finally {
          math.config(orig);
        }
      })],
      ['DMS', safe((function() {
        let res = math.evaluate(calcDisplay.content[1]);
        return `${
          m.format(math.chain(res).bignumber().trunc().done())
        }<calc-op>°</calc-op>${
          math.chain(res).multiply(60).bignumber().trunc().mod(60).done()
        }<calc-op>′</calc-op>${
          math.chain(res).multiply(3600).bignumber().mod(60).done().toFixed(5)
        }<calc-op>″</calc-op>`
      }))]
    ];
    infos = infos
      .map((item, i) => {
        const promotable = i < 5; // Hex / Bin / Oct / Exponential / Engineering map to a notation
        return `<span class="dim small item">${item[0].toSafeHTML()}</span>`
          + `<span class="notation-opt${promotable ? ' promotable' : ''}"${promotable ? ` data-notation="${item[0].toLowerCase()}"` : ''}>${item[1]}</span>`;
      })
      .join('');
    output.innerHTML = infos;

    resultTypesDialog.innerHTML =
      '<div class="header">' +
        '<span>Additional results</span>' +
        '<button class="btn-neutral" commandfor="result-types-dialog" command="close"><i class="mdi mdi-close"></i></button>' +
      '</div>' +
      '<div class="text">' +
      output.outerHTML +
      '</div>';
    const currentNotation = calcDisplay.notation;
    resultTypesDialog.querySelectorAll('.notation-opt[data-notation]').forEach(el => {
      el.classList.toggle('active', el.dataset.notation === currentNotation);
      el.title = 'Show the result in this notation';
      el.onclick = () => calcDisplay.setNotation(el.dataset.notation);
    });
    resultTypesDialog.showModal();
  },
  simplifySqrt: function(value, { tolerance = 1e-10, maxK = 1000, maxM = 1000, maxN = 1000 } = {}) {
    const sign = value < 0 ? -1 : 1;
    const abs = Math.abs(value);
    const target = abs * abs;

    const sqrtN = new Float64Array(maxN + 1);
    for (let n = 1; n <= maxN; n++) sqrtN[n] = Math.sqrt(n);

    for (let m = 1; m <= maxM; m++) {
      const m2 = m * m;
      for (let n = 1; n <= maxN; n++) {
        const root = Math.round(sqrtN[n]);
        if (root * root === n) continue;

        const kIdeal = Math.sqrt((target * m2) / n);
        for (const k of [Math.floor(kIdeal), Math.ceil(kIdeal)]) {
          if (k < 1 || k > maxK) continue;
          const approx = (k * sqrtN[n]) / m;
          if (Math.abs(approx - abs) < tolerance) {
            return Object.setPrototypeOf({
              k: sign * k,
              n, m, value: sign * approx,
              error: Math.abs(approx - abs),
            }, {
              toString() {
                if (n === 0) return '0';
                if (n === 1) return m === 1 ? `${k}` : `${k}/${m}`;
                const num = k === 1 ? `sqrt(${n})` : k === -1 ? `-sqrt(${n})` : `${k}*sqrt(${n})`;
                return m === 1 ? num : `(${num})/${m}`;
              },
              [Symbol.toStringTag]: 'MixedFraction'
            });
          }
        }
      }
    }
    return null;
  },
  simplifyPi: function(value) {
    let result = 1;
    if ((value / Math.PI) - math.fraction(value / Math.PI) === 0) {
      result = math.fraction(value / Math.PI);
      return Object.setPrototypeOf({
        n: result.n * result.s,
        m: result.d,
        pi: Math.PI,
      }, {
        toString() { return `${result.n * result.s}/${result.d} pi` },
        toDecimal() { return `${result.n * result.s / result.d} pi` },
        valueOf() { return result.n * result.s / result.d * Math.PI },
        [Symbol.toStringTag]: 'MixedFraction'
      });
    }
    return value;
  },
  isPrime: function(n) {
    n = BigInt(n);
    if (n < 2n) return false;
    for (const p of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]) {
      if (n === p) return true;
      if (n % p === 0n) return false;
    }
    let d = n - 1n, r = 0n;
    while (d % 2n === 0n) { d /= 2n; r++; }
    const witnesses = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
    outer: for (const a of witnesses) {
      let x = m.modPow(a, d, n);
      if (x === 1n || x === n - 1n) continue;
      for (let i = 1n; i < r; i++) {
        x = (x * x) % n;
        if (x === n - 1n) continue outer;
      }
      return false;
    }
    return true;
  },
  modPow: function(base, exp, mod) {
    let result = 1n; base %= mod;
    while (exp > 0n) {
      if (exp & 1n) result = (result * base) % mod;
      base = (base * base) % mod;
      exp >>= 1n;
    }
    return result;
  },
  pollardRho: function(n) {
    if (n % 2n === 0n) return 2n;
    let x = 2n, y = 2n, d = 1n, c = 1n;
    const f = (v) => (v * v + c) % n;
    while (d === 1n) {
      x = f(x);
      y = f(f(y));
      d = m.gcd(m.abs(x - y), n);
      if (d === n) { c++; x = 2n; y = 2n; d = 1n; }
    }
    return d;
  },

  gcd: function(a, b) { while (b) [a, b] = [b, a % b]; return a; },
  abs: function(x) { return x < 0n ? -x : x; },
  mod: function(x, y) { return (x % y) + (x > 0 ? 0 : y * -Math.sign(x)); },

  // Full factorization
  factorize: function(n) {
    if (n === 1n) return [];
    if (m.isPrime(n)) return [n];
    const d = m.pollardRho(n);
    return [...m.factorize(d), ...m.factorize(n / d)].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  },
  copyOutput: function(type = 'normal') {
    const text =
      type === 'katex'
        ? math.parse(calcDisplay.content[1]).toTex()
        : type === 'mathml'
          ? renderToString(math.parse(calcDisplay.content[1]).toTex(), { output: 'mathml' })
          : calcDisplay.content[1];
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        new Toast('Result copied successfully.', 'success');
      }).catch(error => {
        new Toast('An error has occured while copying result.\n' + error, 'error');
      });
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999999px';
      textarea.style.top = '-9999999px';

      document.body.appendChild(textarea);

      try {
        textarea.focus();
        textarea.select();
        const success = document.execCommand('copy');
        if (!success)
          new Toast('An error has occured while copying result.\nCannot copy text to clipboard', 'error');
        else
          new Toast('Result copied successfully.', 'success');
      } catch (error) {
        new Toast('An error has occured while copying result.\n' + error, 'error');
      } finally {
        document.body.removeChild(textarea);
      }
    }
  },
  formatNumber: function(input) {
    const thousands = settings.get('math.thousandsSeparator') ?? '\'';
    const thousandths = settings.get('math.thousandthsSeparator') ?? ' ';
    let str = String(input).trim();

    let sign = '';
    if (str[0] === '-' || str[0] === '+') { sign = str[0]; str = str.slice(1); }

    let exponent = '';
    const eIndex = str.search(/[eE]/);
    if (eIndex !== -1) { exponent = str.slice(eIndex); str = str.slice(0, eIndex); }

    const dotIndex = str.indexOf('.');
    let intPart, fracPart;
    if (dotIndex === -1) { intPart = str; fracPart = ''; }
    else { intPart = str.slice(0, dotIndex); fracPart = str.slice(dotIndex + 1); }

    intPart = intPart.replace(/^0+(?=\d)/, '') || '0';
    let groupedInt = '';
    const intLen = intPart.length;
    for (let i = 0; i < intLen; i++) {
      if (i > 0 && (intLen - i) % 3 === 0) groupedInt += thousands;
      groupedInt += intPart[i];
    }

    let groupedFrac = '';
    for (let i = 0; i < fracPart.length; i++) {
      if (i > 0 && i % 3 === 0) groupedFrac += thousandths;
      groupedFrac += fracPart[i];
    }

    let out = sign + groupedInt;
    if (dotIndex !== -1) { out += '.'; if (groupedFrac) out += groupedFrac; }
    out += exponent;
    return out;
  },
  get physicalConstants() {
    try {
      math
      return [
        ['c_0', math['speedOfLight'], 'speedOfLight'],
        ['_h', math['planckConstant'], 'planckConstant'],
        ['h_bar', math['reducedPlanckConstant'], 'reducedPlanckConstant'],
        ['G', math['gravitationConstant'], 'gravitationConstant'],
        ['e_charge', math['elementaryCharge'], 'elementaryCharge'],
        ['epsilon_0', math['electricConstant'], 'electricConstant'],
        ['mu_0', math['magneticConstant'], 'magneticConstant'],
        ['k_e', math['coulomb'], 'coulomb'],
        ['Z_0', math['vacuumImpedance'], 'vacuumImpedance'],
        ['m_e', math['electronMass'], 'electronMass'],
        ['m_p', math['protonMass'], 'protonMass'],
        ['m_n', math['neutronMass'], 'neutronMass'],
        ['m_d', math['deuteronMass'], 'deuteronMass'],
        ['m_u', math['atomicMass'], 'atomicMass'],
        ['M', math['molarMass'], 'molarMass'],
        ['M12C', math['molarMassC12'], 'molarMassC12'],
        ['k', math['boltzmann'], 'boltzmann'],
        ['R', math['gasConstant'], 'gasConstant'],
        ['n_0', math['loschmidt'], 'loschmidt'],
        ['sigma', math['stefanBoltzmann'], 'stefanBoltzmann'],
        ['_b', math['wienDisplacement'], 'wienDisplacement'],
        ['V_m', math['molarVolume'], 'molarVolume'],
        ['c_1', math['firstRadiation'], 'firstRadiation'],
        ['c_2', math['secondRadiation'], 'secondRadiation'],
        ['mu_B', math['bohrMagneton'], 'bohrMagneton'],
        ['Phi_0', math['magneticFluxQuantum'], 'magneticFluxQuantum'],
        ['G_0', math['conductanceQuantum'], 'conductanceQuantum'],
        // ['G_0inv', math['inverseConductanceQuantum'], 'inverseConductanceQuantum'],
        ['R_K', math['klitzing'], 'klitzing'],
        ['a_0', math['bohrRadius'], 'bohrRadius'],
        ['r_e', math['classicalElectronRadius'], 'classicalElectronRadius'],
        // ['Frd', math['faraday'], 'faraday'],
        // ['G_F', math['fermiCoupling'], 'fermiCoupling'],
        ['mu_N', math['nuclearMagneton'], 'nuclearMagneton'],
        ['E_h', math['hartreeEnergy'], 'hartreeEnergy'],
        ['Ry', math['rydberg'], 'rydberg'],
        ['q_P', math['planckCharge'], 'planckCharge'],
        ['l_P', math['planckLength'], 'planckLength'],
        ['m_P', math['planckMass'], 'planckMass'],
        ['t_P', math['planckTime'], 'planckTime'],
        ['T_P', math['planckTemperature'], 'planckTemperature'],
        // ['qoC', math['quantumOfCirculation'], 'quantumOfCirculation'],
        ['alpha', math['fineStructure'], 'fineStructure'],
        ['N_A', math['avogadro'], 'avogadro'],
        ['sigma_T', math['thomsonCrossSection'], 'thomsonCrossSection'],
        ['Å', math.unit('angstrom'), 'angstrom'],
      ]
    } catch (e) {
      console.warn('Failed to import short physical constants:\n', e);
      return [];
    }
  },
}, null);
Object.defineProperty(m, Symbol.toStringTag, { value: 'UltimateCalculatorMath', configurable: false, writable: false, enumerable: false });

try {
  for (const [name, value, originalName] of m.physicalConstants) {
    math.docs[name] = {
      description: `Alias of ${originalName}`,
      examples: [originalName],
    };
  }
} catch (e) {
  console.warn("Failed to import short physical constants' documentation:\n", e);
}


class GridDisplay {
  constructor(width = 24, height = 4, options = { append: false }) {
    width = width ?? 24;
    height = height ?? 4;
    options = options ?? { append: false };

    const display = $n('div');
    display.className = 'display';
    display.id = o.generateUID();
    display.style.gridTemplateColumns = `repeat(${width}, 1ch)`;
    display.style.gridTemplateRows = `repeat(${height}, 1lh)`;

    this.display = display;
    this.width = width; this.height = height;
    this.content = o.createArray('GridDisplayContent',
      Array.from({ length: height }, () =>
        Array.from({ length: width }, () => {
          return o.createObject('GDCItem', { value: '', style: new DisplayStyle() });
        })
      )
    );
    Object.defineProperties(this, {
      content: { enumerable: false, configurable: false },
      display: { enumerable: false, configurable: false },
    });
    if (options?.append) $main.appendChild(display);
  }

  /**
   * Adds a character to the display at the specified coordinates.
   * @param {string} char
   * @param {number} x
   * @param {number} y
   */
  addChar(char, x = 0, y = 0, style = new DisplayStyle) {
    char = char ?? String(char);
    x = x ?? 0; y = y ?? 0; style = style ?? new DisplayStyle;
    if (x >= -this.width && x < this.width && y >= -this.height && y < this.height) {
      this.content[
        (y + this.height) % this.height
      ][
        (x + this.width) % this.width
      ] = o.createObject('DCItem', { value: char[0], style: new DisplayStyle(style) });
    }
    if (char.length > 1)
      console.warn(`Text "${char}" is not a single character. Only the first character will be displayed.`);
    this.#updateDisplay();
  }
  /**
   * Adds text to the display at the specified coordinates with alignment.
   * @param {string} text
   * @param {number} x
   * @param {number} y
   * @param {'left' | 'right'} align
   */
  addText(text, x = 0, y = 0, align = 'left', style = new DisplayStyle) {
    text = text ?? String(text);
    x = x ?? 0; y = y ?? 0; align = align ?? 'left';
    style = style ?? new DisplayStyle;
    if (align === 'right') [...text].toReversed().forEach((c, i) => this.addChar(c, x - i, y));
    else [...text].forEach((c, i) => this.addChar(c, x + i, y));

    if (!['right', 'left'].includes(align))
      console.warn(`Alignment "${align}" is not a valid option. Defaulting to "left".`);
    this.#updateDisplay();
  }
  toString() { return this.textContent }
  /** @private */
  #updateDisplay() {
    this.display.innerHTML = this.content
      .map(row =>
        row.map(char =>
          `<char${!!char.style?.cssText ? ' style="' + char.style.cssText?.toSafeHTML() + '"' : ''}>${char.value?.toSafeHTML()}</char>`
        ).join('')
      ).join('');
  }
  clear() {
    this.content = Array.from({ length: this.height }, () =>
      Array.from({ length: this.width }, () => {
        return { value: '', style: new DisplayStyle() };
      })
    );
    this.#updateDisplay();
  }
  get textContent() {
    return this.content
      .map(row =>
        row.map(char => (char.value === '' ? ' ' : char.value)).join('')
      )
      .join('\n');
  }
}
/* Notations cycled by the top-bar chip, in cycle order. */
const NOTATIONS = ['auto', 'fixed', 'exponential', 'engineering', 'bin', 'oct', 'hex'];
const NOTATION_LABELS = Object.setPrototypeOf({
  auto: 'AUTO',
  fixed: 'FIX',
  exponential: 'SCI',
  engineering: 'ENG',
  bin: 'BIN',
  oct: 'OCT',
  hex: 'HEX',
}, null);
class CalcDisplay {
  constructor(width, height, options = { append: false }, screens = o.createArray('CalcDisplayScreens', [])) {
    width = String(width ?? 'revert-layer');
    height = String(height ?? 'revert-layer');
    screens = screens ?? o.createArray('CalcDisplayScreens', []);

    const display = $n('div');
    display.className = 'calc-display';
    display.id = o.generateUID();
    display.style.width = width;
    display.style.height = height;

    screens = screens.map(screen => {
      const el = $n('calc-screen');
      // let height = display.scrollHeight;
      // console.log(height-22);
      // el.style.height = `${height - 22}px`;
      el.setAttribute('screen', screen);
      return el;
    });

    // calculator display screen
    const calculatorTopBar = $n('calc-top-bar');
    calculatorTopBar.innerHTML =
      '<calc-icon title="Shift" class="mdi mdi-alpha-s-box shift-indicator indicator inactive"></calc-icon>' +
      '<calc-icon title="Alpha" class="mdi mdi-alpha-a-box alpha-indicator indicator inactive"></calc-icon>' +
      // '<br>'+
      // '<calc-icon title="Number: Number" class="mdi big mdi-light mdi-alpha-n number-number-indicator"></calc-icon>'+
      // '<calc-icon title="Number: BigNumber" class="mdi big mdi-light mdi-alpha-b number-bignum-indicator"></calc-icon>'+
      // '<calc-icon title="Number: BigInt" class="mdi big mdi-light mdi-alpha-i number-bigint-indicator"></calc-icon>'+
      // '<calc-icon title="Number: Fraction" class="mdi big mdi-light mdi-alpha-f number-fraction-indicator"></calc-icon>'+
      '<span class="mode-indicator center wide" style="margin:auto;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);">CALCULATOR</span>' +
      '<span class="wide"></span>' +
      '<button class="notation-indicator btn-transparent" title="Result notation (Ctrl+Alt+B)" onclick="calcDisplay.setNotation()">AUTO</button>' +
      '<calc-icon title="Warning" class="mdi mdi-alert warning-indicator indicator inactive"></calc-icon>';
    // '<calc-icon title="Radians" class="mdi mdi-alpha-r-circle"></calc-icon>';

    display.setAttribute('current-screen', screens[0]?.getAttribute('screen'));
    display.append(calculatorTopBar, ...screens);

    this.width = width;
    this.height = height;
    this.display = display;
    this.content = o.createArray('CalcDisplayContent', ['', '', new math.ConstantNode(undefined)]);
    this.screens = o.createArray('CalcDisplayScreens', screens);
    Object.defineProperties(this, {
      content: { enumerable: false, configurable: false },
      display: { enumerable: false, configurable: false },
      screens: { enumerable: false, configurable: false },
    });
    if (options?.append) $main.appendChild(display);

    try {
      this.showScreen(screens[0]?.getAttribute('screen'));
    } catch (e) {
      console.warn('Screen #0 is not found.', e.toString());
    }
  }

  addInputText(text) {
    this.display
      .$('calc-input')
      .setAttribute('data-content', (this.display.$('calc-input').dataset.content ?? '') + text);
    this.#updateInputText();
  }
  setInputText(text) {
    this.display.$('calc-input').setAttribute('data-content', String(text));
    this.#updateInputText();
  }
  setResultText(text) {
    this.display
      .$('calc-res')
      .setAttribute(
        'data-content',
        math.format(text, { notation: this.resultSettings.notation, precision: this.resultSettings.precision })
      );
    this.content[2] = text;
    this.#updateResultText();
  }
  /**
   * @param {math.FormatOptions} options
   * @param {{
   *  saveToHistory: boolean; number: 'number' | 'fraction' | 'hex' | 'dec' | 'bin' | 'oct' | 'exponential';
   *  precision: number; parse: boolean;
   * }} varOptions
   */
  evaluate(options, varOptions = { saveToHistory: true, number: 'number', precision: this.resultSettings.precision, parse: false }) {
    this.resultSettings.number = varOptions.number;
    this.resultSettings.precision = varOptions.precision;
    let res;
    try {
      let parsedExpr = math.parse(m.normalizeMathExpression(this.content[0]));

      if (m.hasForbiddenConfigCall(parsedExpr))
        throw new SyntaxError(`Access to config() is disabled in expressions`);
      if (varOptions?.parse) {
        $('calc-res').setAttribute('output-mode', 'parsed');
        this.setResultText(parsedExpr);
        return;
      }
    } catch (e) {
      $('calc-res').setAttribute('output-mode', 'errored');
      this.screen('calculator').$('calc-res').innerHTML = `<calc-error error-level="parse" title="${
        e.message.toSafeHTML()
      }"><span>${
        e.message.toSafeHTML()
      }</span></calc-error>`;
      return;
    }

    try {
      $('calc-res').setAttribute('output-mode', 'evaluated');
      if (varOptions?.saveToHistory === true) {
        res = parser.evaluate(m.normalizeMathExpression(this.content[0]));
      } else {
        res = math.evaluate(m.normalizeMathExpression(this.content[0]), new Map(parser.scope));
      }
    } catch (e) {
      if (e.message.includes('Undefined symbol')) {
        $('calc-res').setAttribute('output-mode', 'simplified');
        try {
          res = math.parse(math.simplify(m.normalizeMathExpression(this.content[0])).toString());
        } catch (e) {
          $('calc-res').setAttribute('output-mode', 'errored');
          this.screen('calculator').$('calc-res').innerHTML = `<calc-error error-level="simplification" title="${
            e.message.toSafeHTML()
          }"><span>${
            e.message.toSafeHTML()
          }</span></calc-error>`;
          return;
        }
      } else {
        $('calc-res').setAttribute('output-mode', 'errored');
        console.error(`Evaluation error: ${e.message}`);
        this.screen('calculator').$('calc-res').innerHTML = `<calc-error error-level="evaluation" title="${
          e.message.toSafeHTML()
        }"><span>${
          e.message.toSafeHTML()
        }</span></calc-error>`;
        return;
      }
    }
    // Flag results that a plain double can no longer represent exactly. Only
    // scalars are considered: BigNumbers are exact, MathNodes are symbolic, and
    // Complex/Unit/Matrix/ResultSet all coerce to NaN. The range is capped at
    // 1e21 because from there on JS switches to exponential notation, where the
    // missing digits are already obvious. The indicator is always rewritten
    // (never left over from a previous evaluation).
    let numeric;
    try { numeric = Number(res); } catch { numeric = NaN; }
    const magnitude = Math.abs(numeric);
    const inexact = magnitude > Number.MAX_SAFE_INTEGER
      && magnitude < 1e21
      && math.config().number === 'number'
      && !math.isBigNumber(res)
      && !math.isBigInt(res)
      && !math.isNode(res);
    const warning = this.display.$('.warning-indicator');
    warning.classList.toggle('inactive', !inexact);
    warning.title = inexact ? 'Warning: The result might not be accurate.' : 'Warning';
    this.setResultText(
      // math.parse(
        // math.format(
          varOptions?.parse ? res :
          (
            varOptions.number === 'fraction' ?
              math.simplifyConstant(math.parse(m.normalizeMathExpression(this.content[1])))
            : res
          )
            /* , {
            ...(options ?? {}),
            notation: 'fixed',
            precision: varOptions.precision ?? this.resultSettings.precision ?? math.config().precision,
            number: varOptions.number?.replaceAll('fraction', math.config().number) ?? math.config().number
          } */
        // )
      // )
    );
    this.resultSettings.number = varOptions.number ?? 'number';
    if (varOptions?.saveToHistory) {
      console.debug('stored to history');
      parser.set('ans', res);
      return (async () => {
        return await storage.set(
          'history',
          ((await storage.get('history') ?? []).concat([
            { input: this.content[0], output: this.content[2], timestamp: Date.now() },
          ])).slice(-settings.get('history.maxEntries'))
        );
      })();
    }
  }
  /**
   * @param {boolean} state
   */
  shift(state = !this.modifierKeyStates.shift) {
    this.modifierKeyStates.shift = state;
    const indicator = this.display.$('.shift-indicator');
    if (!state) indicator.classList.add('inactive');
    else indicator.classList.remove('inactive');
    $body.setAttribute('shift', state);
  }
  /**
   * @param {boolean} state
   */
  alpha(state = !this.modifierKeyStates.alpha) {
    this.modifierKeyStates.alpha = state;
    const indicator = this.display.$('.alpha-indicator');
    if (!state) indicator.classList.add('inactive');
    else indicator.classList.remove('inactive');
    $body.setAttribute('alpha', state);
  }
  /**
   * @param {string} screen
   */
  showScreen(screen) {
    const availableScreens = this.screens.map(a => a.getAttribute('screen'));
    if (!availableScreens.includes(screen))
      throw new TypeError(
        `The screen '${screen}' is not a valid screen. Choose one of ${availableScreens.map(a => `'${a}'`).join(', ')}`
      );

    this.display.setAttribute('current-screen', screen);
    this.screens.forEach(item => item.setAttribute('hidden', ''));
    this.screen(screen).removeAttribute('hidden');
    this.display.$('calc-top-bar .mode-indicator').textContent = screen;
  }
  get currentScreen() {
    return this.screens.find(item => !item.hasAttribute('hidden'))?.getAttribute('screen');
  }
  /** @returns {string} The notation currently in effect for the main result. */
  get notation() {
    return this.#notation();
  }
  screen(screen) {
    return this.screens.find(item => item.getAttribute('screen') === screen);
  }

  modifierKeyStates = o.createObject('CalcDisplayModifierKeys', { shift: false, alpha: false });
  /** @type {{ number: 'number' | 'fraction'; notation: null | 'auto' | 'fixed' | 'exponential' | 'engineering' | 'bin' | 'oct' | 'hex'; precision: number }} */
  resultSettings = o.createObject('CalcResSettings', { number: 'number', notation: null, precision: 64 });
  /** @private */
  #updateInputText() {
    this.content[0] = this.display.$('calc-input').dataset.content;
  }
  /**
   * Cycle or set the main result's notation. `auto` is mathjs' default
   * formatting (current behaviour); the rest map to mathjs' `notation` option.
   * @param {string} [notation] Target notation; omit to cycle to the next one.
   * @returns {string} The notation now in effect.
   */
  setNotation(notation) {
    if (notation === undefined)
      notation = NOTATIONS[(NOTATIONS.indexOf(this.#notation()) + 1) % NOTATIONS.length];
    if (!NOTATIONS.includes(notation)) notation = 'auto';
    this.resultSettings.notation = notation;
    settings?.set?.('math.notation', notation);
    this.#updateResultText();
    return notation;
  }
  /** @private @returns {string} */
  #notation() {
    return this.resultSettings.notation ?? settings?.math?.notation ?? 'auto';
  }
  /** @private */
  #updateResultText() {
    const notation = this.#notation();
    const value = this.content[2];
    let text = m.format(value, { notation: notation ?? 'auto' });

    const chip = this.display.$('.notation-indicator');
    if (chip) {
      chip.textContent = NOTATION_LABELS[notation] ?? String(notation).toUpperCase();
      chip.classList.toggle('active', notation !== 'auto');
    }

    let calcRes = this.display.$('calc-res');
    for (const item of calcRes.$$('calc-error')) item.remove();
    if (!calcRes.$('.result'))
      calcRes.prepend(Object.assign($n('div'), { className: 'result' }));

    let result = calcRes.$('.result');
    result.innerHTML = text;
    calcRes.oncontextmenu = (e) => {
      if (e.target !== calcRes) return;
      e.preventDefault();
      o.contextMenu(e, [
        { label: 'Copy formatted result', click: () => m.copyOutput() },
        { label: 'Copy LaTeX', click: () => m.copyOutput('katex') },
        { label: 'Copy MathML', click: () => m.copyOutput('mathml') },
        { type: 'separator' },
        { label: 'Show parsed expression', click: () =>
          calcDisplay.evaluate({}, {
            parse:
              resultSettings.outputMode === 'parse'
                ? ((resultSettings.outputMode = 'evaluate'), false)
                : ((resultSettings.outputMode = 'parse'), true),
          }), get checked() { return resultSettings.outputMode === 'parse' } },
        { label: 'Show simplified expression', click: () =>
          calcDisplay.evaluate({}, {
            toggleOutputMode: true,
            number:
              calcDisplay.resultSettings.number === 'fraction'
                ? ((resultSettings.outputMode = 'evaluate'), 'number')
                : ((resultSettings.outputMode = 'simplify'), 'fraction'),
          }), get checked() { return resultSettings.outputMode === 'simplify' } },
        { type: 'separator' },
        { label: 'Show other notations', click: () => m.toggleResultTypesDialog() },
      ]);
      console.log([
        { label: 'Copy formatted result', click: () => m.copyOutput() },
        { label: 'Copy LaTeX', click: () => m.copyOutput('katex') },
        { label: 'Copy MathML', click: () => m.copyOutput('mathml') },
        { type: 'separator' },
        { label: 'Show parsed expression', click: () =>
          calcDisplay.evaluate({}, {
            parse:
              resultSettings.outputMode === 'parse'
                ? ((resultSettings.outputMode = 'evaluate'), false)
                : ((resultSettings.outputMode = 'parse'), true),
          }), get checked() { return resultSettings.outputMode === 'parse' } },
        { label: 'Show simplified expression', click: () =>
          calcDisplay.evaluate({}, {
            toggleOutputMode: true,
            number:
              calcDisplay.resultSettings.number === 'fraction'
                ? ((resultSettings.outputMode = 'evaluate'), 'number')
                : ((resultSettings.outputMode = 'simplify'), 'fraction'),
          }), get checked() { return resultSettings.outputMode === 'simplify' } },
        { type: 'separator' },
        { label: 'Show other notations', click: () => m.toggleResultTypesDialog() },
      ]);
    };
    // TODO: fix factorization

    this.content[1] = this.display.$('calc-res').dataset.content;
  }
}
class DisplayStyle {
  constructor(styles) {
    styles = styles ?? {
      backgroundColor: 'revert-layer',
      color: 'revert-layer',
      fontWeight: 'revert-layer',
      fontStyle: 'revert-layer',
    };
    Object.defineProperties(this, (
      Object.fromEntries(Object.entries(styles).map(([key, value]) => {
        return [ key, { value, enumerable: false, configurable: false, writable: true } ]
      }))
    ));

    Object.defineProperty(this, 'cssText', {
      get: () => [
        ['backgroundColor', this.backgroundColor],
        ['color', this.color],
        ['fontWeight', this.fontWeight],
        ['fontStyle', this.fontStyle],
      ].filter(a => a[1] !== 'revert-layer')
        .map(a => a[0].replace(/[A-Z]/g, m => '-' + m.toLowerCase()) + ': ' + a[1] + ';')
        .join(' '),
      set: (text = '') => {
        const i = $n('i'); i.style.cssText = text;
        this.backgroundColor = (e => e === '' ? 'revert-layer' : e)(i.style.backgroundColor);
        this.color = (e => e === '' ? 'revert-layer' : e)(i.style.color);
        this.fontWeight = (e => e === '' ? 'revert-layer' : e)(i.style.fontWeight);
        this.fontStyle = (e => e === '' ? 'revert-layer' : e)(i.style.fontStyle);
        return {
          backgroundColor: i.style.backgroundColor,
          color: i.style.color,
          fontWeight: i.style.fontWeight,
          fontStyle: i.style.fontStyle,
        }
      },
    });

    this.backgroundColor = styles.backgroundColor ?? 'revert-layer';
    this.color = styles.color ?? 'revert-layer';
    this.fontWeight = styles.fontWeight ?? 'revert-layer';
    this.fontStyle = styles.fontStyle ?? 'revert-layer';
    this.cssText = '';
  }
  toString() { return this.cssText }
  toJSON() {
    return {
      backgroundColor: this.backgroundColor,
      color: this.color,
      fontWeight: this.fontWeight,
      fontStyle: this.fontStyle,
      cssText: this.cssText,
    }
  }
}

class ButtonDisplay {
  constructor(options = { append: false }) {
    const display = $n('calc-btns');
    this.content = o.createArray('ButtonDisplayContent', []);
    this.display = display;
    Object.defineProperties(this, {
      content: { configurable: false, enumerable: false },
      display: { configurable: false, enumerable: false },
    });

    if (options?.append) $main.appendChild(display);
  }
  /**
   * @param  {...ButtonGroup} groups
   */
  append(...groups) {
    // console.log('method:', 'groups', groups.map(group => group.group));
    this.display.append(...groups.map(group => { group.group.id = o.generateUID(); return group.group }));
    this.#updateContent();
  }
  /**
   * @param {CalcDisplay} calcDisplay
   * @param {(
   *  (
   *    [ string, string, string, ButtonCallback, ButtonCallback, ButtonCallback, number, string ][]
   *  )[]
   * )[]} array
   */
  async fromArray(calcDisplay, array) {
    this.display.innerHTML = '';
    this.append(
      ...array.map(group => {
        const newGroup = new ButtonGroup();
        newGroup.append(
          ...group.map(row => {
            const newRow = new ButtonRow();
            newRow.append(
              ...row.map(button => {
                let origButton0 = button[0];
                button[0] = button[0] ?? '';
                button[1] = button[1] ?? '';
                button[2] = button[2] ?? '';
                button[3] = button[3];
                button[4] = button[4];
                button[5] = button[5];
                button[6] = button[6] ?? 1;
                button[7] = button[7] ?? 'revert-layer';
                return new Button(origButton0 === null ? null : calcDisplay, ...button);
              })
            );
            return newRow;
          })
        );
        return newGroup;
      })
    );
    return this.content;
  }

  /** @private */
  #updateContent() {
    const children = this.display.children;
    this.content = o.createArray('ButtonDisplayContent', Array.from({ length: this.display.childElementCount })
      .map((_, i) => (
        o.createArray('ButtonGroupContent', Array.from({ length: children.item(i).childElementCount })
          .map((_, j) => (
            o.createArray('ButtonRowContent', Array.from({ length: children.item(i).children.item(j).childElementCount })
              .map((_, k) => children.item(i).children.item(j).children.item(k))
            )
          ))
        )
      ))
    );
    this.display.$$('*:empty:is(.shift-text, .alpha-text)')
      .forEach(item => item.remove());
  }
};
class Button {
  /**
   * @param {CalcDisplay} parent
   * @param {string} text
   * @param {string} shiftText
   * @param {string} alphaText
   * @param {ButtonCallback} onclick
   * @param {ButtonCallback} shiftOnclick
   * @param {ButtonCallback} alphaOnclick
   * @param {number} width
   */
  constructor(parent, text, shiftText = '', alphaText = '', onclick, shiftOnclick, alphaOnclick, width = 1, color = 'revert-layer') {
    const nullish = [null, undefined];
    const canBeSeparator = nullish.includes(arguments[0]) && (arguments[1] === '' || nullish.includes(arguments[1]));
    if (canBeSeparator) {
      this.button = $n('span');
      this.button.style.gridColumn = 'span ' + (arguments[2] ?? 1);
      [this.text, this.shiftText, this.alphaText, this.onclick, this.shiftOnclick, this.alphaOnclick, this.color] =
        Array(7).fill(null);
      return;
    }
    if (arguments.length < 2)
      throw new TypeError(
        `Failed to construct 'Button': 2 argument required, but only ${arguments.length} present.`
      );

    let originalText = text;
    text =
      text === 'SHIFT'
      ? '<i class="mdi-apple-keyboard-shift"></i>'
      : text === 'ALPHA'
      ? '<i class="mdi-apple-keyboard-command"></i>'
      : (text ?? '');
    shiftText ??= '';
    alphaText ??= '';

    onclick ??= (() => N);
    shiftOnclick ??= (() => N);
    alphaOnclick ??= (() => N);
    width ??= 1;
    color ??= 'revert-layer';

    const button = $n('button'); button.className = 'calc-btn';
    button.style.gridColumn = 'span ' + width;
    button.style.setProperty('--v', color);
    button.innerHTML =
      `<span class="regular-text">${text}</span>`+
      `<span class="shift-text">${shiftText}</span>`+
      `<span class="alpha-text">${alphaText}</span>`;
    button.onclick = () => {
      if (parent.modifierKeyStates?.shift) this.shiftOnclick();
      else if (parent.modifierKeyStates?.alpha) this.alphaOnclick();
      else this.onclick();

      if (!['SHIFT', 'ALPHA'].includes(originalText)) {
        parent.shift(false); parent.alpha(false);
      }
    };
    button.oncontextmenu = (e) => {
      e.preventDefault();
      if (button.hasAttribute('previewing')) return;
      let { width: originalWidth, height: originalHeight } = button.getBoundingClientRect();
      let originalText = button.style.cssText;

      button.style.cssText = `${originalText}; flex: 0 !important; transform: translate(-50%, -50%); zoom: 3; transform-origin: center center; position: absolute; top: 50%; left: 50%; width: ${originalWidth + 'px'}; height: ${originalHeight + 'px'}; z-index: 100000;`;
      button.setAttribute('previewing', undefined);
      setTimeout(() => {
        button.style.cssText = originalText;
        button.removeAttribute('previewing');
      }, 3000);
    };
    this.button = button;
    this.text = text;
    this.shiftText = shiftText;
    this.alphaText = alphaText;
    this.onclick = () => { onclick(this, text); };
    this.shiftOnclick = () => { shiftOnclick(this, shiftText); };
    this.alphaOnclick = () => { alphaOnclick(this, alphaText); };
    this.color = color;
    Object.defineProperties(this, {
      onclick: { writable: false, configurable: false, enumerable: false },
      shiftOnclick: { writable: false, configurable: false, enumerable: false },
      alphaOnclick: { writable: false, configurable: false, enumerable: false },
      button: { writable: false, configurable: false, enumerable: false },
    })
  }
};
class ButtonRow {
  constructor() {
    const row = $n('calc-row');
    this.content = o.createArray('ButtonRowContent', []);
    this.row = row;
    Object.defineProperties(this, {
      content: { configurable: false, enumerable: false },
      row: { configurable: false, enumerable: false },
    });
  }
  /**
   * @param {...Button} buttons
   */
  append(...buttons) {
    // console.log('method:', 'buttons', buttons.map(button => button.button));
    this.row.append(...buttons.map(button => { button.button.id = o.generateUID(); return button.button }));
    this.#updateContent();
  }

  /** @private */
  #updateContent() {
    const children = this.row.children;
    this.content = o.createArray('ButtonRowContent', Array.from({ length: this.row.childElementCount })
      .map((_, i) => children.item(i))
    );
    this.row.style.gridTemplateColumns =
      `repeat(${
        Math.sum([...children].map(child => child.style.gridColumn.match(/\d+/g)?.[0] ?? 1))
      }, 1fr)`;
  }
};
class ButtonGroup {
  constructor() {
    const group = $n('calc-group');
    this.content = o.createArray('ButtonGroupContent', []);
    this.group = group;
    Object.defineProperties(this, {
      content: { configurable: false, enumerable: false },
      group: { configurable: false, enumerable: false },
    })
  }
  /**
   * @param {...ButtonRow} rows
   */
  append(...rows) {
    // console.log('method:', 'rows', rows.map(row => row.row));
    this.group.append(...rows.map(row => { row.row.id = o.generateUID(); return row.row ?? 'undefined' }));
    this.#updateContent();
  }

  /** @private */
  #updateContent() {
    const children = this.group.children;
    this.content = o.createArray('ButtonGroupContent', Array.from({ length: this.group.childElementCount })
      .map((_, i) => (
        o.createArray('ButtonRowContent', Array.from({ length: children.item(i).childElementCount })
          .map((_, j) => children.item(i).children.item(j))
        )
      ))
    );
    // this.group.style.gridRow = 'span ' + children.length;
    this.group.style.flex = Math.sum(
      [...children.item(0).children]
        .map(child => child.style.gridColumn.match(/\d+/g)?.[0] ?? 1)
    );
  }
};

function getHelpMenuItems() {
  const grouped = {};
  const scope = math.expression.mathWithTransform;
  for (const key of Object.keys(scope)) {
    const doc = math.docs[key];
    if (!doc) continue;
    const /** @type {string} */ category = doc.category || 'Other';
    const isFunction = typeof scope[key] === 'function';
    const prefix = isFunction ? '(ƒ) ' : '(c) ';
    if (!grouped[category]) grouped[category] = [];
    grouped[category].push({
      label: key, click: () => uc.openNewWindow(`./help.html?function=${encodeURIComponent(key)}`)
    });
  }
  return Object.keys(grouped)
    .sort()
    .map(categoryName => ({
      label: categoryName,
      submenu: grouped[categoryName].sort(
        (a, b) => a.label.localeCompare(b.label)
      ),
    }));
}
try {
  const helpMenuItems = getHelpMenuItems();
  uc.updateHelp(
    helpMenuItems
      .map(a => a.label + ':' + a.submenu.map(a => a.label).join(','))
      .join(';')
  );
  menu.find(a => a.label === 'Help').submenu = helpMenuItems;
} catch (e) { console.warn('Failed to import help:\n', e); }
console.debug('Finised %cmodule+math.js%c', codeStyle, '');

export {
  m, CalcDisplay, ButtonDisplay, Button, ButtonRow, ButtonGroup,
  getHelpMenuItems, parser
};