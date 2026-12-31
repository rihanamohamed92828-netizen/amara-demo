(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var floors = Array.prototype.slice.call(document.querySelectorAll('[data-floor]'));
  var btns = Array.prototype.slice.call(document.querySelectorAll('.lift__btn'));
  var numEl = document.getElementById('liftNum');
  var nameEl = document.getElementById('liftName');
  var cab = document.getElementById('liftCab');
  var rail = document.querySelector('.lift__rail');
  var names = ['٠', '١', '٢', '٣', '٤'];
  var current = -1;
  var narrow = window.matchMedia('(max-width: 860px)');

  function setFloor(i) {
    if (i === current) return;
    current = i;
    numEl.textContent = names[i];
    nameEl.textContent = floors[i].getAttribute('data-name');
    btns.forEach(function (b, k) {
      b.classList.toggle('is-on', k === i);
      if (k === i) { b.classList.remove('ping'); void b.offsetWidth; b.classList.add('ping'); }
    });
  }

  function progress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  }

  function moveCab() {
    if (!cab || !rail) return;
    var p = progress();
    if (narrow.matches) {
      var w = rail.clientWidth - 2;
      cab.style.right = (p * w) + 'px';
      cab.style.left = 'auto';
      cab.style.top = '-5px';
    } else {
      var h = rail.clientHeight - 12;
      cab.style.top = (p * h) + 'px';
      cab.style.right = 'auto';
    }
  }

  function activeFloor() {
    var mid = window.innerHeight * 0.45;
    var best = 0;
    for (var i = 0; i < floors.length; i++) {
      var r = floors[i].getBoundingClientRect();
      if (r.top <= mid) best = i;
    }
    setFloor(best);
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      activeFloor();
      moveCab();
      if (!reduce) parallax();
    });
  }

  var parEls = Array.prototype.slice.call(document.querySelectorAll('[data-par]'));
  function parallax() {
    var vh = window.innerHeight;
    for (var i = 0; i < parEls.length; i++) {
      var el = parEls[i], r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) continue;
      var sp = parseFloat(el.getAttribute('data-par')) || 0;
      var off = (r.top + r.height / 2 - vh / 2) * sp;
      el.style.transform = 'translate3d(0,' + off.toFixed(1) + 'px,0) scale(1.08)';
    }
  }

  function goTo(id) {
    var el = document.getElementById(id);
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-go]');
    if (!t) return;
    e.preventDefault();
    goTo(t.getAttribute('data-go'));
  });

  if ('IntersectionObserver' in window) {
    var plateObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); plateObs.unobserve(en.target); }
      });
    }, { threshold: 0.25 });
    Array.prototype.forEach.call(document.querySelectorAll('[data-plate]'), function (p) { plateObs.observe(p); });

    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); revObs.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    Array.prototype.forEach.call(document.querySelectorAll('.reveal'), function (el) { revObs.observe(el); });
  } else {
    Array.prototype.forEach.call(document.querySelectorAll('[data-plate],.reveal'), function (el) { el.classList.add('in'); });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { activeFloor(); moveCab(); });
  activeFloor(); moveCab();
  if (!reduce) parallax();

  // reservation -> whatsapp
  var form = document.getElementById('bookForm');
  var dateEl = document.getElementById('fDate');
  if (dateEl) {
    var days = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
    var months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    var now = new Date();
    for (var k = 0; k < 21; k++) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + k);
      var iso = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
      var label = (k === 0 ? 'النهارده' : k === 1 ? 'بكرة' : days[d.getDay()]) + ' · ' + d.getDate() + ' ' + months[d.getMonth()];
      var o = document.createElement('option');
      o.value = iso; o.textContent = label;
      dateEl.appendChild(o);
    }
  }
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.name.value.trim();
      var phone = form.phone.value.trim();
      if (!name) { form.name.focus(); form.name.style.borderColor = '#c9552f'; return; }
      if (!phone) { form.phone.focus(); form.phone.style.borderColor = '#c9552f'; return; }
      var date = form.date.value;
      if (date) {
        var parts = date.split('-');
        date = parts[2] + '/' + parts[1] + '/' + parts[0];
      }
      var msg = 'حجز في عمارة' + '\n' +
        'الاسم: ' + name + '\n' +
        'الموبايل: ' + phone + '\n' +
        'العدد: ' + form.guests.value + '\n' +
        'اليوم: ' + (date || '—') + '\n' +
        'الساعة: ' + form.time.value + '\n' +
        'الدور: ' + form.floor.value;
      window.open('https://wa.me/201000000000?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
    Array.prototype.forEach.call(form.querySelectorAll('input'), function (inp) {
      inp.addEventListener('input', function () { inp.style.borderColor = ''; });
    });
  }
})();
