(() => {
  'use strict';

  const email = 'rotkaeppchen.support@gmail.com';
  function payUrl(amount) {
    return 'https://www.paypal.com/cgi-bin/webscr?cmd=_xclick' +
      '&business=' + encodeURIComponent(email) +
      '&item_name=' + encodeURIComponent('Anonymous Mystery Box ' + amount + ' EUR') +
      '&amount=' + encodeURIComponent(amount) +
      '&currency_code=EUR';
  }

  const tiles = document.getElementById('tiles');
  [111, 222, 333, 444, 555, 666, 777, 888, 999, 1111, 2222, 3333, 4444, 5555, 6666, 7777,
   8888, 9999, 11111, 22222, 33333, 44444, 55555, 66666, 77777, 88888, 99999, 1111111].forEach((v) => {
    const a = document.createElement('a');
    a.className = 'tile';
    a.href = payUrl(v);
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    const b = document.createElement('b');
    b.textContent = v + '€';
    const s = document.createElement('span');
    s.textContent = 'MYSTERY BOX WÄHLEN';
    a.append(b, s);
    tiles.appendChild(a);
  });

  const amount = document.getElementById('amount');
  const amountError = document.getElementById('amountError');
  document.getElementById('customForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = Number(amount.value);
    if (!v || v < 1 || !Number.isFinite(v)) {
      amountError.textContent = '[FEHLER] Bitte einen Betrag ab 1 € eingeben.';
      amountError.hidden = false;
      amount.focus();
      return;
    }
    amountError.hidden = true;
    window.open(payUrl(v), '_blank', 'noopener,noreferrer');
  });

  /* ── Matrix-Running-Code (rot, animiert) ────────────────────── */
  (() => {
    const canvas = document.getElementById('matrix');
    const ctx = canvas && canvas.getContext('2d');
    if (!ctx) return;
    const chars = 'アカサタナハマヤラワｱｲｳｴｵｶｷｸｹｺ0123456789#%&:;=-*<>/|';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let drops = [], size = 15, cols = 0, last = 0;

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const w = innerWidth, h = innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      size = w < 600 ? 12 : 15;
      cols = Math.ceil(w / size);
      drops = Array.from({ length: cols }, () => Math.random() * -(h / size));
      ctx.fillStyle = '#070203';
      ctx.fillRect(0, 0, w, h);
    }

    function frame(ts) {
      if (!document.hidden && ts - last > 55) {
        last = ts;
        const w = innerWidth, h = innerHeight;
        ctx.fillStyle = 'rgba(7, 2, 3, .075)';
        ctx.fillRect(0, 0, w, h);
        ctx.font = size + 'px monospace';
        for (let i = 0; i < cols; i++) {
          const c = chars[Math.floor(Math.random() * chars.length)];
          const y = drops[i] * size;
          ctx.fillStyle = Math.random() > .975 ? '#ffd0d5' : '#ff1f32';
          ctx.fillText(c, i * size, y);
          if (y > h && Math.random() > .975) drops[i] = 0;
          drops[i] += .62;
        }
      }
      if (!reduced) requestAnimationFrame(frame);
    }

    let resizeTimer;
    addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 160);
    });
    resize();
    if (reduced) {
      for (let k = 0; k < 28; k++) frame(k * 100);
    } else {
      requestAnimationFrame(frame);
    }
  })();
})();
