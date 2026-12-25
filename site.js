/* Music: off until the visitor asks for it, then it follows them from page to page. */
(function () {
  document.documentElement.classList.add('js');
  /* the films stand still for visitors who ask for less motion */
  var film = document.querySelector('.film video, .sky video');
  if (film) { if (matchMedia('(prefers-reduced-motion: reduce)').matches) { film.removeAttribute('autoplay'); film.pause(); } else { film.muted = true; var q = film.play(); if (q && q.catch) q.catch(function () {}); } }
  var b = document.querySelector('.sound'); if (!b) return;
  var a = new Audio(), label = b.querySelector('.lab'), timer, KEY = 'gsa-sound';
  a.loop = true; a.preload = 'none'; a.src = 'music.mp3';
  function remember(v) { try { sessionStorage.setItem(KEY, v); } catch (e) {} }
  function show(on) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); label.textContent = on ? 'Sound on' : 'Sound off'; }
  function fade(to, done) {
    clearInterval(timer);
    timer = setInterval(function () {
      var d = to - a.volume;
      if (Math.abs(d) < 0.03) { a.volume = to; clearInterval(timer); if (done) done(); } else a.volume += d > 0 ? 0.025 : -0.025;
    }, 50);
  }
  function play() {
    a.volume = 0;
    var p = a.play(); show(true);
    if (p && p.then) p.then(function () { fade(0.5); }).catch(function () { show(false); });
  }
  b.addEventListener('click', function () {
    if (b.classList.contains('on')) { show(false); remember('off'); fade(0, function () { a.pause(); }); }
    else { remember('on'); play(); }
  });
  var was = null; try { was = sessionStorage.getItem(KEY); } catch (e) {}
  if (was === 'on') play();
})();
