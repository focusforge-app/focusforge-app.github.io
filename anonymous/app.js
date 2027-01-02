(() => {
  'use strict';

  const PAYPAL_EMAIL = 'rotkaeppchen.support@gmail.com';
  const TRACKER_KEY = 'anonymous_tracker_history_v1';
  const SESSION_KEY = 'anonymous_session_id_v1';
  const PAY_PENDING_KEY = 'anonymous_pay_pending_v1';
  const OP_SESSION_KEY = 'anonymous_postbox_session_v1';

  const $ = (id) => document.getElementById(id);
  const now = () => new Date().toISOString();
  const clock = () => new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  function getSession() {
    try {
      let id = sessionStorage.getItem(SESSION_KEY);
      if (!id) {
        id = 's-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
        sessionStorage.setItem(SESSION_KEY, id);
      }
      return id;
    } catch {
      return 's-' + Date.now().toString(36);
    }
  }
  const SESSION = getSession();

  /* ── Supabase REST (gleiches Projekt wie FocusForge-App) ────── */
  const sbConfig = () => window.FOCUSFORGE_CONFIG || { supabaseUrl: '', supabaseAnonKey: '' };
  const sbReady = () => !!(sbConfig().supabaseUrl && sbConfig().supabaseAnonKey);
  const opSession = () => { try { return JSON.parse(sessionStorage.getItem(OP_SESSION_KEY) || 'null'); } catch { return null; } };
  const setOpSession = (v) => {
    try {
      if (v) sessionStorage.setItem(OP_SESSION_KEY, JSON.stringify(v));
      else sessionStorage.removeItem(OP_SESSION_KEY);
    } catch { /* ignore */ }
  };

  async function sbReq(path, opts = {}) {
    if (!sbReady()) throw new Error('Supabase-Konfiguration fehlt');
    const h = { apikey: sbConfig().supabaseAnonKey, 'Content-Type': 'application/json', ...(opts.headers || {}) };
    const op = opSession();
    if (op && op.access_token) h.Authorization = 'Bearer ' + op.access_token;
    const r = await fetch(sbConfig().supabaseUrl.replace(/\/$/, '') + path, { ...opts, headers: h });
    const text = await r.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = text; }
    if (!r.ok) throw new Error((data && (data.msg || data.message || data.error_description || data.error)) || ('HTTP ' + r.status));
    return data;
  }

  /* ── Lokaler Tracker / History ─────────────────────────────── */
  const Tracker = {
    entries: [],

    load() {
      try {
        const raw = localStorage.getItem(TRACKER_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        this.entries = Array.isArray(parsed) ? parsed : [];
      } catch {
        this.entries = [];
      }
      this.render();
    },

    save() {
      try {
        localStorage.setItem(TRACKER_KEY, JSON.stringify(this.entries));
      } catch { /* privater Modus / quotas voll */ }
      this.render();
    },

    record(type, detail, pushState = true) {
      const entry = {
        id: 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        ts: now(),
        session: SESSION,
        type,
        detail: typeof detail === 'string' ? detail : JSON.stringify(detail),
        url: location.href.split('#')[0],
        ref: document.referrer || '',
        ua: navigator.userAgent || '',
        viewport: innerWidth + 'x' + innerHeight,
        lang: navigator.language || ''
      };
      this.entries.push(entry);
      this.save();
      if (pushState) {
        try {
          history.pushState({ anonLog: entry.id }, '', '#log-' + entry.id);
        } catch { /* file:// oder eingeschränkter History-Zugriff */ }
      }
      return entry;
    },

    del(id) {
      this.entries = this.entries.filter((e) => e.id !== id);
      this.save();
    },

    clearAll() {
      this.entries = [];
      try {
        localStorage.removeItem(TRACKER_KEY);
        history.replaceState(null, '', location.pathname + location.search);
      } catch { /* ignore */ }
      this.render();
    },

    render() {
      const list = $('trackerList');
      const count = $('trackerCount');
      if (!list) return;
      list.textContent = '';
      count.textContent = this.entries.length + ' Einträge';
      for (let i = this.entries.length - 1; i >= 0; i--) {
        const e = this.entries[i];
        const box = document.createElement('div');
        box.className = 'tracker-entry';

        const head = document.createElement('div');
        head.className = 'entry-head';
        const type = document.createElement('span');
        type.className = 'entry-type';
        type.textContent = e.type.toUpperCase();
        const del = document.createElement('button');
        del.className = 'entry-del';
        del.type = 'button';
        del.textContent = '[del]';
        del.setAttribute('aria-label', 'Eintrag löschen');
        del.addEventListener('click', () => this.del(e.id));
        head.append(type, del);

        const body = document.createElement('div');
        body.className = 'entry-body';
        body.textContent = e.detail || '';

        const meta = document.createElement('div');
        meta.className = 'entry-meta';
        meta.textContent = e.ts + ' · ' + e.session + ' · ' + e.viewport + ' · ' + (e.ref || 'direkt');

        box.append(head, body, meta);
        list.appendChild(box);
      }
    }
  };

  const trackerPanel = $('trackerPanel');
  function toggleTracker(force) {
    const show = typeof force === 'boolean' ? force : trackerPanel.hidden;
    trackerPanel.hidden = !show;
    if (show) Tracker.record('tracker_open', 'Lokaler Verlauf geöffnet', false);
  }
  $('logToggle').addEventListener('click', () => toggleTracker());
  $('logClose').addEventListener('click', () => toggleTracker(false));
  $('clearAll').addEventListener('click', () => Tracker.clearAll());
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'h') {
      e.preventDefault();
      toggleTracker();
    }
  });

  /* ── PayPal-Link ────────────────────────────────────────────── */
  const baseUrl = location.href.split('#')[0].split('?')[0];
  const payUrl =
    'https://www.paypal.com/cgi-bin/webscr?cmd=_xclick' +
    '&business=' + encodeURIComponent(PAYPAL_EMAIL) +
    '&item_name=' + encodeURIComponent('Anonymous Question – 1 Frage') +
    '&amount=10.00&currency_code=EUR' +
    '&return=' + encodeURIComponent(baseUrl + '?paid=1') +
    '&cancel_return=' + encodeURIComponent(baseUrl);
  $('payLink').href = payUrl;

  /* ── Chatbox ────────────────────────────────────────────────── */
  const chatLog = $('chatLog');
  const questionEl = $('question');
  const questions = [];

  function addMsg(kind, who, text) {
    const div = document.createElement('div');
    div.className = 'msg ' + kind;
    const label = document.createElement('span');
    label.className = 'who';
    label.textContent = who + ' [' + clock() + ']';
    const body = document.createElement('span');
    body.textContent = text;
    div.append(label, body);
    chatLog.appendChild(div);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  addMsg('sys', '[SYS]', '// Kanal offen. Keine Zensur. Keine Filter.');
  addMsg('sys', '[SYS]', '// 1 Frage = 10€ → PayPal → Zahlungscode → Kontakt → Antwort.');

  let typedSnapshot = '';
  let typeTimer = null;
  questionEl.addEventListener('input', () => {
    clearTimeout(typeTimer);
    typeTimer = setTimeout(() => {
      const v = questionEl.value.trim();
      if (v && v !== typedSnapshot) {
        typedSnapshot = v;
        Tracker.record('typing_snapshot', 'Entwurf (' + v.length + ' Zeichen): ' + v, false);
      }
    }, 1800);
  });
  questionEl.addEventListener('focus', () => Tracker.record('chat_focus', 'Eingabefeld fokussiert', false));
  questionEl.addEventListener('blur', () => {
    if (questionEl.value.trim()) {
      Tracker.record('chat_blur', 'Entwurf beim Verlassen (' + questionEl.value.trim().length + ' Zeichen): ' + questionEl.value.trim(), false);
    }
  });

  questionEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      $('chatForm').requestSubmit();
    }
  });

  $('chatForm').addEventListener('submit', (e) => {
    e.preventDefault();
    clearTimeout(typeTimer);
    const text = questionEl.value.trim();
    if (!text) {
      questionEl.focus();
      return;
    }
    questions.push(text);
    typedSnapshot = '';
    addMsg('you', '[YOU]', text);
    addMsg('sys', '[SYS]', 'Frage #' + questions.length + ' registriert // 10€ per PayPal zahlen, danach Kontakt eingeben.');
    questionEl.value = '';
    Tracker.record('question_submit', 'Frage #' + questions.length + ' (' + text.length + ' Zeichen): ' + text);
    const pay = $('payLink');
    pay.animate(
      [{ boxShadow: '0 0 16px rgba(255,42,60,.45)' }, { boxShadow: '0 0 42px rgba(255,42,60,1)' }, { boxShadow: '0 0 16px rgba(255,42,60,.45)' }],
      { duration: 900, iterations: 2 }
    );
  });

  /* ── Kontakt-Panel nach Zahlung ─────────────────────────────── */
  let contactVisits = 0;
  function openContact(source) {
    const panel = $('contactPanel');
    const wasHidden = panel.hidden;
    panel.hidden = false;
    if (wasHidden) {
      contactVisits++;
      Tracker.record('contact_open', 'Kontaktmenü geöffnet via ' + source, false);
    }
    panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const target = $('contactFields').hidden ? 'payCode' : 'phone';
    setTimeout(() => $(target).focus({ preventScroll: true }), 350);
  }

  $('payLink').addEventListener('click', () => {
    const draft = questionEl.value.trim();
    Tracker.record('paypal_click', 'PayPal 10€ geöffnet · Entwurf: ' + (draft || '(leer)'));
    try { sessionStorage.setItem(PAY_PENDING_KEY, '1'); } catch { /* ignore */ }
    setTimeout(() => {
      if (!document.hidden && $('contactPanel').hidden) openContact('paypal_click');
    }, 1200);
  });

  $('paidBtn').addEventListener('click', () => {
    Tracker.record('paid_button', '„Ich habe gezahlt“ geklickt');
    openContact('paid_button');
  });

  function checkPaidReturn() {
    const params = new URLSearchParams(location.search);
    let pending = false;
    try { pending = sessionStorage.getItem(PAY_PENDING_KEY) === '1'; } catch { /* ignore */ }
    if (params.get('paid') === '1' || pending) {
      try { sessionStorage.removeItem(PAY_PENDING_KEY); } catch { /* ignore */ }
      Tracker.record('payment_return', 'Rückkehr von PayPal / paid=1', false);
      openContact('payment_return');
      history.replaceState(null, '', baseUrl + '#kontakt');
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkPaidReturn();
  });
  window.addEventListener('focus', checkPaidReturn);

  /* ── Zahlungscode-Tor ───────────────────────────────────────── */
  let paymentCode = '';
  const codeForm = $('codeForm');
  const codeError = $('codeError');
  const payCodeEl = $('payCode');

  payCodeEl.addEventListener('focus', () => Tracker.record('code_focus', 'Codefeld fokussiert', false));

  codeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    codeError.hidden = true;
    const code = payCodeEl.value.trim();
    if (code.length < 6) {
      codeError.textContent = '[FEHLER] Zahlungscode zu kurz – Code aus der PayPal-Bestätigung eingeben.';
      codeError.hidden = false;
      Tracker.record('code_error', 'Zahlungscode zu kurz (' + code.length + ' Zeichen)', false);
      payCodeEl.focus();
      return;
    }
    paymentCode = code;
    Tracker.record('code_submit', 'Zahlungscode: ' + code);
    $('codeGate').hidden = true;
    $('contactFields').hidden = false;
    $('codeBadge').textContent = '[ CODE: ' + code + ' ]';
    addMsg('ok', '[SYS]', 'Schlüssel akzeptiert // Antwort-Kanal geöffnet.');
    $('phone').focus({ preventScroll: true });
  });

  const contactForm = $('contactForm');
  const contactError = $('contactError');
  const contactDone = $('contactDone');

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    contactError.hidden = true;
    const phone = $('phone').value.trim();
    const name = $('name').value.trim();
    const email = $('email').value.trim();
    const digits = phone.replace(/\D/g, '');

    if (digits.length < 6) {
      contactError.textContent = '[FEHLER] Telefonnummer ist Pflicht (mind. 6 Ziffern).';
      contactError.hidden = false;
      Tracker.record('contact_error', 'Telefonnummer ungültig oder fehlt', false);
      $('phone').focus();
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      contactError.textContent = '[FEHLER] E-Mail-Adresse ist ungültig.';
      contactError.hidden = false;
      Tracker.record('contact_error', 'E-Mail ungültig', false);
      $('email').focus();
      return;
    }
    if (!questions.length && !questionEl.value.trim()) {
      contactError.textContent = '[HINWEIS] Noch keine Frage im Chat eingegeben – kann später ergänzt werden.';
      contactError.hidden = false;
    }

    const payload = {
      zahlungscode: paymentCode,
      telefon_pflicht: phone,
      name_optional: name || '(leer)',
      email_optional: email || '(leer)',
      fragen: questions.length ? questions : ['(keine Frage im Chat)']
    };
    Tracker.record('contact_submit', JSON.stringify(payload, null, 2));

    const submitBtn = contactForm.querySelector('button[type=submit]');
    submitBtn.disabled = true;
    submitBtn.textContent = '[ ÜBERTRAGE AN POSTFACH … ]';
    try {
      await sbReq('/rest/v1/anonymous_requests', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          payment_code: paymentCode,
          phone,
          name: name || null,
          email: email || null,
          questions: questions.length ? questions : [],
          session_id: SESSION,
          meta: {
            tracker: Tracker.entries.slice(),
            url: location.href.split('#')[0],
            referrer: document.referrer || '',
            userAgent: navigator.userAgent,
            viewport: innerWidth + 'x' + innerHeight,
            language: navigator.language
          }
        })
      });
      Tracker.record('postbox_delivered', 'Anfrage ans Supabase-Postfach übermittelt', false);
      contactDone.textContent = '[SYS] Anfrage im Postfach eingegangen. Daten werden gelöscht, sobald die Anfrage bearbeitet wurde.';
      contactDone.hidden = false;
      addMsg('ok', '[SYS]', 'Anfrage übermittelt // Antwort folgt nach Bearbeitung.');
      submitBtn.textContent = '[ KONTAKT AKTUALISIEREN ]';
    } catch (err) {
      Tracker.record('postbox_error', 'Supabase-Übertragung fehlgeschlagen: ' + (err && err.message ? err.message : err), false);
      contactError.textContent = '[FEHLER] Postfach aktuell nicht erreichbar (' + (err && err.message ? err.message : 'unbekannt') + '). Bitte später erneut versuchen.';
      contactError.hidden = false;
      submitBtn.textContent = '[ ERNEUT ÜBERTRAGEN ]';
    } finally {
      submitBtn.disabled = false;
    }
  });

  /* ── Betreiber-Postbox (Supabase Auth + RLS) ────────────────── */
  const postboxPanel = $('postboxPanel');
  const postboxLogin = $('postboxLogin');
  const postboxInbox = $('postboxInbox');
  const postboxError = $('postboxError');
  const postboxList = $('postboxList');

  function showPostboxError(msg) {
    postboxError.textContent = msg || '';
    postboxError.hidden = !msg;
  }

  function renderInbox(rows) {
    postboxList.textContent = '';
    if (!rows || !rows.length) {
      const p = document.createElement('p');
      p.className = 'postbox-empty';
      p.textContent = '// Postfach leer.';
      postboxList.appendChild(p);
      return;
    }
    for (const row of rows) {
      const box = document.createElement('div');
      box.className = 'tracker-entry postbox-entry';

      const head = document.createElement('div');
      head.className = 'entry-head';
      const title = document.createElement('span');
      title.className = 'entry-type';
      title.textContent = '#' + row.id + ' · ' + (row.created_at || '');
      const del = document.createElement('button');
      del.className = 'postbox-del';
      del.type = 'button';
      del.textContent = '[ ERLEDIGT / LÖSCHEN ]';
      del.addEventListener('click', async () => {
        if (!confirm('Anfrage #' + row.id + ' endgültig löschen?')) return;
        try {
          await sbReq('/rest/v1/anonymous_requests?id=eq.' + encodeURIComponent(row.id), { method: 'DELETE' });
          loadInbox();
        } catch (err) {
          showPostboxError('Löschen fehlgeschlagen: ' + (err.message || err));
        }
      });
      head.append(title, del);

      const qs = Array.isArray(row.questions) ? row.questions : [];
      const body = document.createElement('div');
      body.className = 'entry-body';
      body.textContent =
        'ZAHLUNGSCODE: ' + (row.payment_code || '-') + '\n' +
        'TELEFON: ' + (row.phone || '-') + '\n' +
        'NAME: ' + (row.name || '(optional, leer)') + '\n' +
        'E-MAIL: ' + (row.email || '(optional, leer)') + '\n' +
        'FRAGEN:\n' + (qs.length ? qs.map((q, i) => (i + 1) + '. ' + q).join('\n') : '(keine im Chat)');

      box.append(head, body);
      postboxList.appendChild(box);
    }
  }

  async function loadInbox() {
    showPostboxError('');
    try {
      const rows = await sbReq('/rest/v1/anonymous_requests?select=*&order=created_at.desc&limit=100');
      renderInbox(rows);
    } catch (err) {
      showPostboxError('Abruf fehlgeschlagen: ' + (err.message || err));
    }
  }

  function postboxAuthView() {
    const signedIn = !!opSession();
    postboxLogin.hidden = signedIn;
    postboxInbox.hidden = !signedIn;
    if (signedIn) loadInbox();
  }

  $('postboxToggle').addEventListener('click', () => {
    postboxPanel.hidden = !postboxPanel.hidden;
    if (!postboxPanel.hidden) postboxAuthView();
  });
  $('postboxClose').addEventListener('click', () => { postboxPanel.hidden = true; });

  postboxLogin.addEventListener('submit', async (e) => {
    e.preventDefault();
    showPostboxError('');
    try {
      const data = await sbReq('/auth/v1/token?grant_type=password', {
        method: 'POST',
        body: JSON.stringify({ email: $('opEmail').value.trim(), password: $('opPass').value })
      });
      setOpSession(data);
      $('opPass').value = '';
      postboxAuthView();
    } catch (err) {
      showPostboxError('Login fehlgeschlagen: ' + (err.message || err));
    }
  });

  $('postboxRefresh').addEventListener('click', loadInbox);
  $('postboxLogout').addEventListener('click', () => {
    setOpSession(null);
    postboxAuthView();
  });

  /* ── Initialisierung & globale Ereignisse ───────────────────── */
  Tracker.load();
  Tracker.record('page_view', JSON.stringify({
    url: location.href,
    referrer: document.referrer || 'direkt',
    userAgent: navigator.userAgent,
    viewport: innerWidth + 'x' + innerHeight,
    screen: screen.width + 'x' + screen.height,
    language: navigator.language,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
  }));
  checkPaidReturn();

  window.addEventListener('error', (e) => {
    Tracker.record('js_error', (e.message || 'Fehler') + ' @ ' + (e.filename || '') + ':' + (e.lineno || 0), false);
  });
  window.addEventListener('beforeunload', () => {
    Tracker.record('page_leave', 'Seite verlassen · ' + (questions.length ? questions.length + ' Frage(n) gestellt' : 'keine Frage gestellt'), false);
  });

  /* ── Matrix-Running-Code (rot, animiert) ────────────────────── */
  (() => {
    const canvas = $('matrix');
    const ctx = canvas && canvas.getContext('2d');
    if (!ctx) return;
    const chars = 'アカサタナハマヤラワｱｲｳｴｵｶｷｸｹｺ0123456789#%&:;=-*<>/|';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let drops = [], size = 15, cols = 0, last = 0, raf = 0;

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
      if (!reduced) raf = requestAnimationFrame(frame);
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
      raf = requestAnimationFrame(frame);
    }
  })();
})();
