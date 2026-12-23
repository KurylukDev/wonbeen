(function () {
  var body = document.body, gift = document.getElementById('gift');
  var cv = document.getElementById('fx'), ctx = cv.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, parts = [], rockets = [], timer = null, raf = null;
  var colors = ['#9fd0ff', '#ffffff', '#ff8fa8', '#ffd98a', '#b9a6ff', '#ff4d5e', '#5be08f'];

  function resize() {
    var d = window.devicePixelRatio || 1;
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * d; cv.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  window.addEventListener('resize', resize); resize();

  function launch() {
    var r = gift.getBoundingClientRect();
    if (r.bottom < 0) return;
    var tx = W * (0.12 + Math.random() * 0.76), ty = H * (0.1 + Math.random() * 0.4);
    var sx = r.left + r.width / 2, sy = r.top + r.height * 0.3;
    var t = 38 + Math.random() * 14;
    rockets.push({ x: sx, y: sy, vx: (tx - sx) / t, vy: (ty - sy) / t, life: t, c: colors[(Math.random() * colors.length) | 0] });
  }

  function explode(x, y, c) {
    var n = reduce ? 24 : 70;
    for (var i = 0; i < n; i++) {
      var a = Math.PI * 2 * i / n, s = 1.2 + Math.random() * 3.2;
      parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 60 + Math.random() * 30, max: 90, c: Math.random() < .7 ? c : '#fff' });
    }
  }

  function frame() {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    var i, p;
    for (i = rockets.length - 1; i >= 0; i--) {
      p = rockets[i]; p.x += p.vx; p.y += p.vy; p.life--;
      ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, 6.3); ctx.fill();
      if (p.life <= 0) { explode(p.x, p.y, p.c); rockets.splice(i, 1); }
    }
    for (i = parts.length - 1; i >= 0; i--) {
      p = parts[i]; p.vx *= 0.97; p.vy = p.vy * 0.97 + 0.045; p.x += p.vx; p.y += p.vy; p.life--;
      ctx.globalAlpha = Math.max(p.life / p.max, 0);
      ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, 6.3); ctx.fill();
      if (p.life <= 0) parts.splice(i, 1);
    }
    ctx.globalAlpha = 1;
    if (parts.length || rockets.length || timer) raf = requestAnimationFrame(frame);
    else { raf = null; ctx.clearRect(0, 0, W, H); }
  }

  function setOpen(open) {
    body.classList.toggle('open', open);
    gift.setAttribute('aria-pressed', open);
    gift.setAttribute('aria-label', open ? 'Cerrar regalo / Close gift / 선물 닫기' : 'Abrir regalo / Open gift / 선물 열기');
    if (open) {
      launch(); setTimeout(launch, 250); setTimeout(launch, 500);
      timer = setInterval(launch, reduce ? 1400 : 650);
      if (!raf) raf = requestAnimationFrame(frame);
    } else {
      clearInterval(timer); timer = null;
    }
  }
  gift.addEventListener('click', function () { setOpen(!body.classList.contains('open')); });
  var sc = document.getElementById('snow'), sx = sc.getContext('2d'), flakes = [];
  function sizeSnow() { var d = window.devicePixelRatio || 1; sc.width = W * d; sc.height = H * d; sx.setTransform(d, 0, 0, d, 0, 0); }
  window.addEventListener('resize', sizeSnow); sizeSnow();
  for (var k = 0; k < (reduce ? 30 : 90); k++) flakes.push({ x: Math.random() * W, y: Math.random() * H * .75, r: .6 + Math.random() * 1.4, s: .3 + Math.random() * .8, p: Math.random() * 6.3 });
  function snow(t) {
    sx.clearRect(0, 0, W, H);
    flakes.forEach(function (f) {
      sx.globalAlpha = reduce ? .6 : .25 + .6 * (.5 + .5 * Math.sin(t / 700 + f.p));
      sx.fillStyle = '#fff'; sx.beginPath(); sx.arc(f.x, f.y, f.r, 0, 6.3); sx.fill();
    });
    if (!reduce) requestAnimationFrame(snow);
  }
  requestAnimationFrame(snow);

  var lt = document.getElementById('lights'), lc = ['#ff4d5e', '#ffd98a', '#5be08f', '#9fd0ff'], n = Math.max(8, Math.round(W / 46));
  for (var j = 0; j < n; j++) {
    var b = document.createElement('span');
    b.style.left = (j + .5) / n * 100 + '%';
    b.style.top = (4 + 12 * Math.sin((j % 4) / 3 * Math.PI)) + 'px';
    b.style.color = lc[j % 4];
    b.style.animationDelay = (j * .23) + 's';
    lt.appendChild(b);
  }

  var lines = document.querySelectorAll('.letter p');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.4 });
    lines.forEach(function (p) { io.observe(p); });
  } else {
    lines.forEach(function (p) { p.classList.add('in'); });
  }
})();
