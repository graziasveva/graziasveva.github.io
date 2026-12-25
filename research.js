/* Filter the papers by research area or keyword, and read the citation counts from OpenAlex. */
(function () {
  var all = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); };
  var items = all('.item[data-tags]'), secs = all('.sec'), areas = all('.areas button'), keys = all('.keys a');
  var status = document.getElementById('status'), label = document.getElementById('status-label'), active = null;
  var names = {}, member = {};
  areas.forEach(function (b) { names['area:' + b.dataset.area] = b.textContent.trim(); });
  keys.forEach(function (k) { names[k.dataset.tag] = k.textContent.trim(); member[k.dataset.tag] = k.className.replace('k-', ''); });
  function has(el, t) {
    var tags = el.dataset.tags.split(' ');
    return t.indexOf('area:') === 0 ? tags.some(function (x) { return member[x] === t.slice(5); }) : tags.indexOf(t) > -1;
  }
  function apply() {
    var n = 0;
    items.forEach(function (el) { var ok = !active || has(el, active); el.hidden = !ok; if (ok) n++; });
    secs.forEach(function (s) { s.hidden = !all('.item:not([hidden])', s).length; });
    areas.forEach(function (b) { b.setAttribute('aria-pressed', active === 'area:' + b.dataset.area ? 'true' : 'false'); });
    keys.forEach(function (k) { if (k.dataset.tag === active) k.setAttribute('aria-current', 'true'); else k.removeAttribute('aria-current'); });
    status.hidden = !active;
    if (active) label.textContent = n + (n === 1 ? ' paper on ' : ' papers on ') + (names[active] || active);
  }
  function set(t, push) {
    active = t; apply();
    if (push && history.replaceState) { try { history.replaceState(null, '', t ? '?tag=' + encodeURIComponent(t) : location.pathname); } catch (e) {} }
  }
  areas.forEach(function (b) { b.addEventListener('click', function () { var t = 'area:' + b.dataset.area; set(active === t ? null : t, true); }); });
  keys.forEach(function (k) {
    k.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); set(active === k.dataset.tag ? null : k.dataset.tag, true);
      var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.querySelector('.areas').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
    });
  });
  document.getElementById('status-clear').addEventListener('click', function () { set(null, true); });
  var q = new URLSearchParams(location.search).get('tag');
  if (q && names[q]) set(q, false);

  var slots = all('.cites');
  function nt(s) { return (s || '').toLowerCase().replace(/[^a-z0-9]+/g, ''); }
  function nd(s) { return (s || '').toLowerCase().replace(/^https?:\/\/(dx\.)?doi\.org\//, '').trim(); }
  if (window.fetch) fetch('https://api.openalex.org/works?filter=author.orcid:0000-0002-9719-5291&per-page=200&select=doi,title,cited_by_count&mailto=grazia.ascione@polito.it')
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (d) {
      var D = {}, T = {};
      (d.results || []).forEach(function (w) { var n = w.cited_by_count || 0; if (w.doi) D[nd(w.doi)] = n; if (w.title) T[nt(w.title)] = n; });
      slots.forEach(function (el) {
        var n = el.dataset.doi ? D[nd(el.dataset.doi)] : T[nt(el.dataset.title)];
        if (n) el.textContent = 'Cited ' + n + (n === 1 ? ' time' : ' times');
      });
    }).catch(function () {});
})();
