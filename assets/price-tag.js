// price-tag.js — price + PV line for a product, with a currency picker shared across the site.
// Data comes from pricing-data.js. The chosen currency is remembered per browser.
(function () {
  var KEY = 'shuyi:currency';
  var COMMON = ['USD', 'MYR', 'SGD', 'CNY', 'HKD', 'TWD'];
  // Flag file (assets/flags, flag-icons, MIT) per currency. TWD has none on purpose: it shows a neutral mark.
  var FLAG = { USD: 'us', MYR: 'my', SGD: 'sg', CNY: 'cn', VND: 'vn', HKD: 'hk', IDR: 'id', BND: 'bn', AUD: 'au', KHR: 'kh',
    PHP: 'ph', THB: 'th', MMK: 'mm', CAD: 'ca', EUR: 'eu', KRW: 'kr', GBP: 'gb', NPR: 'np', NZD: 'nz', AED: 'ae', INR: 'in',
    MXN: 'mx', JPY: 'jp', SEK: 'se', XOF: 'ci', BTN: 'bt', BAM: 'ba', ILS: 'il', CHF: 'ch', SAR: 'sa' };
  // The price list's long header names, shortened for display.
  var SHORT = { AED: '阿联酋', BTN: '不丹', XOF: '科特迪瓦' };
  var listeners = [];
  function stored() {
    try {
      var c = localStorage.getItem(KEY);
      if (c && window.CURRENCIES.indexOf(c) >= 0) return c;
    } catch (e) {}
    return 'USD';
  }
  function choose(c) {
    try { localStorage.setItem(KEY, c); } catch (e) {}
    listeners.slice().forEach(function (f) { f(c); });
  }
  function useCurrency() {
    var s = React.useState(stored);
    React.useEffect(function () {
      listeners.push(s[1]);
      return function () { listeners.splice(listeners.indexOf(s[1]), 1); };
    }, []);
    return s[0];
  }
  function num(n) { return n.toLocaleString('en', { maximumFractionDigits: 2 }); }
  var el = React.createElement;
  function flag(c) {
    return FLAG[c]
      ? el('img', { className: 'price-flag', src: 'assets/flags/' + FLAG[c] + '.svg', alt: '', loading: 'lazy' })
      : el('span', { className: 'price-flag is-blank', 'aria-hidden': 'true' });
  }

  function Picker(props) {
    var cur = props.cur, open = React.useState(false), isOpen = open[0], setOpen = open[1];
    var box = React.useRef(null), btn = React.useRef(null);
    React.useEffect(function () {
      if (!isOpen) return;
      function away(e) { if (box.current && !box.current.contains(e.target)) setOpen(false); }
      function esc(e) { if (e.key === 'Escape') { setOpen(false); if (btn.current) btn.current.focus(); } }
      document.addEventListener('pointerdown', away);
      document.addEventListener('keydown', esc);
      var first = box.current && box.current.querySelector('.price-opt.is-on');
      if (first) first.focus({ preventScroll: true });
      return function () { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
    }, [isOpen]);
    var names = window.CURRENCY_NAMES || {};
    function opt(c) {
      return el('button', {
        key: c, type: 'button', className: 'price-opt' + (c === cur ? ' is-on' : ''), 'aria-pressed': c === cur,
        onClick: function () { choose(c); setOpen(false); if (btn.current) btn.current.focus(); }
      }, flag(c), el('span', { className: 'price-opt-t' }, el('span', null, SHORT[c] || names[c] || c), el('b', null, c)));
    }
    var rest = window.CURRENCIES.filter(function (c) { return COMMON.indexOf(c) < 0; });
    return el('div', { className: 'price-pick', ref: box },
      el('button', {
        type: 'button', className: 'price-cur', ref: btn, 'aria-expanded': isOpen, 'aria-haspopup': 'true',
        'aria-label': 'Currency: ' + cur, onClick: function () { setOpen(!isOpen); }
      }, flag(cur), cur, el('svg', { viewBox: '0 0 12 12', width: 10, height: 10, 'aria-hidden': 'true' }, el('path', { d: 'M2 4.5l4 4 4-4', fill: 'none', stroke: 'currentColor', strokeWidth: 1.2 }))),
      isOpen ? el('div', { className: 'price-menu', role: 'group', 'aria-label': 'Currency' },
        el('div', { className: 'price-menu-h' }, '常用 · Common'),
        el('div', { className: 'price-grid' }, COMMON.filter(function (c) { return window.CURRENCIES.indexOf(c) >= 0; }).map(opt)),
        el('div', { className: 'price-menu-h' }, '全部 · All'),
        el('div', { className: 'price-grid' }, rest.map(opt))) : null);
  }

  // compact: product cards (no picker, since cards are links).
  window.PriceTag = function (props) {
    var cur = useCurrency();
    var info = window.PRICING && window.PRICING[props.product.id];
    if (!info) return null;
    var amt = info.price[cur];
    var note = info.note && info.note[cur];
    var priced = Object.keys(info.price).length > 0; // a PV-only piece shows no amount and no picker
    return el('div', { className: 'price-tag' + (props.compact ? ' is-compact' : '') },
      priced ? el('span', { className: 'price-amt' }, amt == null ? cur + ' —' : cur + ' ' + num(amt)) : null,
      el('span', { className: 'price-pv' }, num(info.pv) + ' PV'),
      props.compact || !priced ? null : el(Picker, { cur: cur }),
      note && !props.compact ? el('span', { className: 'price-note' }, note) : null);
  };
})();
