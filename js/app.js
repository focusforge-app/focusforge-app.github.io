// app.js
(function(){
  let currentView = 'home';
  const viewStack = [];
  function daysSinceFirstUse(){
    const st = Store.get();
    if(!st.firstUseDate) return 0;
    return Math.floor((Date.now()-new Date(st.firstUseDate).getTime())/86400000);
  }
  function isHealthUnlocked(){
    const st = Store.get();
    const gratCount = (st.gratitude||[]).length;
    const sessCount = (st.sessions||[]).length;
    return gratCount>=3 && sessCount>=3 && !!st.user.healthGoal;
  }
  window.isHealthUnlocked = isHealthUnlocked;
  function isUnlocked(feature){
    const st = Store.get();
    if(!st.onboarded) return false;
    const sessions = (st.sessions||[]).length;
    const days = daysSinceFirstUse();
    if(feature==='mindset') return true; // Mindset is primary (Großpunkt 2 first)
    if(feature==='insights_advanced') return days>=7;
    if(feature==='community') return days>=14;
    return true;
  }
  window.isUnlocked = isUnlocked;

  // ---- Journey: progress in the top bar, context in the dropdown ----
  const JOURNEY = [
    {view:'mindset', label:'Mindset', icon:'🌱'},
    {view:'focus', label:'Fokus', icon:'🎯'},
    {view:'tasks', label:'Aufgaben', icon:'✅'},
    {view:'diary', label:'Tagebuch', icon:'📓'},
    {view:'health', label:'Gesundheit', icon:'💚'},
    {view:'insights', label:'Insights', icon:'📊'}
  ];
  const VIEW_LABELS = {
    home:'Start', map:'Gesamt', methods:'Methoden', habits:'Habits', finances:'Finanzen',
    learning:'Lernen', creativity:'Kreativität', food:'Food', training:'Trainings-Tagebuch',
    selftests:'Selbsttests', shadow:'Schattenarbeit', alchemy:'Wahre Alchemie', gateway:'Gateway',
    relationships:'Beziehungen', goals:'Ziele & Vision', goalpath:'Ziele anders definieren',
    settings:'Einstellungen', onboarding:'Willkommen', identity:'Identität'
  };
  function journeyIndex(view){
    const i = JOURNEY.findIndex(s=>s.view===view);
    if(i>=0) return i;
    if(view==='home' || view==='onboarding' || view==='map') return -1;
    // auxiliary views belong to the closest journey step
    if(['methods'].includes(view)) return 1;
    if(['habits','finances','learning','creativity'].includes(view)) return 2;
    if(['selftests','shadow','alchemy','gateway'].includes(view)) return 0;
    if(['relationships','goals'].includes(view)) return 3;
    return -1;
  }
  function updateJourneyBar(view){
    const dots = document.getElementById('journeyDots');
    const idx = journeyIndex(view);
    const step = idx>=0 ? JOURNEY[idx] : null;
    if(dots){
      if(!dots.children.length){
        dots.innerHTML = JOURNEY.map(s=>`<button class="journey-dot" data-journey-dot="${s.view}" title="${s.label}" aria-label="${s.label}">${s.icon}</button>`).join('');
      }
      dots.querySelectorAll('.journey-dot').forEach(b=>{
        b.classList.toggle('active', b.dataset.journeyDot===view || (!!step && b.dataset.journeyDot===step.view));
      });
    }
    const ctx = document.getElementById('ddContext');
    if(ctx){
      const here = VIEW_LABELS[view] || (step ? step.label : 'Start');
      if(!step) ctx.textContent = `Du bist bei: ${t(here)}`;
      else {
        const next = JOURNEY[idx+1];
        const before = idx>0 ? JOURNEY[idx-1].label : 'Start';
        ctx.textContent = `Du bist bei: ${t(here)}${next?' · Weiter: '+t(next.label):''} · Vorher: ${t(before)}`;
      }
    }
  }
  window.updateJourneyBar = updateJourneyBar;
  function navigate(view, fromPop){
    const prev = currentView;
    if(prev==='focus' && view!=='focus' && typeof window.stopFocusTimer==='function') window.stopFocusTimer();
    if(!fromPop && view!==prev){
      viewStack.push(prev);
      if(viewStack.length>30) viewStack.shift();
      try{ history.pushState({ff:1},'',location.href); }catch(e){}
    }
    currentView = view;
    const toastEl = document.getElementById('toast');
    if(toastEl){ toastEl.textContent=''; toastEl.classList.remove('show'); }
    const st = Store.get();
    const locked = !st.onboarded;
    if(typeof updateInstallUI === 'function') updateInstallUI();
    if(typeof updateJourneyBar === 'function') updateJourneyBar(view);
    document.querySelectorAll('.dropdown-item[data-view]').forEach(b=> {
      b.classList.toggle('active', b.dataset.view===view);
    });
    if(locked && view!=='onboarding'){ view='onboarding'; currentView=view; }
    const fn = window.Views[view];
    if(fn){ try { fn(); } catch(e){ console.error(e); const m=document.getElementById('main'); if(m) m.innerHTML = '<div class="card"><h2>⚠️ Fehler</h2><p class="muted">'+String(e.message||e)+'</p><button class="btn primary" onclick="location.reload()">Neu laden</button></div>'; } }
    try{ window.scrollTo({top:0, behavior:'instant'}); }catch(e){ window.scrollTo(0,0); }
    // (focus timer cleanup handled in views.js)
    if(st.onboarded && view!=='onboarding'){ Store.set('lastView', view); autoPush(); }
  }
  function autoPush(force){
    const ff = window.FFSync;
    if(!ff || typeof ff.isSignedIn!=='function' || !ff.isSignedIn()) return;
    const now = Date.now();
    if(!force && window._ffAutoSyncAt && now-window._ffAutoSyncAt<60000) return;
    window._ffAutoSyncAt = now;
    try{ Promise.resolve(ff.pushState(Store.get())).catch(()=>{}); }catch(e){}
  }
  document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='hidden') autoPush(true); });
  window.App = { navigate };
  window.addEventListener('popstate', ()=>{ const prev = viewStack.pop() || 'home'; navigate(prev, true); });
  document.querySelector('.brand')?.addEventListener('click', ()=>{ AudioFX.click(); navigate('home'); });
  window.updateTopbar = () => updateTopbar();

  // ---- Install as app (PWA) ----
  let deferredPrompt = null;
  function isIOS(){
    const ua = navigator.userAgent;
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  }
  // Chrome/Edge 158+: natives <install>-Element. Erkennung: ein unterstützter
  // Browser upgradet das Element auf eine eigene Schnittstelle, alles andere
  // bleibt HTMLUnknownElement. Fällt das je auseinander, zeigt der
  // Fallback-Button im Tag trotzdem einen echten Install-Weg.
  function installTagSupported(){
    try{
      const C = document.createElement('install').constructor;
      return C && C!==HTMLElement && C!==HTMLUnknownElement;
    }catch(e){ return false; }
  }
  function updateInstallUI(){
    const btn = document.getElementById('installBtn');
    if(!btn) return;
    const st = Store.get();
    const eligible = st.onboarded && !st.installDismissed && !st.appInstalled && (st.sessions||[]).length>=3;
    const tagOk = installTagSupported();
    const wrap = document.getElementById('installTagWrap');
    if(wrap) wrap.style.display = (eligible && tagOk) ? 'block' : 'none';
    // Alte Tür nur in Browsern ohne natives Element – nie zwei Türen gleichzeitig.
    btn.style.display = (eligible && !tagOk) ? 'block' : 'none';
  }
  window.updateInstallUI = updateInstallUI;
  function handleInstall(){
    if(deferredPrompt){
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(choice=>{
        if(choice.outcome==='accepted'){
          deferredPrompt = null;
          Store.update(s=>{ s.appInstalled = true; s.installDismissed = true; });
        } else {
          Store.update(s=>{ s.installDismissed = true; });
        }
        updateInstallUI();
      });
    } else {
      showInstallInstructions();
    }
  }
  function showInstallInstructions(){
    const ios = isIOS();
    const steps = ios
      ? '<li>Tippe auf das <strong>Teilen-Symbol</strong> (□ mit Pfeil nach oben)</li><li>Wähle <strong>„Zum Home-Bildschirm"</strong></li><li>Bestätige – fertig 🎉</li>'
      : '<li>Öffne das Menü deines Browsers (⋮)</li><li>Wähle <strong>„App installieren"</strong> oder <strong>„Zum Startbildschirm hinzufügen"</strong></li><li>Bestätige – fertig 🎉</li>';
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `<div class="modal"><h3>📱 FocusForge als App</h3><ol style="text-align:left;line-height:1.8;font-size:13px">${steps}</ol><p class="muted small">Danach startet die App mit einem Tap – offline und ohne Browser-Leisten.</p><button class="btn primary small" id="instOK" style="margin-top:12px">Verstanden</button></div>`;
    document.body.appendChild(overlay);
    document.getElementById('instOK')?.addEventListener('click', ()=>overlay.remove());
    overlay.addEventListener('click', e=>{ if(e.target===overlay) overlay.remove(); });
  }

  function updateTopbar(){
    document.documentElement.setAttribute('data-theme', Store.get('theme')||'dark');
  }

  function checkAppVersion(force){
    const expected = window.FOCUSFORGE_CONFIG && window.FOCUSFORGE_CONFIG.version;
    if(!expected || (!force && sessionStorage.getItem('ffVersionChecked'))) return;
    sessionStorage.setItem('ffVersionChecked','1');
    fetch('sw.js', {cache:'no-store'}).then(r=>r.text()).then(t=>{
      const actual = (t.match(/focusforge-v\d+/)||[])[0];
      if(actual && actual!==expected && 'serviceWorker' in navigator){
        navigator.serviceWorker.getRegistrations()
          .then(rs=>Promise.all(rs.map(r=>r.unregister())))
          .then(()=>caches.keys())
          .then(ks=>Promise.all(ks.map(k=>caches.delete(k))))
          .then(()=>location.reload());
      }
    }).catch(()=>{});
  }
  window.checkAppVersion = checkAppVersion;

  function init(){
    checkAppVersion();
    // apply stored theme/lang
    document.documentElement.setAttribute('data-theme', Store.get('theme')||'dark');
    document.documentElement.lang = Store.get('lang')||'de';
    applyI18n();
    updateTopbar();
    updateInstallUI();
    // optional access: only visible when configured
    const accessBtn = document.getElementById('accessTop');
    if(accessBtn && typeof window.FF_SYNC_READY==='function') accessBtn.style.display = window.FF_SYNC_READY() ? 'flex' : 'none';
    document.getElementById('accessTop')?.addEventListener('click', ()=>{ if(typeof window.showAccessModal==='function') window.showAccessModal(); });
    // journey pill -> Gesamt/Reise
    document.getElementById('journeyDots')?.addEventListener('click', (e)=>{
      const b=e.target.closest('.journey-dot');
      if(b){ AudioFX.click(); navigate(b.dataset.journeyDot); }
    });
    // dropdown menu
    const toggle = document.getElementById('menuToggle');
    const menu = document.getElementById('dropdownMenu');
    if(toggle && menu){
      toggle.addEventListener('click', (e)=>{ e.stopPropagation(); menu.style.display = menu.style.display==='none'?'block':'none'; });
      document.addEventListener('click', ()=>{ menu.style.display='none'; });
      menu.querySelectorAll('.dropdown-item').forEach(b=>{
        b.addEventListener('click', (e)=>{
          e.stopPropagation();
          const v = b.dataset.view;
          if(v){ AudioFX.click(); navigate(v); }
          else if(b.id==='ddLang'){ const order=['de','en','es']; const cur=Store.get('lang'); Store.set('lang', order[(order.indexOf(cur)+1)%order.length]); applyI18n(); navigate(currentView); updateTopbar(); }
          else if(b.id==='ddTheme'){ const cur=Store.get('theme'); const next=cur==='dark'?'light':'dark'; Store.set('theme', next); document.documentElement.setAttribute('data-theme', next); }
          else if(b.id==='installBtn' || b.id==='installFallbackBtn'){ handleInstall(); }
          else if(b.id==='guideBtn'){ if(typeof window.showFullGuide==='function') window.showFullGuide(); }
          else if(b.id==='accessBtn'){ if(typeof window.showAccessModal==='function') window.showAccessModal(); }
          menu.style.display='none';
        });
      });
    }
    // accordion groups in dropdown (one open at a time)
    if(menu) menu.querySelectorAll('.dd-group').forEach(g=>{
      g.addEventListener('click', (e)=>{
        e.stopPropagation();
        const key = g.dataset.group;
        const items = menu.querySelector('.dd-items[data-items="'+key+'"]');
        const willOpen = !items.classList.contains('open');
        menu.querySelectorAll('.dd-items').forEach(x=> x.classList.remove('open'));
        menu.querySelectorAll('.dd-group').forEach(x=>{ x.classList.remove('open'); const c=x.querySelector('.dd-chevron'); if(c) c.textContent='▸'; });
        if(willOpen){ items.classList.add('open'); g.classList.add('open'); const c=g.querySelector('.dd-chevron'); if(c) c.textContent='▾'; }
      });
    });
    // PWA install prompt
    window.addEventListener('beforeinstallprompt', (e)=>{
      e.preventDefault();
      deferredPrompt = e;
      updateInstallUI();
    });
    window.addEventListener('appinstalled', ()=>{
      deferredPrompt = null;
      Store.update(s=>{ s.appInstalled = true; s.installDismissed = true; });
      updateInstallUI();
      toast('📱 Installiert!');
    });

    // service worker
    if('serviceWorker' in navigator){ navigator.serviceWorker.register('sw.js').catch(()=>{}); }
    // ambient restore
    const amb = Store.get().settings.ambient;
    if(amb && amb!=='none') AudioFX.startAmbient(amb);
    // daily cue reminder check (every minute)
    setInterval(()=>{
      const s = Store.get();
      const t = s.settings.reminderTime || s.user.cueTime;
      if(!t || !s.settings.notifications) return;
      if(!('Notification' in window) || Notification.permission!=='granted') return;
      const now = new Date();
      const [hh,mm] = t.split(':').map(Number);
      if(now.getHours()===hh && now.getMinutes()===mm){
        const today = window.todayKey ? window.todayKey(now) : now.toISOString().slice(0,10);
        const todaySessions = (s.sessions||[]).filter(x=>x.startedAt && (window.dayKey ? window.dayKey(x.startedAt) : x.startedAt.slice(0,10))===today);
        if(todaySessions.length===0){
          new Notification('FocusForge', { body: 'Zeit für deine tägliche Session ⚡', icon: '' });
        }
      }
    }, 60000);
    // cookie consent banner
    const consent = localStorage.getItem('ff_cookie_consent');
    const banner = document.getElementById('cookieBanner');
    if(!consent && banner){ banner.style.display='flex'; }
    document.getElementById('cookieHomescreen')?.addEventListener('click', ()=>{ if(typeof window.showHomescreenGuide==='function') window.showHomescreenGuide(); });
    document.getElementById('cookieAccept')?.addEventListener('click', ()=>{ localStorage.setItem('ff_cookie_consent','seen'); banner.style.display='none'; toast(t('cookie.ok')); });
    document.getElementById('cookieDecline')?.addEventListener('click', ()=>{ localStorage.setItem('ff_cookie_consent','seen'); banner.style.display='none'; toast(t('cookie.ok')); });
    // initial
    const st = Store.get();
    const qfBtn = document.getElementById('quickFindBtn');
    if(qfBtn){
      qfBtn.style.display = st.onboarded ? 'flex' : 'none';
      qfBtn.addEventListener('click', ()=>{ if(typeof window.showQuickFind==='function') window.showQuickFind(); });
    }
    const resume = st.onboarded && st.lastView && window.Views[st.lastView] ? st.lastView : (st.onboarded ? 'home' : 'onboarding');
    navigate(resume);
    if(sessionStorage.getItem('ffResetDone')){ sessionStorage.removeItem('ffResetDone'); toast(t('msg.reset')); }
    // Kein automatisches Dialog-Willkommen mehr – Step 4: nach getaner Arbeit niemand begrüßen.
    // Start-Quest gehört zum alten Onboarding: nach Abschluss nie mehr automatisch zeigen.
    // daily reminder check
    if(st.settings.notifications) scheduleReminder();
  }
  function scheduleReminder(){
    // simple: notify after 2 hours of inactivity? skip complex; just set interval
    setInterval(()=>{
      if(document.visibilityState==='hidden' && 'Notification' in window && Notification.permission==='granted'){
        new Notification('FocusForge', { body: 'Zeit für eine 5-Minuten-Session? ⚡', icon: '' });
      }
    }, 1000*60*60*2);
  }

  window.addEventListener('DOMContentLoaded', init);
  // expose focus timer global for cleanup
  window._focusTimer = null;
})();
