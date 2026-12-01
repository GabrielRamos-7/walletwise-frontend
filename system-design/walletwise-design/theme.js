/* walletwise · tema claro/escuro (design)
   Equivalente ao ThemeToggle do projeto: data-theme no <html> é a fonte da verdade,
   gravado em localStorage("ww-theme"). Carregar logo após o tailwind.config.js. */
(function () {
  var theme = 'dark';
  try { theme = localStorage.getItem('ww-theme') === 'light' ? 'light' : 'dark'; } catch (e) {}
  document.documentElement.setAttribute('data-theme', theme);

  /* cores do Tailwind apontam para variáveis: bg-white/5, text-gray-400, border-white/10 etc.
     viram "tinta" no claro sem reescrever nenhuma classe. */
  var v = function (n) { return 'rgb(var(--' + n + ') / <alpha-value>)'; };
  if (window.tailwind) {
    var c = (tailwind.config = tailwind.config || {});
    c.theme = c.theme || {}; c.theme.extend = c.theme.extend || {};
    c.theme.extend.colors = Object.assign({}, c.theme.extend.colors, {
      white: v('c-white'), black: v('c-black'),
      gray: { 200: v('g200'), 300: v('g300'), 400: v('g400'), 500: v('g500'), 600: v('g600') },
      cyan: { 300: v('cy300'), 400: v('cy400') },
      emerald: { 300: v('em300'), 400: v('em400') },
      rose: { 300: v('ro300'), 400: v('ro400') },
      teal: { 300: v('te300') }
    });
  }

  var listeners = [];
  function get() { return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
  function set(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('ww-theme', t); } catch (e) {}
    listeners.forEach(function (fn) { fn(t); });
    document.dispatchEvent(new CustomEvent('ww-theme', { detail: t }));
  }
  window.WWTheme = { get: get, set: set, on: function (fn) { listeners.push(fn); } };

  /* o mesmo interruptor do original: 54×28, ☀ / ☾, bolinha com mola */
  function mount() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-theme-slot]'), function (slot) {
      slot.innerHTML = '<button type="button" role="switch" aria-label="Alternar tema" class="ww-switch"><span class="ww-sun" aria-hidden="true">☀</span><span class="ww-moon" aria-hidden="true">☾</span><span class="ww-knob" aria-hidden="true"></span></button>';
      var b = slot.firstChild;
      function sync() { b.setAttribute('aria-checked', get() === 'light'); }
      sync(); listeners.push(sync);
      b.addEventListener('click', function () { set(get() === 'light' ? 'dark' : 'light'); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
