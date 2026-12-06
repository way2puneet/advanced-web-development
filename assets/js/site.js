// Advanced Web Development – Practical Companion: copy buttons, search, checklists
(function () {
  'use strict';

  // ---- Copy-to-clipboard for every code block
  document.addEventListener('click', async function (e) {
    var btn = e.target.closest('button.copy');
    if (!btn) return;
    var code = btn.closest('.code').querySelector('pre').innerText;
    try {
      await navigator.clipboard.writeText(code);
    } catch (err) {
      var ta = document.createElement('textarea');
      ta.value = code; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (x) { /* ignore */ }
      ta.remove();
    }
    var old = btn.textContent;
    btn.textContent = 'Copied';
    setTimeout(function () { btn.textContent = old; }, 1500);
  });

  // ---- Fold the table of contents on small screens
  var toc = document.querySelector('details.toc');
  if (toc && window.innerWidth < 700) toc.open = false;

  // ---- Checklists remember their ticks in this browser
  document.querySelectorAll('.checklist').forEach(function (list) {
    var key = 'awd-check-' + list.dataset.key;
    var saved = [];
    try { saved = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) { saved = []; }
    var boxes = list.querySelectorAll('input[type=checkbox]');
    boxes.forEach(function (box, i) {
      box.checked = saved.indexOf(i) !== -1;
      box.addEventListener('change', function () {
        var on = [];
        boxes.forEach(function (b, j) { if (b.checked) on.push(j); });
        try { localStorage.setItem(key, JSON.stringify(on)); } catch (e) { /* storage blocked */ }
      });
    });
  });

  // ---- Search (home page)
  var q = document.getElementById('q');
  if (q) {
    var results = document.getElementById('results');
    var index = null;
    var load = function () {
      if (index) return Promise.resolve(index);
      return fetch('search-index.json').then(function (r) { return r.json(); }).then(function (d) { index = d; return d; });
    };
    q.addEventListener('input', function () {
      var term = q.value.trim().toLowerCase();
      if (term.length < 2) { results.replaceChildren(); return; }
      load().then(function (data) {
        var words = term.split(/\s+/);
        var hits = data.filter(function (item) {
          var hay = (item.t + ' ' + item.k).toLowerCase();
          return words.every(function (w) { return hay.indexOf(w) !== -1; });
        }).slice(0, 12);
        if (hits.length === 0) {
          var li = document.createElement('li'); li.textContent = 'No page matches "' + q.value + '".';
          results.replaceChildren(li); return;
        }
        results.replaceChildren.apply(results, hits.map(function (h) {
          var li = document.createElement('li');
          var a = document.createElement('a'); a.href = h.u; a.textContent = h.t;
          var s = document.createElement('small'); s.textContent = h.s;
          li.append(a, s); return li;
        }));
      });
    });
  }
})();
