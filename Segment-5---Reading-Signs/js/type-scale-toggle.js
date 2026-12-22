/* Original / New type scale toggle (bottom centre, or press T).
   Swaps the three stylesheets between css-original-backup/ (the original) and css/ (the new type scale).
   Remove this file and its <script> tag in index.html when you no longer need the comparison. */
(function () {
  var NEW_DIR = 'css/', OLD_DIR = 'css-original-backup/';
  function links() {
    return Array.prototype.filter.call(document.querySelectorAll('link[rel="stylesheet"]'), function (l) {
      return /(^|\/)(css|css-original-backup)\/(seg5|look3|stages)\.css/.test(l.getAttribute('href') || '');
    });
  }
  function use(v) {
    links().forEach(function (l) {
      var h = l.getAttribute('href');
      var next = v === 'orig' ? h.replace(/(^|\/)css\//, '$1' + OLD_DIR) : h.replace(/(^|\/)css-original-backup\//, '$1' + NEW_DIR);
      if (next !== h) l.setAttribute('href', next);
    });
    bar.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v); });
    try { localStorage.setItem('ts-view', v); } catch (e) {}
    current = v;
  }
  var current = 'new';
  var bar = document.createElement('div');
  bar.id = 'ts-toggle';
  bar.innerHTML =
    '<style>#ts-toggle{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:2147483647;' +
    'display:flex;gap:4px;padding:4px;background:#0E1A40;border-radius:999px;box-shadow:0 6px 20px rgba(14,26,64,.3);' +
    'font:600 14px/1 Outfit,system-ui,sans-serif}' +
    '#ts-toggle button{all:unset;cursor:pointer;padding:9px 16px;border-radius:999px;color:#C9CFDC;font:inherit}' +
    '#ts-toggle button[aria-pressed=true]{background:#fff;color:#0E1A40}' +
    '#ts-toggle button:focus-visible{outline:2px solid #8FB2FF;outline-offset:2px}</style>' +
    '<button type="button" data-v="orig">Original</button><button type="button" data-v="new">New type scale</button>';
  function start() {
    document.body.appendChild(bar);
    bar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) use(b.dataset.v); });
    document.addEventListener('keydown', function (e) {
      var a = document.activeElement;
      if ((e.key === 't' || e.key === 'T') && !(a && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) use(current === 'new' ? 'orig' : 'new');
    });
    var saved = 'new';
    try { saved = localStorage.getItem('ts-view') === 'orig' ? 'orig' : 'new'; } catch (e) {}
    use(saved);
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
