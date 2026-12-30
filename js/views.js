// views.js
(function(){
  const main = () => document.getElementById('main');
  const esc = (s) => String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  // Vermeidungs-Momente: 1-Tap-Gefühls-Tag (Parkplatz + Abbruch). Kein Urteil, nur Information.
  const FEELINGS = [
    {id:'overwhelm', icon:'🌊'},
    {id:'boredom', icon:'🥱'},
    {id:'fear', icon:'😰'},
    {id:'defiance', icon:'😤'},
    {id:'exhaustion', icon:'🔋'},
  ];

  function html(s){ main().innerHTML = s; applyI18n(); }

  // P0-1: sichtbares, freundliches Pflichtfeld-Feedback statt stillem Scheitern.
  const ERR = {
    name:'Gib einen Namen ein – oder tippe auf „Überspringen“.',
    task:'Schreib kurz die Aufgabe, z. B. „E-Mail an …“.',
    start:'Schreib die eine Sache hin, mit der du anfangen willst.',
    plan:'Schreib zuerst einen Schritt hin.',
    side:'Schreib zuerst eine Sidequest hin.',
    newTask:'Schreib kurz die Aufgabe hin.',
    import:'Füge zuerst deine Daten ein.',
    gratitude:'Schreib einen Gedanken – oder tippe auf „Nichts“.',
    thought:'Schreib den Gedanken kurz hin.',
    mirror:'Wähle zuerst eine Antwort.',
    body:'Wähle mindestens eine Antwort.',
    shadow:'Schreib kurz, was du loswerden willst.',
    alchemy:'Schreib zuerst Blei und Gold hin.',
    habit:'Schreib zuerst die Gewohnheit hin.',
    ritual:'Schreib zuerst die Aufgabe hin.',
    account:'Gib dem Konto einen Namen.',
    amount:'Gib einen gültigen Betrag ein.',
    budget:'Gib ein Startbudget ab 0 ein.',
    subscription:'Name und Betrag fehlen.',
    finAmount:'Gib einen Betrag über 0 ein.',
    learn:'Thema und Minuten fehlen.',
    idea:'Schreib zuerst die Idee hin.',
    goal:'Schreib zuerst ein Ziel hin.',
    access:'E-Mail und Passwort fehlen.',
    goalpath:'Schreib zuerst das Ziel hin.',
    food:'Schreib hin, was du gegessen hast.',
    move:'Hake zuerst eine Bewegung ab.',
    diary:'Schreib eine Antwort – oder lass es ganz.',
    relation:'Schreib kurz, wofür du dankbar bist – oder wähle deine Batterie.',
    vision:'Schreib zuerst eine Vision – oder lass es.'
  };
  function markFieldError(id, message){
    const input = document.getElementById(id);
    if(!input) return;
    let err = document.getElementById(id+'Error');
    if(!err){
      err = document.createElement('div');
      err.className = 'field-error';
      err.id = id+'Error';
      err.setAttribute('role','alert');
      input.insertAdjacentElement('afterend', err);
    }
    err.textContent = t(message);
    input.classList.add('input-error');
    input.setAttribute('aria-invalid','true');
    try{ input.focus({preventScroll:true}); }catch(e){ input.focus(); }
    input.scrollIntoView({behavior:'smooth', block:'center'});
    const clear = ()=>{
      err.textContent='';
      input.classList.remove('input-error');
      input.removeAttribute('aria-invalid');
    };
    input.addEventListener('input', clear, {once:true});
    input.addEventListener('change', clear, {once:true});
  }
  let visitActions = 0, careShownThisVisit = false, limitShownThisVisit = false;
  const ACTION_TIPS = ['action.tip.1','action.tip.2','action.tip.3','action.tip.4'];
  function showActionTip(inputId){
    const input=document.getElementById(inputId);
    if(!input) return;
    let tip=document.getElementById(inputId+'ActionTip');
    if(!tip){
      tip=document.createElement('div');
      tip.id=inputId+'ActionTip';
      tip.className='action-tip';
      input.insertAdjacentElement('afterend', tip);
    }
    tip.textContent=t(ACTION_TIPS[new Date().getDate()%ACTION_TIPS.length]);
    input.addEventListener('input', ()=>{ tip.textContent=''; }, {once:true});
  }
  window.showActionTip = showActionTip;
  function scrollToNext(sel, delay){
    setTimeout(()=>{ const el=document.querySelector(sel); if(el) el.scrollIntoView({behavior:'smooth', block:'center'}); }, delay||120);
  }
  function noteAction(){
    visitActions++;
    if(visitActions>=5 && !careShownThisVisit && Store.get('carePromptDate')!==todayKey()){
      careShownThisVisit = true;
      Store.set('carePromptDate', todayKey());
      setTimeout(()=>{ if(typeof window.showCarePrompt==='function') window.showCarePrompt(); }, 600);
    }
    if(visitActions>=12 && !limitShownThisVisit && Store.get('careLimitDate')!==todayKey()){
      limitShownThisVisit = true;
      Store.set('careLimitDate', todayKey());
      setTimeout(()=>{ if(typeof window.showCareLimit==='function') window.showCareLimit(); }, 400);
    }
  }
  let finSelectedAccount = 'all';

  // ---------- Onboarding ----------
  function onboarding(){
    html(`
      <section class="view onboarding">
        <div class="card hero-card">
          <div class="dm-eyebrow">WILLKOMMEN</div>
          <h1>${esc(t('onboard.welcome.title'))}</h1>
          <p class="muted">${esc(t('onboard.welcome.sub'))}</p>
          <div class="row" style="margin-top:18px;flex-wrap:wrap">
            <button id="obStart" class="btn primary big">${esc(t('onboard.noName'))}</button>
            <button id="obProfileLater" class="btn ghost small">${esc(t('onboard.profileLater'))}</button>
          </div>
        </div>
      </section>
    `);
    const begin = (profileLater)=>{
      Store.update(s=>{
        s.onboarded=true;
        s.xp=0; s.level=1;
        s.profileAfterSuccess=!!profileLater;
        if(!s.firstUseDate) s.firstUseDate=new Date().toISOString();
      });
      AudioFX.click();
      App.navigate('mindset');
    };
    document.getElementById('obStart').onclick=()=>begin(false);
    document.getElementById('obProfileLater').onclick=()=>begin(true);
  }

  // ---------- Home ----------
  function greeting(){
    const h = new Date().getHours();
    if(h<5) return t('home.greeting.night');
    if(h<12) return t('home.greeting.morning');
    if(h<18) return t('home.greeting.afternoon');
    if(h<22) return t('home.greeting.evening');
    return t('home.greeting.night');
  }
  // Lokales Kalenderdatum – kein UTC, damit Einträge um 00:30 auf dem richtigen Tag landen.
  function todayKey(d0){ const d = d0 instanceof Date ? d0 : new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function dayKey(iso){ if(!iso) return ''; const d = new Date(iso); return isNaN(d.getTime()) ? String(iso).slice(0,10) : todayKey(d); }
  window.todayKey = todayKey; window.dayKey = dayKey;
  function home(){
    const st = Store.get();
    const openTasks = st.tasks.filter(t=>!t.done);
    // pick one thing: highest priority open, else first
    let one = null;
    if(openTasks.length){
      const prioRank = {high:0,med:1,low:2};
      one = [...openTasks].sort((a,b)=> (prioRank[a.priority]??1)-(prioRank[b.priority]??1) || (a.createdAt-b.createdAt))[0];
    }
    // Wenn noch keine offene Aufgabe da ist, spiegelt der nächste Schritt das bereits Getane.
    const todayGratitude = (st.gratitude||[]).find(g=>g.date===todayKey());
    const finishedTasks = (st.tasks||[]).filter(t=>t.done).length;
    let suggestion = null;
    if(!one){
      if(todayGratitude) suggestion = {title:t('next.gratitude'), sub:t('next.gratitude.sub'), view:'mindset'};
      else if(finishedTasks>0) suggestion = {title:t('next.taskdone'), sub:t('next.taskdone.sub'), view:'focus'};
      else suggestion = {title:t('next.start'), sub:t('next.start.sub'), view:'mindset'};
    }
    // Step 3: genau EIN dominanter nächster Schritt, abhängig vom echten Fortschritt.
    const hasGratitude = (st.gratitude||[]).length>0;
    const hasSession = st.sessions.length>0;
    const hasDoneTask = (st.tasks||[]).some(x=>x.done);
    let main;
    if(!st.mirrorProfile && !hasGratitude){
      main = {title:t('step3.procrast'), sub:'', cta:t('step3.begin'), go:()=>App.navigate('mindset')};
    } else if(!hasSession){
      main = {title:t('step3.focusQ'), sub:'', cta:t('step3.start5'), go:()=>{ Store.set('_pendingFocus',{method:'fivemin',taskId:null,duration:5}); App.navigate('focus'); }};
    } else if(!hasDoneTask){
      main = {title:t('step3.task'), sub:'', cta:t('step3.addTask'), go:()=>App.navigate('tasks')};
    } else if(one){
      main = {title:one.title, sub:one.nextAction?'→ '+one.nextAction:'', cta:t('step3.start5'), go:()=>{ Store.set('_pendingFocus',{method:'nextaction',taskId:one.id,duration:window.methodById('nextaction').dur}); App.navigate('focus'); }};
    } else {
      main = {title:t('step3.gratitudeNext'), sub:'', cta:t('next.go'), go:()=>App.navigate('mindset')};
    }
    const todaySessions = st.sessions.filter(s=> s.startedAt && dayKey(s.startedAt)===todayKey());
    const todayMin = todaySessions.reduce((a,s)=>a+(s.duration||0),0);
    const weekStart = new Date(); weekStart.setDate(weekStart.getDate()-weekStart.getDay());
    const weekWins = st.wins.filter(w=> new Date(w.date) >= weekStart).length;
    // habit strength: days with a session in the last 14
    const daySet = new Set();
    const cutoff = Date.now() - 14*86400000;
    st.sessions.forEach(s=>{ if(s.startedAt && new Date(s.startedAt).getTime()>=cutoff) daySet.add(dayKey(s.startedAt)); });
    const habitStrength = Math.round((daySet.size/14)*100);
    const weekKey = getWeekKey();
    const shieldAvailable = (st.streak.freezeWeek===weekKey) ? (st.streak.freezesUsed<1) : true;
    // vision anchor + changed-goal trace
    const visionLabels = {'1j':'In 1 Jahr','3j':'In 3 Jahren','10j':'In 10 Jahren','life':'Lifetime'};
    const visionKeys = ['1j','3j','10j','life'];
    const filledV = visionKeys.filter(k=> (st.visions||{})[k]);
    const activeVisionKey = filledV.length ? filledV[new Date().getDate() % filledV.length] : null;
    const changedGoals = (st.goals||[]).filter(g=> g.status==='changed' || g.status==='drift');
    // Wiederkehr: zählt echte Aktivität, nicht einen Streak-Zähler.
    const activeDates = [];
    (st.sessions||[]).forEach(x=>{ if(x.startedAt) activeDates.push(dayKey(x.startedAt)); });
    (st.gratitude||[]).forEach(x=>{ if(x.date) activeDates.push(x.date); });
    (st.journal||[]).forEach(x=>{ if(x.date) activeDates.push(x.date); });
    (st.meals||[]).forEach(x=>{ if(x.date) activeDates.push(x.date); });
    (st.trainingLog||[]).forEach(x=>{ if(x.date) activeDates.push(x.date); });
    const lastActive = activeDates.sort().slice(-1)[0];
    const daysAway = lastActive ? Math.floor((Date.now()-new Date(lastActive+'T00:00:00').getTime())/86400000) : 0;
    const showReturn = daysAway>=2 && st.returnSeenDate!==todayKey();
    if(showReturn) Store.set('returnSeenDate', todayKey());
    // 3-day guidance: Begleitung, kein Tor
    const start = st.firstUseDate ? new Date(st.firstUseDate) : new Date();
    const guidanceDay = 1; // nur beim ersten Home-Besuch, nicht als 3-Tage-Serie
    const seenDays = st.guidanceSeenDays||[];
    const showGuidance = st.onboarded && !seenDays.includes('home');
    const profile = st.user.profile;
    const recommended = window.METHODS.filter(m=>m.bestFor.includes(profile)).slice(0,3);
    html(`
      <section class="view home">
        <div class="hero">
          <h1>${greeting()}${st.user.name? ', '+esc(st.user.name):''} ${esc(st.user.emoji)}</h1>
          <p class="muted">${esc(t('home.subtitle'))}</p>
        </div>

${(()=>{ // 30-Tage-Echo: ein leiser Blick zurück, ohne Aufforderung
          const now = Date.now();
          const hit = (st.gratitude||[]).find(g=>{ const d=new Date(g.date).getTime(); return d && (now-d)>=28*86400000 && (now-d)<=32*86400000 && String(g.items||'').trim(); });
          if(!hit) return '';
          const days = Math.round((now-new Date(hit.date).getTime())/86400000);
          const txt = String(hit.items).trim().slice(0,140);
          return `<div class="card" style="border-color:var(--purple)"><h3>💌 ${esc(t('echo.days').replace('{n}',days))}</h3><p class="muted small" style="margin-top:4px">„${esc(txt)}${String(hit.items).trim().length>140?'…':''}"</p></div>`;
        })()}
        <div class="card one-thing main-action">
          <div class="one-thing-label" data-i18n="home.oneThing">Dein nächster Schritt</div>
          <div class="one-thing-title">${esc(main.title)}</div>
          ${main.sub?`<div class="one-thing-next">${esc(main.sub)}</div>`:''}
          <div class="one-thing-actions">
            <button class="btn primary big" id="homeMainBtn">${esc(main.cta)}</button>
          </div>
        </div>

<details class="home-more">
          <summary style="font-size:15px;color:var(--accent2);font-weight:600">✨ Für die Entdecker: der Rest wartet – nur aufklappen, wenn du magst.</summary>
          <div class="home-more-body">
${(() => {
          const goals = st.goals||[];
          const main = goals.find(g=>g.main) || goals[0];
          const side = goals.filter(g=>g!==main).slice(0,3);
          // Ein Ziel ist ein Schnappschuss, kein Dauerzustand. Nach 21 Tagen sanft nachfragen.
          const anchor = main ? (main.confirmed || main.created || '') : '';
          const anchorTs = anchor ? new Date(anchor).getTime() : NaN;
          const stillAsk = !!main && !Number.isNaN(anchorTs) && (Date.now()-anchorTs)>=21*86400000;
          return `<div class="card goal-snapshot" id="goalSnapshot">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
              <h3>🎯 ${esc(t('goal.your'))}</h3>
              <button class="btn ghost small" id="goalSnapshotMenu">⋯</button>
            </div>
            <p class="muted small" style="margin-top:6px">${esc(t('goal.mainlong'))}</p>
            ${main ? `<div class="snap-main"><span class="tag">HAUPTZIEL</span><strong>${esc(main.title)}</strong></div>${main.why?`<p class="snap-why">WARUM: ${esc(main.why)}</p>`:''}` : `<p class="muted small">Noch kein Hauptziel. Eins reicht – den Rest macht der Tag.</p>`}
            ${stillAsk ? `<div class="goal-still">
              <p class="muted small"><strong>Gilt dieses Ziel noch?</strong> <span>Menschen sind sprunghaft – das ist Information, kein Fehler.</span></p>
              <div class="row" style="margin-top:6px">
                <button class="btn ghost small" id="goalStillYes">Ja, gilt noch</button>
                <button class="btn ghost small" id="goalStillNo">Nein, ändern →</button>
              </div>
            </div>` : ''}
            ${side.length ? `<div class="snap-sides">${side.map(g=>`<span class="snap-side">${esc(g.title)}</span>`).join('')}</div>` : ''}
            <div id="goalSnapTools" style="display:none;margin-top:10px">
              <div class="row">
                <input id="snapSideInput" type="text" placeholder="Sidequest (max 3)" style="flex:1" />
                <button class="btn small" id="snapSideSave">+</button>
              </div>
              <div class="row" style="margin-top:8px">
                <input id="snapWhyInput" type="text" placeholder="WARUM des Hauptziels" value="${esc(main?.why||'')}" style="flex:1" />
                <button class="btn small" id="snapWhySave">Warum speichern</button>
              </div>
              <button class="btn ghost small" id="snapEdit" style="margin-top:8px">Hauptziel ändern →</button>
            </div>
            <div class="today-goal">
              <p class="muted small" style="margin-top:12px"><strong>${esc(t('goal.today'))}</strong></p>
              <input id="todayGoalText" type="text" value="${esc(st.todayGoal?.date===todayKey()?st.todayGoal.text:'')}" placeholder="${esc(t('goal.today.ph'))}" style="width:100%" />
              <div class="row" style="margin-top:6px">
                ${[0,1,2].map(i=>`<input class="todayGoalStep" data-step="${i}" type="text" value="${esc((st.todayGoal?.date===todayKey()?(st.todayGoal.steps||[]):[])[i]||'')}" placeholder="${esc(t('goal.step.ph'))}" style="flex:1" />`).join('')}
              </div>
              <button class="btn ghost small" id="todayGoalSave" style="margin-top:8px">${esc(t('goal.today.save'))}</button>
            </div>
          </div>`;
        })()}

        ${showGuidance ? (() => {
          const G = {
            1:{tag:'TAG 1 · ORIENTIERUNG', title:'Hier bist du. Mehr musst du heute nicht wissen.', body:'Dein nächster Schritt steht gleich darunter. Alles andere kann warten.', next:'Verstanden', view:null},
            2:{tag:'TAG 2 · WARUM JOURNALING WIRKT', title:'Aufschreiben macht sichtbar, was war.', body:(st.journal||[]).length ? `Gestern hast du geschrieben: „${esc((st.journal||[]).slice(-1)[0].text||'').slice(0,90)}" – nicht zum Analysieren, sondern damit du es siehst.` : 'Du musst nichts analysieren. Ein Satz reicht – damit du siehst, was war.', next:'Zum Tagebuch', view:'diary'},
            3:{tag:'TAG 3 · ROUTINE', title:'Routine ist kein Zwang. Sie ist Ruhe.', body:'Ein fester Ablauf nimmt dir Entscheidungen ab. Weniger Reibung, mehr Fokus – genau das ist das Start-Ritual.', next:'Start-Ritual ansehen', view:'habits'}
          }[guidanceDay];
          return `<div class="card guidance-card">
            <div class="dm-eyebrow">${G.tag} · ${guidanceDay}/3</div>
            <h3>${esc(G.title)}</h3>
            <p class="muted small">${G.body}</p>
            <div class="row" style="margin-top:10px">
              <button class="btn ghost small" id="guidanceOk">${esc(G.next)}</button>
              <button class="btn ghost small" id="guidanceMap">Sieh dich um →</button>
              <button class="btn ghost small" id="guidanceSkip">Überspringen</button>
            </div>
          </div>`;
        })() : ''}

        ${(() => {
          const gCount = (st.gratitude||[]).length;
          const sCount = (st.sessions||[]).length;
          const healthDone = (st.sleepLog||[]).length + (st.hydration||[]).length + (st.movementLog||[]).length > 0;
          const doneTasks = (st.tasks||[]).filter(x=>x.done).length;
          const steps = [
            {n:1, v:'mindset', i:'🌱', label:'Dankbarkeit', done:gCount>=3, progress:Math.min(gCount,3), total:3},
            {n:2, v:'focus', i:'🎯', label:'Fokus', done:sCount>=3, progress:Math.min(sCount,3), total:3},
            {n:3, v:'tasks', i:'✅', label:'Eine Aufgabe', done:doneTasks>=1, progress:Math.min(doneTasks,1), total:1},
            {n:4, v:'diary', i:'📓', label:'Tagebuch', done:(st.journal||[]).length>=1, progress:Math.min((st.journal||[]).length,1), total:1},
            {n:5, v:'health', i:'💚', label:'Gesundheit', done:healthDone, progress:healthDone?1:0, total:1},
            {n:6, v:'insights', i:'📊', label:'Sehen (Insights)', done:sCount>=5, progress:Math.min(sCount,5), total:5}
          ];
          const doneCount = steps.filter(s=>s.progress>0).length;
          const last = st.startChoice;
          const lang = (window.Store && window.Store.get('lang')) || 'de';
          const echo = last ? ({
            de: `Du bist heute bei ${last.icon} ${t(last.label)} gestartet.`,
            en: `Today you started with ${last.icon} ${t(last.label)}.`,
            es: `Hoy empezaste con ${last.icon} ${t(last.label)}.`
          }[lang] || `Du bist heute bei ${last.icon} ${last.label} gestartet.`) : '';
          return `<div class="card start-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3>${esc(t('Andere Wege'))}</h3><span class="muted small">${doneCount} von ${steps.length} unterwegs</span></div>
            <p class="muted small">${esc(t('Was du sonst noch tun kannst. Alles bleibt erreichbar.'))}</p>
            ${st.journeyLast ? `<p class="muted small">${esc(t('journey.continue'))} <button class="link-btn" id="journeyResume">${esc(st.journeyLast.label)} →</button></p>` : ''}
            <div class="start-entries">
              <button class="start-entry" data-start="mindset">
                <span class="se-icon">🌱</span>
                <span class="se-body"><strong>Bei dir anfangen</strong><small>Dankbarkeit &amp; ehrliches Hinschauen</small></span>
                <span class="se-arrow">→</span>
              </button>
              <div class="start-entry split">
                <span class="se-icon">🧭</span>
                <span class="se-body"><strong>Ziele anders definieren</strong><small>Wenn du schon weißt, wonach du suchst</small></span>
                <button class="btn ghost small" data-start="goalpath">Los →</button>
              </div>
              <button class="start-entry" data-start="inner" id="startInner">
                <span class="se-icon">🌑</span>
                <span class="se-body"><strong>An mir arbeiten</strong><small>Innenwelt – Tests, Schatten, Alchemie</small></span>
                <span class="se-arrow">→</span>
              </button>
              <div id="startInnerBox" class="start-inner-box" style="display:none">
                <button class="link-btn" data-inner="selftests">Selbsttests →</button>
                <button class="link-btn" data-inner="shadow">Schattenarbeit →</button>
                <button class="link-btn" data-inner="alchemy">Wahre Alchemie →</button>
                <button class="link-btn" data-inner="gateway">Gateway →</button>
              </div>
            </div>
            ${last ? `<p class="muted small start-echo">${esc(echo)}</p>` : ''}
            <p class="muted small" style="margin-top:10px">${esc(t('Deine Reise im Überblick'))}</p><div class="journey-divider"></div>
            <div class="journey-steps">
              ${steps.map(s=>`
                <button class="journey-step ${s.done?'done':(s.progress>0?'started':'')}" data-journey="${s.v}">
                  <div class="js-num">${s.done?'✅':s.n}</div>
                  <div class="js-icon">${s.i}</div>
                  <div class="js-info">
                    <div class="js-label">${esc(s.label)}</div>
                    <div class="js-bar"><div class="js-fill" style="width:${(s.progress/s.total*100)}%"></div></div>
                  </div>
                </button>
              `).join('')}
            </div>
            <p class="muted small" style="margin-top:8px">Du kannst bei jedem Schritt einsteigen. Ein winziger Schritt zählt.</p>
          </div>`;
        })()}

        

        

        <div class="card plan-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3>🗺️ Mein Plan</h3><span class="muted small">${(st.planSteps||[]).filter(s=>s.done).length}/${(st.planSteps||[]).length} Schritte</span></div>
          <p class="muted small">Schritt 1 ist dein Start. Weitere Schritte sind optional – damit du den Weg von oben siehst. Jeder Schritt ist eine eigene 5-Min-Session.</p>
          ${(st.planSteps||[]).map((s,i)=>`
            <div class="plan-step ${s.done?'done':''}">
              <div class="ps-num">${i+1}</div>
              <div class="ps-title">${esc(s.title)}</div>
              <button class="btn ghost small" data-plan-start="${i}">▶ 5 Min.</button>
              <button class="icon-btn" data-plan-del="${i}" title="Entfernen">🗑️</button>
            </div>
          `).join('')}
          <div id="planAddBox" style="display:none;margin-top:10px">
            <div class="row">
              <input id="planInput" type="text" placeholder="${(st.planSteps||[]).length?'Nächster Schritt (optional)':'Schritt 1: Was ist dein Ziel?'}" style="flex:1" />
              <button class="btn small" id="planAddSave">+</button>
            </div>
          </div>
          <button class="btn ghost small" id="planAddBtn" style="margin-top:10px">＋ Schritt hinzufügen</button>
        </div>

        <div class="card help-card">
          <h3>🛟 Brauchst du Hilfe?</h3>
          <p class="muted small">Kein Konto, keine Wartezeit. Kopiere den Prompt und frag eine KI, der du vertraust. Sie soll dich fragen – nicht micromanagen.</p>
          <div class="row" style="margin-top:8px">
            <input id="helpGoal" type="text" value="${esc((st.planSteps||[])[0]?.title||'')}" placeholder="Dein Ziel" style="flex:1" />
            <input id="helpN" type="number" value="3" min="1" max="8" style="width:60px" />
            <button class="btn ghost small" id="helpCopy">Prompt kopieren</button>
            <a href="https://venice.ai" target="_blank" rel="noopener" class="btn ghost small">Venice öffnen ↗</a>
          </div>
          <p class="muted small" id="helpPreview" style="margin-top:8px;font-style:italic"></p>
          <button class="btn ghost small" id="helpStart5" style="margin-top:8px">${esc(t('help.start5'))}</button>
        </div>


        <div class="row" style="margin-bottom:10px">
          <button class="btn primary small" id="openPicker" style="flex:1">🧭 ${esc(t('picker.cta'))}</button>
        </div>
        <div class="card mood-card" id="moodCard">
          <div class="row">
            <div>
              <div class="label" data-i18n="home.mood">Stimmung</div>
              <div class="emoji-scale" id="moodScale">
                ${['😫','😕','😐','🙂','😄'].map((e,i)=>`<button class="scale-btn" data-mood="${i+1}">${e}</button>`).join('')}
              </div>
              <div id="moodWhyBox" style="display:none;margin-top:8px">
                <input id="moodWhy" type="text" value="${esc(st._lastMoodWhy||'')}" placeholder="Warum fühlst du dich so? (nur für dich)" style="width:100%" />
              </div>
              <div id="moodShadowBox" style="display:none;margin-top:8px">
                <button class="link-btn" id="moodToShadow">${esc(t('mood.to.shadow'))}</button>
              </div>
            </div>
            <div>
              <div class="label" data-i18n="home.energy">Energie</div>
              <div class="emoji-scale" id="energyScale">
                ${['🪫','🔋','⚡','🔥','🚀'].map((e,i)=>`<button class="scale-btn" data-energy="${i+1}">${e}</button>`).join('')}
              </div>
            </div>
          </div>
        </div>

        

        ${st.firstSuccess && !st.user.name ? `<div class="card profile-hint-card" style="border-color:var(--accent2)">
          <h3>${esc(t('profile.card.title'))}</h3>
          <p class="muted small">${esc(t('profile.card.sub'))}</p>
          <button class="btn ghost small" id="profileHintBtn" style="margin-top:8px">${esc(t('profile.card.title'))}</button>
        </div>` : ''}

        


        ${(() => {
          const today = todayKey();
          const todaySessions = st.sessions.filter(s=> s.startedAt && dayKey(s.startedAt)===today);
          const cueTime = st.user.cueTime || st.settings.reminderTime;
          if(showReturn){
            return `<div class="card cue-card" id="returnCard" style="border-color:var(--accent)">
              <strong>💙 ${esc(t('return.title'))}</strong>
              <p class="muted small">${esc(t('return.sub'))}</p>
            </div>`;
          }
          if(cueTime && todaySessions.length===0){
            return `<div class="card cue-card">
              <strong>⏰ Zeit für deine tägliche Session</strong>
              <p class="muted small">Du hast heute noch nicht fokussiert. Ein winziger Schritt zählt.</p>
              <button class="btn ghost small" id="cueStartBtn">Jetzt 5 Min.</button>
            </div>`;
          }
          if(st.streak.lastShieldDate===today){
            return `<div class="card cue-card" style="border-color:var(--accent)">
              <strong>🛡️ Dein Schutz-Tag ist heute für dich da</strong>
              <p class="muted small">Du musst heute nichts nachholen. Morgen ist ein neuer Tag.</p>
            </div>`;
          }
          if(shieldAvailable && st.sessions.length>0){
            return `<div class="card" style="border-color:var(--accent)">
              <strong>🛡️ 1 Schutz-Tag diese Woche</strong>
              <p class="muted small">Wenn du einen Tag nicht kannst, greift er automatisch. Du musst nichts tun – er ist einfach für dich da.</p>
            </div>`;
          }
          return '';
        })()}
        ${(() => {
          const last = st.lastExportDate;
          const daysSinceExport = last ? Math.floor((Date.now()-new Date(last).getTime())/86400000) : 999;
          if(st.sessions.length>=5 && daysSinceExport>=7){
            return `<div class="card cue-card"><strong>💾 Backup empfohlen</strong><p class="muted small">Du hast ${st.sessions.length} Sessions. Exportiere deine Daten, um sie nicht zu verlieren.</p><button class="btn ghost small" onclick="App.navigate('insights')">Exportieren</button></div>`;
          }
          return '';
        })()}

        <div class="card home-vision-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <h3>🌅 Deine Longtime-Vision</h3>
            <button class="btn ghost small" onclick="App.navigate('goals')">Alle ansehen →</button>
          </div>
          ${activeVisionKey ? `
            <p class="home-vision-line"><span class="muted small">${visionLabels[activeVisionKey]}:</span> „${esc(st.visions[activeVisionKey])}"</p>
            <p class="muted small" style="margin-top:6px">Noch auf Kurs? Schau hin, was du festgelegt hast.</p>
            <div class="row" style="margin-top:8px">
              <button class="btn ghost small" id="visionOnTrack">✓ Ja, auf Kurs</button>
              <button class="btn ghost small" onclick="App.navigate('goals')">↻ Prüfen</button>
            </div>
          ` : `
            <p class="muted small">Du hast noch keine Langzeit-Vision. 1 Jahr, 3 Jahre, 10 Jahre, Lifetime – schreib sie auf.</p>
            <button class="btn ghost small" onclick="App.navigate('goals')" style="margin-top:8px">Visionen schreiben →</button>
          `}
          ${changedGoals.length ? `<div class="vision-change-trace">↻ ${changedGoals.length} ${changedGoals.length===1?'Ziel hat':'Ziele haben'} sich geändert oder stockt. <button class="link-btn" onclick="App.navigate('goals')">Nachsehen →</button></div>` : ''}
        </div>

        <div class="stats-grid">
          <div class="stat-card hero-stat"><div class="stat-val">${habitStrength}%</div><div class="stat-label">Gewohnheits-Stärke (14T)</div></div>
          <div class="stat-card"><div class="stat-val">${todayMin}</div><div class="stat-label" data-i18n="home.focusTime">Fokuszeit heute</div></div>
          <div class="stat-card"><div class="stat-val">${weekWins}</div><div class="stat-label" data-i18n="home.wins">Wins diese Woche</div></div>
          <div class="stat-card"><div class="stat-val">${openTasks.length}</div><div class="stat-label">Offene Aufgaben</div></div>
        </div>

        <div class="card">
          <h3 data-i18n="home.quick">Schnellstart</h3>
          <div class="quick-grid">
            ${recommended.map(m=>`
              <button class="quick-btn" data-method="${m.id}">
                <span class="quick-icon">${m.icon}</span>
                <span class="quick-name">${esc(methodName(m))}</span>
                <span class="quick-dur">${m.dur} min</span>
              </button>
            `).join('')}
            <button class="quick-btn" data-method="fivemin"><span class="quick-icon">⏱️</span><span class="quick-name">${esc(methodName(window.methodById('fivemin')))}</span><span class="quick-dur">5 min</span></button>
          </div>
        </div>

        <div class="card quote-card">
          <blockquote id="dailyQuote"></blockquote>
        </div>
        <div class="card challenge-card">
          <h3>🎯 ${t('home.quick')} – Tages-Challenge</h3>
          <p id="dailyChallenge" class="muted"></p>
          <button class="btn ghost small" id="challengeBtn">Annehmen</button>
        </div>

        <div class="card honest-card">
          <div class="label" data-i18n="home.honest">Ehrlich: Heute prokrastiniert?</div>
          <div class="row">
            <button class="btn ghost" id="honestYes" data-i18n="home.honest.yes">Ja, leider</button>
            <button class="btn ghost" id="honestNo" data-i18n="home.honest.no">Nein, ich war dran</button>
          </div>
          <div id="honestResp" class="muted small"></div>
        </div>

          </div>
        </details>

      </section>
    `);
    // handlers
    document.querySelectorAll('[data-journey]').forEach(b=> b.addEventListener('click', ()=>{
      AudioFX.click();
      const v = b.dataset.journey;
      App.navigate(v);
      if(v==='mindset') setTimeout(()=> document.getElementById('gratitudeAnchor')?.scrollIntoView({behavior:'smooth', block:'start'}), 80);
    }));
    // Start – drei Wege rein. Spiegel, kein Trichter: wir merken uns nur, wofür du dich entschieden hast.
    const markStart = (key, icon, label)=> Store.update(s=>{ s.startChoice = { key, icon, label, at: new Date().toISOString() }; });
    document.querySelectorAll('[data-start]').forEach(b=> b.addEventListener('click', ()=>{
      AudioFX.click();
      const key = b.dataset.start;
      if(key==='mindset'){
        markStart('mindset','🌱','Positives Mindset');
        App.navigate('mindset');
        setTimeout(()=> document.getElementById('gratitudeAnchor')?.scrollIntoView({behavior:'smooth', block:'start'}), 80);
      } else if(key==='mood'){
        markStart('mood','💙','Wie fühlst du dich?');
        document.getElementById('openPicker')?.addEventListener('click', ()=>{ AudioFX.click(); App.navigate('picker'); });
    document.getElementById('moodCard')?.scrollIntoView({behavior:'smooth', block:'center'});
        const box=document.getElementById('moodWhyBox');
        if(box) box.style.display='block';
        setTimeout(()=> document.getElementById('moodScale')?.querySelector('.scale-btn')?.focus(), 250);
      } else if(key==='goals'){
        markStart('goals','🎯','An Zielen arbeiten');
        document.getElementById('goalSnapshot')?.scrollIntoView({behavior:'smooth', block:'center'});
      } else if(key==='goalpath'){
        markStart('goalpath','🧭','Ziele anders definieren');
        App.navigate('goalpath');
      } else if(key==='inner'){
        const box=document.getElementById('startInnerBox');
        if(box) box.style.display = box.style.display==='none'?'flex':'none';
      }
    }));
    document.querySelectorAll('[data-inner]').forEach(b=> b.addEventListener('click', ()=>{
      AudioFX.click();
      markStart('inner','🌑','An dir arbeiten');
      App.navigate(b.dataset.inner);
    }));
    document.getElementById('journeyResume')?.addEventListener('click', ()=>{
      AudioFX.click();
      const v=Store.get('journeyLast')?.view;
      if(v && window.Views[v]) App.navigate(v);
    });
    document.getElementById('todayGoalSave')?.addEventListener('click', ()=>{
      const text=(document.getElementById('todayGoalText')?.value||'').trim();
      if(!text){ markFieldError('todayGoalText', ERR.goal); return; }
      const steps=[...document.querySelectorAll('.todayGoalStep')].map(x=>x.value.trim()).filter(Boolean);
      Store.update(s=>{
        s.todayGoal={date:todayKey(), text, steps};
        if(!s.planSteps) s.planSteps=[];
        steps.forEach(step=>{ if(!s.planSteps.some(p=>p.title===step)) s.planSteps.push({title:step, done:false}); });
      });
      AudioFX.success(); toast(t('goal.today.saved')); home();
    });
    document.getElementById('goalSnapshotMenu')?.addEventListener('click', ()=>{
      const box = document.getElementById('goalSnapTools');
      box.style.display = box.style.display==='none'?'block':'none';
    });
    document.getElementById('goalStillYes')?.addEventListener('click', ()=>{
      Store.update(s=>{ const g=(s.goals||[]).find(x=>x.main)||s.goals?.[0]; if(g) g.confirmed=todayKey(); });
      AudioFX.click();
      home();
    });
    document.getElementById('goalStillNo')?.addEventListener('click', ()=>{ AudioFX.click(); App.navigate('goals'); });
    document.getElementById('snapEdit')?.addEventListener('click', ()=>{ App.navigate('goals'); });
    document.getElementById('snapWhySave')?.addEventListener('click', ()=>{
      const why = (document.getElementById('snapWhyInput')?.value||'').trim();
      Store.update(s=>{
        const g = (s.goals||[]).find(x=>x.main) || s.goals?.[0];
        if(g) g.why = why;
      });
      AudioFX.success();
      toast('✍️ Warum gespeichert');
      home();
    });
    document.getElementById('snapSideSave')?.addEventListener('click', ()=>{
      const title = document.getElementById('snapSideInput').value.trim();
      if(!title){ markFieldError('snapSideInput', ERR.side); return; }
      const goalsNow = Store.get().goals||[];
      if(goalsNow.filter(g=>!g.main).length>=3){ toast('⚠️ Max 3 Sidequests'); return; }
      Store.update(s=>{
        if(!s.goals) s.goals=[];
        s.goals.push({id:Date.now(), title, vision:'Sidequest', category:'sinn', targetDate:'', status:'active', created:todayKey(), checkIns:[], history:[], main:false});
      });
      AudioFX.success();
      toast('🎯 Sidequest angelegt');
      home();
    });
    const startFocus = (methodId, task) => {
      Store.set('_pendingFocus', { method: methodId, taskId: task?task.id:null, duration: window.methodById(methodId).dur });
      App.navigate('focus');
    };
    document.getElementById('homeMainBtn')?.addEventListener('click', ()=>{ AudioFX.click(); main.go(); });
    document.getElementById('homeAddTask')?.addEventListener('click', ()=>{ App.navigate('tasks'); });
    document.getElementById('cueStartBtn')?.addEventListener('click', ()=>{ AudioFX.click(); Store.set('_pendingFocus', { method:'fivemin', taskId: null, duration:5 }); App.navigate('focus'); });
    const buildHelpPrompt = ()=>{
      const goal = (document.getElementById('helpGoal')?.value||'').trim();
      const n = Math.max(1, Math.min(8, +document.getElementById('helpN')?.value||3));
      const lang = (window.Store && window.Store.get('lang')) || 'de';
      const templates = {
        de: `Ich will an Folgendem arbeiten: ${goal||'mein aktuelles Ziel'}. Bitte unterteile das in ${n} Hauptschritte und für jeden in maximal 3 klar definierte Unterschritte. Stell mir zuerst die essenziellen Fragen, die du wirklich brauchst – kein Micromanaging, keine lange Liste, keine Motivationsfloskeln. Antworte kurz und konkret.`,
        en: `I want to work on: ${goal||'my current goal'}. Please break it into ${n} main steps and at most 3 clearly defined sub-steps for each. Ask me the essential questions you actually need first – no micromanaging, no long list, no motivational clichés. Answer briefly and concretely.`,
        es: `Quiero trabajar en: ${goal||'mi objetivo actual'}. Por favor divídelo en ${n} pasos principales y, para cada uno, en un máximo de 3 subpasos claramente definidos. Hazme primero las preguntas esenciales que realmente necesites – sin micromanaging, sin listas largas, sin clichés motivacionales. Responde de forma breve y concreta.`
      };
      return templates[lang] || templates.de;
    };
    const refreshHelp = ()=>{ const p=document.getElementById('helpPreview'); if(p) p.textContent='„'+buildHelpPrompt()+'“'; };
    refreshHelp();
    document.getElementById('helpGoal')?.addEventListener('input', refreshHelp);
    document.getElementById('helpN')?.addEventListener('input', refreshHelp);
    document.getElementById('helpCopy')?.addEventListener('click', ()=>{
      const prompt = buildHelpPrompt();
      if(navigator.clipboard) navigator.clipboard.writeText(prompt).then(()=> toast('📋 Prompt kopiert – bei Venice einfügen')).catch(()=> toast(prompt));
      else toast(prompt);
    });
    document.getElementById('helpStart5')?.addEventListener('click', ()=>{
      AudioFX.click();
      Store.set('_pendingFocus', {method:'fivemin', taskId:null, duration:5});
      App.navigate('focus');
    });
    document.getElementById('planAddBtn')?.addEventListener('click', ()=>{
      const box=document.getElementById('planAddBox');
      box.style.display = box.style.display==='none'?'block':'none';
      if(box.style.display==='block') document.getElementById('planInput')?.focus();
    });
    document.getElementById('planAddSave')?.addEventListener('click', ()=>{
      const title=(document.getElementById('planInput')?.value||'').trim();
      if(!title){ markFieldError('planInput', ERR.plan); return; }
      Store.update(s=>{ if(!s.planSteps) s.planSteps=[]; s.planSteps.push({title, done:false}); });
      AudioFX.success();
      toast('🗺️ Schritt angelegt');
      home();
    });
    document.querySelectorAll('[data-plan-start]').forEach(b=> b.addEventListener('click', ()=>{
      const i=+b.dataset.planStart;
      const step=Store.get().planSteps[i];
      Store.set('_pendingFocus', { method:'fivemin', taskId:null, duration:5, title:step?.title });
      App.navigate('focus');
    }));
    document.querySelectorAll('[data-plan-del]').forEach(b=> b.addEventListener('click', ()=>{
      Store.update(s=>{ s.planSteps.splice(+b.dataset.planDel,1); });
      home();
    }));
    const markGuidanceSeen = ()=> Store.update(s=>{ if(!s.guidanceSeenDays) s.guidanceSeenDays=[]; if(!s.guidanceSeenDays.includes('home')) s.guidanceSeenDays.push('home'); });
    document.getElementById('guidanceOk')?.addEventListener('click', ()=>{ markGuidanceSeen(); home(); });
    document.getElementById('guidanceMap')?.addEventListener('click', ()=>{ markGuidanceSeen(); App.navigate('map'); });
    document.getElementById('guidanceSkip')?.addEventListener('click', ()=>{ markGuidanceSeen(); home(); });
    document.getElementById('profileHintBtn')?.addEventListener('click', ()=>{ AudioFX.click(); showProfileSetup(); });
    document.getElementById('visionOnTrack')?.addEventListener('click', ()=>{ showOnTrackReflection(); });
    // daily quote rotation
    const quotes = (Store.get('lang')==='en') ? [
      'The best time was yesterday. The second best is now.',
      'You do not have to be great to start, but you have to start to be great.',
      'Small steps every day beat big leaps once a month.',
      'Done is better than perfect.',
      'Focus on the next 5 minutes, not the whole mountain.',
      'Your future self will thank you for starting today.'
    ] : [
      'Der beste Zeitpunkt war gestern. Der zweitbeste ist jetzt.',
      'Du musst nicht großartig sein, um zu beginnen – aber beginnen, um großartig zu werden.',
      'Kleine Schritte jeden Tag schlagen große Sprünge einmal im Monat.',
      'Fertig ist besser als perfekt.',
      'Konzentriere dich auf die nächsten 5 Minuten, nicht auf den ganzen Berg.',
      'Dein zukünftiges Ich wird es dir danken, dass du heute begonnen hast.'
    ];
    const q = quotes[new Date().getDate() % quotes.length];
    const qEl = document.getElementById('dailyQuote'); if(qEl) qEl.textContent = '„'+q+'“';
    const challenges = (Store.get('lang')==='en') ? [
      'Complete one 5-minute focus session.',
      'Add one task with a tiny next step.',
      'Log one win today.',
      'Do your hardest task first (eat the frog).',
      'Park 3 distractions instead of chasing them.'
    ] : [
      'Schließe eine 5-Minuten-Fokus-Session ab.',
      'Füge eine Aufgabe mit winzigem nächsten Schritt hinzu.',
      'Logge heute einen Win.',
      'Erledige zuerst deine schwerste Aufgabe (Eat the Frog).',
      'Parke 3 Ablenkungen statt ihnen nachzujagen.'
    ];
    const ch = challenges[new Date().getDate() % challenges.length];
    const chEl = document.getElementById('dailyChallenge'); if(chEl) chEl.textContent = ch;
    document.getElementById('challengeBtn')?.addEventListener('click', ()=>{ Store.update(s=>{ s.wins.push({id:Date.now(), text:'Challenge: '+ch, date:new Date().toISOString()}); }); AudioFX.success(); Confetti.burst(); toast('🎯'); App.navigate('insights'); });
    document.querySelectorAll('.quick-btn').forEach(b=> b.addEventListener('click', ()=>{ AudioFX.click(); startFocus(b.dataset.method, one); }));
    // mood/energy (store last)
    let moodVal=null, energyVal=null;
    // Stille Kontinuität: was du geschrieben hast, bleibt bei dir – ohne Toast, ohne Bewertung.
    document.getElementById('moodWhy')?.addEventListener('change', ()=>{
      const v=(document.getElementById('moodWhy').value||'').trim();
      Store.update(s=>{ s._lastMoodWhy=v; });
      if(v) showActionTip('moodWhy');
    });
    if(st._lastMood) document.querySelector(`#moodScale .scale-btn[data-mood="${st._lastMood}"]`)?.classList.add('selected');
    if(st._lastMoodWhy){
      const box=document.getElementById('moodWhyBox');
      if(box) box.style.display='block';
    }
    const syncMoodShadow = (val)=>{
      const box=document.getElementById('moodShadowBox');
      if(box) box.style.display = (val && val<=2) ? 'block' : 'none';
    };
    syncMoodShadow(st._lastMood);
    document.getElementById('moodToShadow')?.addEventListener('click', ()=>{ AudioFX.click(); App.navigate('shadow'); });
    document.querySelectorAll('#moodScale .scale-btn').forEach(b=> b.addEventListener('click', ()=>{
      document.querySelectorAll('#moodScale .scale-btn').forEach(x=>x.classList.remove('selected'));
      b.classList.add('selected');
      moodVal=+b.dataset.mood;
      Store.update(s=>{ s._lastMood=moodVal; });
      const why=document.getElementById('moodWhyBox');
      if(why){ why.style.display='block'; document.getElementById('moodWhy')?.focus(); }
      noteAction();
      syncMoodShadow(moodVal);
    }));
    document.querySelectorAll('#energyScale .scale-btn').forEach(b=> b.addEventListener('click', ()=>{ document.querySelectorAll('#energyScale .scale-btn').forEach(x=>x.classList.remove('selected')); b.classList.add('selected'); energyVal=+b.dataset.energy; Store.update(s=>{ s._lastEnergy=energyVal; }); toast('⚡'); }));
    document.getElementById('honestYes')?.addEventListener('click', ()=>{ document.getElementById('honestResp').textContent = t('home.honest.response.yes'); Store.update(s=>{ s.wins.push({id:Date.now(), text:'Ehrlich reflektiert', date:new Date().toISOString()}); }); });
    document.getElementById('honestNo')?.addEventListener('click', ()=>{ document.getElementById('honestResp').textContent = t('home.honest.response.no'); Confetti.burst(); });
  }

  function markTaskDone(id){
    Store.update(s=>{
      const tk = s.tasks.find(t=>t.id===id);
      if(tk){ tk.done=true; tk.completedAt=new Date().toISOString(); }
      s.xp += 10; recalcLevel(s);
      s.wins.push({id:Date.now(), text: (tk?tk.title:'Task')+' ✓', date:new Date().toISOString()});
    });
    AudioFX.success(); Confetti.burst();
    toast(t('msg.taskAdded')? 'Erledigt! 🎉' : 'Done!');
    home();
  }

  function recalcLevel(s){
    const newLevel = 1 + Math.floor(s.xp/100);
    if(newLevel > s.level){ s.level=newLevel; toast('Level up! '+newLevel+' 🎉'); }
    else s.level=newLevel;
  }

  // ---------- Methods ----------
  function methods(){
    const st = Store.get();
    const profile = st.user.profile;
    html(`
      <section class="view methods">
        <div class="hero">
          <h1 data-i18n="methods.title">Methoden-Bibliothek</h1>
          <p class="muted" data-i18n="methods.sub">20 wissenschaftlich fundierte Wege aus der Prokrastination. Wähle passend zu dir.</p>
        </div>
        <div class="method-grid">
          ${window.METHODS.map(m=>{
            const rec = m.bestFor.includes(profile);
            return `
            <article class="method-card ${rec?'recommended':''}" style="--accent:${m.color}">
              <div class="method-icon">${m.icon}</div>
              <h3>${esc(methodName(m))}</h3>
              <p class="muted small">${esc(methodDesc(m))}</p>
              <div class="method-meta">
                <span>⏱ ${m.dur} min</span>
                ${rec?`<span class="rec-badge">★ für dich</span>`:''}
              </div>
              <button class="btn primary small" data-method="${m.id}" data-i18n="methods.try">Jetzt ausprobieren</button>
            </article>`;
          }).join('')}
        </div>
      </section>
    `);
    document.querySelectorAll('[data-method]').forEach(b=> b.addEventListener('click', ()=>{
      AudioFX.click();
      Store.set('_pendingFocus', { method: b.dataset.method, taskId: null, duration: window.methodById(b.dataset.method).dur });
      App.navigate('focus');
    }));
  }

  // ---------- Tasks ----------
  // Task-Blocker-Gedächtnis: letzter Abbruch mit Gefühl + Methode, die bei dieser Aufgabe schon funktionierte.
  function taskBlocker(taskId){
    if(!taskId) return null;
    const st = Store.get();
    const aborts = (st.sessions||[]).filter(s=>s.completed===false && String(s.taskId)===String(taskId) && s.feeling);
    if(!aborts.length) return null;
    const last = aborts[aborts.length-1];
    const f = FEELINGS.find(x=>x.id===last.feeling);
    let line = f ? `${f.icon} ${esc(t('feel.'+f.id))}` : '';
    const done = (st.sessions||[]).filter(s=>s.completed!==false && String(s.taskId)===String(taskId) && window.methodById(s.method));
    if(done.length){ const mb = window.methodById(done[done.length-1].method); line += (line?' · ':'') + `${esc(t('task.rescue'))}: ${mb.icon} ${esc(methodName(mb))}`; }
    return line || null;
  }
  function tasks(filter='all'){
    const st = Store.get();
    let list = st.tasks;
    if(filter==='open') list = list.filter(t=>!t.done);
    if(filter==='done') list = list.filter(t=>t.done);
    html(`
      <section class="view tasks">
        <div class="hero">
          <h1 data-i18n="tasks.title">Aufgaben</h1>
          <p class="muted" data-i18n="tasks.sub">Definiere den kleinsten nächsten Schritt. Das ist der Schlüssel.</p>
        </div>
        <div class="card add-task-card">
          <input id="taskTitle" type="text" data-i18n-placeholder="tasks.placeholder" placeholder="Was willst du erledigen?" />
          <input id="taskNext" type="text" data-i18n-placeholder="tasks.nextAction.ph" placeholder="Nächster kleinster Schritt" />
          <div class="row">
            <select id="taskPrio">
              <option value="high">${t('tasks.priority.high')}</option>
              <option value="med" selected>${t('tasks.priority.med')}</option>
              <option value="low">${t('tasks.priority.low')}</option>
            </select>
            <input id="taskTag" type="text" data-i18n-placeholder="tasks.tag" placeholder="Tag" style="max-width:140px" />
            ${(st.goals||[]).filter(g=>g.status!=='done').length?`<select id="taskGoal" style="max-width:180px"><option value="">${esc(t('gc.unlinked'))}</option>${(st.goals||[]).filter(g=>g.status!=='done').map(g=>`<option value="${g.id}">${g.main?'👑 ':''}${esc(g.title)}</option>`).join('')}</select>`:''}
            <button id="addTaskBtn" class="btn primary">${t('common.add')}</button>
          </div>
        </div>
        <div class="filter-row">
          ${['all','open','done'].map(f=>`<button class="filter-btn ${filter===f?'active':''}" data-filter="${f}" data-i18n="tasks.filter.${f}">${f}</button>`).join('')}
        </div>
        <div class="task-list" id="taskList">
          ${list.length===0 ? `<div class="empty muted" data-i18n="tasks.empty">Noch keine Aufgaben.</div>` : list.map(tk=>`
            <div class="task-item ${tk.done?'done':''}">
              <button class="check-btn" data-toggle="${tk.id}">${tk.done?'✅':'⬜'}</button>
              <div class="task-body">
                <div class="task-title">${esc(tk.title)}</div>
                ${tk.nextAction?`<div class="task-next">→ ${esc(tk.nextAction)}</div>`:''}
                ${(()=>{ const bl = taskBlocker(tk.id); return bl? `<div class="task-next muted small">🧭 ${esc(t('task.blocked'))}: ${bl}</div>`:''; })()}
                <div class="task-meta">
                  ${(()=>{ const pr = ['high','med','low'].includes(tk.priority) ? tk.priority : 'med'; return `<span class="prio prio-${pr}">${esc(t('tasks.priority.'+pr))}</span>`; })()}
                  ${tk.tag?`<span class="tag">${esc(tk.tag)}</span>`:''}
                  ${tk.breakdown && tk.breakdown.length?`<span class="badge">${tk.breakdown.length} Teile</span>`:''}
                </div>
                ${tk.breakdown && tk.breakdown.length?`<ul class="breakdown">${tk.breakdown.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`:''}
              </div>
              <div class="task-actions">
                <button class="icon-btn" data-breakdown="${tk.id}" title="Break down">🧩</button>
                <button class="icon-btn" data-delete="${tk.id}" title="Delete">🗑️</button>
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    `);
    document.getElementById('addTaskBtn').onclick = ()=>{
      const title = document.getElementById('taskTitle').value.trim();
      if(!title){ markFieldError('taskTitle', ERR.task); return; }
      const next = document.getElementById('taskNext').value.trim();
      const prio = document.getElementById('taskPrio').value;
      const tag = document.getElementById('taskTag').value.trim();
      const goalSel = document.getElementById('taskGoal');
      const goalId = goalSel && goalSel.value ? goalSel.value : null;
      Store.update(s=>{ s.tasks.unshift({id:Date.now(), title, nextAction:next, priority:prio, tag, goalId, done:false, createdAt:Date.now(), breakdown:[]}); });
      AudioFX.click();
      toast(t('msg.taskAdded'));
      noteAction();
      tasks(filter);
      scrollToNext('#taskList .task-item');
    };
    document.querySelectorAll('[data-toggle]').forEach(b=> b.onclick=()=>{
      const id=+b.dataset.toggle;
      const tk = Store.get().tasks.find(t=>t.id===id);
      if(!tk) return;
      if(!tk.done){
        Store.update(s=>{ const t=s.tasks.find(x=>x.id===id); t.done=true; t.completedAt=new Date().toISOString(); s.xp+=10; recalcLevel(s); s.wins.push({id:Date.now(),text:t.title+' ✓',date:new Date().toISOString()}); });
        AudioFX.success(); Confetti.burst(); noteAction();
      } else {
        Store.update(s=>{ const t=s.tasks.find(x=>x.id===id); t.done=false; t.completedAt=null; });
      }
      tasks(filter);
    });
    document.querySelectorAll('[data-delete]').forEach(b=> b.onclick=()=>{
      const id=+b.dataset.delete;
      if(!confirm('Delete?')) return;
      Store.update(s=>{ s.tasks = s.tasks.filter(t=>t.id!==id); });
      toast(t('msg.deleted'));
      tasks(filter);
    });
    document.querySelectorAll('[data-breakdown]').forEach(b=> b.onclick=()=>{
      const id=+b.dataset.breakdown;
      const item = b.closest('.task-item');
      if(!item) return;
      const old = item.querySelector('.break-editor');
      if(old){ old.remove(); return; }   // zweiter Klick = zu-/klappen, nie toter Klick
      const tk = Store.get().tasks.find(t=>t.id===id);
      if(!tk) return;
      const ed = document.createElement('div');
      ed.className='break-editor';
      ed.style.cssText='display:flex;gap:6px;margin-top:6px;padding:6px;background:var(--card2);border-radius:8px';
      ed.innerHTML = `<input type="text" placeholder="Teilaufgaben, Komma getrennt" style="flex:1" value="${esc((tk.breakdown||[]).join(', '))}" /><button class="btn small primary">Speichern</button>`;
      item.appendChild(ed);
      const inp = ed.querySelector('input'); inp.focus();
      const save = ()=>{
        const parts = inp.value.split(',').map(x=>x.trim()).filter(Boolean);
        Store.update(s=>{ const t=s.tasks.find(x=>x.id===id); if(t) t.breakdown=parts; });
        toast(t('msg.saved'));
        tasks(filter);
      };
      ed.querySelector('button').onclick = save;
      inp.addEventListener('keydown', e=>{ if(e.key==='Enter') save(); if(e.key==='Escape') ed.remove(); });
    });
    document.querySelectorAll('.filter-btn').forEach(b=> b.onclick=()=> tasks(b.dataset.filter));
  }

  // ---------- Focus ----------
  let focusTimer = null, focusRemaining = 0, focusTotal = 0, focusRunning = false, focusMethod = null, focusTaskId = null, focusStartedAt = null, focusSessionStartAt = null, focusPausedAt=null, focusAccumulated=0;
  // P1-2: Einmal-Pro-Sessions-Flag. true nach Completion oder Abort-Log;
  // verhindert Doppel-XP/Doppel-Session bei Re-Render oder doppeltem Klick.
  let focusSettled = false;
  function focus(){
    const pendingRaw = Store.get()._pendingFocus;
    const autoStart = !!pendingRaw;
    const pending = pendingRaw || { method:'fivemin', taskId:null, duration:5 };
    Store.set('_pendingFocus', null);
    focusMethod = pending.method || 'fivemin';
    focusTaskId = pending.taskId || null;
    if(pending.title){
      const id = Date.now();
      Store.update(s=>{ if(!s.tasks) s.tasks=[]; s.tasks.unshift({id, title:pending.title, nextAction:'Ein Schritt, 5 Minuten', priority:'high', tag:'Plan', done:false, createdAt:id, breakdown:[]}); });
      focusTaskId = id;
    }
    const m = window.methodById(focusMethod);
    focusTotal = Math.min(120, Math.max(1, +pending.duration || m.dur || 5)) * 60; // P1-2: Dauer geklemmt (1..120 min)
    focusRemaining = focusTotal;
    focusRunning = false; focusAccumulated = 0; focusStartedAt = null; focusSessionStartAt = null;
    focusSettled = false; // neuer View-Aufbau = neue Session
    const st = Store.get();
    const tasks = st.tasks.filter(t=>!t.done);
    html(`
      <section class="view focus">
        <div class="hero">
          <h1 data-i18n="focus.title">Fokus-Session</h1>
          ${pending.fromSelfTest ? `<p class="muted">${esc(t('focus.selftest.line'))}</p>` : ''}
        </div>
        <div class="focus-layout">
          <div class="card focus-timer-card">
            ${(() => {
              const s = Store.get();
              if(s.visionImage) return `<div class="session-vision" id="sessionVision"><img src="${esc(s.visionImage)}" alt="Deine Vision" /><span>Du machst das für dieses Bild.</span></div>`;
              const keys = ['1j','3j','10j','life'];
              const labels = {'1j':'In 1 Jahr','3j':'In 3 Jahren','10j':'In 10 Jahren','life':'Lifetime'};
              const filled = keys.filter(k=> (s.visions||{})[k]);
              if(!filled.length) return '';
              const k = filled[new Date().getDate() % filled.length];
              return `<div class="session-vision-text" id="sessionVision"><span class="sv-label">${labels[k]}</span><span>„${esc(s.visions[k])}"</span></div>`;
            })()}
            <div class="companion" id="companion">${esc(Store.get().user.emoji||'🦊')}</div>
            <div class="method-banner" id="methodBanner">${window.methodById(focusMethod).icon} ${esc(methodName(window.methodById(focusMethod)))}</div>
            <div class="breathe" id="breathe">${t('focus.breathe')}</div>
            <div class="timer-ring">
              <svg viewBox="0 0 200 200" class="ring-svg">
                <circle cx="100" cy="100" r="90" class="ring-bg"/>
                <circle cx="100" cy="100" r="90" class="ring-fg" id="ringFg" stroke-dasharray="565.5" stroke-dashoffset="0"/>
              </svg>
              <div class="timer-text" id="timerText">${fmtTime(focusRemaining)}</div>
            </div>
            <div class="timer-controls">
              <button class="btn primary big" id="startBtn">${t('common.start')}</button>
              <button class="btn ghost" id="pauseBtn">${t('common.pause')}</button>
              <button class="btn ghost" id="stopBtn">${t('common.stop')}</button>
            </div>
            <div class="ambient-row">
              <label>🎵</label>
              <select id="ambientSelect">
                <option value="none">${t('ambient.none')}</option>
                <option value="rain">${t('ambient.rain')}</option>
                <option value="brown">${t('ambient.brown')}</option>
                <option value="ocean">${t('ambient.ocean')}</option>
              </select>
            </div>
          </div>

         <details class="focus-more"><summary>${esc(t('focus.more'))}</summary>
<div class="card focus-setup">
            <div class="field">
              <label data-i18n="focus.method">Methode</label>
              ${(()=>{ const b=bestMethodNow(); if(!b) return ''; const mb=window.methodById(b.id); return `<button type="button" class="btn ghost small" id="methodSuggest" data-m="${b.id}" style="margin-bottom:8px">🎯 ${esc(t('focus.suggest'))}: ${mb? mb.icon+' '+esc(methodName(mb)) : esc(b.id)} · ${b.done}/${b.total} · ${b.rate}% · ${b.lift>=0?'+':''}${b.lift} ${esc(t('home.mood'))}</button>`; })()}
              <select id="focusMethod">
                ${window.METHODS.map(m=>`<option value="${m.id}" ${m.id===focusMethod?'selected':''}>${m.icon} ${esc(methodName(m))}</option>`).join('')}
              </select>
              <p class="field-hint" id="methodHint">${esc(methodDesc(window.methodById(focusMethod)))}</p>
            </div>
            <div class="field">
              <label data-i18n="focus.duration">Dauer (Min)</label>
              <input id="focusDur" type="number" min="1" max="120" value="${Math.round(focusTotal/60)}" />
              <div class="dur-presets">
                ${[2,5,10,15,25,45].map(v=>`<button class="dur-preset ${Math.round(focusTotal/60)===v?'selected':''}" data-dur="${v}">${v}′</button>`).join('')}
              </div>
              <p class="field-hint">${t('hint.duration')}</p>
            </div>
            <div class="field">
              <label data-i18n="focus.task">Aufgabe (optional)</label>
              <select id="focusTask">
                <option value="">—</option>
                ${tasks.map(t=>`<option value="${t.id}" ${t.id===focusTaskId?'selected':''}>${esc(t.title)}</option>`).join('')}
                <option value="__new">＋ ${esc(t('focus.tasknew'))}</option>
              </select>
              <div id="newTaskBox" style="display:none;margin-top:8px">
                <div class="row">
                  <input id="newTaskTitle" type="text" placeholder="Was willst du jetzt angehen?" style="flex:1" />
                  <button class="btn small" id="newTaskSave">${esc(t('common.add'))}</button>
                </div>
                <p class="field-hint">${esc(t('focus.onething.hint'))}</p>
              </div>
              <p class="field-hint">${t('hint.task')}</p>
            </div>
            <div class="field">
              <label data-i18n="focus.intent">Implementierungs-Intention (Wenn … dann …)</label>
              <input id="focusIntent" type="text" data-i18n-placeholder="focus.intent.ph" placeholder="Wenn ich mich an den Schreibtisch setze, dann öffne ich zuerst …" value="${esc(st._lastIntent||'')}" />
              <p class="field-hint">${t('hint.intent')}</p>
            </div>
            <div class="field">
              <label data-i18n="focus.mood.before">Stimmung vorher</label>
              <div class="emoji-scale" id="moodBefore">
                ${['😫','😕','😐','🙂','😄'].map((e,i)=>`<button class="scale-btn" data-val="${i+1}">${e}</button>`).join('')}
              </div>
              <p class="field-hint">${t('hint.mood')}</p>
            </div>
          </div>

          <div class="card parking-card">
            <h3 data-i18n="focus.parking">Ablenkungs-Parkplatz</h3>
            <p class="field-hint" style="margin-bottom:10px">${t('hint.parking')}</p>
            <div class="parking-input">
              <input id="parkInput" type="text" data-i18n-placeholder="focus.parking.ph" placeholder="Gedanke notieren…" />
              <button id="parkBtn" class="btn small">Parken</button>
            </div>
            <ul id="parkList" class="park-list"></ul>
          </div>
        </div>
      </details>
      </section>
    `);
    // Timer-Steuerung (Listener waren beim quiet-timer-Refactor verloren gegangen)
    document.getElementById('startBtn')?.addEventListener('click', ()=>{ AudioFX.click(); startFocusSession(); });
    document.getElementById('methodSuggest')?.addEventListener('click', (e)=>{
      const id = e.currentTarget.dataset.m;
      const sel = document.getElementById('focusMethod');
      if(sel) sel.value = id;
      focusMethod = id;
      const mb = window.methodById(id);
      const banner = document.getElementById('methodBanner');
      if(banner && mb) banner.textContent = `${mb.icon} ${methodName(mb)}`;
      const hint = document.getElementById('methodHint');
      if(hint) hint.textContent = methodDesc(mb);
      AudioFX.click();
    });
    document.getElementById('pauseBtn')?.addEventListener('click', ()=>{ AudioFX.click(); pauseFocusSession(); });
    document.getElementById('stopBtn')?.addEventListener('click', ()=>{ AudioFX.click(); stopFocusSession(true); });
    document.getElementById('focusDur')?.addEventListener('change', ()=>{
      if(focusRunning) return;
      const mins = Math.min(120, Math.max(1, +document.getElementById('focusDur').value||5)); // P1-2: 1..120 min
      document.getElementById('focusDur').value = mins;
      focusTotal = mins*60;
      focusRemaining = focusTotal;
      updateTimerUI();
    });
    // Audit P0-3: jede sichtbare Einstellung wirkt – nichts Dekoratives.
    document.getElementById('ambientSelect')?.addEventListener('change', (e)=>{
      const v = e.target.value;
      Store.update(s=>{ s.settings.ambient = v; });
      if(v==='none') AudioFX.stopAmbient(); else AudioFX.startAmbient(v);
    });
    document.querySelectorAll('.dur-preset').forEach(b=> b.addEventListener('click', ()=>{
      if(focusRunning) return;
      const v = Math.min(120, Math.max(1, +b.dataset.dur||5)); // P1-2: auch Presets geklemmt
      const durIn = document.getElementById('focusDur');
      if(durIn) durIn.value = v;
      focusTotal = v*60; focusRemaining = focusTotal;
      document.querySelectorAll('.dur-preset').forEach(x=>x.classList.toggle('selected', x===b));
      updateTimerUI(); AudioFX.click();
    }));
    document.getElementById('focusMethod')?.addEventListener('change', (e)=>{
      focusMethod = e.target.value;
      const m = window.methodById(focusMethod);
      const banner = document.getElementById('methodBanner');
      if(banner && m) banner.textContent = `${m.icon} ${methodName(m)}`;
      const hint = document.getElementById('methodHint');
      if(hint) hint.textContent = methodDesc(m);
      AudioFX.click();
    });
    const taskSel = document.getElementById('focusTask');
    taskSel?.addEventListener('change', ()=>{
      const box = document.getElementById('newTaskBox');
      if(box) box.style.display = (taskSel.value==='__new') ? 'block' : 'none';
      if(taskSel.value==='__new') document.getElementById('newTaskTitle')?.focus();
    });
    document.getElementById('newTaskSave')?.addEventListener('click', ()=>{
      const input = document.getElementById('newTaskTitle');
      const v = (input?.value||'').trim();
      if(!v){ markFieldError('newTaskTitle', ERR.newTask); return; }
      const id = Date.now();
      Store.update(s=>{ if(!s.tasks) s.tasks=[]; s.tasks.unshift({id, title:v, nextAction:'', priority:'med', tag:'Fokus', done:false, createdAt:id, breakdown:[]}); });
      const opt = document.createElement('option');
      opt.value = String(id); opt.textContent = v;
      taskSel.insertBefore(opt, taskSel.querySelector('option[value="__new"]'));
      taskSel.value = String(id);
      focusTaskId = id;
      const box = document.getElementById('newTaskBox');
      if(box) box.style.display='none';
      AudioFX.success(); toast(t('msg.saved'));
    });
    // Intention bleibt leise bei dir – gleiches Muster wie die Mood-Why-Notiz.
    document.getElementById('focusIntent')?.addEventListener('change', ()=>{
      const v = (document.getElementById('focusIntent').value||'').trim();
      Store.update(s=>{ s._lastIntent = v; });
      if(v) showActionTip('focusIntent');
    });
    // Stimmung vorher = dieselbe Stimmung, die die Session als moodBefore loggt.
    if(st._lastMood) document.querySelector(`#moodBefore .scale-btn[data-val="${st._lastMood}"]`)?.classList.add('selected');
    document.querySelectorAll('#moodBefore .scale-btn').forEach(b=> b.addEventListener('click', ()=>{
      document.querySelectorAll('#moodBefore .scale-btn').forEach(x=>x.classList.remove('selected'));
      b.classList.add('selected');
      Store.update(s=>{ s._lastMood = +b.dataset.val; });
      noteAction();
    }));
    const parkInput = document.getElementById('parkInput');
    document.getElementById('parkBtn')?.addEventListener('click', ()=>{
      const v = (parkInput?.value||'').trim();
      if(!v){ parkInput?.focus(); return; }
      const newId = Date.now();
      Store.update(s=>{ s.distractions.push({id:newId, text:v, date:new Date().toISOString(), feeling:null}); });
      AudioFX.click();
      if(parkInput) parkInput.value='';
      renderParkList();
      showFeelModal({
        titleKey:'feel.park.title',
        hint:v,
        apply:(s,f)=>{ const d=s.distractions.find(x=>x.id===newId); if(d) d.feeling=f; },
        onDone:()=>renderParkList()
      });
    });
    parkInput?.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); document.getElementById('parkBtn')?.click(); } });
    renderParkList();
    if(autoStart) startFocusSession();
  }

  function fmtTime(sec){
    const m = Math.floor(sec/60); const s = sec%60;
    return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  }
  function stopFocusTimer(){
    if(focusTimer){ clearInterval(focusTimer); focusTimer=null; }
    focusRunning=false;
  }
  window.stopFocusTimer = stopFocusTimer;
  function updateTimerUI(){
    const txt=document.getElementById('timerText');
    if(!txt) return;
    txt.textContent = fmtTime(focusRemaining);
    const pct = focusTotal>0 ? (focusRemaining/focusTotal) : 1;
    const circ = 2*Math.PI*90;
    document.getElementById('ringFg').setAttribute('stroke-dashoffset', String(circ*(1-pct)));
  }
  // Methoden-Vorschlag für jetzt: Abschlussrate + Mood-Lift + Tageszeit-Affinität (±2h), erst ab 3 Sessions.
  function bestMethodNow(){
    const st = Store.get();
    const all = st.sessions||[];
    if(all.length < 3) return null;
    const h = new Date().getHours();
    const stats = {};
    all.forEach(s=>{
      if(!s.method) return;
      if(!stats[s.method]) stats[s.method]={total:0, done:0, moodSum:0, moodN:0, window:0};
      stats[s.method].total++;
      if(s.completed!==false) stats[s.method].done++;
      if(typeof s.moodBefore==='number' && typeof s.moodAfter==='number' && s.startedAt && new Date(s.startedAt).getTime() >= Date.now()-14*86400000){ stats[s.method].moodSum += (s.moodAfter - s.moodBefore); stats[s.method].moodN++; }
      if(s.startedAt && Math.abs(new Date(s.startedAt).getHours() - h) <= 2) stats[s.method].window++;
    });
    let best = null;
    Object.entries(stats).forEach(([id,m])=>{
      if(m.total < 3) return; // Audit P1: 1/1 ist kein Ranking
      const score = (m.done/m.total) + 0.25*Math.max(-1, Math.min(1, (m.moodN? m.moodSum/m.moodN : 0)/2)) + Math.min(0.15, m.window*0.05);
      if(!best || score > best.score) best = {id, score, rate: Math.round(m.done/m.total*100), lift: m.moodN ? +(m.moodSum/m.moodN).toFixed(1) : 0, done: m.done, total: m.total};
    });
    return (best && best.rate >= 50) ? best : null;
  }
  function startFocusSession(){
    if(focusRunning) return;
    // P0-4 Guard: Nach Pause = Fortsetzen statt Reset; vor erstem Start gibt es nichts zu starten.
    if(focusStartedAt && focusRemaining>0 && focusRemaining<focusTotal){ pauseFocusSession(); return; }
    focusMethod = document.getElementById('focusMethod').value;
    const selTask = document.getElementById('focusTask').value;
    focusTaskId = (selTask && selTask!=='__new') ? selTask : null;
    const dur = Math.min(120, Math.max(1, +document.getElementById('focusDur').value || 5)); // P1-2: 1..120 min
    const durIn = document.getElementById('focusDur');
    if(durIn) durIn.value = dur;
    focusTotal = dur*60;
    focusRemaining = focusTotal;
    focusSettled = false; // P1-2: erst ein echter Neustart erlaubt das nächste Loggen
    if(!focusSessionStartAt) focusSessionStartAt = Date.now();
    focusRunning = true;
    focusStartedAt = Date.now();
    AudioFX.chime();
    document.getElementById('breathe').style.display='none';
    if(focusTimer) clearInterval(focusTimer); // P1-2: nie zwei Ticks parallel
    focusTimer = setInterval(tickFocus, 1000);
    document.getElementById('startBtn').textContent = t('common.running')||'Läuft…';
    document.getElementById('startBtn').disabled = true;
    document.getElementById('pauseBtn').textContent = t('common.pause');
  }
  function tickFocus(){
    const elapsed = Math.floor((Date.now()-focusStartedAt)/1000);
    focusRemaining = Math.max(0, focusTotal - elapsed);
    updateTimerUI();
    if(focusRemaining<=0){ clearInterval(focusTimer); focusTimer=null; focusRunning=false; completeFocusSession(); }
  }
  function pauseFocusSession(){
    if(!focusRunning){
      // P1-2: Vor dem ersten Start gibt es nichts zu pausieren – kein heimlicher Start.
      if(!focusStartedAt || focusRemaining<=0 || focusRemaining>=focusTotal) return;
      // Resume: Tick-Intervall korrekt fortsetzen, Buttons in Uhr-Logik bringen.
      focusRunning=true;
      focusStartedAt = Date.now() - (focusTotal-focusRemaining)*1000;
      if(focusTimer) clearInterval(focusTimer); // P1-2: nie zwei Ticks parallel
      focusTimer = setInterval(tickFocus,1000);
      document.getElementById('pauseBtn').textContent = t('common.pause');
      document.getElementById('startBtn').textContent = t('common.running');
      document.getElementById('startBtn').disabled = true;
      return;
    }
    clearInterval(focusTimer); focusTimer=null; focusRunning=false;
    document.getElementById('pauseBtn').textContent = t('common.resume');
    document.getElementById('startBtn').textContent = t('common.paused');
    document.getElementById('startBtn').disabled = false; // P1-2: Start bleibt klickbar (Resume-Pfad)
  }
  function stopFocusSession(aborted){
    if(focusTimer){ clearInterval(focusTimer); focusTimer=null; }
    focusRunning=false;
    AudioFX.stopAmbient();
    if(!aborted) completeFocusSession();
    else showAbortModal();
  }
  // Abbruch ist Information, kein Versagen: Partial-Dauer + optionales Gefühl landen im Log.
  function showAbortModal(){
    // P1-2: Abort-Log ist ebenfalls einmal pro Session.
    if(focusSettled) return;
    // P0-4 Guard: Vor Start oder 0-Minuten gibt es nichts zu loggen.
    if(!focusStartedAt || (focusTotal - focusRemaining) <= 0){ toast(t('focus.aborted')); App.navigate('home'); return; }
    focusSettled = true;
    const durMin = Math.max(0, Math.round((focusTotal - focusRemaining)/60));
    const startedAtIso = new Date(focusSessionStartAt||Date.now()).toISOString();
    const taskId = focusTaskId, method = focusMethod;
    const hintTask = (Store.get().tasks||[]).find(t=>String(t.id)===String(taskId));
    showFeelModal({
      titleKey:'feel.title',
      hint: hintTask ? (hintTask.title||'') : '',
      apply:(s,f)=>{
        s.sessions.push({id:Date.now(), method, duration:durMin, completed:false, startedAt:startedAtIso, taskId, feeling:f});
      },
      onDone:()=>App.navigate('home')
    });
  }
  function completeFocusSession(){
    // P1-2: idempotent – Completion logged/vergibt XP genau einmal pro Session.
    if(focusSettled) return;
    focusSettled = true;
    const durMin = Math.round((focusTotal - focusRemaining)/60) || Math.round(focusTotal/60);
    const moodAfter = null;
    let firstSuccess = false;
    Store.update(s=>{
      if(!s.firstUseDate) s.firstUseDate=new Date().toISOString();
      if(!s.firstSuccess){ s.firstSuccess=true; firstSuccess=true; }
      s.sessions.push({id:Date.now(), method:focusMethod, duration:durMin, completed:true, startedAt:new Date(focusSessionStartAt||Date.now()).toISOString(), taskId:focusTaskId, moodBefore: s._lastMood||null, moodAfter });
      s.xp += 5 + Math.floor(durMin/5); recalcLevel(s);
      if(focusTaskId){ const tk=s.tasks.find(t=>t.id==focusTaskId); if(tk){ /* not auto-done */ } }
      updateStreak(s);
    });
    checkBadges();
    AudioFX.success(); Confetti.burst();
    toast(t('focus.completed'));
    noteAction();
    if(firstSuccess){ App.navigate('home'); }
    else { App.navigate('insights'); setTimeout(()=> showMoodModal(), 400); }
  }
  function updateStreak(s){
    const today = todayKey();
    if(s.streak.lastDate === today) return;
    // check yesterday
    const yest = new Date(); yest.setDate(yest.getDate()-1); const yKey = todayKey(yest);
    if(s.streak.lastDate === yKey){ s.streak.current += 1; }
    else if(s.streak.lastDate === null){ s.streak.current = 1; }
    else {
      // missed days: allow one freeze per week
      const weekKey = getWeekKey();
      if(s.streak.freezeWeek !== weekKey){ s.streak.freezesUsed=0; s.streak.freezeWeek=weekKey; }
      if(s.streak.freezesUsed < 1){
        s.streak.freezesUsed += 1; s.streak.current += 1; // grace
        s.streak.lastShieldDate = today;
      } else {
        s.streak.current = 1;
      }
    }
    s.streak.lastDate = today;
    if(s.streak.current > s.streak.longest) s.streak.longest = s.streak.current;
  }
  function getWeekKey(){ const d=new Date(); const y=d.getFullYear(); const w=Math.ceil(((d-new Date(y,0,1))/86400000 + new Date(y,0,1).getDay()+1)/7); return y+'-W'+w; }
  function renderParkList(){
    const list = document.getElementById('parkList'); if(!list) return;
    const items = Store.get().distractions.slice(-20).reverse(); // neueste zuerst (Audit P1)
    list.innerHTML = items.map(d=>{
      const f = d.feeling ? FEELINGS.find(x=>x.id===d.feeling) : null;
      const chip = f ? ` <span class="muted small">${f.icon} ${esc(t('feel.'+f.id))}</span>` : '';
      return `<li>${esc(d.text)} <span class="muted small">${new Date(d.date).toLocaleTimeString()}</span>${chip}</li>`;
    }).join('');
  }

  // ---------- Insights ----------
  function insights(){
    const st = Store.get();
    const allSessions = st.sessions||[];
    const sessions = allSessions.filter(s=>s.completed!==false);
    const totalMin = sessions.reduce((a,s)=>a+(s.duration||0),0);
    // habit strength: days active in last 14
    const daySet = new Set();
    const cutoff = Date.now() - 14*86400000;
    sessions.forEach(s=>{ if(s.startedAt && new Date(s.startedAt).getTime()>=cutoff) daySet.add(dayKey(s.startedAt)); });
    const habitStrength = Math.round((daySet.size/14)*100);
    const doneTasks = st.tasks.filter(t=>t.done).length;
    const weekStart = new Date(); weekStart.setDate(weekStart.getDate()-weekStart.getDay()); weekStart.setHours(0,0,0,0);
    const weekSessions = sessions.filter(s=> new Date(s.startedAt) >= weekStart);
    const weekMin = weekSessions.reduce((a,s)=>a+(s.duration||0),0);
    const weekTasks = st.tasks.filter(t=>t.done && t.completedAt && new Date(t.completedAt)>=weekStart).length;
    // Audit P1: EIN echter Vorschlag statt Überschrift=Button→Home. Gleiche Logik wie home().
    const openTasks = st.tasks.filter(t=>!t.done);
    const prioRank = {high:0,med:1,low:2};
    const oneTask = openTasks.length ? [...openTasks].sort((a,b)=> (prioRank[a.priority]??1)-(prioRank[b.priority]??1) || (a.createdAt-b.createdAt))[0] : null;
    const gratToday = (st.gratitude||[]).some(g=>g.date===todayKey());
    const finishedCount = st.tasks.filter(x=>x.done).length;
    let nxt;
    if(oneTask){
      nxt = { title: oneTask.title, sub: oneTask.nextAction ? '→ '+oneTask.nextAction : t('next.taskdone.sub'), pend:{method:'nextaction', taskId:oneTask.id, duration:window.methodById('nextaction').dur}, cta:t('step3.start5') };
    } else if(gratToday){
      nxt = { title: t('next.gratitude'), sub: t('next.gratitude.sub'), view:'mindset', cta:t('next.go') };
    } else if(finishedCount>0){
      nxt = { title: t('next.taskdone'), sub: t('next.taskdone.sub'), pend:{method:'fivemin', taskId:null, duration:5}, cta:t('step3.start5') };
    } else {
      nxt = { title: t('next.start'), sub: t('next.start.sub'), view:'mindset', cta:t('next.go') };
    }
    html(`
      <section class="view insights">
        <div class="hero">
          <h1 data-i18n="insights.title">Insights</h1>
          <p class="muted" data-i18n="insights.sub">Deine Daten. Dein Fortschritt. Keine Scham, nur Klarheit.</p>
        </div>
        <div class="card" style="border-color:var(--accent)">
          <h3>${esc(t('insight.next'))}</h3>
          <div class="one-thing-title">${esc(nxt.title)}</div>
          <p class="muted small" style="margin-top:4px">${esc(nxt.sub)}</p>
          <button class="btn primary small" id="insightNext" style="margin-top:8px">${esc(nxt.cta)}</button>
        </div>
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-val">${sessions.length}</div><div class="stat-label" data-i18n="insights.sessions">Sessions</div></div>
          <div class="stat-card"><div class="stat-val">${totalMin}</div><div class="stat-label" data-i18n="insights.minutes">Fokusminuten</div></div>
          <div class="stat-card"><div class="stat-val">${doneTasks}</div><div class="stat-label" data-i18n="insights.tasks">Erledigte Aufgaben</div></div>
          <div class="stat-card"><div class="stat-val">${st.wins.length}</div><div class="stat-label" data-i18n="insights.wins">Wins</div></div>
          <div class="stat-card"><div class="stat-val">Lv ${st.level}</div><div class="stat-label">Level (${st.xp} XP)</div></div>
          <div class="stat-card"><div class="stat-val">${st.badges.length}</div><div class="stat-label" data-i18n="insights.badges">Abzeichen</div></div>
          <div class="stat-card"><div class="stat-val">${habitStrength}%</div><div class="stat-label">Gewohnheits-Stärke (14T)</div></div>
        </div>

        <div class="card">
          <h3 data-i18n="insights.weekly">Wochenrückblick</h3>
          <div class="weekly-grid">
            <div><strong>${weekMin}</strong> Min Fokus</div>
            <div><strong>${weekSessions.length}</strong> Sessions</div>
            <div><strong>${weekTasks}</strong> Aufgaben erledigt</div>
            <div><strong>${st.wins.filter(w=>new Date(w.date)>=weekStart).length}</strong> Wins</div>
          </div>
          <div class="muted small">Methoden diese Woche: ${[...new Set(weekSessions.map(s=>s.method))].map(id=>window.methodById(id)?.icon).join(' ')||'—'}</div>
        </div>

        <div class="card">
          <h3>🔍 Pattern Report (Daten zu Einsicht)</h3>
          ${(() => {
            const sessions = allSessions.filter(s=>s.completed!==false);
            if(sessions.length < 3) return '<p class="muted small">Noch zu wenig Daten. Nach 3+ Sessions erscheint hier dein Pattern Report.</p>';
            // day-of-week analysis
            const dayCounts = [0,0,0,0,0,0,0];
            const dayNames = ['So','Mo','Di','Mi','Do','Fr','Sa'];
            sessions.forEach(s=>{ if(s.startedAt){ const d=new Date(s.startedAt).getDay(); dayCounts[d]++; } });
            const maxDay = dayCounts.indexOf(Math.max(...dayCounts));
            // time-of-day analysis
            const hourCounts = {};
            sessions.forEach(s=>{ if(s.startedAt){ const h=new Date(s.startedAt).getHours(); hourCounts[h]=(hourCounts[h]||0)+1; } });
            const peakHour = Object.entries(hourCounts).sort((a,b)=>b[1]-a[1])[0];
            // method effectiveness: completion + mood lift, über ALLE Sessions (Abbrüche zählen als Negativ-Signal)
            const methodStats = {};
            allSessions.forEach(s=>{
              if(!s.method) return;
              if(!methodStats[s.method]) methodStats[s.method]={total:0, done:0, moodSum:0, moodN:0};
              methodStats[s.method].total++;
              if(s.completed!==false) methodStats[s.method].done++;
              if(typeof s.moodBefore==='number' && typeof s.moodAfter==='number'){ methodStats[s.method].moodSum += (s.moodAfter - s.moodBefore); methodStats[s.method].moodN++; }
            });
            const mScore = m => (m.total? m.done/m.total : 0) + 0.25*Math.max(-1, Math.min(1, (m.moodN ? m.moodSum/m.moodN : 0)/2));
            const bestMethod = Object.keys(methodStats).length ? Object.entries(methodStats).sort((a,b)=> mScore(b[1])-mScore(a[1]))[0] : null;
            const bestMethodName = bestMethod ? (window.methodById(bestMethod[0]) ? window.methodName(window.methodById(bestMethod[0])) : bestMethod[0]) : '—';
            const bestMethodRate = bestMethod ? Math.round(bestMethod[1].done/bestMethod[1].total*100) : 0;
            const bestMethodLift = (bestMethod && bestMethod[1].moodN) ? (bestMethod[1].moodSum/bestMethod[1].moodN) : null;
            // mood correlation
            const moodSessions = sessions.filter(s=>s.moodBefore);
            const avgMood = moodSessions.length ? (moodSessions.reduce((a,s)=>a+s.moodBefore,0)/moodSessions.length).toFixed(1) : '—';
            const avgMoodAfter = moodSessions.filter(s=>s.moodAfter).length ? (moodSessions.filter(s=>s.moodAfter).reduce((a,s)=>a+s.moodAfter,0)/moodSessions.filter(s=>s.moodAfter).length).toFixed(1) : '—';
            // streak info
            const totalMin = sessions.reduce((a,s)=>a+(s.duration||0),0);
            return `
              <div class="pattern-grid">
                <div class="pattern-item"><strong>Peak-Tag:</strong> ${dayNames[maxDay]} (${dayCounts[maxDay]} Sessions)</div>
                <div class="pattern-item"><strong>Peak-Stunde:</strong> ${peakHour ? peakHour[0]+':00 Uhr' : '—'} (${peakHour ? peakHour[1] : 0}×)</div>
                <div class="pattern-item"><strong>Beste Methode:</strong> ${esc(bestMethodName)} (${bestMethodRate}% Abschluss${bestMethodLift!==null ? `, ${bestMethodLift>=0?'+':''}${bestMethodLift.toFixed(1)} ${esc(t('home.mood'))}` : ''})</div>
                <div class="pattern-item"><strong>Stimmung:</strong> Vor Session ${avgMood}/5 → Nach Session ${avgMoodAfter}/5</div>
                <div class="pattern-item"><strong>Gesamt:</strong> ${sessions.length} Sessions · ${totalMin} Min · ${st.tasks.filter(t=>t.done).length} Aufgaben erledigt</div>
              </div>
              <p class="muted small" style="margin-top:8px">Diese Muster werden genauer, je mehr Daten du sammelst. Weiter so!</p>
            `;
          })()}
        </div>

        <div class="card">
          <h3>${esc(t('avoid.title'))}</h3>
          ${(() => {
            const c14 = Date.now() - 14*86400000;
            const aborts = allSessions.filter(s=>s.completed===false && s.startedAt && new Date(s.startedAt).getTime()>=c14);
            const parked = (st.distractions||[]).filter(d=>d.date && new Date(d.date).getTime()>=c14);
            const counts = {};
            aborts.forEach(s=>{ if(s.feeling) counts[s.feeling]=(counts[s.feeling]||0)+1; });
            parked.forEach(d=>{ if(d.feeling) counts[d.feeling]=(counts[d.feeling]||0)+1; });
            const top = Object.entries(counts).sort((a,b)=>b[1]-a[1])[0];
            if(!aborts.length && !parked.length) return `<p class="muted small">${esc(t('avoid.none'))}</p>`;
            const topHtml = top ? `<div class="pattern-item"><strong>${esc(t('avoid.top'))}:</strong> ${(()=>{const f=FEELINGS.find(x=>x.id===top[0]); return f? f.icon+' '+esc(t('feel.'+f.id)) : esc(top[0]);})()} (${top[1]}×)</div>` : '';
            // Schlaf → Fokus: Abbruchrate an Tagen mit < 6 h vs ≥ 6 h Schlaf (nur wenn beide Gruppen ≥ 2 Tage)
            const sleepByDay = {};
            (st.sleepLog||[]).forEach(e=>{
              if(!e.bed || !e.wake) return;
              const p = s => s.split(':').map(Number);
              const [bh,bm] = p(e.bed), [wh,wm] = p(e.wake);
              let mins = (wh*60+wm) - (bh*60+bm); if(mins<0) mins += 24*60;
              sleepByDay[e.date] = mins/60;
            });
            const gShort = {total:0, abort:0, days:0}, gLong = {total:0, abort:0, days:0};
            Object.keys(sleepByDay).forEach(dk=>{
              const g = sleepByDay[dk] < 6 ? gShort : gLong;
              g.days++;
              allSessions.forEach(s=>{ if(s.startedAt && s.startedAt.slice(0,10)===dk){ g.total++; if(s.completed===false) g.abort++; } });
            });
            const sleepHtml = (gShort.days>=2 && gLong.days>=2 && gShort.total && gLong.total)
              ? `<div class="pattern-item"><strong>${esc(t('avoid.sleep'))}:</strong> ${Math.round(gShort.abort/gShort.total*100)}% ${esc(t('avoid.abortsShort'))} (${gShort.days}) · ≥ 6 h: ${Math.round(gLong.abort/gLong.total*100)}% (${gLong.days})</div>`
              : '';
            return `
              <div class="pattern-grid">
                <div class="pattern-item"><strong>${esc(t('avoid.aborts'))}:</strong> ${aborts.length}</div>
                <div class="pattern-item"><strong>${esc(t('avoid.parked'))}:</strong> ${parked.length}</div>
                ${topHtml}
                ${sleepHtml}
              </div>
              <p class="muted small" style="margin-top:8px">${esc(t('avoid.hint'))}</p>
            `;
          })()}
        </div>

        <div class="card">
          <h3>${esc(t('gc.title'))}</h3>
          ${(()=>{ // F-Kette: Sessions der letzten 14 Tage je Ziel spiegeln — wertfrei.
            const goals=(st.goals||[]).filter(g=>g.status!=='done');
            if(!goals.length) return `<p class="muted small">${esc(t('gc.nogoals'))}</p>`;
            const c14=Date.now()-14*86400000;
            const taskById={}; (st.tasks||[]).forEach(t=>taskById[String(t.id)]=t);
            const counts={__none:0}; goals.forEach(g=>counts[String(g.id)]=0);
            allSessions.forEach(s=>{ if(!s.startedAt || new Date(s.startedAt).getTime()<c14) return; const tk=taskById[String(s.taskId)]; const gid=(tk&&tk.goalId)?String(tk.goalId):'__none'; counts[gid]=(counts[gid]||0)+1; });
            const total = Object.values(counts).reduce((a,b)=>a+b,0);
            if(!total) return `<p class="muted small">${esc(t('gc.nodata'))}</p>`;
            const rows = goals.map(g=>{ const n=counts[String(g.id)]||0; if(!n) return ''; const icon=g.main?'👑':'🎯'; return `<div class="pattern-item"><strong>${icon} ${esc(g.title)}:</strong> ${n} ${esc(t('gc.sessions'))}</div>`; }).filter(Boolean).join('');
            return `${rows}<div class="pattern-item"><strong>${esc(t('gc.unlinked'))}:</strong> ${counts.__none} ${esc(t('gc.sessions'))}</div>`;
          })()}
        </div>

        <div class="card">
          <h3 data-i18n="insights.badges">Abzeichen</h3>
          <div class="badge-grid">
            ${badgeDefs().map(b=>{
              const unlocked = st.badges.includes(b.id);
              return `<div class="badge-item ${unlocked?'unlocked':'locked'}" title="${esc(t(b.key))}">
                <div class="badge-icon">${b.icon}</div>
                <div class="badge-name">${esc(t(b.key))}</div>
              </div>`;
            }).join('')}
          </div>
        </div>

        <div class="card">
          <h3>Letzte Sessions</h3>
          <ul class="session-list">
            ${sessions.slice(-10).reverse().map(s=>`
              <li><span>${window.methodById(s.method)?.icon||'🎯'}</span> ${esc(window.methodById(s.method)?methodName(window.methodById(s.method)):s.method)} · ${esc(s.duration)} min · ${new Date(s.startedAt).toLocaleString()}</li>
            `).join('') || '<li class="muted">Noch keine Sessions.</li>'}
          </ul>
        </div>

        <div class="card data-card">
          <button class="btn ghost" id="exportBtn" data-i18n="insights.export">Daten exportieren</button>
          <button class="btn ghost" id="importBtn" data-i18n="insights.import">Daten importieren</button>
          <button class="btn danger" id="resetBtn" data-i18n="insights.reset">Alles zurücksetzen</button>
          <textarea id="dataArea" rows="4" placeholder="JSON…"></textarea>
        </div>
      </section>
    `);
    document.getElementById('insightNext')?.addEventListener('click', ()=>{
      AudioFX.click();
      if(nxt.pend){ Store.set('_pendingFocus', nxt.pend); App.navigate('focus'); }
      else App.navigate(nxt.view);
    });
    document.getElementById('exportBtn').onclick = ()=>{
      const data = Store.export();
      document.getElementById('dataArea').value = data;
      // download
      const blob = new Blob([data], {type:'application/json'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href=url; a.download='focusforge-backup.json'; a.click();
      URL.revokeObjectURL(url);
      Store.update(s=>{ s.lastExportDate = new Date().toISOString(); });
      toast(t('msg.exported'));
    };
    document.getElementById('importBtn').onclick = ()=>{
      const val = document.getElementById('dataArea').value.trim();
      if(!val){ markFieldError('dataArea', ERR.import); return; }
      if(Store.import(val)){ toast(t('msg.imported')); insights(); }
      else toast('❌');
    };
    document.getElementById('resetBtn').onclick = showResetConfirm;
  }

  function showResetConfirm(){
    const ov=document.createElement('div');
    ov.className='modal-overlay';
    ov.innerHTML=`<div class="modal"><h3>${esc(t('reset.confirm.title'))}</h3>
      <p class="muted small">${esc(t('reset.confirm.body'))}</p>
      <p class="muted small" style="margin-top:6px">${esc(t('reset.confirm.cloud'))}</p>
      <div class="row" style="margin-top:12px;justify-content:flex-end">
        <button class="btn ghost" id="resetNo">${esc(t('reset.confirm.no'))}</button>
        <button class="btn danger" id="resetYes">${esc(t('reset.confirm.yes'))}</button>
      </div></div>`;
    document.body.appendChild(ov);
    document.getElementById('resetNo').addEventListener('click', ()=>ov.remove());
    ov.addEventListener('click', e=>{ if(e.target===ov) ov.remove(); });
    document.getElementById('resetYes').addEventListener('click', ()=>{
      if(typeof window.stopFocusTimer==='function') window.stopFocusTimer();
      ov.remove();
      Store.reset();
      localStorage.removeItem('ff_access_session');
      localStorage.removeItem('ff_cookie_consent');
      localStorage.removeItem('ff_last_sync');
      localStorage.removeItem('_pendingFocus');
      sessionStorage.setItem('ffResetDone','1');
      location.reload();
    });
  }
  window.showResetConfirm = showResetConfirm;

  function badgeDefs(){
    return [
      {id:'firstSession', icon:'🌱', key:'badge.firstSession'},
      {id:'tenTasks', icon:'✅', key:'badge.tenTasks'},
      {id:'hundredMin', icon:'⏱️', key:'badge.hundredMin'},
      {id:'nightOwl', icon:'🦉', key:'badge.nightOwl'},
      {id:'earlyBird', icon:'🐦', key:'badge.earlyBird'},
    ];
  }
  function checkBadges(){
    const s = Store.get();
    const unlock = (id)=>{ if(!s.badges.includes(id)){ s.badges.push(id); toast('🏅 '+t('badge.'+id.replace(/([A-Z])/g,'$1').toLowerCase? 'badge.'+id : 'badge.'+id)); Confetti.burst(); } };
    // simpler mapping
    const add = (id)=>{ if(!s.badges.includes(id)){ s.badges.push(id); toast('🏅 '+t('badge.'+id)); Confetti.burst(); } };
    if(s.sessions.length>=1) add('firstSession');
    const doneTasks = s.tasks.filter(t=>t.done).length;
    if(doneTasks>=10) add('tenTasks');
    const totalMin = s.sessions.reduce((a,x)=>a+(x.duration||0),0);
    if(totalMin>=100) add('hundredMin');
    const last = s.sessions[s.sessions.length-1];
    if(last){ const h=new Date(last.startedAt).getHours(); if(h>=22||h<4) add('nightOwl'); if(h>=5&&h<8) add('earlyBird'); }
    Store.set('badges', s.badges);
  }

  // ---------- Settings ----------
  function settings(){
    const st = Store.get();
    const s = st.settings;
    html(`
      <section class="view settings">
        <div class="hero"><h1 data-i18n="settings.title">Einstellungen</h1></div>
        <div class="card">
          <div class="setting-row">
            <label data-i18n="settings.lang">Sprache</label>
            <select id="setLang">
              <option value="de" ${st.lang==='de'?'selected':''}>Deutsch</option>
              <option value="en" ${st.lang==='en'?'selected':''}>English</option>
              <option value="es" ${st.lang==='es'?'selected':''}>Español</option>
            </select>
          </div>
          <div class="setting-row">
            <label data-i18n="settings.sound">Sound-Effekte</label>
            <input type="checkbox" id="setSound" ${s.sound?'checked':''} />
          </div>
          <div class="setting-row">
            <label data-i18n="settings.ambient">Umgebungsgeräusch</label>
            <select id="setAmbient">
              <option value="none" ${s.ambient==='none'?'selected':''}>${t('ambient.none')}</option>
              <option value="rain" ${s.ambient==='rain'?'selected':''}>${t('ambient.rain')}</option>
              <option value="brown" ${s.ambient==='brown'?'selected':''}>${t('ambient.brown')}</option>
              <option value="ocean" ${s.ambient==='ocean'?'selected':''}>${t('ambient.ocean')}</option>
            </select>
          </div>
          <div class="setting-row">
            <label data-i18n="settings.notifications">Erinnerungen</label>
            <input type="checkbox" id="setNotif" ${s.notifications?'checked':''} />
          </div>
          <div class="setting-row">
            <label data-i18n="settings.pomodoro">Pomodoro (Arbeit/Pause)</label>
            <input id="setPomoW" type="number" value="${s.pomodoroWork}" style="width:60px" /> / 
            <input id="setPomoB" type="number" value="${s.pomodoroBreak}" style="width:60px" />
          </div>
          <div class="setting-row">
            <label data-i18n="settings.reduced">Reduzierte Bewegung</label>
            <input type="checkbox" id="setReduced" ${s.reducedMotion?'checked':''} />
          </div>
          <div class="setting-row">
            <label>Theme</label>
            <select id="setTheme">
              <option value="dark" ${st.theme==='dark'?'selected':''}>${esc(t('theme.dark'))}</option>
              <option value="light" ${st.theme==='light'?'selected':''}>${esc(t('theme.light'))}</option>
            </select>
          </div>
          <div class="setting-row">
            <label>Tägliche Erinnerung (Uhrzeit)</label>
            <input id="setReminderTime" type="time" value="${esc(s.reminderTime||st.user.cueTime||'')}" />
          </div>
          <div class="setting-row">
            <label>Prokrastinations-Typ</label>
            <select id="setProfile">
              ${[['perfectionist','Perfektionist'],['overwhelmed','Überfordert'],['distracted','Ablenkbar'],['bored','Gelangweilt'],['fearful','Ängstlich'],['energy','Energie-low']].map(([p,label])=>`<option value="${p}" ${st.user.profile===p?'selected':''}>${esc(t(label))}</option>`).join('')}
            </select>
          </div>
          <div class="setting-row">
            <label>Wochenziel</label>
            <input id="setGoal" type="text" value="${esc(st.user.goal||'')}" placeholder="Was willst du diese Woche erreichen?" style="min-width:240px" />
          </div>
          <div class="setting-row">
            <label>Telefon (optional)</label>
            <input id="setPhone" type="tel" value="${esc(st.user.phone||'')}" placeholder="+49 ..." />
          </div>
          <button class="btn primary" id="saveSettings">${t('common.save')}</button>
        </div>
        <div class="card">
          <h3 data-i18n="settings.data">Daten</h3>
          <button class="btn ghost" onclick="App.navigate('insights')">${t('insights.export')}</button>
          <button class="btn danger" id="settingsResetBtn" style="margin-top:8px">🗑️ ${esc(t('insights.reset'))}</button>
          <p class="muted small" style="margin-top:6px">${esc(t('reset.confirm.body'))}</p>
        </div>
      </section>
    `);
    document.getElementById('saveSettings').onclick = ()=>{
      const lang = document.getElementById('setLang').value;
      Store.set('lang', lang);
      const theme = document.getElementById('setTheme').value;
      Store.set('theme', theme);
      document.documentElement.setAttribute('data-theme', theme);
      Store.update(s=>{
        s.settings.sound = document.getElementById('setSound').checked;
        if(s.settings.sound) s.settings.soundOptIn = true;
        s.settings.ambient = document.getElementById('setAmbient').value;
        s.settings.notifications = document.getElementById('setNotif').checked;
        s.settings.pomodoroWork = +document.getElementById('setPomoW').value||25;
        s.settings.pomodoroBreak = +document.getElementById('setPomoB').value||5;
        s.settings.reducedMotion = document.getElementById('setReduced').checked;
        s.settings.reminderTime = document.getElementById('setReminderTime').value.trim();

        s.user.profile = document.getElementById('setProfile').value;
        s.user.goal = document.getElementById('setGoal').value.trim();
        s.user.phone = document.getElementById('setPhone').value.trim();
        s.user.cueTime = s.settings.reminderTime;
      });
      if(document.getElementById('setNotif').checked) requestNotifPermission();
      applyI18n();
      toast(t('msg.saved'));
      updateTopbar();
      App.navigate('home');
    };
    document.getElementById('settingsResetBtn')?.addEventListener('click', showResetConfirm);
    document.getElementById('setLang').onchange = (e)=>{ Store.set('lang', e.target.value); applyI18n(); updateTopbar(); };
    document.getElementById('setTheme').onchange = (e)=>{ Store.set('theme', e.target.value); document.documentElement.setAttribute('data-theme', e.target.value); };
  }

  function requestNotifPermission(){
    if('Notification' in window && Notification.permission==='default'){
      Notification.requestPermission();
    }
  }

  // ---------- Mindset view ----------
  function mindset(){
    const st = Store.get();
    const today = todayKey();
    const todayEntry = (st.gratitude||[]).find(g=>g.date===today);
    const prompts = (st.lang==='en') ? [
      'What went well today?',
      'What are you grateful for right now?',
      'What did you learn from a recent mistake?',
      'What is one strength you used today?',
      'What would your best possible self do today?',
      'What are you looking forward to?'
    ] : [
      'Was ist heute gut gelaufen?',
      'Wofür bist du gerade dankbar?',
      'Was hast du aus einem Fehler gelernt?',
      'Welche Stärke hast du heute genutzt?',
      'Was würde dein bestmögliches Ich heute tun?',
      'Worauf freust du dich?'
    ];
    const prompt = prompts[new Date().getDate() % prompts.length];
    const F = window.FF_MIRROR;
    const M = F ? F.text(st.lang||'de') : null;
    const mp = st.mirrorProfile;
    const mirrorQuote = mp && F ? [
      F.optionText(st.lang||'de','q1',mp.q1),
      F.optionText(st.lang||'de',mp.q1,mp.q2),
      F.optionText(st.lang||'de','q3',mp.q3)
    ] : [];
    html(`
      <section class="view mindset">
        <div class="hero">
          <h1>🌱 Mindset & Dankbarkeit</h1>
          <p class="muted">Kleine tägliche Rituale, die den Blick verschieben – von dem, was fehlt, zu dem, was wirkt.</p>
        </div>
        ${M ? `<div class="card mirror-card" id="mirrorCard">
          <h3>${esc(M.title)}</h3>
          <p class="muted small">${esc(M.intro)}</p>
          ${mp ? `<div class="mirror-result">
            <h4>${esc(M.resultTitle)}</h4>
            <p class="muted small">${esc(M.quote)} „${esc(mirrorQuote[0])}" · „${esc(mirrorQuote[1])}" · „${esc(mirrorQuote[2])}"</p>
            <p class="muted small">${esc(M.because)}</p>
            <div class="mirror-recs">
              ${mp.step5?`<button class="mirror-rec" data-mirror-step="${esc(mp.step5)}">→ „${esc(mp.step5)}"</button>`:''}
              ${(mp.rec||[]).map(r=>{
                const label = M.r[r.k] || r.k;
                return r.url ? `<a class="mirror-rec" href="${esc(r.url)}" target="_blank" rel="noopener">↗ ${esc(label)} <small>(YouTube)</small></a>`
                  : `<button class="mirror-rec" data-mirror-go="${esc(r.view)}">→ ${esc(label)}</button>`;
              }).join('')}
            </div>
            ${mp.step4?`<p class="muted small" style="margin-top:8px">„${esc(mp.step4)}"</p>`:''}
            ${mp.step5?`<p class="muted small" style="margin-top:6px">„${esc(mp.step5)}"</p>`:''}
            ${st.sessions.length===0 ? `<button class="btn primary" id="mirrorStart5" style="margin-top:10px">${esc(t('mirror.start5'))}</button>` : ''}
            <button class="link-btn" id="mirrorChange" style="margin-top:10px">${esc(M.change)}</button>
          </div>` : `
            <div class="mirror-step" id="mirrorStep1">
              <p class="muted small">${esc(M.q1)}</p>
              <div class="mirror-opts">${Object.keys(M.o1).map(k=>`<button class="mirror-opt" data-mq="q1" data-mv="${k}">${esc(M.o1[k])}</button>`).join('')}</div>
            </div>
            <div class="mirror-step" id="mirrorStep2" style="display:none"></div>
            <div class="mirror-step" id="mirrorStep3" style="display:none">
              <p class="muted small">${esc(M.q3)}</p>
              <div class="mirror-opts">${Object.keys(M.o3).map(k=>`<button class="mirror-opt" data-mq="q3" data-mv="${k}">${esc(M.o3[k])}</button>`).join('')}</div>
            </div>
            <div class="mirror-step" id="mirrorStep4" style="display:none">
              <p class="muted small">${esc(M.q4)}</p><input id="mirrorStep4Input" type="text" />
              <p class="muted small" style="margin-top:8px">${esc(M.q5)}</p><input id="mirrorStep5Input" type="text" />
              <button class="btn primary small" id="mirrorFinish" style="margin-top:10px">${esc(M.cta)}</button>
            </div>`}
        </div>` : ''}
        <div class="card">
          <h3>Impuls des Tages</h3>
          <p class="muted" style="font-style:italic">„${esc(prompt)}"</p>
        </div>
        <div class="card" id="gratitudeAnchor">
          <h3>Dankbarkeits-Journal (heute)</h3>
          ${todayEntry ? `
            <ul class="wins-list">${todayEntry.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>
            ${(todayEntry.releases||(todayEntry.release?[todayEntry.release]:[])).map(r=>`<p class="muted small" style="margin-top:6px">💬 Losgeworden: „${esc(r)}"</p>`).join('')}
            <p class="muted small">Gespeichert. Morgen ein neuer Eintrag.</p>
            <button class="add-thought-btn" id="addThoughtBtn">＋ Noch einen Gedanken ergänzen</button>
            <button class="link-btn" id="gratitudeToSleep" style="margin-top:8px">${esc(t('gratitude.to.sleep'))}</button>
            <div id="addThoughtBox" style="display:none;margin-top:8px">
              <div class="row">
                <input id="addThoughtInput" type="text" placeholder="Was geht dir noch durch den Kopf?" style="flex:1" />
                <button class="btn small" id="addThoughtSave">＋</button>
              </div>
            </div>
          ` : `
            <p class="muted small">3 Dinge, die heute gut gelaufen sind:</p>
            <input id="g1" type="text" placeholder="1." />
            <input id="g2" type="text" placeholder="2." style="margin-top:8px" />
            <input id="g3" type="text" placeholder="3." style="margin-top:8px" />
            <div class="release-block">
              <p class="muted small" style="margin-top:12px">💬 Was musst du dir JETZT von der Seele reden? (optional)</p>
              <input id="gRelease" type="text" placeholder="Ein Gedanke reicht …" />
            </div>
            <div class="row" style="margin-top:12px">
              <button class="btn primary" id="saveGratitude">Speichern</button>
              <button class="btn ghost small" id="gratitudeNothing">Nichts</button>
            </div>
          `}
          <div class="chain-row">
            <button class="btn ghost small" id="chainGoals">→ Meine Ziele</button>
            <button class="btn primary small" id="chainFocus">→ 5 Min. Fokus</button>
          </div>
        </div>
        <div class="card">
          <h3>Unsere Analyse zu deinem Wahren Selbst</h3>
          ${(() => {
            const dir = identityDirection(st.identityEntries||[]);
            const echo = identityEcho(st.identityEntries||[]);
            return (dir.dirLabel
              ? `<p class="muted small" style="margin-top:6px">Richtung: ${dir.dirLabel} · ${dir.n} ${dir.n===1?'Reflexion':'Reflexionen'}</p>`
              : `<p class="muted small" style="margin-top:6px">Noch keine Antworten da – dieses Bild entsteht erst aus deinen eigenen Reflexionen. Kein Stempel, kein Urteil.</p>`)
              + (echo.line ? `<p class="muted small" style="margin-top:6px;color:var(--accent)">${echo.line}</p>` : '');
          })()}
          <button class="btn ghost small" onclick="App.navigate('identity')" style="margin-top:8px">Zur Analyse →</button>
        </div>

        <div class="card">
          <h3>🌱 Weiter das Mindset entwickeln</h3>
          <p class="muted small">Was beschäftigt dich am meisten? Wähle die Themen, die für dich relevant sind. (Multiple-Choice)</p>
          <div class="mindset-topics">
            ${['Selbstwert & Selbstvertrauen','Angst & Sorgen','Perfektionismus','Prokrastination (Mindset)','Beziehungen & Einsamkeit','Sinn & Lebenszweck','Stress & Burnout','Selbstkritik / Innerer Kritiker','Grenzen setzen','Selbstmitgefühl','Emotionale Regulation','Wachstum & Entwicklung'].map(topic=>`
              <label class="topic-chip ${ (st.user.mindsetTopics||[]).includes(topic)?'selected':'' }">
                <input type="checkbox" value="${esc(topic)}" ${ (st.user.mindsetTopics||[]).includes(topic)?'checked':'' } style="display:none" />
                ${esc(topic)}
              </label>
            `).join('')}
          </div>
          <button class="btn primary small" id="saveTopics" style="margin-top:12px">Themen speichern</button>
          <p class="muted small" style="margin-top:8px">Basierend auf deiner Auswahl schlagen wir dir passende Methoden und Selbsttests vor.</p>
        </div>

        ${(() => {
          const topics = st.user.mindsetTopics||[];
          if(!topics.length) return '';
          const BRIDGES = {
            'Selbstwert & Selbstvertrauen': { why:'Geringer Selbstwert lässt dich Erfolge nicht sehen – und neue Schritte zu groß wirken.', how:'Dankbarkeit + kleine Wins machen Fortschritt sichtbar. Dein Gehirn lernt: „Ich wirke."', tools:[['Dankbarkeits-Journal','mindset'],['Wins-Journal','method'],['Tagebuch','diary'],['Selbstwert-Test','selftests']] },
            'Angst & Sorgen': { why:'Sorgen kreisen, weil sie keinen Ort haben. Unausgesprochene Angst wirkt größer als sie ist.', how:'Raus aus dem Kopf, rein ins Papier – dann wird aus Sorge ein konkreter nächster Schritt.', tools:[['Ablenkungs-Parkplatz','focus'],['Tagebuch','diary'],['Angst-Test','selftests'],['Atem-Anker','method']] },
            'Perfektionismus': { why:'Perfektionismus ist oft maskierte Angst vor Ablehnung. Er lässt dich nicht anfangen.', how:'„Fertig > perfekt" + Selbstmitgefühl senken die Einstiegshürde.', tools:[['Done > Perfect','method'],['Permission Slip','method'],['Schattenarbeit','shadow'],['Perfektionismus-Test','selftests']] },
            'Prokrastination (Mindset)': { why:'Der Engpass ist nicht Zeit, sondern der erste Schritt – und das Gefühl dahinter.', how:'5-Minuten-Regel + Implementation Intention + Energy Audit:', tools:[['5-Minuten-Regel','focus'],['Implementierungs-Intention','method'],['Energie-Audit','method'],['Fokus-Session','focus']] },
            'Beziehungen & Einsamkeit': { why:'Verbindung ist kein Zufall, sondern eine Gewohnheit – sie braucht kleine, regelmäßige Signale.', how:'Beziehungs-Journal + soziale Batterie machen connection sichtbar und machbar.', tools:[['Beziehungen','relationships'],['Dankbarkeits-Journal','mindset'],['Bindungsstil-Test','selftests']] },
            'Sinn & Lebenszweck': { why:'Sinn entsteht nicht beim Nachdenken, sondern beim Handeln, das zu dir passt.', how:'Werte-Klarheit + Five Questions + Dankbarkeit zeigen, was wirklich trägt.', tools:[['Warum & Werte','method'],['Dankbarkeits-Journal','mindset'],['Five Questions (Gateway)','gateway'],['Tagebuch','diary']] },
            'Stress & Burnout': { why:'Stress wird oft erst bemerkt, wenn der Körper schon "Nein" sagt.', how:'Frühwarnsystem: Mood-Scale, Schlaf-Tracker und Stress-Test machen Muster sichtbar.', tools:[['Schlaf-Tracker','health'],['Stress-Test','selftests'],['Tagebuch','diary'],['Atem-Anker','method']] },
            'Selbstkritik / Innerer Kritiker': { why:'Der innere Kritiker gilt oft als Motivator – er ist meistens ein alter Schutzmechanismus.', how:'Schattenarbeit + Selbstmitgefühl verwandeln die Stimme von „Du musst" zu „Du darfst".', tools:[['Schatten-Dialog','shadow'],['Permission Slip','method'],['Selbstwert-Test','selftests'],['Dankbarkeits-Journal','mindset']] },
            'Grenzen setzen': { why:'Ohne Grenzen wird Energie zum Geschenk an andere – und du bleibst als letzter übrig.', how:'Kleine Neins + NVC-Übungen + Beziehungs-Journal trainieren die Grenze.', tools:[['Schattenarbeit','shadow'],['Kommunikations-Übungen','relationships'],['Beziehungen','relationships'],['Resilienz-Test','selftests']] },
            'Selbstmitgefühl': { why:'Selbstmitgefühl ist kein „Weich sein" – es ist die Grundlage für echte Veränderung.', how:'Schuld-Spirale durchbrechen: Verpassen zulassen, Schutz-Tag, sanfter Comeback.', tools:[['Schattenarbeit','shadow'],['Schutz-Tag (Home)','home'],['Schlaf-Tracker','health'],['Selbstwert-Test','selftests']] },
            'Emotionale Regulation': { why:'Gefühle sind Gäste. Wer sie bekämpft, verstärkt sie – wer sie benennt, beruhigt sie.', how:'Mood-Scale + Mood-after-Session + Atem-Anker bauen einen Kanal statt eines Staus.', tools:[['Mood-Scale (Home)','home'],['Fokus-Session','focus'],['Atem-Anker','method'],['Achtsamkeits-Test','selftests']] },
            'Wachstum & Entwicklung': { why:'Wachstum fühlt sich oft zu langsam an, weil wir den Fortschritt nicht sehen.', how:'Pattern Report + Gewohnheits-Stärke + Habits machen den Millimeter sichtbar.', tools:[['Pattern Report','insights'],['Gewohnheits-Stärke','home'],['Habit Tracker','habits'],['Tagebuch','diary']] }
          };
          return `<div class="card bridge-card">
            <h3>🌉 Deine Logikbrücken (aus deiner Auswahl)</h3>
            <p class="muted small">Für jedes gewählte Thema: warum es hängt, was hilft – und wo du direkt ansetzen kannst.</p>
            ${topics.map(tp=>{
              const b = BRIDGES[tp]; if(!b) return '';
              return `<div class="bridge-item">
                <div class="bridge-topic">${esc(tp)}</div>
                <div class="bridge-row"><span class="bridge-tag">WARUM</span><span>${esc(b.why)}</span></div>
                <div class="bridge-row"><span class="bridge-tag">WIE</span><span>${esc(b.how)}</span></div>
                <div class="bridge-tools">${b.tools.map(([name,view])=>`<button class="bridge-tool" data-view="${view}">${esc(name)} →</button>`).join('')}</div>
              </div>`;
            }).join('')}
          </div>`;
        })()}

        <div class="card" style="background:linear-gradient(135deg,#2a1a3e,var(--card));border-color:#a78bfa">
          <h3>📋 Selbsttests (Selbsterkenntnis)</h3>
          <p class="muted small">Coaching-orientierte Selbsttests – keine medizinische Beratung. Sie helfen dir, dich selbst besser zu verstehen.</p>
          <button class="btn primary small" onclick="App.navigate('selftests')" style="margin-top:8px">Zu den Selbsttests →</button>
        </div>

        <div class="card">
          <h3>Letzte Einträge</h3>
          <ul class="wins-list">
            ${(st.gratitude||[]).slice(-7).reverse().map(g=>`<li><strong>${esc(g.date)}</strong>: ${(Array.isArray(g.items)?g.items:[]).map(esc).join(', ')}</li>`).join('') || '<li class="muted">Noch keine Einträge.</li>'}
          </ul>
        </div>

        <p class="muted small" style="text-align:center;margin-top:16px">Bei Fragen oder Unterstützung: <a href="mailto:brotjohn@proton.me" style="color:var(--accent)">brotjohn@proton.me</a></p>
      </section>
    `);
    const saveGratitudeWithRelease = (release)=>{
      const g1=document.getElementById('g1'), g2=document.getElementById('g2'), g3=document.getElementById('g3');
      const items = [g1?.value, g2?.value, g3?.value].map(x=>(x||'').trim()).filter(Boolean);
      const typedRelease = ((document.getElementById('gRelease')?.value)||'').trim();
      const rel = release===undefined ? typedRelease : release;
      if(items.length===0 && !typedRelease && release!==''){ markFieldError('g1', ERR.gratitude); return; }
      if(release==='' && items.length===0){ toast(t('nothing.ok')); return; }
      const storedRelease = rel||null;
      Store.update(s=>{
        if(!s.gratitude) s.gratitude=[];
        s.gratitude = s.gratitude.filter(g=>g.date!==today);
        s.gratitude.push({date:today, items, prompt, release:storedRelease});
        if(items.length){ s.xp += 3; recalcLevel(s); s.wins.push({id:Date.now(), text:'Dankbarkeit geloggt', date:new Date().toISOString()}); }
      });
      AudioFX.success(); Confetti.burst();
      toast('💙 Gespeichert');
      if(items.length) noteAction();
      mindset();
      if(items.length) showActionTip('g1');
      if(Store.get('gratitude').length===7 && !Store.get('carePromptDate')){
        Store.set('carePromptDate', todayKey());
        setTimeout(()=>{ if(typeof window.showCarePrompt==='function') window.showCarePrompt(); }, 500);
      }
    };
    document.getElementById('gratitudeToSleep')?.addEventListener('click', ()=>{
      AudioFX.click(); App.navigate('health');
      scrollToNext('#sleepQuality');
    });
    document.getElementById('addThoughtBtn')?.addEventListener('click', ()=>{
      const box = document.getElementById('addThoughtBox');
      box.style.display = box.style.display==='none'?'block':'none';
      if(box.style.display==='block') document.getElementById('addThoughtInput')?.focus();
    });
    document.getElementById('addThoughtSave')?.addEventListener('click', ()=>{
      const text = (document.getElementById('addThoughtInput')?.value||'').trim();
      if(!text){ markFieldError('addThoughtInput', ERR.thought); return; }
      Store.update(s=>{
        const g = (s.gratitude||[]).find(x=>x.date===today);
        if(!g) return;
        g.releases = g.releases || (g.release ? [g.release] : []);
        g.releases.push(text);
      });
      AudioFX.success();
      toast('💙 Gedanke abgelegt');
      mindset();
    });
    // Spiegel: abhängige Fragen, am Ende drei echte Wege statt eines Urteils.
    let mAns = {};
    const mirrorPick = (b)=>{
      const q=b.dataset.mq, v=b.dataset.mv;
      mAns[q]=v;
      b.parentElement?.querySelectorAll('.mirror-opt')?.forEach(x=>x.classList.remove('selected'));
      b.classList.add('selected');
      if(q==='q1'){
        const block = M && M.q2[v];
        if(!block) return;
        const s2=document.getElementById('mirrorStep2');
        if(s2){
          s2.innerHTML = `<p class="muted small">${esc(block.q)}</p><div class="mirror-opts">${block.opts.map(o=>`<button class="mirror-opt" data-mq="q2" data-mv="${o.k}">${esc(o.t)}</button>`).join('')}</div>`;
          s2.style.display='block';
          s2.querySelectorAll('[data-mq]').forEach(x=>x.addEventListener('click', ()=>mirrorPick(x)));
        }
        const s1=document.getElementById('mirrorStep1'); if(s1) s1.style.display='none';
      } else if(q==='q2'){
        const s2=document.getElementById('mirrorStep2'); if(s2) s2.style.display='none';
        const s3=document.getElementById('mirrorStep3'); if(s3) s3.style.display='block';
      } else if(q==='q3'){
        const s3=document.getElementById('mirrorStep3'); if(s3) s3.style.display='none';
        const s4=document.getElementById('mirrorStep4'); if(s4) s4.style.display='block';
      }
    };
    document.querySelectorAll('#mirrorCard [data-mq]').forEach(b=> b.addEventListener('click', ()=>mirrorPick(b)));
    document.getElementById('mirrorFinish')?.addEventListener('click', ()=>{
      if(!mAns.q1||!mAns.q2||!mAns.q3){ markFieldError('mirrorFinish', ERR.mirror); return; }
      const F=window.FF_MIRROR;
      const lang=st.lang||'de';
      const profile={
        q1:mAns.q1, q2:mAns.q2, q3:mAns.q3,
        quote1:F.optionText(lang,'q1',mAns.q1),
        quote2:F.optionText(lang,mAns.q1,mAns.q2),
        quote3:F.optionText(lang,'q3',mAns.q3),
        step4:(document.getElementById('mirrorStep4Input')?.value||'').trim(),
        step5:(document.getElementById('mirrorStep5Input')?.value||'').trim(),
        rec:F.rec(mAns.q1,mAns.q2,mAns.q3),
        at:new Date().toISOString()
      };
      Store.update(s=>{ s.mirrorProfile=profile; });
      AudioFX.success(); noteAction();
      mindset();
      setTimeout(()=> document.getElementById('mirrorCard')?.scrollIntoView({behavior:'smooth',block:'start'}),80);
    });
    document.getElementById('mirrorStart5')?.addEventListener('click', ()=>{
      Store.set('_pendingFocus', {method:'fivemin', taskId:null, duration:5});
      AudioFX.click(); App.navigate('focus');
    });
    document.getElementById('mirrorChange')?.addEventListener('click', ()=>{ Store.update(s=>{ s.mirrorProfile=null; }); mindset(); });
    document.querySelectorAll('[data-mirror-go]').forEach(b=> b.addEventListener('click', ()=>{ AudioFX.click(); App.navigate(b.dataset.mirrorGo); }));
    document.querySelectorAll('[data-mirror-step]').forEach(b=> b.addEventListener('click', ()=>{
      AudioFX.click();
      Store.set('_pendingFocus', {method:'fivemin', taskId:null, duration:5, title:b.dataset.mirrorStep});
      App.navigate('focus');
    }));
    document.getElementById('saveGratitude')?.addEventListener('click', ()=> saveGratitudeWithRelease());
    document.getElementById('gratitudeNothing')?.addEventListener('click', ()=> saveGratitudeWithRelease(''));
    document.getElementById('chainGoals')?.addEventListener('click', ()=>{ App.navigate('goals'); });
    document.getElementById('chainFocus')?.addEventListener('click', ()=>{
      Store.set('_pendingFocus', { method:'fivemin', taskId:null, duration:5 });
      App.navigate('focus');
    });
    // topic chip selection
    document.querySelectorAll('.topic-chip').forEach(chip=>{
      chip.addEventListener('click', ()=>{
        const cb = chip.querySelector('input');
        cb.checked = !cb.checked;
        chip.classList.toggle('selected', cb.checked);
      });
    });
    document.getElementById('saveTopics')?.addEventListener('click', ()=>{
      const selected = [];
      document.querySelectorAll('.topic-chip input:checked').forEach(cb=> selected.push(cb.value));
      Store.update(s=>{ s.user.mindsetTopics = selected; });
      AudioFX.success();
      toast('🌱 Themen gespeichert');
      mindset(); // re-render -> bridges expand immediately
      scrollToNext('.bridge-card');
    });
    document.querySelectorAll('.bridge-tool').forEach(b=>{
      b.addEventListener('click', ()=>{
        AudioFX.click();
        const v = b.dataset.view==='method' ? 'methods' : b.dataset.view;
        App.navigate(v);
        if(b.textContent.includes('Dankbarkeits-Journal')) setTimeout(()=> document.getElementById('gratitudeAnchor')?.scrollIntoView({behavior:'smooth', block:'start'}), 80);
      });
    });
  }

  // ---------- Diary view (Tagebuch) ----------
  function diary(){
    const st = Store.get();
    const today = todayKey();
    const now = new Date();
    const dateStr = now.toLocaleDateString('de-DE', { weekday:'long', day:'2-digit', month:'long', year:'numeric' });
    const timeStr = now.toLocaleTimeString('de-DE', { hour:'2-digit', minute:'2-digit' });
    // mood options (WhatsApp-style feelings/properties)
    const moods = [
      {e:'😄',l:'Freude'},{e:'😊',l:'Zufrieden'},{e:'😌',l:'Entspannt'},{e:'😍',l:'Verliebt'},{e:'🤩',l:'Begeistert'},{e:'😎',l:'Cool'},{e:'🥰',l:'Dankbar'},{e:'😇',l:'Friedlich'},{e:'🙏',l:'Demütig'},{e:'💪',l:'Stolz'},
      {e:'😔',l:'Traurig'},{e:'😢',l:'Niedergeschlagen'},{e:'😟',l:'Besorgt'},{e:'😰',l:'Ängstlich'},{e:'😤',l:'Frustriert'},{e:'😠',l:'Wütend'},{e:'😒',l:'Genervt'},{e:'🤯',l:'Überfordert'},{e:'😴',l:'Müde'},{e:'🥱',l:'Erschöpft'},
      {e:'🤔',l:'Nachdenklich'},{e:'😐',l:'Neutral'},{e:'😶',l:'Leer'},{e:'🫠',l:'Schmelzend'},{e:'🤪',l:'Verrückt'},{e:'🥳',l:'Feiernd'},{e:'🫶',l:'Geliebt'},{e:'😮',l:'Überrascht'},{e:'🤫',l:'Still'},{e:'🌅',l:'Hoffnungsvoll'}
    ];
    const todayEntry = (st.journal||[]).find(j=>j.date===today);
    const selectedMood = todayEntry ? todayEntry.mood : null;
    // calendar (current month)
    const y = now.getFullYear(), m = now.getMonth();
    const firstDay = new Date(y, m, 1);
    const lastDay = new Date(y, m+1, 0).getDate();
    // monday-first offset
    let startOffset = (firstDay.getDay()+6)%7;
    const entryDays = new Set();
    (st.journal||[]).forEach(j=>{ if(j.date && j.date.startsWith(`${y}-${String(m+1).padStart(2,'0')}`)) entryDays.add(+j.date.slice(-2)); });
    (st.gratitude||[]).forEach(g=>{ if(g.date && g.date.startsWith(`${y}-${String(m+1).padStart(2,'0')}`)) entryDays.add(+g.date.slice(-2)); });
    let calCells = '';
    for(let i=0;i<startOffset;i++) calCells += '<div class="cal-cell empty"></div>';
    for(let d=1; d<=lastDay; d++){
      const isToday = d===now.getDate();
      const hasEntry = entryDays.has(d);
      const dateStr = `${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      calCells += `<div class="cal-cell ${isToday?'today':''} ${hasEntry?'has-entry':''}" data-date="${dateStr}" style="cursor:pointer">${d}</div>`;
    }
    // unified timeline
    const dates = new Set();
    (st.gratitude||[]).forEach(g=>dates.add(g.date));
    (st.journal||[]).forEach(j=>dates.add(j.date));
    (st.wins||[]).forEach(w=>dates.add(dayKey(w.date)));
    (st.sessions||[]).forEach(s=>{ if(s.startedAt) dates.add(dayKey(s.startedAt)); });
    const sortedDates = [...dates].filter(Boolean).sort().reverse().slice(0,14);
    html(`
      <section class="view diary">
        <div class="hero">
          <h1>📓 Tagebuch</h1>
          <p class="muted">Tagebuch: Dankbarkeit, Wins, Sessions und freie Gedanken an einem Ort.</p>
        </div>
        <div class="card diary-header-card">
          <div class="diary-date">Heute ist der ${esc(dateStr)}</div>
          <div class="diary-time">🕐 ${esc(timeStr)} Uhr</div>
          <div class="calendar">
            <div class="cal-title">${now.toLocaleDateString('de-DE',{month:'long',year:'numeric'})}</div>
            <div class="cal-grid">
              <div class="cal-hdr">Mo</div><div class="cal-hdr">Di</div><div class="cal-hdr">Mi</div><div class="cal-hdr">Do</div><div class="cal-hdr">Fr</div><div class="cal-hdr">Sa</div><div class="cal-hdr">So</div>
              ${calCells}
            </div>
          </div>
        </div>
        <div class="card">
          <h3>Wie fühlst du dich? (${moods.length} Lagen)</h3>
          <div class="mood-grid">
            ${moods.map((mo,i)=>`<button class="mood-tile ${selectedMood===mo.e?'selected':''}" data-mood="${esc(mo.e)}" title="${esc(mo.l)}">${mo.e}<span class="mood-label">${esc(mo.l)}</span></button>`).join('')}
          </div>
        </div>
        <div class="card" id="diaryQuestions">
          <h3>Heutige Fragen (3 von 50)</h3>
          <p class="muted small" style="margin-bottom:8px">Drei zufällige Fragen für heute. Antworten werden gespeichert.</p>
          ${(() => {
            const pool = [
              'Wofür hattest du heute am meisten Grund dankbar zu sein?',
              'Hast du deine Gesundheitsziele erreicht?',
              'Bist du zufrieden mit der sozialen Komponente deines Tages?',
              'Was hat dich heute überrascht?',
              'Was würdest du heute anders machen?',
              'Welche Stärke hast du heute genutzt?',
              'Was hat dir heute Energie gegeben?',
              'Was hat dir heute Energie genommen?',
              'Wann warst du heute im Flow?',
              'Was hast du heute gelernt?',
              'Wem hast du heute geholfen?',
              'Wer hat dir heute geholfen?',
              'Was war dein größter Erfolg heute?',
              'Was war deine größte Herausforderung heute?',
              'Hast du heute etwas für deine Gesundheit getan?',
              'Hast du heute genug Wasser getrunken?',
              'Hast du heute genug geschlafen?',
              'Hast du heute jemanden angelächelt?',
              'Was hat dich heute zum Lachen gebracht?',
              'Was hat dich heute traurig gemacht?',
              'Was hat dich heute wütend gemacht?',
              'Was hast du heute aufgeschoben und warum?',
              'Was hast du heute erledigt, worauf du stolz bist?',
              'Was ist heute gut gelaufen, das du nicht erwartet hast?',
              'Was war heute dein "One Thing"?',
              'Hast du heute deine Prioritäten respektiert?',
              'Was hast du heute für jemand anderen getan?',
              'Was hast du heute für dich selbst getan?',
              'Wie war deine Stimmung heute im Vergleich zu gestern?',
              'Was brauchst du morgen, um gut zu starten?',
              'Was war heute dein Moment der Stille?',
              'Hast du heute etwas Neues ausprobiert?',
              'Was würdest du einem Freund über heute erzählen?',
              'Was hat dich heute inspiriert?',
              'Was hast du heute losgelassen?',
              'Was möchtest du morgen loslassen?',
              'Was war heute dein größter "Aha"-Moment?',
              'Hast du heute deine Grenzen respektiert?',
              'Was hat dich heute geerdet?',
              'Was hat dich heute aus der Bahn geworfen?',
              'Wie hast du heute mit Stress umgegangen?',
              'Was war heute dein liebster Moment?',
              'Was hast du heute verschoben, das du morgen angehen willst?',
              'Was war heute dein "Warum"?',
              'Hast du heute jemandem zugehört?',
              'Was hat dich heute motiviert?',
              'Was hat dich heute demotiviert?',
              'Was war heute deine größte Erkenntnis?',
              'Was nimmst du von heute mit in morgen?'
            ];
            // seeded random based on date
            let seed = 0;
            for(let i=0;i<today.length;i++) seed += today.charCodeAt(i);
            const shuffled = [...pool].sort((a,b) => {
              const ha = (seed * 31 + a.charCodeAt(0)) % pool.length;
              const hb = (seed * 31 + b.charCodeAt(0)) % pool.length;
              return ha - hb;
            });
            const selected = shuffled.slice(0,3);
            const answers = st.diaryAnswers || {};
            const todayAnswers = answers[today] || {};
            return selected.map((q,qi)=>`
              <div class="diary-question">
                <p class="dq-text">${esc(q)}</p>
                <textarea id="dq${qi}" class="dq-answer" data-q="${qi}" rows="2" placeholder="Deine Antwort…">${esc(todayAnswers[qi]||'')}</textarea>
              </div>
            `).join('');
          })()}
          <button class="btn primary small" id="saveDiaryAnswers" style="margin-top:8px">Antworten speichern</button>
        </div>

        <div class="card">
          <h3>Heutiger Eintrag</h3>
          <textarea id="journalText" rows="3" placeholder="Was beschäftigt dich heute?">${esc((st.journal||[]).find(j=>j.date===today)?.text||'')}</textarea>
          <button class="btn primary" id="saveJournal" style="margin-top:12px">Speichern</button>
        </div>
        ${sortedDates.map(d=>{
          const g = (st.gratitude||[]).find(x=>x.date===d);
          const j = (st.journal||[]).find(x=>x.date===d);
          const dayWins = (st.wins||[]).filter(w=> dayKey(w.date)===d);
          const daySessions = (st.sessions||[]).filter(s=> s.startedAt && dayKey(s.startedAt)===d);
          const dayMin = daySessions.reduce((a,s)=>a+(s.duration||0),0);
          return `
          <div class="card diary-day">
            <h3>${esc(d)}${d===today?' (heute)':''}</h3>
            ${j?`<p class="diary-text">${j.mood?`<span class="mood-emoji">${esc(j.mood)}</span> `:''}${esc(j.text)}</p>`:''}
            ${g?`<div class="muted small">💙 Dankbar: ${g.items.map(esc).join(', ')}</div>`:''}
            ${dayWins.length?`<div class="muted small">🏆 ${dayWins.map(w=>esc(w.text)).join(' · ')}</div>`:''}
            ${daySessions.length?`<div class="muted small">🎯 ${daySessions.length} Sessions · ${dayMin} Min</div>`:''}
          </div>`;
        }).join('') || '<div class="empty muted">Noch keine Einträge. Fang heute an.</div>'}
      </section>
    `);
    // mood selection state
    let chosenMood = selectedMood;
    document.querySelectorAll('.mood-tile').forEach(b=>{
      b.addEventListener('click', ()=>{
        document.querySelectorAll('.mood-tile').forEach(x=>x.classList.remove('selected'));
        b.classList.add('selected');
        chosenMood = b.dataset.mood;
      });
    });
    // calendar day click -> show that day's entries
    document.querySelectorAll('.cal-cell[data-date]').forEach(cell=>{
      cell.addEventListener('click', ()=>{
        const d = cell.dataset.date;
        if(!d) return;
        const g = (st.gratitude||[]).find(x=>x.date===d);
        const j = (st.journal||[]).find(x=>x.date===d);
        const dayWins = (st.wins||[]).filter(w=> dayKey(w.date)===d);
        const daySessions = (st.sessions||[]).filter(s=> s.startedAt && dayKey(s.startedAt)===d);
        const dayMin = daySessions.reduce((a,s)=>a+(s.duration||0),0);
        const a = (st.diaryAnswers||{})[d]||{};
        let html = `<h3>${esc(d)}</h3>`;
        if(j) html += `<p>${esc(j.mood||'')} ${esc(j.text)}</p>`;
        if(g) html += `<p class="muted small">💙 Dankbar: ${g.items.map(esc).join(', ')}</p>`;
        if(dayWins.length) html += `<p class="muted small">🏆 ${dayWins.map(w=>esc(w.text)).join(' · ')}</p>`;
        if(daySessions.length) html += `<p class="muted small">🎯 ${daySessions.length} Sessions · ${dayMin} Min</p>`;
        const ansEntries = Object.entries(a);
        if(ansEntries.length) html += `<div class="muted small">${ansEntries.map(([k,v])=>`<div>• ${esc(v)}</div>`).join('')}</div>`;
        if(!j && !g && !dayWins.length && !daySessions.length && !ansEntries.length) html += '<p class="muted small">Keine Einträge an diesem Tag.</p>';
        // show in modal
        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay';
        overlay.innerHTML = `<div class="modal"><button class="btn ghost small" id="calClose" style="float:right">✕</button>${html}</div>`;
        document.body.appendChild(overlay);
        document.getElementById('calClose')?.addEventListener('click', ()=>overlay.remove());
        overlay.addEventListener('click', e=>{ if(e.target===overlay) overlay.remove(); });
      });
    });

    document.getElementById('saveJournal')?.addEventListener('click', ()=>{
      const text = document.getElementById('journalText').value.trim();
      if(!text && !chosenMood){ markFieldError('journalText', ERR.diary); return; }
      Store.update(s=>{
        if(!s.journal) s.journal=[];
        s.journal = s.journal.filter(j=>j.date!==today);
        if(text || chosenMood) s.journal.push({date:today, text, mood: chosenMood});
        s.xp += 2; recalcLevel(s);
      });
      AudioFX.success();
      toast('📓 Gespeichert');
      diary();
      showActionTip('journalText');
    });
    document.getElementById('saveDiaryAnswers')?.addEventListener('click', ()=>{
      const answers = {};
      document.querySelectorAll('.dq-answer').forEach(ta=>{
        answers[ta.dataset.q] = ta.value.trim();
      });
      const filled = Object.values(answers).filter(Boolean);
      if(!filled.length){ markFieldError('dq0', ERR.diary); return; }
      Store.update(s=>{
        if(!s.diaryAnswers) s.diaryAnswers={};
        s.diaryAnswers[today] = answers;
        s.xp += 3; recalcLevel(s);
      });
      AudioFX.success();
      toast('✅ Antworten gespeichert');
      diary();
      showActionTip('dq0');
      scrollToNext('#diaryQuestions');
    });
  }

  // ---------- Health view (Großpunkt 3) ----------
  function health(){
    const st = Store.get();
    const goals = [
      {id:'alltag', icon:'🌅', name:'Gesunder Alltag & Routinen', desc:'Morgenroutine, Schlaf, Bewegungspausen, Bildschirmfreie Zeit, Hydration, Sonnenlicht.'},
      {id:'training', icon:'❤️', name:'Gesundheitstraining & Herz', desc:'Herzfrequenz-Zonen, Ausdauer, Kraft, Mobilität, Atemtraining, Erholung.'},
      {id:'ernaehrung', icon:'🥗', name:'Gesunde Ernährung / Konsum', desc:'Mahlzeiten-Struktur, Hydration, Zucker-Bewusstsein, Alkohol-Bewusstsein, Fasten.'}
    ];
    const selected = st.user.healthGoal;
    const alltagEx = ['Morgenroutine (10 Min.)','Schlafroutine (feste Zeit)','Bewegungspause (2 Min. alle 60 Min.)','Bildschirmfreie Stunde vor dem Schlaf','2L Wasser am Tag','15 Min. Tageslicht am Morgen'];
    const trainingEx = ['Zone-2-Cardio (20 Min.)','Ganzkörper-Kraft (15 Min.)','Mobilität (5 Min.)','Box Breathing (4-4-4-4)','Erholungstag (kein Training)'];
    const ernaehrungEx = ['3 Mahlzeiten (kein Snacking)','2L Wasser','Zucker-Bewusstsein (Etiketten lesen)','Alkohol-Bewusstsein (Zähler)','Intermittierendes Fasten (optional)'];
    const exMap = {alltag:alltagEx, training:trainingEx, ernaehrung:ernaehrungEx};
    const ex = selected ? (exMap[selected]||[]) : [];
    const gCount = (st.gratitude||[]).length;
    const sCount = (st.sessions||[]).length;
    const baseBuilt = gCount>0 && sCount>0;
    const BODY_Q = [
      {k:'schlaf', label:'Wie ist dein Schlaf gerade?'},
      {k:'energie', label:'Wie ist deine Tagesenergie?'},
      {k:'bewegung', label:'Bewegt sich dein Körper genug?'},
      {k:'essen', label:'Fühlt sich dein Essen stimmig an?'},
      {k:'stress', label:'Nimmt dir Stress gerade Energie?'},
      {k:'atmen', label:'Fällt dir flaches Atmen gerade öfter auf?'}
    ];
    html(`
      <section class="view health">
        <div class="hero">
          <h1>💚 Gesundheit</h1>
          <p class="muted">Großpunkt 3: Gesunder Alltag, Training & Herz, Ernährung.</p>
        </div>
        ${baseBuilt ? `<div class="card framework-card">
          <div class="dm-eyebrow">DAS MAINFRAMEWORK</div>
          <h3>Dankbarkeit verändert das Nervensystem. Klarheit folgt. Gesundheit ist das Ergebnis – nicht die Aufgabe.</h3>
          <p class="muted small">Du hast schon ${gCount} ${gCount===1?'Dankbarkeitseintrag':'Dankbarkeitseinträge'} und ${sCount} ${sCount===1?'Session':'Sessions'} für dich gemacht. Das kann deiner Gesundheit helfen – bevor du hier irgendwas tracken musstest. Micromanagement ist optional. Ein Anfang ist schon da.</p>
        </div>` : `<div class="card"><p class="muted small">Starte mit Dankbarkeit und einer Fokus-Session. Danach zeigt sich hier, was dein Nervensystem schon getan hat.</p></div>`}
        <div class="card food-link-card">
          <h3>🥗 Food – Ernährungsprotokoll</h3>
          <p class="muted small">Essen ist ein eigener Ort geworden. Kurz notieren, ohne Bewertung.</p>
          <div class="row" style="margin-top:8px">
            <button class="btn ghost small" id="healthToFood">Zum Foodtracker →</button>
            <button class="btn ghost small" id="healthToNc">7-Tage-Check in den Selbsttests →</button>
            <button class="btn ghost small" id="healthToTraining">Trainings-Tagebuch →</button>
          </div>
        </div>

        <div class="card body-check-card">
          <h3>🫱 Körper-Check (freiwillig)</h3>
          <p class="muted small">Gibt es etwas, das dir gerade Energie nimmt? Kein Test, keine Diagnose – nur ein Spiegel für dich selbst. Du kennst deinen Körper besser als jede App.</p>
          ${st.healthScreen ? `
            <p class="muted small" style="margin-top:8px">Deine Reflexion vom ${esc(st.healthScreen.date)}:</p>
            <div class="body-check-result">${Object.entries(st.healthScreen.answers||{}).map(([k,v])=>`
              <div class="body-row"><span>${esc(BODY_Q.find(q=>q.k===k)?.label||k)}</span><strong>${esc(v)}</strong></div>
            `).join('')}</div>
            ${['stress','atmen'].some(k=>(st.healthScreen.answers||{})[k]==='öfter') ? `<button class="btn ghost small" id="bodyToBreath" style="margin-top:8px">${esc(t('body.to.breath'))}</button>` : ''}
            <button class="btn ghost small" id="bodyReset" style="margin-top:10px">Neu reflektieren</button>
          ` : `
            <div class="body-check-q">${BODY_Q.map(q=>`
              <div class="field">
                <label>${esc(q.label)}</label>
                <select class="body-answer" data-q="${q.k}">
                  <option value="—">—</option>
                  <option value="kaum">kaum</option>
                  <option value="manchmal">manchmal</option>
                  <option value="öfter">öfter</option>
                </select>
              </div>
            `).join('')}</div>
            <button class="btn primary small" id="bodySave" style="margin-top:8px">Reflexion speichern</button>
          `}
        </div>

        <div class="card">
          <h3>Dein Gesundheitsziel</h3>
          <p class="muted small">Wähle einen Schwerpunkt (du kannst ihn später ändern).</p>
          <div class="health-goal-grid">
            ${goals.map(g=>`
              <button class="health-goal-btn ${selected===g.id?'selected':''}" data-goal="${g.id}">
                <div class="hg-icon">${g.icon}</div>
                <div class="hg-name">${esc(g.name)}</div>
                <div class="hg-desc">${esc(g.desc)}</div>
              </button>
            `).join('')}
          </div>
        </div>
        ${selected ? `
        <div class="card">
          <h3>Übungen: ${esc(goals.find(g=>g.id===selected).name)}</h3>
          <ul class="health-ex-list">
            ${ex.map(e=>`<li><label><input type="checkbox" /> ${esc(e)}</label></li>`).join('')}
          </ul>
          <p class="muted small">Hake ab, was du heute gemacht hast. (Lokal gespeichert, keine Bewertung.)</p>
        </div>
        ` : '<div class="card"><p class="muted">Wähle oben ein Ziel, um Übungen zu sehen.</p></div>'}

        <div class="card">
          <h3>😴 Schlaf-Tracker</h3>
          <p class="muted small">Logge deinen Schlaf. Muster erkennen, Qualität verbessern.</p>
          <div class="row" style="margin-top:8px">
            <div class="field" style="flex:1"><label>Schlafenszeit</label><input id="sleepBed" type="time" value="${esc((st.sleepLog||[]).find(s=>s.date===todayKey())?.bed||'')}" /></div>
            <div class="field" style="flex:1"><label>Aufwachzeit</label><input id="sleepWake" type="time" value="${esc((st.sleepLog||[]).find(s=>s.date===todayKey())?.wake||'')}" /></div>
          </div>
          <div class="field">
            <label>Schlafqualität (1-5)</label>
            <div class="emoji-scale" id="sleepQuality">
              ${['😫','😕','😐','🙂','😄'].map((e,i)=>`<button class="scale-btn ${((st.sleepLog||[]).find(s=>s.date===todayKey())?.quality===(i+1))?'selected':''}" data-q="${i+1}">${e}</button>`).join('')}
            </div>
          </div>
          <button class="btn primary small" id="saveSleep">Speichern</button>
          <div class="muted small" style="margin-top:8px">Durchschnitt: ${(() => { const logs=(st.sleepLog||[]).slice(-7); if(!logs.length) return '—'; const avg=logs.reduce((a,s)=>a+(s.quality||0),0)/logs.length; return avg.toFixed(1)+' / 5'; })()}</div>
        </div>

        <div class="card">
          <h3>💧 Hydration-Tracker</h3>
          <p class="muted small">Ziel: 2 Liter pro Tag. Tippe auf + für jedes Glas (250ml).</p>
          <div style="display:flex;align-items:center;gap:12px;margin-top:8px">
            <button class="btn ghost" id="hydMinus">−</button>
            <div class="stat-val" id="hydCount">${(st.hydration||[]).find(h=>h.date===todayKey())?.glasses||0}</div>
            <button class="btn primary" id="hydPlus">+</button>
            <span class="muted small">Gläser (250ml)</span>
          </div>
          <div class="js-bar" style="margin-top:8px"><div class="js-fill" id="hydBar" style="width:${Math.min(100,((st.hydration||[]).find(h=>h.date===todayKey())?.glasses||0)/8*100)}%"></div></div>
        </div>

        <div class="card">
          <h3>🏃 Bewegungs-Reminder</h3>
          <p class="muted small">Mikro-Bewegungen alle 60 Minuten. Hake ab, was du heute gemacht hast.</p>
          <ul class="health-ex-list">
            ${['2 Min. Dehnen','10 Kniebeugen','1 Min. Atemübung (Box Breathing)','10 Min. Spaziergang','Schulter/Nacken lockern','Augen entspannen (20-20-20)'].map(e=>`<li><label><input type="checkbox" class="move-check" data-move="${esc(e)}" ${((st.movementLog||[]).find(m=>m.date===todayKey())?.moves||[]).includes(e)?'checked':''} /> ${esc(e)}</label></li>`).join('')}
          </ul>
          <button class="btn ghost small" id="moveToTraining" style="margin-top:8px">${esc(t('move.to.training'))}</button>
          <p class="muted small" style="margin-top:8px">Bewegung ist keine Strafe – sie ist ein Geschenk an deinen Körper.</p>
        </div>

        <div class="card">
          <h3>Gesundheits-Journey</h3>
          <p class="muted small">Dankbarkeit → Klarheit → Fokus → Gesundheit als Wirkung. Du bist schon mittendrin.</p>
        </div>

        <div class="card resource-card">
          <h3>🗺️ Experten-Ressourcen (kuratiert)</h3>
          <p class="muted small">Keine Werbung, keine Affiliates, kein Tracking. Nur Quellen, die etwas beitragen – fachlich prüfbar.</p>
          <div class="resource-list">
            ${(window.FF_RESOURCES||[]).map(r=>`
              <a class="resource-item" href="${esc(r.url)}" target="_blank" rel="noopener">
                <div class="resource-head"><strong>${esc(r.name)}</strong><span class="tag">${esc(r.area)}</span></div>
                <p class="resource-when">${esc(r.when)}</p>
                <p class="muted small">${esc(r.note)}</p>
              </a>
            `).join('')}
          </div>
        </div>
      </section>
    `);
    document.getElementById('healthToFood')?.addEventListener('click', ()=>{ AudioFX.click(); App.navigate('food'); });
    document.getElementById('healthToNc')?.addEventListener('click', ()=>{ AudioFX.click(); App.navigate('selftests'); });
    document.getElementById('healthToTraining')?.addEventListener('click', ()=>{ AudioFX.click(); App.navigate('training'); });
    document.querySelectorAll('.health-goal-btn').forEach(b=> b.addEventListener('click', ()=>{
      Store.update(s=>{ s.user.healthGoal = b.dataset.goal; });
      AudioFX.success(); Confetti.burst();
      toast('💚 Gesundheitsziel gesetzt');
      health();
    }));
    // sleep quality selection
    document.querySelectorAll('#sleepQuality .scale-btn').forEach(b=>{
      b.addEventListener('click', ()=>{
        document.querySelectorAll('#sleepQuality .scale-btn').forEach(x=>x.classList.remove('selected'));
        b.classList.add('selected');
      });
    });
    document.getElementById('saveSleep')?.addEventListener('click', ()=>{
      const bed = document.getElementById('sleepBed').value;
      const wake = document.getElementById('sleepWake').value;
      const qBtn = document.querySelector('#sleepQuality .scale-btn.selected');
      const quality = qBtn ? +qBtn.dataset.q : 0;
      Store.update(s=>{
        if(!s.sleepLog) s.sleepLog=[];
        s.sleepLog = s.sleepLog.filter(x=>x.date!==todayKey());
        s.sleepLog.push({date:todayKey(), bed, wake, quality});
      });
      AudioFX.success();
      toast('😴 Schlaf geloggt');
      health();
    });
    // hydration
    const updateHyd = (delta) => {
      Store.update(s=>{
        if(!s.hydration) s.hydration=[];
        let entry = s.hydration.find(h=>h.date===todayKey());
        if(!entry){ entry={date:todayKey(), glasses:0}; s.hydration.push(entry); }
        entry.glasses = Math.max(0, (entry.glasses||0)+delta);
      });
      const g = (Store.get().hydration||[]).find(h=>h.date===todayKey())?.glasses||0;
      document.getElementById('hydCount').textContent = g;
      document.getElementById('hydBar').style.width = Math.min(100, g/8*100)+'%';
    };
    document.getElementById('hydPlus')?.addEventListener('click', ()=>{ updateHyd(1); AudioFX.click(); });
    document.getElementById('hydMinus')?.addEventListener('click', ()=>{ updateHyd(-1); AudioFX.click(); });
    // movement checkboxes
    document.querySelectorAll('.move-check').forEach(cb=>{
      cb.addEventListener('change', ()=>{
        Store.update(s=>{
          if(!s.movementLog) s.movementLog=[];
          let entry = s.movementLog.find(m=>m.date===todayKey());
          if(!entry){ entry={date:todayKey(), moves:[]}; s.movementLog.push(entry); }
          if(cb.checked){ if(!entry.moves.includes(cb.dataset.move)) entry.moves.push(cb.dataset.move); }
          else { entry.moves = entry.moves.filter(m=>m!==cb.dataset.move); }
        });
        AudioFX.click();
      });
    });
    document.getElementById('moveToTraining')?.addEventListener('click', ()=>{
      const moves = [...document.querySelectorAll('.move-check:checked')].map(cb=>cb.dataset.move);
      if(!moves.length){ markFieldError('moveToTraining', ERR.move); return; }
      Store.update(s=>{
        if(!s.trainingLog) s.trainingLog=[];
        s.trainingLog.push({id:Date.now(), type:'bewegung', min:10, date:todayKey(), note:moves.join(', ')});
      });
      AudioFX.success(); toast('💪'); App.navigate('training');
    });
    document.getElementById('bodySave')?.addEventListener('click', ()=>{
      const answers = {};
      document.querySelectorAll('.body-answer').forEach(sel=>{
        if(sel.value!=='—') answers[sel.dataset.q] = sel.value;
      });
      if(!Object.keys(answers).length){ markFieldError('bodySave', ERR.body); return; }
      Store.update(s=>{ s.healthScreen = {date:todayKey(), answers}; });
      AudioFX.success();
      toast('🫱 Reflexion gespeichert');
      noteAction();
      health();
      scrollToNext('.body-check-card');
    });
    document.getElementById('bodyToBreath')?.addEventListener('click', ()=>{
      Store.set('_pendingFocus', {method:'ritual', taskId:null, duration:3});
      AudioFX.click(); App.navigate('focus');
    });
    document.getElementById('bodyReset')?.addEventListener('click', ()=>{
      Store.update(s=>{ s.healthScreen = null; });
      health();
    });
  }

  // ---------- Gateway view ----------
  function gateway(){
    const st = Store.get();
    const waves = [
      { name:'Wave I – Discovery', subtitle:'Focus 10: Körper schläft, Geist wach', tracks:[
        {t:'Orientation', d:'Energie-Konversions-Box, Affirmation, Resonant Tuning, Focus 3. Die Grundwerkzeuge: Box für Sorgen, Affirmation für Intention, Resonant Tuning für Energie.'},
        {t:'Intro to Focus 10', d:'Einführung in Focus 10: Mind awake, body asleep. 10-Punkte-Entspannung, Erinnerungstechniken, Körpergleichgewicht.'},
        {t:'Advanced Focus 10', d:'REBAL (Resonant Energy Balloon): Schutzschild und Energiemagnet. Erinnerungs- und Abruftechniken. Körpergleichgewicht.'},
        {t:'Release and Recharge', d:'Loslassen und Aufladen: Selbst auferlegte Grenzen (Ängste, Blocks) erkennen, auflösen und durch reine Energie ersetzen.'},
        {t:'Exploration Sleep', d:'Schlaf als Gateway: Traumbewusstsein, nicht-physische Erfahrung während des Schlafs. Offenheit und Neugier.'},
        {t:'Free Flow 10', d:'Freier Fluss in Focus 10: Eigene Exploration mit allen gelernten Werkzeugen. Offenheit, Dankbarkeit, Eigenverantwortung.'}
      ]},
      { name:'Wave II – Threshold', subtitle:'Focus 12: Erweiterte Wahrnehmung', tracks:[
        {t:'Intro to Focus 12', d:'Einführung in Focus 12: Erweiterte Wahrnehmung, subtile Nuancen, "Knowing" als Wahrnehmungsform.'},
        {t:'Problem Solving', d:'Problemlösung in Focus 12: Frage stellen, loslassen, Antwort empfangen. Synchronizitäten, Symbole, Gefühle.'},
        {t:'One-Month Patterning', d:'Monats-Musterung: Manifestation durch Intention. Im Präsens formulieren, Emotion einbringen, loslassen.'},
        {t:'Color Breathing', d:'Farbatmung: Grün (beruhigen), Rot (stärken), Violett (heilen). Energie-Richtung durch Farbresonanz.'},
        {t:'Energy Bar Tool (EBT)', d:'Energiebalken-Werkzeug: Persönlicher Kraftstab. Sammeln und richten nicht-physischer Energie. Limitlose Anwendung.'},
        {t:'Living Body Map (LBM)', d:'Lebendige Körperkarte: Mentale Karte des Körpers (weiß→rot→blau→gelb→orange). Heilungsenergie durch EBT.'}
      ]},
      { name:'Wave III – Freedom', subtitle:'OBE-Praxis: Trennung vom Körper', tracks:[
        {t:'Liftoff', d:'Abheben: Zentrierung im nicht-physischen Energiefeld. Aufzug-Gefühl. Vertrauen in sichere Rückkehr.'},
        {t:'Remote Viewing', d:'Fernwahrnehmung: Experimente mit entfernten Personen/Orten. Wahrnehmung schulen (Formen, Farben, Texturen).'},
        {t:'Vectors', d:'Vektoren: Räumliche Orientierung im nicht-physischen Raum. Uhr-Ziffernblatt als Referenz. 2D/3D-Bewegung.'},
        {t:'Five Questions', d:'Fünf Fragen an das höhere Selbst: Wer bin ich? Wo war ich vor diesem Leben? Mein Zweck? Welche Aktion? Wichtigste Botschaft?'},
        {t:'Energy Food', d:'Energie-Nahrung: Methode zum Auffüllen erschöpfter Energie in C-1. Encoding des Prozesses.'},
        {t:'First-Stage Separation', d:'Erste Trennung: Log-rolling, Pole, Backing away, Flowing, Floating. Fünf Methoden der Dissoziation.'}
      ]},
      { name:'Wave IV – Adventure', subtitle:'Focus 12: Kontrolle & Kommunikation', tracks:[
        {t:'One-Year Patterning', d:'Jahres-Musterung: Langfristige Zielsetzung mit Focus-12-Energie. Was willst du in einem Jahr sein?'},
        {t:'Five Messages', d:'Fünf Botschaften: Empfangen von nonverbaler Kommunikation. Offenheit, Analyse erst nach der Session.'},
        {t:'Free Flow 12', d:'Freier Fluss in Focus 12: Selbstgesteuerte Exploration. Beacon-Guidepost als Referenzpunkt. Werkzeuge anwenden.'},
        {t:'NVC I', d:'Nonverbale Kommunikation (Einführung): Primäre Interaktionsform in nicht-physischen Realitäten. Vibrationen, Licht, Emotion.'},
        {t:'NVC II', d:'NVC vertiefen: Affirmation nonverbal senden. Empfangen von NVC anderer. Praxis, Praxis, Praxis.'},
        {t:'Compoint', d:'Kommunikationspunkt: Persönlicher Ort für Informationsaustausch. Garten, Hütte, Computerstation – was zu dir passt.'}
      ]},
      { name:'Wave V – Exploring', subtitle:'MetaMusic: Selbstgesteuerte Exploration', tracks:[
        {t:'Mission 10', d:'Mission in Focus 10: Selbstgesteuerte Exploration ohne verbale Führung. Eigene Werkzeuge, eigene Ziele.'},
        {t:'Mission 12', d:'Mission in Focus 12: Patterning, Problemlösung, Fragen stellen, neue Konzepte erkunden.'},
        {t:'Mission Day', d:'Tages-Mission: 15-Minuten-Patterning für einen erfolgreichen Tag. Morgens durchführen.'},
        {t:'Mission Night', d:'Nacht-Mission: Patterning für den Schlaf. Träume erinnern, Probleme lösen, OBE, Remote Viewing.'},
        {t:'Horizons', d:'Horizonte: Hemi-Sync-Signale wecken Erinnerungen und Gefühle. Kein Ziel nötig – einfach erleben und reflektieren.'},
        {t:'Pathways', d:'Pfade: Bewegung zwischen Focus-Levels. Wechsel der Bewusstseinszustände erkunden. Hemi-Sync führt zurück zu C-1.'}
      ]},
      { name:'Wave VI – Prospecting', subtitle:'MetaMusic: Tiefe Exploration', tracks:[
        {t:'Metamorphosite', d:'Metamorphose: Veränderung manifestieren. Patterning für gewünschte Lebensveränderungen. Hemi-Sync unterstützt.'},
        {t:'Bio-Body', d:'Körper-Erforschung: Körper-Rhythmen und -Funktionen erforschen. LBM und EBT nutzen. Physische Balance.'},
        {t:'Null Point', d:'Nullpunkt: Neutrale Phase der Körperpolarität. Bewusste Wahl der Erkundungsrichtung. Fenster für jede Richtung.'},
        {t:'Plus Polarity', d:'Polaritätswechsel: Von negativ zu positiv. Erweiterte Wahrnehmung nicht-physischer Energie. Subtile Veränderungen.'},
        {t:'Near Reaches', d:'Nahe Reichweiten: Schätze in Zeit/Raum-Realität. Jenseits des Nullpunkts.'},
        {t:'Far Reaches', d:'Ferne Reichweiten: Jenseits von Zeit und Raum. Unendliche nicht-physische Energiesysteme. Alle Werkzeuge einsetzen.'}
      ]},
      { name:'Wave VII – Odyssey', subtitle:'Focus 21: Die Brücke', tracks:[
        {t:'Odyssey 1 – Sensing Locale 1', d:'Energiekörper (zweiter Körper): Feld um den physischen Körper. Kontrolle lernen. Vibrierend, lebendig.'},
        {t:'Odyssey 2 – Expansion in Locale 1', d:'Ausdehnung: Energiekörper wie Blase ausdehnen. Leichter werden, weiter entfernen vom physischen Körper.'},
        {t:'Odyssey 3 – Point of Departure', d:'Abflug: 180°-Rotation, Trennung vom physischen Körper. Verschiedene Wahrnehmungsweisen. Erwartungen loslassen.'},
        {t:'Odyssey 4 – Nonphysical Friends', d:'Nicht-physische Freunde: Gateway Affirmation. Hilfe und Unterstützung anfordern. Vertrauen durch direkten Kontakt.'},
        {t:'Odyssey 5 – Movement to Locale 2 / Intro Focus 21', d:'Bewegung zu Locale 2: Focus 21 (Brücke zu anderen Energiesystemen). Subtile Veränderungen beobachten.'},
        {t:'Odyssey 6 – Free Flow Journey in Focus 21', d:'Freier Fluss in Focus 21: Höhepunkt. Unbegrenzte Möglichkeiten. Weisheit und Hilfe anfordern. Unerschöpflich.'}
      ]},
      { name:'Wave VIII – Union', subtitle:'Focus 27: Jenseits des Erdsystems', tracks:[
        {t:'Special Tour', d:'Einführung in Focus 27 und jenseits. Tour durch unbekannte Bewusstseinsbereiche.'},
        {t:'(8 Übungen über 4 CDs)', d:'Wave VIII erforscht Focus 27 und andere unerforschte Bewusstseinsbereiche jenseits des Erdsystems. 4 CDs, 8 Übungen. Jede vertieft die Verbindung zu erweiterten Realitäten.'}
      ]}
    ];
    const ytPlaylist = 'https://www.youtube.com/playlist?list=PLP64-L2Fx7UHRO09LBdgCc4VvDKEdCWqg';
    const ytChannel = 'https://www.youtube.com/@Hemi-Sync';
    html(`
      <section class="view gateway">
        <div class="hero">
          <h1>🌀 Gateway Experience</h1>
          <p class="muted">Das Tor zu erweiterten Bewusstseinszuständen. Robert Monroe's Hemi-Sync® – ein Audio-Programm, das beide Gehirnhälften synchronisiert und dich in fokussierte Bewusstseinszustände führt.</p>
        </div>

        <div class="card" style="text-align:center">
          <h3>🎧 Alle Waves & Sessions (komplett)</h3>
          <p class="muted small" style="margin-bottom:12px">Wave I–VIII der Gateway Experience, kostenlos auf YouTube. Kopfhörer empfohlen (Stereo = Hemi-Sync®).</p>
          <a href="${ytPlaylist}" target="_blank" rel="noopener" class="btn primary big" style="display:inline-block;text-decoration:none">▶️ Playlist öffnen (Waves 1–8)</a>
          <p class="muted small" style="margin-top:10px">Channel: <a href="${ytChannel}" target="_blank" rel="noopener" style="color:var(--accent)">@Hemi-Sync</a></p>
        </div>

        <div class="card">
          <h3>📋 Alle Waves & Tracks (Klick für Beschreibung)</h3>
          <p class="muted small" style="margin-bottom:12px">Jede Wave baut auf der vorherigen auf. Klicke auf einen Track, um die Beschreibung zu sehen. Alle kostenlos auf YouTube (Playlist-Link oben).</p>
          ${waves.map((w,wi)=>`
            <div class="wave-block">
              <div style="display:flex;align-items:center;gap:8px">
                <input type="checkbox" class="wave-check" data-wave="${wi}" ${ (st.user.gatewayProgress||{})[wi]?'checked':'' } style="width:auto" title="Wave gehört" />
                <button class="wave-toggle" data-wave="${wi}" style="flex:1">${esc(w.name)} <span class="muted small">– ${esc(w.subtitle)}</span> <span class="wave-arrow">▸</span></button>
              </div>
              <div class="wave-tracks" id="waveTracks${wi}" style="display:none">
                ${w.tracks.map((tr,ti)=>`
                  <div class="track-item">
                    <button class="track-toggle" data-track="${wi}-${ti}">${ti+1}. ${esc(tr.t)} <span class="track-arrow">▸</span></button>
                    <div class="track-desc" id="trackDesc${wi}-${ti}" style="display:none">${esc(tr.d)}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>

        ${(() => {
          const gp = st.user.gatewayProgress || {};
          const done = Object.values(gp).filter(Boolean).length;
          const total = waves.length;
          return `<div class="card">
            <h3>📊 Fortschritt</h3>
            <div class="js-bar" style="margin:8px 0"><div class="js-fill" style="width:${(done/total*100)}%"></div></div>
            <p class="muted small">${done} von ${total} Waves gehört. ${done===total ? '🎉 Alle Waves abgeschlossen!' : 'Weiter so – jeder Wave baut auf dem vorherigen auf.'}</p>
          </div>`;
        })()}

        <div class="card">
          <h3>Was ist die Gateway Experience?</h3>
          <p>Robert Monroe (1915–1995) entdeckte, dass bestimmte Schallfrequenzen (Hemi-Sync®) die linke und rechte Gehirnhälfte synchronisieren können. Das Ergebnis: ein Zustand, in dem der Verstand wach und alert ist, während der Körper tief entspannt ist.</p>
          <p style="margin-top:8px">Die Gateway Experience ist ein 8-Wave-Programm, das dich Schritt für Schritt durch "Focus Levels" führt:</p>
          <ul class="health-ex-list" style="margin-top:8px">
            <li><strong>Focus 10</strong> – Körper schläft, Geist wach</li>
            <li><strong>Focus 12</strong> – Erweiterte Wahrnehmung, innere Bilder</li>
            <li><strong>Focus 15</strong> – "No Time" – jenseits linearer Zeit</li>
            <li><strong>Focus 21</strong> – "Other Energy Systems" – Begegnung mit nicht-physischen Bewusstseinsformen</li>
            <li><strong>Focus 23/25/27</strong> – Jenseits des Physischen (für Fortgeschrittene)</li>
          </ul>
        </div>

        <div class="card">
          <h3>🌀 Die Parallele zu Magie</h3>
          <p>Magie – in ihrem ursprünglichsten Sinn – ist nicht Hokuspokus. Sie ist die <strong>bewusste Anwendung von Aufmerksamkeit und Intention</strong>, um die Realität zu gestalten. Genau das trainiert die Gateway Experience:</p>
          <ul class="health-ex-list" style="margin-top:8px">
            <li><strong>Intention als Kraft:</strong> Jede Session beginnt mit einer klaren Absicht. Fokus + Intention = Wirkung.</li>
            <li><strong>Bewusstsein als Werkzeug:</strong> Wenn der Körper schläft und der Geist wach ist, hast du Zugang zu Ebenen, die im Wachzustand verschlossen sind.</li>
            <li><strong>Resonanz:</strong> Wie ein Instrument, das in Schwingung versetzt wird, kann auch Bewusstsein in Resonanz mit anderen Systemen treten.</li>
            <li><strong>Kindliches Bewusstsein:</strong> Kinder glauben noch an Magie, weil sie noch nicht gelernt haben, dass "es nicht funktioniert". Die Gateway Experience bringt dich zurück in diesen Zustand – offen, neugierig, ohne limitierende Überzeugungen.</li>
          </ul>
          <p style="margin-top:8px" class="muted small">"The only difference between a magician and a scientist is that the magician knows that his thoughts affect reality." – Robert Monroe (sinngemäß)</p>
        </div>

        <div class="card">
          <h3>👶 Das kindliche Bewusstsein</h3>
          <p>Kinder sind natural in einem Zustand, den die Gateway Experience wiederherstellt:</p>
          <ul class="health-ex-list" style="margin-top:8px">
            <li><strong>Staunen:</strong> Alles ist neu, alles ist möglich.</li>
            <li><strong>Präsenz:</strong> Keine Sorgen über gestern oder morgen – nur der Moment.</li>
            <li><strong>Vertrauen:</strong> Das Universum ist freundlich, nicht feindlich.</li>
            <li><strong>Playfulness:</strong> Lernen durch Spiel, nicht durch Zwang.</li>
          </ul>
          <p style="margin-top:8px">Die Gateway Experience ist wie ein Rückflug in diesen Zustand – aber mit dem Verstand eines Erwachsenen. Du behältst deine Klarheit und gewinnst die Offenheit zurück.</p>
        </div>

        <div class="card">
          <h3>💡 Tipps für den Einstieg</h3>
          <ul class="health-ex-list">
            <li>Kopfhörer (Stereo) sind Pflicht – Hemi-Sync® braucht getrennte Kanäle.</li>
            <li>Bequem liegen oder sitzen, Augen schließen.</li>
            <li>Nicht beim ersten Mal erwarten, dass "etwas passiert" – es ist ein Training.</li>
            <li>Wave I (Discovery) zuerst – nicht überspringen.</li>
            <li>Nach jeder Session kurz notieren, was du erlebt hast (Tagebuch!).</li>
            <li>Regelmäßigkeit > Intensität. 20 Min. täglich schlägt 2 Std. einmal im Monat.</li>
          </ul>
        </div>

        <div class="card">
          <h3>🔗 Verbindung zu FocusForge</h3>
          <p>Die Gateway Experience ergänzt FocusForge perfekt:</p>
          <ul class="health-ex-list" style="margin-top:8px">
            <li><strong>Fokus-Sessions</strong> trainieren den gleichen "wachen Geist, entspannter Körper"-Zustand.</li>
            <li><strong>Dankbarkeits-Journal</strong> im Tagebuch spiegelt die "What Went Well"-Übung aus der positiven Psychologie wider.</li>
            <li><strong>Identitäts-Narrativ</strong> ("Du bist jemand, der anfängt") stärkt das kindliche Vertrauen in sich selbst.</li>
            <li><strong>Atem-Anker</strong> (Box Breathing) ist ein Mini-Gateway in den Körper.</li>
          </ul>
        </div>
      </section>
    `);
    // wave/track toggle handlers
    document.querySelectorAll('.wave-toggle').forEach(b=>{
      b.addEventListener('click', ()=>{
        const wi = b.dataset.wave;
        const tracks = document.getElementById('waveTracks'+wi);
        const arrow = b.querySelector('.wave-arrow');
        if(tracks.style.display==='none'){ tracks.style.display='block'; arrow.textContent='▾'; }
        else { tracks.style.display='none'; arrow.textContent='▸'; }
      });
    });
    document.querySelectorAll('.wave-check').forEach(cb=>{
      cb.addEventListener('change', ()=>{
        Store.update(s=>{
          if(!s.user.gatewayProgress) s.user.gatewayProgress={};
          s.user.gatewayProgress[cb.dataset.wave] = cb.checked;
        });
        toast(cb.checked ? '✅ Wave als gehört markiert' : '↩️ Markierung entfernt');
        gateway();
      });
    });
    document.querySelectorAll('.track-toggle').forEach(b=>{
      b.addEventListener('click', ()=>{
        const id = b.dataset.track;
        const desc = document.getElementById('trackDesc'+id);
        const arrow = b.querySelector('.track-arrow');
        if(desc.style.display==='none'){ desc.style.display='block'; arrow.textContent='▾'; }
        else { desc.style.display='none'; arrow.textContent='▸'; }
      });
    });
  }

  // ---------- Shadow Work view ----------
  function shadow(){
    html(`
      <section class="view shadow">
        <div class="hero">
          <h1>🌑 Schattenarbeit</h1>
          <p class="muted">Carl Gustav Jung: "Man wird nicht erleuchtet, indem man sich Lichtgestalten vorstellt, sondern indem man die Dunkelheit bewusst macht."</p>
        </div>

        <div class="card">
          <h3>Was ist der Schatten?</h3>
          <p>Der Schatten ist der Teil deiner Persönlichkeit, den du nicht sein willst. Alles, was du verdrängst, leugnest oder ablehnst – Wut, Neid, Angst, Triebe, aber auch Kreativität, Macht und Lebendigkeit. Er ist nicht dein Feind. Er ist der <strong>Hüter deiner Ganzheit</strong>.</p>
          <p style="margin-top:8px" class="muted small">"Gott finden, indem man den Schatten integriert – nicht auf Knien eine Lichtgestalt anbetet." Der wahre Weg zur Ganzheit führt durch die Dunkelheit, nicht um sie herum.</p>
        </div>

        <div class="card">
          <h3>Der Schatten enthält Gold</h3>
          <p>Nicht alles im Schatten ist "schlecht". Oft verbergen sich dort:</p>
          <ul class="health-ex-list" style="margin-top:8px">
            <li><strong>Verborgene Talente:</strong> Fähigkeiten, die du dir nie erlaubt hast zu zeigen.</li>
            <li><strong>Kreativität:</strong> Der "wilde" Teil, der nicht in Formen passt.</li>
            <li><strong>Macht & Stärke:</strong> Energie, die du als "zu viel" oder "zu gefährlich" abtust.</li>
            <li><strong>Vulnerabilität:</strong> Die Weichheit, die du als Schwäche versteckst.</li>
            <li><strong>Sexualität:</strong> Lebensenergie, die oft tabuisiert wird.</li>
          </ul>
        </div>

        <div class="card">
          <h3>Schatten vs. Spirituelles Bypassing</h3>
          <p>"Spirituelles Bypassing" bedeutet: die Dunkelheit überspringen und nur das Licht suchen. Meditation, Positivität und "gute Vibes" als Flucht vor dem Schmerz. Das funktioniert nicht – der Schatten wartet immer.</p>
          <p style="margin-top:8px"><strong>Integration statt Bypassing:</strong> Den Schatten nicht bekämpfen, sondern kennenlernen. Ihn fragen: "Was willst du mir sagen?" Dann akzeptieren, nicht verurteilen.</p>
        </div>

        <div class="card">
          <h3>Techniken der Schattenarbeit</h3>
          <ul class="health-ex-list">
            <li><strong>Trigger-Journaling:</strong> Was triggert dich stark? Schreibe es auf. Der Trigger zeigt auf einen Schattenanteil.</li>
            <li><strong>Dialog:</strong> Schreibe einen Dialog mit deinem Schatten. "Wer bist du? Was willst du?"</li>
            <li><strong>Projektion zurückholen:</strong> Was stört dich an anderen? Das ist oft dein eigener Schatten, projiziert nach außen.</li>
            <li><strong>Akzeptanz-Übung:</strong> "Ich erlaube mir, [Eigenschaft] zu sein." Ohne "aber".</li>
            <li><strong>Schatten-Meditation:</strong> Schließe die Augen. Stell dir deinen Schatten als Person vor. Was sagt er/sie?</li>
          </ul>
        </div>

        <div class="card">
          <h3>Der Prozess: 4 Schritte</h3>
          <ol class="health-ex-list">
            <li><strong>Erkennen:</strong> Was verdränge ich? Wo reagiere ich übermäßig?</li>
            <li><strong>Akzeptieren:</strong> "Das bin auch ich." Ohne Urteil.</li>
            <li><strong>Verstehen:</strong> Warum habe ich das verdrängt? Was hat es mir geschützt?</li>
            <li><strong>Integrieren:</strong> Den Schattenanteil als Teil von mir annehmen. Nicht eliminieren – integrieren.</li>
          </ol>
        </div>

        <div class="card">
          <h3>🌑 Schatten-Journal (heute)</h3>
          <p class="muted small">Was hat dich heute getriggert? Was hast du verdrängt? Schreibe es auf – ohne Urteil.</p>
          <textarea id="shadowText" rows="4" placeholder="Heute hat mich ... getriggert, weil ..."></textarea>
          <button class="btn primary" id="saveShadow" style="margin-top:12px">Speichern</button>
          <div id="shadowHistory" style="margin-top:12px"></div>
        </div>

        <div class="card">
          <h3>💬 Schatten-Dialog</h3>
          <p class="muted small">Führe einen Dialog mit deinem Schatten. Stelle Fragen, höre zu. Der Schatten antwortet mit Gegenfragen und Spiegeln.</p>
          <div id="shadowChat" class="shadow-chat"></div>
          <div class="row" style="margin-top:8px">
            <input id="shadowChatInput" type="text" placeholder="Frage deinen Schatten..." />
            <button class="btn primary small" id="shadowChatSend">Senden</button>
          </div>
          <button class="btn ghost small" id="shadowChatClear" style="margin-top:8px">Chat leeren</button>
        </div>

        <div class="card">
          <h3>🔗 Verbindung zu FocusForge</h3>
          <ul class="health-ex-list">
            <li><strong>Tagebuch:</strong> Schatten-Einträge im Tagebuch festhalten – Muster erkennen.</li>
            <li><strong>Methoden:</strong> "Permission Slip" und "Done > Perfect" sind Schattenarbeit – Perfektionismus ist oft maskierte Angst.</li>
            <li><strong>Gateway:</strong> Die Gateway Experience führt dich in Zustände, in denen der Schatten zugänglich wird.</li>
            <li><strong>Identität:</strong> "Du bist jemand, der anfängt" – auch mit seinen Schatten.</li>
          </ul>
        </div>
      </section>
    `);
    // load shadow history
    const sh = (Store.get().shadow||[]);
    const histEl = document.getElementById('shadowHistory');
    if(histEl && sh.length){
      histEl.innerHTML = '<h4 style="margin-bottom:6px">Letzte Einträge</h4>' + sh.slice(-5).reverse().map(s=>`<div class="muted small" style="background:var(--bg2);padding:8px;border-radius:8px;margin-bottom:4px"><strong>${esc(s.date)}</strong>: ${esc(s.text)}</div>`).join('');
    }
    document.getElementById('saveShadow')?.addEventListener('click', ()=>{
      const text = document.getElementById('shadowText').value.trim();
      if(!text){ markFieldError('shadowText', ERR.shadow); return; }
      Store.update(s=>{
        if(!s.shadow) s.shadow=[];
        s.shadow.push({date:todayKey(), text});
        s.xp += 5; recalcLevel(s);
        s.wins.push({id:Date.now(), text:'Schattenarbeit geloggt', date:new Date().toISOString()});
      });
      AudioFX.success(); Confetti.burst();
      toast('🌑 Gespeichert');
      shadow();
      showActionTip('shadowText');
    });

    // Shadow chat
    const chatEl = document.getElementById('shadowChat');
    const chatInput = document.getElementById('shadowChatInput');
    const chatHistory = Store.get().shadowChat || [];
    const renderChat = () => {
      if(!chatEl) return;
      chatEl.innerHTML = chatHistory.map(m=>`<div class="chat-msg ${m.role}">${esc(m.text)}</div>`).join('') || '<p class="muted small">Stelle eine Frage an deinen Schatten...</p>';
      chatEl.scrollTop = chatEl.scrollHeight;
    };
    renderChat();
    const shadowResponses = [
      'Warum fragst du das? Was fürchtest du wirklich?',
      'Das klingt nach einem Teil von dir, den du nicht ansehen willst. Was ist darunter?',
      'Interessant. Was würde passieren, wenn du das akzeptierst?',
      'Ich bin nicht dein Feind. Ich bin das, was du nicht sein willst. Warum nicht?',
      'Du projizierst. Was an anderen stört dich an dir selbst?',
      'Was schützt dich diese Eigenschaft? Was hast du verloren, als du sie verdrängt hast?',
      'Gut. Und was ist das Gegenteil davon? Ist das wirklich "gut"?',
      'Du sagst das, aber was fühlst du wirklich?',
      'Wenn ich ein Teil von dir bin, was sage ich dir über dich selbst?',
      'Akzeptiere mich nicht – versteh mich. Was ist mein Zweck?'
    ];
    document.getElementById('shadowChatSend')?.addEventListener('click', ()=>{
      const text = chatInput.value.trim();
      if(!text){ markFieldError('shadowChatInput', ERR.thought); return; }
      chatHistory.push({role:'user', text});
      // shadow responds
      const resp = shadowResponses[Math.floor(Math.random()*shadowResponses.length)];
      chatHistory.push({role:'shadow', text: resp});
      Store.update(s=>{ s.shadowChat = chatHistory; });
      chatInput.value='';
      renderChat();
    });
    chatInput?.addEventListener('keydown', e=>{ if(e.key==='Enter'){ document.getElementById('shadowChatSend')?.click(); } });
    document.getElementById('shadowChatClear')?.addEventListener('click', ()=>{
      chatHistory.length=0;
      Store.update(s=>{ s.shadowChat=[]; });
      renderChat();
    });
  }

  // ---------- True Alchemy view ----------
  function alchemy(){
    html(`
      <section class="view alchemy">
        <div class="hero">
          <h1>⚗️ Wahre Alchemie</h1>
          <p class="muted">Alchemie ist keine Blei-zu-Gold-Magie. Sie ist innere Transformation: das Rohe wird zum Kostbaren, nicht durch Flucht, sondern durch Durchschreiten.</p>
        </div>

        <div class="card">
          <h3>Was ist "Wahre" Alchemie?</h3>
          <p>Die historische Alchemie suchte nach dem Stein der Weisen – der Substanz, die Blei zu Gold verwandelt. Carl Jung interpretierte die Alchemie als <strong>Symbol des Individuationsprozesses</strong>: die Transformation des Unbewussten in Bewusstsein, des Rohesten in das Kostbarste.</p>
          <p style="margin-top:8px">Dein "Blei" – deine Ängste, Schmerzen, negativen Muster – wird nicht durch Wegzaubern zu Gold. Es wird Gold, wenn du es <strong>durchschreitest</strong>, verstehst und integrierst.</p>
        </div>

        <div class="card">
          <h3>Die 4 Stufen der Alchemie</h3>
          <div class="alchemy-stages">
            <div class="stage">
              <div class="stage-icon">⬛</div>
              <div class="stage-name">Nigredo – Die Schwärzung</div>
              <div class="stage-desc">Die Dunkelheit. Depression, Verlust, Konfrontation mit dem Schatten. Die "prima materia" – das rohe Material, das transformiert werden muss. Nicht überspringen!</div>
            </div>
            <div class="stage">
              <div class="stage-icon">⬜</div>
              <div class="stage-name">Albedo – Die Weiße</div>
              <div class="stage-desc">Klarheit. Die Dunkelheit wird bewusst. Reinigung, Verstehen, erste Einsichten. Das Blei beginnt zu glänzen.</div>
            </div>
            <div class="stage">
              <div class="stage-icon">🟡</div>
              <div class="stage-name">Citrinitas – Die Gelbwerdung</div>
              <div class="stage-desc">Erwachen. Weisheit, Intuition, Zugang zu tieferen Ebenen. Die Sonne geht auf – Erkenntnis wird lebendig.</div>
            </div>
            <div class="stage">
              <div class="stage-icon">🔴</div>
              <div class="stage-name">Rubedo – Die Rötung (Vollendung)</div>
              <div class="stage-desc">Integration. Ganzheit. Der Stein der Weisen – nicht als Objekt, sondern als Zustand. Du bist, was du suchtest.</div>
            </div>
          </div>
        </div>

        <div class="card">
          <h3>Prima Materia – Dein Rohstoff</h3>
          <p>Die Alchemisten suchten nach der "prima materia" – der ersten Substanz, aus der alles entsteht. Jung identifizierte sie mit dem <strong>Unbewussten</strong>, besonders dem Schatten. Dein "Blei" ist:</p>
          <ul class="health-ex-list" style="margin-top:8px">
            <li>Deine stärksten Ängste und Unsicherheiten</li>
            <li>Deine verdrängten Triebe und Wünsche</li>
            <li>Deine schmerzhaftesten Erfahrungen</li>
            <li>Deine "negativen" Eigenschaften (die du nicht sein willst)</li>
          </ul>
          <p style="margin-top:8px" class="muted small">Genau diese Dinge sind der Rohstoff für deine Transformation. Ohne sie kein Gold.</p>
        </div>

        <div class="card">
          <h3>Transmutations-Übung</h3>
          <p class="muted small">Identifiziere dein "Blei" und transformiere es:</p>
          <div class="field">
            <label>Mein "Blei" (negatives Muster, Angst, Schmerz):</label>
            <input id="alchemyLead" type="text" placeholder="z.B. Angst vor Ablehnung" />
          </div>
          <div class="field">
            <label>Was ist das dahinterliegende "Gold" (Stärke, Bedürfnis, Wahrheit)?</label>
            <input id="alchemyGold" type="text" placeholder="z.B. Der Wunsch nach Verbindung" />
          </div>
          <button class="btn primary" id="saveAlchemy" style="margin-top:8px">Transmutation loggen</button>
          <div id="alchemyHistory" style="margin-top:12px"></div>
          <div id="alchemyPatterns" style="margin-top:12px"></div>
        </div>

        <div class="card">
          <h3>Die Alchemie des Alltags</h3>
          <p>Alchemie passiert nicht nur in Meditation. Sie passiert, wenn:</p>
          <ul class="health-ex-list" style="margin-top:8px">
            <li>Du einen Fehler machst und daraus lernst (Nigredo → Albedo)</li>
            <li>Du einen Konflikt führst und danach klarer bist (Albedo → Citrinitas)</li>
            <li>Du aus einem Verlust etwas Wertvolles gewinnst (Citrinitas → Rubedo)</li>
            <li>Du deine Angst nutzt, um mutiger zu werden (Blei → Gold)</li>
          </ul>
          <button class="btn primary" id="alchemyToArchetype" style="margin-top:12px">Archetypeintrag</button>
        </div>

        <div class="card">
          <h3>🔧 Das Underlaying Framework (persönliche Transmutation)</h3>
          <p class="muted small">Die Praxis der Alchemie hat viele Ebenen und Stufen, die man nur im <strong>Machen und Erfahren</strong> wirklich begreift. Lesen und Verstehen ist der Anfang – aber die Transformation geschieht im Tun. Jede Stufe (Nigredo → Albedo → Citrinitas → Rubedo) wird erst durch eigene Erfahrung wirklich. Dieses Framework ist dein persönlicher Kompass: nicht als starre Anleitung, sondern als lebendiges Gerüst, das sich mit dir entwickelt. Wenn du es bewusst nutzt, wird aus Theorie gelebte Weisheit.</p>
          <p class="muted small" style="margin-top:8px">Die Stufen sind nicht linear – du wirst zwischen ihnen hin- und herpendeln. Das ist normal. Jede Rückkehr in die Nigredo ist eine neue Chance, tiefer zu gehen.</p>
        </div>

        <div class="card">
          <h3>🔗 Verbindung zu FocusForge</h3>
          <ul class="health-ex-list">
            <li><strong>Schattenarbeit:</strong> Die Schattenarbeit ist die Nigredo – die Konfrontation mit der Dunkelheit.</li>
            <li><strong>Gateway:</strong> Die Gateway Experience ist die Citrinitas – das Erwachen zu tieferen Ebenen.</li>
            <li><strong>Prokrastination:</strong> Prokrastination ist "Blei" – die Transformation darin ist, die Angst zu durchschreiten.</li>
            <li><strong>Dankbarkeit:</strong> Dankbarkeit ist die Rubedo – das Gold, das nach der Transformation bleibt.</li>
          </ul>
        </div>
      </section>
    `);
    const ah = (Store.get().alchemy||[]);
    const histEl = document.getElementById('alchemyHistory');
    if(histEl && ah.length){
      histEl.innerHTML = '<h4 style="margin-bottom:6px">Letzte Transmutationen</h4>' + ah.slice(-5).reverse().map(a=>`<div class="muted small" style="background:var(--bg2);padding:8px;border-radius:8px;margin-bottom:4px"><strong>${esc(a.date)}</strong>: ${esc(a.lead)} → ${esc(a.gold)}</div>`).join('');
    }
    // Pattern recognition
    const patternEl = document.getElementById('alchemyPatterns');
    if(patternEl && ah.length>=3){
      // find recurring leads and golds
      const leadCounts = {};
      const goldCounts = {};
      ah.forEach(a=>{
        const l = a.lead.toLowerCase().trim();
        const g = a.gold.toLowerCase().trim();
        leadCounts[l] = (leadCounts[l]||0)+1;
        goldCounts[g] = (goldCounts[g]||0)+1;
      });
      const topLeads = Object.entries(leadCounts).sort((a,b)=>b[1]-a[1]).slice(0,3);
      const topGolds = Object.entries(goldCounts).sort((a,b)=>b[1]-a[1]).slice(0,3);
      patternEl.innerHTML = `
        <h4 style="margin-bottom:6px">🔍 Mustererkennung (${ah.length} Einträge)</h4>
        <p class="muted small">Häufigstes "Blei": ${topLeads.map(([l,c])=>`"${esc(l)}" (${c}×)`).join(', ')}</p>
        <p class="muted small">Häufigstes "Gold": ${topGolds.map(([g,c])=>`"${esc(g)}" (${c}×)`).join(', ')}</p>
        <p class="muted small" style="margin-top:6px">Wenn ein Muster wiederholt auftaucht, ist es ein Zeichen, dass dieses Thema tiefer bearbeitet werden will.</p>
      `;
    }
    document.getElementById('alchemyToArchetype')?.addEventListener('click', ()=>{ AudioFX.click(); App.navigate('identity'); });
    document.getElementById('saveAlchemy')?.addEventListener('click', ()=>{
      const lead = document.getElementById('alchemyLead').value.trim();
      const gold = document.getElementById('alchemyGold').value.trim();
      if(!lead || !gold){ markFieldError(!lead?'alchemyLead':'alchemyGold', ERR.alchemy); return; }
      Store.update(s=>{
        if(!s.alchemy) s.alchemy=[];
        s.alchemy.push({date:todayKey(), lead, gold});
        s.xp += 5; recalcLevel(s);
        s.wins.push({id:Date.now(), text:'Transmutation: '+lead+'→'+gold, date:new Date().toISOString()});
      });
      AudioFX.success(); Confetti.burst();
      toast('⚗️ Transmutation geloggt');
      alchemy();
    });
  }

  // ---------- Self-Tests view ----------
  function selftests(){
    const st = Store.get();
    const stx = (s)=> (st.lang==='en' && window.SELFTEST_EN && window.SELFTEST_EN[s]) ? window.SELFTEST_EN[s] : s;
    const tests = [
      { id:'adhd', name:'ADHS-Selbsttest', desc:'Aufmerksamkeitsdefizit-/Hyperaktivitäts-Screening (keine Diagnose).', questions:[
        'Ich habe Schwierigkeiten, bei Aufgaben konzentriert zu bleiben.',
        'Ich vergesse häufig Dinge oder verliere Gegenstände.',
        'Ich fange Aufgaben an, aber beende sie selten.',
        'Ich bin leicht abgelenkt durch äußere Reize.',
        'Ich habe Schwierigkeiten, Anweisungen zu befolgen.',
        'Ich bin unruhig oder zappelig.',
        'Ich unterbreche andere häufig.',
        'Ich habe Schwierigkeiten, still zu sitzen.',
        'Ich handle impulsiv, ohne nachzudenken.',
        'Ich habe Schwierigkeiten, Aufgaben in der richtigen Reihenfolge zu erledigen.',
        'Ich vermeide Aufgaben, die viel mentale Anstrengung erfordern.',
        'Ich habe Schwierigkeiten, Zeit einzuschätzen.'
      ], bands:[
        {max:12, label:'Wenig Hinweise auf ADHS', advice:'Deine Aufmerksamkeit scheint stabil. Bei Unsicherheit: professionelle Abklärung.'},
        {max:24, label:'Leichte Hinweise', advice:'Einige Symptome vorhanden. Selbstmanagement-Strategien können helfen. Bei Bedarf: Fachperson konsultieren.'},
        {max:36, label:'Deutliche Hinweise', advice:'Mehrere Symptome vorhanden. Eine professionelle Abklärung wird empfohlen.'}
      ]},
      { id:'anxiety', name:'Angst-Selbsttest (GAD-7 Stil)', desc:'Generalisierte Angststörung – Screening.', questions:[
        'Ich fühle mich nervös, ängstlich oder angespannt.',
        'Ich kann Sorgen nicht kontrollieren oder stoppen.',
        'Ich mache mir zu viele Sorgen über verschiedene Dinge.',
        'Ich habe Schwierigkeiten zu entspannen.',
        'Ich bin so unruhig, dass ich nicht stillsitzen kann.',
        'Ich werde schnell verärgert oder gereizt.',
        'Ich habe Angst, dass etwas Schlimmes passieren könnte.'
      ], bands:[
        {max:4, label:'Minimale Angst', advice:'Keine signifikanten Symptome.'},
        {max:9, label:'Leichte Angst', advice:'Leichte Symptome. Entspannungstechniken und Selbstfürsorge können helfen.'},
        {max:14, label:'Mittlere Angst', advice:'Deutliche Symptome. Professionelle Unterstützung empfohlen.'},
        {max:21, label:'Schwere Angst', advice:'Signifikante Symptome. Bitte konsultiere eine Fachperson.'}
      ]},
      { id:'depression', name:'Depression-Selbsttest (PHQ-9 Stil)', desc:'Depressive Symptome – Screening.', questions:[
        'Ich habe wenig Interesse oder Freude an Aktivitäten.',
        'Ich fühle mich niedergeschlagen, depressiv oder hoffnungslos.',
        'Ich habe Schwierigkeiten einzuschlafen, durchzuschlafen oder schlafe zu viel.',
        'Ich fühle mich müde oder energielos.',
        'Ich habe wenig Appetit oder esse zu viel.',
        'Ich fühle mich schlecht über mich selbst oder als Versager.',
        'Ich habe Schwierigkeiten, mich zu konzentrieren.',
        'Ich bewege mich sehr langsam oder bin sehr unruhig.',
        'Ich habe Gedanken, dass ich lieber tot wäre oder mir Schaden zufügen möchte.'
      ], bands:[
        {max:4, label:'Minimal', advice:'Keine signifikanten Symptome.'},
        {max:9, label:'Leicht', advice:'Leichte Symptome. Selbstfürsorge und Bewegung können helfen.'},
        {max:14, label:'Mittel', advice:'Deutliche Symptome. Professionelle Unterstützung empfohlen.'},
        {max:19, label:'Mäßig schwer', advice:'Signifikante Symptome. Bitte konsultiere eine Fachperson.'},
        {max:27, label:'Schwer', advice:'Schwere Symptome. Bitte suche professionelle Hilfe.'}
      ]},
      { id:'perfectionism', name:'Perfektionismus-Test', desc:'Wie stark beeinflusst Perfektionismus dein Leben?', questions:[
        'Ich setze mir unrealistisch hohe Standards.',
        'Ich bin sehr selbstkritisch, wenn ich Fehler mache.',
        'Ich verschiebe Aufgaben, weil sie nicht perfekt sein werden.',
        'Ich vergleiche mich ständig mit anderen.',
        'Ich fühle mich nie "gut genug".',
        'Ich habe Angst vor Kritik.',
        'Ich arbeite übermäßig lange an Details.',
        'Ich vermeide neue Dinge aus Angst vor Fehlern.',
        'Ich bin unzufrieden, auch wenn ich gut abgeschnitten habe.',
        'Mein Selbstwert hängt von meinen Leistungen ab.'
      ], bands:[
        {max:10, label:'Geringer Perfektionismus', advice:'Du hast gesunde Standards. Weiter so.'},
        {max:20, label:'Moderater Perfektionismus', advice:'Perfektionismus beeinflusst dich. "Done > Perfect" üben.'},
        {max:30, label:'Hoher Perfektionismus', advice:'Starker Perfektionismus. Selbstmitgefühl und "Good enough" trainieren. Coaching kann helfen.'}
      ]},
      { id:'burnout', name:'Burnout-Test', desc:'Erschöpfung und Ausbrennen – Screening.', questions:[
        'Ich fühle mich emotional erschöpft.',
        'Ich bin morgens schon müde, bevor der Tag beginnt.',
        'Ich habe das Gefühl, nichts mehr zu leisten.',
        'Ich habe das Gefühl, dass meine Arbeit sinnlos ist.',
        'Ich bin zynisch oder desillusioniert.',
        'Ich habe Schwierigkeiten, mich zu konzentrieren.',
        'Ich vernachlässige meine Gesundheit (Schlaf, Essen, Bewegung).',
        'Ich fühle mich von allem überfordert.',
        'Ich habe das Gefühl, dass niemand versteht, wie ich mich fühle.',
        'Ich habe das Gefühl, dass ich versage.'
      ], bands:[
        {max:10, label:'Kein Burnout', advice:'Du bist in Balance. Weiter so.'},
        {max:20, label:'Frühe Anzeichen', advice:'Erste Anzeichen von Erschöpfung. Pausen einlegen, Grenzen setzen.'},
        {max:30, label:'Burnout-Gefahr', advice:'Deutliche Anzeichen. Professionelle Unterstützung und Veränderungen empfohlen.'}
      ]},
      { id:'stress', name:'Stress-Level-Test', desc:'Wie gestresst bist du aktuell?', questions:[
        'Ich habe zu viel zu tun und zu wenig Zeit.',
        'Ich kann nicht abschalten, auch in der Freizeit.',
        'Ich habe körperliche Symptome (Kopfschmerzen, Verspannungen, Magen).',
        'Ich schlafe schlecht.',
        'Ich bin leicht reizbar.',
        'Ich habe das Gefühl, die Kontrolle zu verlieren.',
        'Ich habe keine Zeit für mich selbst.',
        'Ich vernachlässige soziale Kontakte.',
        'Ich fühle mich überfordert.',
        'Ich habe das Gefühl, dass ich nie genug mache.'
      ], bands:[
        {max:10, label:'Niedriger Stress', advice:'Du managst Stress gut. Weiter so.'},
        {max:20, label:'Moderater Stress', advice:'Stress ist spürbar. Entspannungstechniken und Priorisierung helfen.'},
        {max:30, label:'Hoher Stress', advice:'Hoher Stresslevel. Pausen, Grenzen und ggf. professionelle Hilfe empfohlen.'}
      ]},
      { id:'selfworth', name:'Selbstwert-Test', desc:'Wie ist dein Verhältnis zu dir selbst?', questions:[
        'Ich bin mit mir selbst zufrieden.',
        'Ich akzeptiere meine Fehler und Schwächen.',
        'Ich glaube, dass ich wertvoll bin, unabhängig von Leistungen.',
        'Ich kann Komplimente annehmen.',
        'Ich vergleiche mich nicht ständig mit anderen.',
        'Ich bin stolz auf mich, auch ohne äußere Bestätigung.',
        'Ich erlaube mir, "nein" zu sagen.',
        'Ich behandle mich selbst mit Freundlichkeit.',
        'Ich vertraue meinen Fähigkeiten.',
        'Ich fühle mich würdig, geliebt zu werden.'
      ], bands:[
        {max:10, label:'Niedriger Selbstwert', advice:'Selbstwert kann gestärkt werden. Selbstmitgefühl und Selbstfürsorge üben. Coaching kann helfen.'},
        {max:20, label:'Moderater Selbstwert', advice:'Du hast ein solides Selbstwertgefühl. Weiter an dir arbeiten.'},
        {max:30, label:'Hoher Selbstwert', advice:'Starker Selbstwert. Du hast eine gesunde Beziehung zu dir selbst.'}
      ]},
      { id:'sleep', name:'Schlafqualität-Test', desc:'Wie gut schläfst du?', questions:[
        'Ich schlafe in weniger als 30 Minuten ein.',
        'Ich schlafe durch, ohne aufzuwachen.',
        'Ich wache ausgeruht auf.',
        'Ich habe eine regelmäßige Schlafenszeit.',
        'Ich schlafe 7-9 Stunden.',
        'Ich vermeide Bildschirme 1 Stunde vor dem Schlaf.',
        'Ich habe eine dunkle, ruhige Schlafumgebung.',
        'Ich fühle mich tagsüber nicht übermäßig müde.',
        'Ich habe keine Schlafstörungen (Schnarchen, Apnoe).',
        'Ich bin mit meiner Schlafqualität zufrieden.'
      ], bands:[
        {max:10, label:'Schlechte Schlafqualität', advice:'Schlafhygiene verbessern: feste Zeiten, dunkler Raum, Bildschirmfreiheit. Bei anhaltenden Problemen: Fachperson.'},
        {max:20, label:'Mittlere Schlafqualität', advice:'Einige Verbesserungsmöglichkeiten. Schlafhygiene optimieren.'},
        {max:30, label:'Gute Schlafqualität', advice:'Du schläfst gut. Weiter so.'}
      ]},
      { id:'socialanxiety', name:'Soziale Angst-Test', desc:'Wie stark beeinflusst soziale Angst dein Leben?', questions:[
        'Ich fürchte mich vor sozialen Situationen.',
        'Ich vermeide soziale Kontakte.',
        'Ich sorge mich um die Meinung anderer.',
        'Ich habe körperliche Symptome in sozialen Situationen (Herzklopfen, Schwitzen).',
        'Ich übe soziale Situationen im Voraus durch.',
        'Ich fühle mich in Gruppen unwohl.',
        'Ich habe Schwierigkeiten, Gespräche zu beginnen.',
        'Ich fürchte mich vor dem Sprechen in der Öffentlichkeit.',
        'Ich vermeide Augenkontakt.',
        'Ich fühle mich nach sozialen Interaktionen erschöpft.'
      ], bands:[
        {max:10, label:'Geringe soziale Angst', advice:'Du bist sozial komfortabel. Weiter so.'},
        {max:20, label:'Moderate soziale Angst', advice:'Soziale Situationen kosten dich Energie. Graduelle Exposition und Selbstmitgefühl helfen.'},
        {max:30, label:'Hohe soziale Angst', advice:'Deutliche soziale Angst. Professionelle Unterstützung (z.B. KVT) empfohlen.'}
      ]},
      { id:'resilience', name:'Resilienz-Test', desc:'Wie gut gehst du mit Rückschlägen um?', questions:[
        'Ich erhole mich schnell von Rückschlägen.',
        'Ich sehe Herausforderungen als Chancen.',
        'Ich kann mich an veränderte Situationen anpassen.',
        'Ich habe ein starkes soziales Netzwerk.',
        'Ich finde Sinn in schwierigen Situationen.',
        'Ich bin optimistisch über die Zukunft.',
        'Ich kann meine Emotionen regulieren.',
        'Ich lerne aus Fehlern.',
        'Ich habe gesunde Bewältigungsstrategien.',
        'Ich fühle mich kontrollfähig.'
      ], bands:[
        {max:10, label:'Niedrige Resilienz', advice:'Resilienz kann trainiert werden. Selbstfürsorge, soziale Verbindungen und Bewältigungsstrategien aufbauen.'},
        {max:20, label:'Moderate Resilienz', advice:'Du hast eine solide Basis. Weiter stärken durch Reflexion und Verbindung.'},
        {max:30, label:'Hohe Resilienz', advice:'Starke Resilienz. Du gehst gut mit Herausforderungen um.'}
      ]},
      { id:'attachment', name:'Bindungsstil-Test', desc:'Wie gestaltest du Beziehungen?', questions:[
        'Ich mache mir Sorgen, dass Partner mich verlassen.',
        'Ich suche ständig Bestätigung in Beziehungen.',
        'Ich habe Angst vor Nähe.',
        'Ich bin eifersüchtig oder besitzergreifend.',
        'Ich fühle mich in Beziehungen kontrolliert oder eingeengt.',
        'Ich habe Schwierigkeiten, anderen zu vertrauen.',
        'Ich ziehe mich zurück, wenn es ernst wird.',
        'Ich fühle mich unruhig, wenn ich allein bin.',
        'Ich fürchte mich, abgelehnt oder verletzt zu werden.',
        'Ich kann Konflikte in Beziehungen kaum aushalten.'
      ], bands:[
        {max:10, label:'Sicherer Bindungsstil', advice:'Du hast eine sichere Basis in Beziehungen. Weiter so.'},
        {max:20, label:'Ambivalenter/Vermeidender Stil', advice:'Einige Unsicherheiten in Beziehungen. Selbstreflexion und Kommunikation helfen.'},
        {max:30, label:'Unsicherer Bindungsstil', advice:'Deutliche Unsicherheiten. Professionelle Unterstützung kann helfen.'}
      ]},
      { id:'mindfulness', name:'Achtsamkeits-Test', desc:'Wie achtsam bist du im Alltag?', questions:[
        'Ich bin im gegenwärtigen Moment präsent.',
        'Ich bemerke meine Gedanken, ohne mich von ihnen mitreißen zu lassen.',
        'Ich esse bewusst und langsam.',
        'Ich bemerke meine körperlichen Empfindungen.',
        'Ich handle bewusst, nicht automatisch.',
        'Ich bin nicht in der Vergangenheit oder Zukunft verloren.',
        'Ich kann Emotionen beobachten, ohne sie zu bewerten.',
        'Ich bin aufmerksam bei alltäglichen Aktivitäten.',
        'Ich bemerke die Schönheit um mich herum.',
        'Ich atme bewusst und tief.'
      ], bands:[
        {max:10, label:'Geringe Achtsamkeit', advice:'Achtsamkeit kann trainiert werden. Beginne mit 5 Minuten täglich.'},
        {max:20, label:'Moderate Achtsamkeit', advice:'Du hast eine solide Basis. Weiter üben.'},
        {max:30, label:'Hohe Achtsamkeit', advice:'Du bist sehr achtsam. Weiter so.'}
      ]},
      { id:'worklife', name:'Work-Life-Balance-Test', desc:'Wie ausgewogen ist dein Leben?', questions:[
        'Ich habe genug Zeit für Familie und Freunde.',
        'Ich kann Arbeit und Freizeit trennen.',
        'Ich mache regelmäßig Pausen.',
        'Ich habe Hobbys und Interessen außerhalb der Arbeit.',
        'Ich fühle mich nicht von der Arbeit überwältigt.',
        'Ich kann "nein" zu Überstunden sagen.',
        'Ich mache Urlaub und erhole mich.',
        'Ich habe eine gesunde Beziehung zu Technologie.',
        'Ich bin mit meiner Work-Life-Balance zufrieden.',
        'Ich habe Zeit für Selbstfürsorge.'
      ], bands:[
        {max:10, label:'Schlechte Balance', advice:'Work-Life-Balance verbessern: Grenzen setzen, Prioritäten, Pausen.'},
        {max:20, label:'Mittlere Balance', advice:'Einige Verbesserungsmöglichkeiten. Balance bewusst gestalten.'},
        {max:30, label:'Gute Balance', advice:'Du hast eine gesunde Balance. Weiter so.'}
      ]}
    ];
    // Ein Test führt zu genau einem versprochenen nächsten Ort – mit Methoden-Vorauswahl.
    const startMethod = (id)=>{
      const m = window.methodById(id);
      Store.set('_pendingFocus', { method:id, taskId:null, duration:(m&&m.dur)||5, fromSelfTest:true });
      App.navigate('focus');
    };
    const goGratitude = ()=>{
      App.navigate('mindset');
      setTimeout(()=>{
        document.getElementById('gratitudeAnchor')?.scrollIntoView({behavior:'smooth', block:'start'});
        document.getElementById('g1')?.focus();
      }, 60);
    };
    const TEST_TOOL = {
      adhd:['→ 5-Minuten-Regel', ()=>startMethod('fivemin')],
      anxiety:['→ Start-Ritual (3 Atemzüge)', ()=>startMethod('ritual')],
      depression:['→ Dankbarkeits-Journal', goGratitude],
      perfectionism:['→ Schattenarbeit', ()=>startMethod('shadow')],
      burnout:['→ Energie-Audit', ()=>startMethod('energy')],
      stress:['→ Start-Ritual', ()=>startMethod('ritual')],
      selfworth:['→ Dankbarkeits-Journal', goGratitude],
      sleep:['→ Gesundheit', ()=>App.navigate('health')],
      socialanxiety:['→ Beziehungen', ()=>App.navigate('relationships')],
      resilience:['→ Habits', ()=>App.navigate('habits')],
      attachment:['→ Beziehungen', ()=>App.navigate('relationships')],
      mindfulness:['→ Gateway', ()=>App.navigate('gateway')],
      worklife:['→ 2-Minuten-Regel', ()=>startMethod('twomin')]
    };
    // state for current test
    let currentTest = null;
    let testAnswers = {};
    const historyOf = (id)=> (st.selfTestHistory||{})[id] || [];
    const lastOf = (id)=>{ const l=historyOf(id); return l.length ? l[l.length-1] : null; };
    // 7-Tage-Bewusstseins-Check: klein, lokal, kein Score
    const nc = st.nutritionCheck;
    const ncStart = nc?.startedAt ? new Date(nc.startedAt) : null;
    const ncDays = ncStart ? Array.from({length:7},(_,i)=>{
      const d = new Date(ncStart.getTime()+i*86400000);
      const key = todayKey(d);
      return {key, label:d.toLocaleDateString(undefined,{day:'2-digit',month:'2-digit'}), text:(nc.notes||{})[key]||''};
    }) : [];
    const ncFilled = ncDays.filter(d=>d.text.trim()).length;
    html(`
      <section class="view selftests">
        <div class="hero">
          <h1>${esc(stx('📋 Selbsttests (Selbsterkenntnis)'))}</h1>
          <p class="muted">${esc(stx('Coaching-orientierte Selbsttests – '))}<strong>${esc(stx('keine medizinische Beratung'))}</strong>${esc(stx('. Sie helfen dir, dich selbst besser zu verstehen. Bei anhaltenden Beschwerden: professionelle Hilfe suchen.'))}</p>
        </div>
        <div class="card" style="border-color:var(--accent)">
          <div class="dm-eyebrow">${esc(stx('1. DER GROSSE ARCHETYPTEST'))}</div>
          <h3 style="margin-top:6px">${esc(stx('🪞 Wer zeigt sich, wenn du öfter hinschaust?'))}</h3>
          <p class="muted small" style="margin-top:6px">${esc(stx('Sechs Facetten – Selbst, Charakter, Ego, höheres Selbst, Schatten, Wachstum. Aus deinen Antworten wächst langsam eine Richtung. Kein Test mit Note, kein Urteil.'))}</p>
          ${(st.identityEntries||[]).length ? `<p class="muted small" style="margin-top:8px">${new Set((st.identityEntries||[]).map(e=>e.facet)).size} ${esc(stx('von'))} 6 ${esc(stx('Facetten'))} · ${st.identityEntries.length} ${esc(stx('Reflexionen'))}</p>` : ''}
          <button class="btn primary small" id="archetypeStart" style="margin-top:10px">${esc(stx('Zum Archetyp-Test →'))}</button>
        </div>
        <div class="card" style="background:linear-gradient(135deg,#3a1a1a,var(--card));border-color:#ef4444">
          <p class="muted small">⚠️ <strong>${esc(stx('Wichtiger Hinweis:'))}</strong> ${esc(stx('Diese Tests sind Selbsteinschätzungen, keine Diagnosen. Sie ersetzen keine medizinische oder psychologische Beratung. Bei gesundheitlichen Beschwerden wende dich an einen Arzt oder Therapeuten.'))}</p>
        </div>
        <div class="card nc-card" id="ncCard">
          <h3>${esc(stx('🩺 Gesundheitstests'))}</h3>
          <p class="muted small">${esc(stx('Kein Score. Sieben Tage bewusst hinschauen – zur Bewusstseinsbildung, nicht zur Bewertung.'))}</p>
          ${!nc ? `<button class="btn primary small" id="ncStartBtn" style="margin-top:8px">${esc(stx('7-Tage-Check starten'))}</button>` : `
            <p class="muted small" style="margin-top:8px">${ncFilled}/7 ${esc(stx('notiert.'))}</p>
            <div class="nc-days">
              ${ncDays.map((d,i)=>`
                <div class="nc-day">
                  <span class="muted small">${i+1}/7 · ${esc(d.label)}</span>
                  <input id="ncDay${i}" data-ncday="${esc(d.key)}" value="${esc(d.text)}" placeholder="${esc(stx('Was ist dir aufgefallen?'))}" />
                </div>
              `).join('')}
            </div>
            <div class="row" style="margin-top:8px">
              <button class="btn ghost small" id="ncSaveBtn">${esc(stx('Notizen speichern'))}</button>
              ${(ncFilled===7 || nc.reflection) ? `<button class="btn primary small" id="ncReflectBtn">${esc(stx(nc.reflection?'Reflexion ansehen':'Reflexion beginnen'))}</button>` : `<span class="muted small">${ncFilled}/7</span>`}
            </div>
            <div id="ncReflectBox" style="display:${nc.reflection?'block':'none'};margin-top:12px">
              ${['Was ist dir beim Essen aufgefallen, das du vorher nicht gesehen hast?','Wann warst du wirklich aufmerksam?','Was möchtest du weiter beobachten?'].map((q,i)=>`
                <div class="field"><label>${esc(stx(q))}</label><textarea data-ncr="${i}" rows="2" placeholder="${esc(stx('Optional – nur für dich'))}">${esc((nc.reflection||[])[i]||'')}</textarea></div>
              `).join('')}
              <button class="btn primary small" id="ncReflectSave" style="margin-top:8px">${esc(stx('Reflexion speichern'))}</button>
            </div>
          `}
        </div>
        <div id="testList" class="card">
          <h3>${esc(stx('Weitere Selbsttests'))}</h3>
          <div class="test-grid">
            ${tests.map(t=>{
              const last = lastOf(t.id), count = historyOf(t.id).length;
              return `<button class="test-btn" data-test="${t.id}">${esc(stx(t.name))}<span class="muted small" style="display:block;margin-top:4px">${esc(stx(t.desc))}</span>${last ? `<span class="muted small" style="display:block;margin-top:4px">${esc(stx('Letzte:'))} ${last.score}/${t.questions.length*3} · ${esc(last.date)} · ${count} ${esc(stx('gespeichert'))}</span>` : ''}</button>`;
            }).join('')}
          </div>
        </div>
        <div id="testArea" style="display:none"></div>
        <div id="testResult" style="display:none"></div>
        <p class="muted small nc-footer">${esc(stx('Für Unterstützung bei der Selbstreflektion nutze unser'))} <button class="link-btn" id="ncFoodFooter">${esc(stx('Foodtool →'))}</button></p>
      </section>
    `);
    // store tests globally for access
    window._selfTests = tests;
    // 7-Tage-Check – still, ohne Bewertung
    const saveNcNotes = ()=>{
      const out={};
      document.querySelectorAll('[data-ncday]').forEach(i=>{ out[i.dataset.ncday]=i.value.trim(); });
      Store.update(s=>{
        if(!s.nutritionCheck) s.nutritionCheck={startedAt:new Date().toISOString(),notes:{},reflection:null};
        s.nutritionCheck.notes=out;
      });
    };
    document.getElementById('ncStartBtn')?.addEventListener('click', ()=>{
      Store.update(s=>{ s.nutritionCheck={startedAt:new Date().toISOString(),notes:{},reflection:null}; });
      AudioFX.click(); selftests();
    });
    document.getElementById('ncSaveBtn')?.addEventListener('click', ()=>{
      saveNcNotes(); AudioFX.click(); noteAction(); selftests();
      const first=document.querySelector('.nc-day input');
      if(first && first.value.trim()) showActionTip(first.id||'ncDay0');
      scrollToNext('.nc-day input:not([value=""])');
    });
    document.getElementById('ncReflectBtn')?.addEventListener('click', ()=>{
      saveNcNotes();
      const box=document.getElementById('ncReflectBox');
      if(box) box.style.display='block';
      box?.scrollIntoView({behavior:'smooth',block:'center'});
    });
    document.getElementById('ncReflectSave')?.addEventListener('click', ()=>{
      const vals=[...document.querySelectorAll('[data-ncr]')].map(t=>t.value.trim());
      let firstTime=false;
      Store.update(s=>{
        if(!s.nutritionCheck) return;
        s.nutritionCheck.reflection=vals;
        firstTime=!s.nutritionCheck.bridgeSeen;
        s.nutritionCheck.bridgeSeen=true;
      });
      AudioFX.success();
      if(firstTime && typeof window.showFoodBridge==='function') window.showFoodBridge();
      else selftests();
    });
    document.getElementById('ncFoodFooter')?.addEventListener('click', ()=>{ AudioFX.click(); App.navigate('food'); });
    document.getElementById('archetypeStart')?.addEventListener('click', ()=>{ AudioFX.click(); App.navigate('identity'); });
    document.querySelectorAll('.test-btn').forEach(b=>{
      b.addEventListener('click', ()=>{
        const test = tests.find(t=>t.id===b.dataset.test);
        if(!test) return;
        currentTest = test;
        testAnswers = {};
        document.getElementById('testList').style.display='none';
        const area = document.getElementById('testArea');
        area.style.display='block';
        area.innerHTML = `
          <div class="card">
            <h3>${esc(stx(test.name))}</h3>
            <p class="muted small">${esc(stx(test.desc))}</p>
            ${test.questions.map((q,qi)=>`
              <div class="test-q" id="tq_${qi}">
                <p class="tq-text">${qi+1}. ${esc(stx(q))}</p>
                <div class="tq-options">
                  ${[0,1,2,3].map(v=>`<label class="tq-opt"><input type="radio" name="q${qi}" value="${v}" /> ${esc(stx(['Nie','Selten','Oft','Immer'][v]))}</label>`).join('')}
                </div>
              </div>
            `).join('')}
            <button class="btn primary" id="submitTest" style="margin-top:12px">${esc(stx('Auswerten'))}</button>
            <button class="btn ghost small" id="backToTests" style="margin-top:12px;margin-left:8px">${esc(stx('Zurück'))}</button>
          </div>
        `;
        area.querySelectorAll('.test-q input[type=radio]').forEach(r=> r.addEventListener('change', ()=> r.closest('.test-q')?.classList.remove('id-missing')));
        document.getElementById('backToTests')?.addEventListener('click', ()=>{ currentTest=null; selftests(); });
        document.getElementById('submitTest')?.addEventListener('click', ()=>{
          // collect answers
          let total = 0;
          const answers = [];
          const missing = [];
          test.questions.forEach((q,qi)=>{
            const sel = document.querySelector(`input[name="q${qi}"]:checked`);
            if(!sel){ missing.push(qi); answers.push(null); return; }
            const v = +sel.value;
            answers.push(v);
            total += v;
          });
          if(missing.length){
            toast(stx('⚠️ Bitte alle Fragen beantworten'));
            missing.forEach(qi=> document.getElementById(`tq_${qi}`)?.classList.add('id-missing'));
            document.getElementById(`tq_${missing[0]}`)?.scrollIntoView({behavior:'smooth', block:'center'});
            return;
          }
          // find band
          const band = test.bands.find(b=> total<=b.max) || test.bands[test.bands.length-1];
          // Depression Item 9 (>=1) ist immer zuerst ein Krisen-Hinweis – nie nur ein Score.
          const crisis = test.id==='depression' && answers[8]>=1;
          // Ergebnis speichern, ohne ältere Ergebnisse zu überschreiben (letzte 3 pro Test).
          const entry = {score:total, date:todayKey(), band:band.label, crisis, at:Date.now()};
          Store.update(s=>{
            if(!s.selfTests) s.selfTests={};
            if(!s.selfTestHistory || typeof s.selfTestHistory!=='object') s.selfTestHistory={};
            if(!Array.isArray(s.selfTestHistory[test.id])){
              const old=s.selfTests[test.id];
              s.selfTestHistory[test.id] = old && typeof old.score==='number' ? [old] : [];
            }
            s.selfTestHistory[test.id].push(entry);
            s.selfTestHistory[test.id] = s.selfTestHistory[test.id].slice(-24);
            s.selfTests[test.id] = entry;
          });
          const savedHistory = (Store.get().selfTestHistory||{})[test.id]||[];
          const last3 = savedHistory.slice(-3);
          const prev = last3.length>1 ? last3[last3.length-2] : null;
          const delta = prev ? entry.score-prev.score : null;
          const trend = delta===null ? '' : delta===0
            ? stx('Gleich wie beim letzten Mal.')
            : `${delta>0?'+':''}${delta} ${stx('Punkte zum vorherigen Ergebnis.')}`;
          const resultEl = document.getElementById('testResult');
          resultEl.style.display='block';
          resultEl.scrollIntoView({behavior:'smooth', block:'start'});
          resultEl.innerHTML = `
            <div class="card">
              ${crisis ? `<div style="background:rgba(239,68,68,.08);border:1px solid #ef4444;border-radius:8px;padding:12px;margin-bottom:12px">
                <p><strong>${esc(stx('⚠️ Bitte bleib damit nicht allein.'))}</strong></p>
                <p style="margin-top:6px">${esc(stx('Du hast angegeben, Gedanken zu haben, lieber tot zu sein oder dir Schaden zuzufügen. Bitte bleib damit nicht allein. Telefonseelsorge: 0800 111 0 111 oder 116 123, kostenlos und anonym. Bei akuter Gefahr: 112.'))}</p>
              </div>` : ''}
              ${crisis ? `
                <h3>${esc(stx('Danke, dass du das ehrlich angegeben hast.'))}</h3>
                <p class="muted small" style="margin-top:8px">${esc(stx('Ein einzelner Test sagt nicht, wie es dir gerade geht.'))}</p>
              ` : `
                <h3>${esc(stx('Ergebnis:'))} ${esc(stx(test.name))}</h3>
                <div class="stat-card" style="margin:12px 0"><div class="stat-val">${total}</div><div class="stat-label">${esc(stx('von'))} ${test.questions.length*3} ${esc(stx('Punkten'))}</div></div>
                <p><strong>${esc(stx(band.label))}</strong></p>
                <p class="muted small" style="margin-top:8px">${esc(stx(band.advice))}</p>
              `}
              <p class="muted small" style="margin-top:12px">${esc(stx('⚠️ Keine medizinische Diagnose. Bei anhaltenden Beschwerden: Fachperson konsultieren.'))}</p>
              ${last3.length ? `<div class="st-history">
                <p class="muted small" style="font-weight:700">${esc(stx('Bisherige Ergebnisse'))} (${savedHistory.length})</p>
                ${(()=>{ const pts = savedHistory.slice(-12); if(pts.length<3) return ''; const w=200,h=40; const poly = pts.map((r,i)=>`${(i/(pts.length-1))*w},${h-((r.score||0)/(test.questions.length*3))*h}`).join(' '); let weeks = 1; try{ weeks = Math.max(1, Math.round((new Date(pts[pts.length-1].date)-new Date(pts[0].date))/604800000)); }catch(e){} return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="margin:6px 0" role="img" aria-label="Verlauf"><polyline points="${poly}" fill="none" stroke="var(--accent)" stroke-width="2"/></svg><p class="muted small" style="margin-top:2px">${esc(stx('Verlauf über')+' ~'+weeks+' '+stx(weeks===1?'Woche':'Wochen')+'. '+stx('Schwankungen sind normal.'))}</p>`; })()}
                ${trend ? `<p class="muted small" style="margin-top:4px">${esc(trend)}</p>` : ''}
                ${last3.slice().reverse().map(r=>`<div class="st-hist-row"><span>${esc(r.date)}</span><strong>${r.score}/${test.questions.length*3}</strong><span class="muted small">${esc(stx(r.crisis ? 'Krisen-Hinweis' : (r.band||'')))}</span></div>`).join('')}
              </div>` : ''}
              ${TEST_TOOL[test.id] ? `<button class="btn primary small" id="testTool" style="margin-top:8px">${esc(stx(TEST_TOOL[test.id][0]))}</button>` : ''}
              <button class="btn ghost small" id="retryTest" style="margin-top:8px">${esc(stx('Nochmal'))}</button>
              <button class="btn ghost small" id="backToTests2" style="margin-top:8px;margin-left:8px">${esc(stx('Zurück zur Übersicht'))}</button>
            </div>
          `;
          document.getElementById('testTool')?.addEventListener('click', ()=>{ AudioFX.click(); TEST_TOOL[test.id][1](); });
          document.getElementById('retryTest')?.addEventListener('click', ()=>{
            resultEl.style.display='none';
            // re-render test
            const btn = document.querySelector(`.test-btn[data-test="${test.id}"]`);
            if(btn) btn.click();
          });
          document.getElementById('backToTests2')?.addEventListener('click', ()=>{ currentTest=null; selftests(); });
          if(!crisis) AudioFX.success();
        });
      });
    });
  }

  // ---------- Relationships view ----------
  function relationships(){
    const st = Store.get();
    const today = todayKey();
    const rels = st.relationships||[];
    const todayRel = rels.find(r=>r.date===today);
    const commEx = ['Aktives Zuhören (5 Min.)','Grenzen setzen (sagen was du brauchst)','Konflikt ansprechen (Ich-Botschaft)','Dankbarkeit ausdrücken (jemandem sagen, dass er/sie wichtig ist)','Qualitätszeit (30 Min. ohne Handy)','Empathie-Übung (Perspektive wechseln)','Verzeihen (einen Groll loslassen)','Ehrliches Feedback geben'];
    html(`
      <section class="view relationships">
        <div class="hero">
          <h1>🤝 Beziehungen & Soziales</h1>
          <p class="muted">Die #1 Lebensbereich nach Gesundheit. Beziehungen machen uns menschlich.</p>
        </div>
        <div class="card">
          <h3>Soziale Batterie</h3>
          <p class="muted small">Wie voll ist deine soziale Batterie heute?</p>
          <div class="emoji-scale" id="socialBattery" style="justify-content:center;margin:12px 0">
            ${['🪫','🔋','⚡','🔥','🚀'].map((e,i)=>`<button class="scale-btn ${todayRel?.battery===(i+1)?'selected':''}" data-bat="${i+1}">${e}</button>`).join('')}
          </div>
          <p class="muted small">Introvertiert? Extrovertiert? Beides ist okay. Höre auf deine Batterie.</p>
        </div>
        <div class="card">
          <h3>Beziehungs-Journal (heute)</h3>
          <p class="muted small">Für wen bist du heute dankbar? Was war eine schöne Interaktion?</p>
          <textarea id="relText" rows="3" placeholder="Heute war ich dankbar für...">${esc(todayRel?.text||'')}</textarea>
          <button class="btn primary small" id="saveRel" style="margin-top:8px">Speichern</button>
          <button class="btn ghost small" id="relToGratitude" style="margin-top:8px">${esc(t('rel.to.gratitude'))}</button>
        </div>
        <div class="card">
          <h3>Kommunikations-Übungen</h3>
          <p class="muted small">Hake ab, was du heute gemacht hast.</p>
          <ul class="health-ex-list">
            ${commEx.map(e=>`<li><label><input type="checkbox" class="comm-check" data-comm="${esc(e)}" ${((rels.find(r=>r.date===today)?.comms)||[]).includes(e)?'checked':''} /> ${esc(e)}</label></li>`).join('')}
          </ul>
        </div>
        <div class="card">
          <h3>Letzte Einträge</h3>
          <ul class="wins-list">
            ${rels.slice(-7).reverse().map(r=>`<li><strong>${esc(r.date)}</strong>: ${esc(r.text||'—')} ${r.battery?['','🪫','🔋','⚡','🔥','🚀'][r.battery]:''}</li>`).join('') || '<li class="muted">Noch keine Einträge.</li>'}
          </ul>
        </div>
      </section>
    `);
    // social battery
    document.querySelectorAll('#socialBattery .scale-btn').forEach(b=>{
      b.addEventListener('click', ()=>{
        document.querySelectorAll('#socialBattery .scale-btn').forEach(x=>x.classList.remove('selected'));
        b.classList.add('selected');
      });
    });
    document.getElementById('saveRel')?.addEventListener('click', ()=>{
      const text = document.getElementById('relText').value.trim();
      const batBtn = document.querySelector('#socialBattery .scale-btn.selected');
      const battery = batBtn ? +batBtn.dataset.bat : 0;
      if(!text && !battery){ markFieldError('relText', ERR.relation); return; }
      Store.update(s=>{
        if(!s.relationships) s.relationships=[];
        s.relationships = s.relationships.filter(r=>r.date!==today);
        s.relationships.push({date:today, text, battery, comms: (s.relationships.find(r=>r.date===today)?.comms)||[]});
        s.xp += 3; recalcLevel(s);
      });
      AudioFX.success();
      toast('🤝 Gespeichert');
      relationships();
    });
    document.getElementById('relToGratitude')?.addEventListener('click', ()=>{
      AudioFX.click(); App.navigate('mindset');
      scrollToNext('#gratitudeAnchor');
    });
    // comm checkboxes
    document.querySelectorAll('.comm-check').forEach(cb=>{
      cb.addEventListener('change', ()=>{
        Store.update(s=>{
          if(!s.relationships) s.relationships=[];
          let entry = s.relationships.find(r=>r.date===today);
          if(!entry){ entry={date:today, text:'', battery:0, comms:[]}; s.relationships.push(entry); }
          if(cb.checked){ if(!entry.comms.includes(cb.dataset.comm)) entry.comms.push(cb.dataset.comm); }
          else { entry.comms = entry.comms.filter(c=>c!==cb.dataset.comm); }
        });
        AudioFX.click();
      });
    });
  }

  // ---------- Habit Tracker view ----------
  function habits(){
    const st = Store.get();
    const today = todayKey();
    const habitList = st.habits||[];
    const hasRitual = habitList.some(h=>h.name==='Start-Ritual');
    html(`
      <section class="view habits">
        <div class="hero">
          <h1>✅ Habit Tracker</h1>
          <p class="muted">Tägliche Gewohnheiten – granular, nicht nur Streaks. Jeder Tag zählt.</p>
        </div>
        <div class="card ritual-card">
          <div class="ritual-top">
            <div class="ritual-icon">🕯️</div>
            <div style="flex:1">
              <h3>Start-Ritual – zuerst</h3>
              <p class="muted small">Wasser trinken, 3 Atemzüge, „Ich beginne jetzt". Das rekonfiguriert dein Nervensystem – 3 Minuten, und der Fokus kommt von selbst.</p>
            </div>
          </div>
          <div class="row" style="margin-top:12px">
            <button class="btn primary small" id="addRitualHabit" ${hasRitual?'disabled':''}>${hasRitual?'✓ In deinen Gewohnheiten':'Als Habit hinzufügen'}</button>
            <button class="icon-btn" id="ritualAddTask" title="Aufgabe erstellen">+</button>
          </div>
          <div id="ritualTaskBox" style="display:none;margin-top:10px">
            <div class="row">
              <input id="ritualTaskInput" type="text" placeholder="Was willst du angehen?" style="flex:1" />
              <button class="btn small" id="ritualTaskSave">Aufgabe</button>
            </div>
          </div>
        </div>
        <div class="card">
          <h3>Neue Gewohnheit</h3>
          <div class="row">
            <input id="habitName" type="text" placeholder="z.B. 10 Min. lesen" style="flex:1" />
            <select id="habitFreq">
              <option value="daily">Täglich</option>
              <option value="weekdays">Werktags</option>
              <option value="weekly">Wöchentlich</option>
            </select>
            <button class="btn primary small" id="addHabit">+</button>
          </div>
        </div>
        <div class="card">
          <h3>Heute (${today})</h3>
          ${habitList.length===0 ? '<p class="muted small">Noch keine Gewohnheiten. Füge oben eine hinzu.</p>' : `
          <ul class="habit-list">
            ${habitList.map((h,hi)=>{
              const todayDone = (h.log||[]).includes(today);
              const streak = calcHabitStreak(h);
              return `<li class="habit-item ${todayDone?'done':''}">
                <button class="habit-check ${todayDone?'checked':''}" data-habit="${hi}">${todayDone?'✓':''}</button>
                <div class="habit-info">
                  <div class="habit-name">${esc(h.name)}</div>
                  <div class="muted small">${h.freq==='daily'?'Täglich':h.freq==='weekdays'?'Werktags':'Wöchentlich'} · ${ (h.log||[]).length } Einträge</div>
                </div>
                <button class="icon-btn" data-delhabit="${hi}" title="Löschen">🗑️</button>
              </li>`;
            }).join('')}
          </ul>
          `}
        </div>
        <div class="card">
          <h3>Letzte 7 Tage</h3>
          <div class="habit-calendar">
            ${(() => {
              const days = [];
              for(let i=6;i>=0;i--){
                const d = new Date(); d.setDate(d.getDate()-i);
                const key = todayKey(d);
                const dayName = d.toLocaleDateString('de-DE',{weekday:'short'});
                const doneCount = habitList.filter(h=>(h.log||[]).includes(key)).length;
                const total = habitList.length;
                days.push({key, dayName, doneCount, total});
              }
              return days.map(d=>`
                <div class="habit-day ${d.doneCount===d.total && d.total>0?'full':''}">
                  <div class="hd-name">${d.dayName}</div>
                  <div class="hd-count">${d.doneCount}/${d.total}</div>
                  <div class="hd-bar"><div class="hd-fill" style="width:${d.total?Math.round(d.doneCount/d.total*100):0}%"></div></div>
                </div>
              `).join('');
            })()}
          </div>
        </div>
      </section>
    `);
    function calcHabitStreak(h){
      const log = h.log||[];
      let streak=0;
      const d = new Date();
      for(let i=0;i<365;i++){
        const key = todayKey(d);
        if(log.includes(key)){ streak++; d.setDate(d.getDate()-1); }
        else break;
      }
      return streak;
    }
    document.getElementById('addHabit')?.addEventListener('click', ()=>{
      const name = document.getElementById('habitName').value.trim();
      if(!name){ markFieldError('habitName', ERR.habit); return; }
      const freq = document.getElementById('habitFreq').value;
      Store.update(s=>{
        if(!s.habits) s.habits=[];
        s.habits.push({name, freq, log:[], created:today});
      });
      AudioFX.success();
      toast('✅ Gewohnheit hinzugefügt');
      habits();
    });
    document.querySelectorAll('.habit-check').forEach(b=>{
      b.addEventListener('click', ()=>{
        const hi = +b.dataset.habit;
        Store.update(s=>{
          const h = s.habits[hi];
          if(!h.log) h.log=[];
          if(h.log.includes(today)){ h.log = h.log.filter(d=>d!==today); }
          else { h.log.push(today); }
        });
        AudioFX.click();
        habits();
      });
    });
    document.querySelectorAll('[data-delhabit]').forEach(b=>{
      b.addEventListener('click', ()=>{
        if(!confirm('Löschen?')) return;
        Store.update(s=>{ s.habits.splice(+b.dataset.delhabit,1); });
        toast('🗑️');
        habits();
      });
    });
    // Start-Ritual: add as habit
    document.getElementById('addRitualHabit')?.addEventListener('click', ()=>{
      if(hasRitual){ toast('✓ Bereits dabei'); return; }
      Store.update(s=>{
        if(!s.habits) s.habits=[];
        s.habits.unshift({name:'Start-Ritual', freq:'daily', log:[], created:today});
      });
      AudioFX.success();
      toast('🕯️ Start-Ritual oben angelegt');
      habits();
    });
    // Start-Ritual: small + -> create task inline
    document.getElementById('ritualAddTask')?.addEventListener('click', ()=>{
      const box = document.getElementById('ritualTaskBox');
      box.style.display = box.style.display==='none'?'block':'none';
      if(box.style.display==='block') document.getElementById('ritualTaskInput')?.focus();
    });
    document.getElementById('ritualTaskSave')?.addEventListener('click', ()=>{
      const title = document.getElementById('ritualTaskInput').value.trim();
      if(!title){ markFieldError('ritualTaskInput', ERR.ritual); return; }
      Store.update(s=>{
        if(!s.tasks) s.tasks=[];
        s.tasks.unshift({id:Date.now(), title, nextAction:'Erst 3 Atemzüge, dann los', priority:'high', tag:'Ritual', done:false, createdAt:Date.now(), breakdown:[]});
      });
      AudioFX.success();
      toast('✅ Aufgabe erstellt – sie ist jetzt dein One Thing');
      App.navigate('home');
    });
  }

  // ---------- Finances view ----------
  function finances(){
    const st = Store.get();
    const today = todayKey();
    const thisMonth = today.slice(0,7);
    const accounts = st.accounts||[];
    if(finSelectedAccount!=='all' && !accounts.some(a=>a.id===finSelectedAccount)) finSelectedAccount='all';
    const inScope = e => finSelectedAccount==='all' ? true : e.accountId===finSelectedAccount;
    const entries = (st.finances||[]).filter(inScope);
    const subs = (st.subscriptions||[]).filter(inScope);
    const cur = accounts.find(a=>a.id===finSelectedAccount);
    const curBalance = cur ? ((st.accountBalances||{})[cur.id]||0) : 0;
    const monthEntries = entries.filter(e=>e.date.startsWith(thisMonth));
    const income = monthEntries.filter(e=>e.type==='income').reduce((a,e)=>a+e.amount,0);
    const expense = monthEntries.filter(e=>e.type==='expense').reduce((a,e)=>a+e.amount,0);
    const balance = income - expense;
    const budget = st.startBudget||0;
    const subTotal = subs.reduce((a,x)=>a+(x.amount||0),0);
    const remaining = budget - subTotal;
    const catMap = {};
    monthEntries.filter(e=>e.type==='expense').forEach(e=>{ catMap[e.category||'Sonstiges']=(catMap[e.category||'Sonstiges']||0)+e.amount; });
    const cats = Object.entries(catMap).sort((a,b)=>b[1]-a[1]);
    const viewName = finSelectedAccount==='all' ? 'Gesamt' : (cur ? cur.name : 'Gesamt');
    const ids = ['all', ...accounts.map(a=>a.id)];
    html(`
      <section class="view finances">
        <div class="hero">
          <h1>💰 Finanzen</h1>
          <p class="muted">Gesamt oder einzelne Konten – du entscheidest, was du siehst.</p>
        </div>
        <div class="account-switcher" id="accountSwitcher">
          <div class="account-chips">
            <button class="account-chip ${finSelectedAccount==='all'?'selected':''}" data-account="all">Gesamt</button>
            ${accounts.map(a=>`<button class="account-chip ${finSelectedAccount===a.id?'selected':''}" data-account="${a.id}">${esc(a.icon||'🏦')} ${esc(a.name)}</button>`).join('')}
            <button class="account-chip" id="addAccountBtn">＋ Konto</button>
          </div>
          <div class="account-nav">
            <button class="icon-btn" id="accountPrev" title="Zurück">←</button>
            <button class="icon-btn" id="accountNext" title="Weiter">→</button>
          </div>
        </div>
        <div id="newAccountBox" class="card" style="display:none">
          <div class="row">
            <input id="newAccountName" type="text" placeholder="Name (z.B. Bargeld)" style="flex:1" />
            <select id="newAccountIcon">
              <option value="🏦">🏦 Konto</option>
              <option value="💵">💵 Bargeld</option>
              <option value="💳">💳 Karte</option>
              <option value="🏠">🏠 Sparkonto</option>
            </select>
            <input id="newAccountBalance" type="number" step="0.01" placeholder="Startbetrag" style="width:110px" />
            <button class="btn primary small" id="newAccountSave">Anlegen</button>
          </div>
        </div>
        ${cur ? `<div class="card account-card">
          <h3>${esc(cur.icon||'🏦')} ${esc(cur.name)}</h3>
          <p class="muted small">Aktueller Stand: <strong>${curBalance.toFixed(2)} €</strong></p>
          <div class="row">
            <input id="editBalance" type="number" step="0.01" value="${curBalance}" style="flex:1" />
            <button class="btn small" id="saveBalance">Stand setzen</button>
            <button class="btn ghost small" id="delAccount">Löschen</button>
          </div>
        </div>` : ''}
        <div class="card">
          <h3>${esc(viewName)} · ${thisMonth}</h3>
          <div class="weekly-grid">
            <div><strong style="color:var(--success)">+${income.toFixed(2)} €</strong><br/><span class="muted small">Einnahmen</span></div>
            <div><strong style="color:var(--danger)">-${expense.toFixed(2)} €</strong><br/><span class="muted small">Ausgaben</span></div>
            <div><strong style="color:${balance>=0?'var(--success)':'var(--danger)'}">${balance.toFixed(2)} €</strong><br/><span class="muted small">Saldo</span></div>
          </div>
        </div>
        ${finSelectedAccount==='all' ? `
        <div class="card">
          <h3>💰 Startbudget</h3>
          <p class="muted small">Was steht dir im Monat zur Verfügung? Einmal eintragen – der Rest rechnet sich selbst.</p>
          <div class="row" style="margin-top:8px">
            <input id="startBudget" type="number" step="0.01" value="${budget||''}" placeholder="z.B. 1800" style="flex:1" />
            <button class="btn primary small" id="saveBudget">Speichern</button>
          </div>
        </div>` : ''}
        <div class="card">
          <h3>🔁 Abos & monatliche Kosten</h3>
          <p class="muted small">Fixkosten, die jeden Monat kommen – sinnvoll sortiert.</p>
          <div class="row" style="margin-top:8px">
            <input id="subName" type="text" placeholder="Was?" style="flex:1" />
            <input id="subAmount" type="number" step="0.01" placeholder="€/Monat" style="width:110px" />
            <select id="subCat">
              <option value="wohnen">Wohnen</option>
              <option value="strom">Strom</option>
              <option value="handy">Handy/Internet</option>
              <option value="streaming">Streaming</option>
              <option value="fitness">Fitness</option>
              <option value="versicherung">Versicherung</option>
              <option value="sonstiges">Sonstiges</option>
            </select>
            <button class="btn primary small" id="addSub">+</button>
          </div>
          ${subs.length ? `
            <ul class="wins-list" style="margin-top:12px">
              ${subs.map((x,i)=>`<li><span class="tag">${esc(x.category)}</span> ${esc(x.name)} <strong>${(Number(x.amount)||0).toFixed(2)} €</strong> <button class="icon-btn" data-delsub="${i}" title="Entfernen">🗑️</button></li>`).join('')}
            </ul>
            <div class="weekly-grid" style="margin-top:12px">
              <div><strong>${subTotal.toFixed(2)} €</strong><br/><span class="muted small">Fixkosten/Monat</span></div>
              <div><strong style="color:${remaining>=0?'var(--success)':'var(--danger)'}">${remaining.toFixed(2)} €</strong><br/><span class="muted small">Nach Fixkosten</span></div>
            </div>
          ` : '<p class="muted small" style="margin-top:8px">Noch keine Abos eingetragen.</p>'}
        </div>
        ${cats.length ? `<div class="card">
          <h3>📊 Kategorien ${finSelectedAccount==='all'?'kontenübergreifend':'in '+esc(viewName)}</h3>
          ${cats.map(([c,v])=>`<div class="cat-row"><span>${esc(c)}</span><div class="cat-bar"><div style="width:${Math.round(v/expense*100)}%"></div></div><strong>${v.toFixed(2)} €</strong></div>`).join('')}
        </div>` : ''}
        <div class="card">
          <h3>Neuer Eintrag</h3>
          <div class="row">
            <select id="finType">
              <option value="expense">Ausgabe</option>
              <option value="income">Einnahme</option>
            </select>
            <select id="finAccount">
              <option value="all">Gesamt (ohne Konto)</option>
              ${accounts.map(a=>`<option value="${a.id}" ${finSelectedAccount===a.id?'selected':''}>${esc(a.name)}</option>`).join('')}
            </select>
            <input id="finAmount" type="number" step="0.01" placeholder="Betrag (€)" style="flex:1" />
            <input id="finCategory" type="text" placeholder="Kategorie" style="flex:1" />
            <input id="finNote" type="text" placeholder="Notiz" style="flex:1" />
            <button class="btn primary small" id="addFin">+</button>
          </div>
        </div>
        <div class="card">
          <h3>Letzte Einträge (${esc(viewName)})</h3>
          <ul class="wins-list">
            ${entries.slice(-15).reverse().map(e=>`<li><span style="color:${e.type==='income'?'var(--success)':'var(--danger)'}">${e.type==='income'?'+':'-'}${(Number(e.amount)||0).toFixed(2)} €</span> ${esc(e.category)} ${e.note?'· '+esc(e.note):''} ${e.accountId && !accounts.some(a=>a.id===e.accountId) && e.accountLabel?'· <em class="muted small">(ehem. '+esc(e.accountLabel)+')</em>':''} <span class="muted small">${esc(e.date)}</span></li>`).join('') || '<li class="muted">Noch keine Einträge.</li>'}
          </ul>
        </div>
        <div class="card">
          <h3>💡 Finanz-Bewusstsein</h3>
          <p class="muted small">Nicht Budgetieren ist das Ziel – sondern Bewusstsein. Wo geht dein Geld hin? Was bringt dir wirklich Wert?</p>
        </div>
      </section>
    `);
    // account switching (click + swipe)
    const switchTo = id => { finSelectedAccount = id; finances(); };
    document.querySelectorAll('.account-chip[data-account]').forEach(b=> b.addEventListener('click', ()=> switchTo(b.dataset.account)));
    document.getElementById('accountPrev')?.addEventListener('click', ()=>{
      const i = ids.indexOf(finSelectedAccount); switchTo(ids[(i-1+ids.length)%ids.length]);
    });
    document.getElementById('accountNext')?.addEventListener('click', ()=>{
      const i = ids.indexOf(finSelectedAccount); switchTo(ids[(i+1)%ids.length]);
    });
    let touchX = null;
    const sw = document.getElementById('accountSwitcher');
    if(sw){
      sw.addEventListener('touchstart', e=>{ touchX = e.touches[0].clientX; }, {passive:true});
      sw.addEventListener('touchend', e=>{
        if(touchX===null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        if(Math.abs(dx)>60){ const i=ids.indexOf(finSelectedAccount); switchTo(ids[(i+(dx<0?1:-1)+ids.length)%ids.length]); }
        touchX=null;
      }, {passive:true});
    }
    document.getElementById('addAccountBtn')?.addEventListener('click', ()=>{
      const box=document.getElementById('newAccountBox'); box.style.display = box.style.display==='none'?'block':'none';
    });
    document.getElementById('newAccountSave')?.addEventListener('click', ()=>{
      const name=document.getElementById('newAccountName').value.trim();
      const icon=document.getElementById('newAccountIcon').value;
      const bal=parseFloat(document.getElementById('newAccountBalance').value)||0;
      if(!name){ markFieldError('newAccountName', ERR.account); return; }
      const id='acc_'+Date.now();
      Store.update(s=>{
        if(!s.accounts) s.accounts=[];
        s.accounts.push({id,name,icon});
        if(!s.accountBalances) s.accountBalances={};
        s.accountBalances[id]=bal;
      });
      finSelectedAccount=id;
      AudioFX.success();
      toast('🏦 Konto angelegt');
      finances();
    });
    document.getElementById('saveBalance')?.addEventListener('click', ()=>{
      const v=parseFloat(document.getElementById('editBalance').value);
      if(isNaN(v)){ markFieldError('editBalance', ERR.amount); return; }
      Store.update(s=>{ if(!s.accountBalances) s.accountBalances={}; s.accountBalances[finSelectedAccount]=v; });
      toast('💰 Stand gespeichert'); finances();
    });
    document.getElementById('delAccount')?.addEventListener('click', ()=>{
      if(!confirm('Konto löschen? Einträge bleiben im Gesamt.')) return;
      Store.update(s=>{ s.accounts=(s.accounts||[]).filter(a=>a.id!==finSelectedAccount); });
      finSelectedAccount='all'; toast('🗑️'); finances();
    });
    document.getElementById('saveBudget')?.addEventListener('click', ()=>{
      const v = parseFloat(document.getElementById('startBudget').value);
      if(isNaN(v) || v<0){ markFieldError('startBudget', ERR.budget); return; }
      Store.update(s=>{ s.startBudget = v; });
      AudioFX.success();
      toast('💰 Startbudget gespeichert');
      finances();
    });
    document.getElementById('addSub')?.addEventListener('click', ()=>{
      const name = document.getElementById('subName').value.trim();
      const amount = parseFloat(document.getElementById('subAmount').value);
      const category = document.getElementById('subCat').value;
      if(!name || isNaN(amount) || amount<=0){ markFieldError(!name?'subName':'subAmount', ERR.subscription); return; }
      Store.update(s=>{
        if(!s.subscriptions) s.subscriptions=[];
        s.subscriptions.push({name, amount, category, accountId:finSelectedAccount==='all'?null:finSelectedAccount});
      });
      AudioFX.success();
      toast('🔁 Abos gespeichert');
      finances();
    });
    document.querySelectorAll('[data-delsub]').forEach(b=>{
      b.addEventListener('click', ()=>{
        Store.update(s=>{ s.subscriptions.splice(+b.dataset.delsub,1); });
        finances();
      });
    });
    document.getElementById('addFin')?.addEventListener('click', ()=>{
      const type = document.getElementById('finType').value;
      const acc = document.getElementById('finAccount').value;
      const amount = parseFloat(document.getElementById('finAmount').value);
      const category = document.getElementById('finCategory').value.trim() || 'Sonstiges';
      const note = document.getElementById('finNote').value.trim();
      if(!amount || amount<=0){ markFieldError('finAmount', ERR.finAmount); return; }
      Store.update(s=>{
        if(!s.finances) s.finances=[];
        const account = acc==='all' ? null : (s.accounts||[]).find(a=>a.id===acc);
        s.finances.push({date:today, type, amount, category, note, accountId:account?account.id:null, accountLabel:account?account.name:null});
        if(account){
          if(!s.accountBalances) s.accountBalances={};
          s.accountBalances[account.id] = (s.accountBalances[account.id]||0) + (type==='income'?amount:-amount);
        }
      });
      AudioFX.success();
      toast(acc==='all' ? '💰 Eintrag gespeichert' : '💰 Eintrag gespeichert · Kontostand angepasst');
      finances();
    });
  }

  // ---------- Learning view ----------
  function learning(){
    const st = Store.get();
    const today = todayKey();
    const sessions = st.learning||[];
    const totalMin = sessions.reduce((a,s)=>a+(s.minutes||0),0);
    html(`
      <section class="view learning">
        <div class="hero">
          <h1>📚 Lernen & Studium</h1>
          <p class="muted">Spaced Repetition, Fokus, Fortschritt. Lernen ist eine Gewohnheit.</p>
        </div>
        <div class="card">
          <h3>Neue Lern-Session</h3>
          <div class="row">
            <input id="learnTopic" type="text" placeholder="Thema" style="flex:1" />
            <input id="learnMin" type="number" placeholder="Minuten" style="width:80px" />
            <select id="learnType">
              <option value="study">Studium</option>
              <option value="reading">Lesen</option>
              <option value="practice">Übung</option>
              <option value="review">Wiederholung</option>
            </select>
            <button class="btn primary small" id="addLearn">+</button>
          </div>
        </div>
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-val">${sessions.length}</div><div class="stat-label">Sessions</div></div>
          <div class="stat-card"><div class="stat-val">${totalMin}</div><div class="stat-label">Lernminuten</div></div>
          <div class="stat-card"><div class="stat-val">${[...new Set(sessions.map(s=>s.topic))].length}</div><div class="stat-label">Themen</div></div>
        </div>
        <div class="card">
          <h3>Letzte Sessions</h3>
          <ul class="wins-list">
            ${sessions.slice(-15).reverse().map(s=>`<li><strong>${esc(s.topic)}</strong> · ${esc(s.minutes)} Min · ${esc(s.type)} <span class="muted small">${esc(s.date)}</span></li>`).join('') || '<li class="muted">Noch keine Sessions.</li>'}
          </ul>
        </div>
        <div class="card">
          <h3>💡 Lern-Prinzipien</h3>
          <ul class="health-ex-list">
            <li><strong>Spaced Repetition:</strong> Wiederhole in steigenden Abständen (1d, 3d, 7d, 14d, 30d).</li>
            <li><strong>Active Recall:</strong> Nicht lesen – abfragen. Schließe das Buch und erkläre es.</li>
            <li><strong>Feynman-Technik:</strong> Erkläre es einem Kind. Wenn du es nicht kannst, hast du es nicht verstanden.</li>
            <li><strong>Interleaving:</strong> Themen mischen statt blocken. Besser für Langzeitgedächtnis.</li>
            <li><strong>Sleep & Lernen:</strong> Schlaf konsolidiert Erinnerungen. Lerne vor dem Schlaf.</li>
          </ul>
        </div>
      </section>
    `);
    document.getElementById('addLearn')?.addEventListener('click', ()=>{
      const topic = document.getElementById('learnTopic').value.trim();
      const minutes = +document.getElementById('learnMin').value;
      const type = document.getElementById('learnType').value;
      if(!topic || !minutes){ markFieldError(!topic?'learnTopic':'learnMin', ERR.learn); return; }
      Store.update(s=>{
        if(!s.learning) s.learning=[];
        s.learning.push({date:today, topic, minutes, type});
        s.xp += Math.floor(minutes/5); recalcLevel(s);
      });
      AudioFX.success();
      toast('📚 Session geloggt');
      learning();
    });
  }

  // ---------- Creativity view ----------
  function creativity(){
    const st = Store.get();
    const today = todayKey();
    const ideas = st.creativity||[];
    html(`
      <section class="view creativity">
        <div class="hero">
          <h1>🎨 Kreativität & Ideen</h1>
          <p class="muted">Ideen festhalten, kreativ werden, ausdrücken. Kreativität ist eine Gewohnheit.</p>
        </div>
        <div class="card">
          <h3>Neue Idee</h3>
          <textarea id="ideaText" rows="2" placeholder="Was ist dir eingefallen?"></textarea>
          <div class="row" style="margin-top:8px">
            <select id="ideaType">
              <option value="idea">Idee</option>
              <option value="inspiration">Inspiration</option>
              <option value="project">Projekt</option>
              <option value="art">Kunst/Kreativ</option>
            </select>
            <button class="btn primary small" id="addIdea">Speichern</button>
          </div>
        </div>
        <div class="card">
          <h3>Ideen-Pool (${ideas.length})</h3>
          <ul class="wins-list">
            ${ideas.slice(-20).reverse().map(i=>`<li><span class="tag">${esc(i.type)}</span> ${esc(i.text)} <span class="muted small">${esc(i.date)}</span></li>`).join('') || '<li class="muted">Noch keine Ideen. Fang an zu sammeln!</li>'}
          </ul>
        </div>
        <div class="card">
          <h3>🎨 Kreativitäts-Übungen</h3>
          <ul class="health-ex-list">
            <li><strong>Morning Pages:</strong> 3 Seiten freies Schreiben jeden Morgen. Keine Zensur.</li>
            <li><strong>Ideen-Walk:</strong> 20 Min. spazieren, dabei Ideen sammeln. Kein Handy.</li>
            <li><strong>Constraint-Übung:</strong> Erstelle etwas mit einer Einschränkung (nur 3 Farben, 100 Wörter, etc.).</li>
            <li><strong>Remix:</strong> Nimm eine bestehende Idee und verändere ein Element.</li>
            <li><strong>Brainstorming (10 Min.):</strong> So viele Ideen wie möglich, keine Bewertung.</li>
            <li><strong>Kreatives Lesen:</strong> Lies etwas außerhalb deines Fachgebiets.</li>
          </ul>
        </div>
        <div class="card">
          <h3>💡 Kreativitäts-Prinzipien</h3>
          <ul class="health-ex-list">
            <li><strong>Quantität > Qualität:</strong> Erst produzieren, dann selektieren. Viele Ideen = mehr gute Ideen.</li>
            <li><strong>Routinen befreien:</strong> Kreativität braucht Struktur (feste Zeit, fester Ort).</li>
            <li><strong>Langeweile ist der Nährboden:</strong> Nicht jede Lücke mit Input füllen.</li>
            <li><strong>Kombinieren:</strong> Kreativität ist oft Rekombination bestehender Elemente.</li>
            <li><strong>Scheitern erlaubt:</strong> Schlechte Ideen sind der Weg zu guten.</li>
          </ul>
        </div>
      </section>
    `);
    document.getElementById('addIdea')?.addEventListener('click', ()=>{
      const text = document.getElementById('ideaText').value.trim();
      const type = document.getElementById('ideaType').value;
      if(!text){ markFieldError('ideaText', ERR.idea); return; }
      Store.update(s=>{
        if(!s.creativity) s.creativity=[];
        s.creativity.push({date:today, text, type});
        s.xp += 2; recalcLevel(s);
      });
      AudioFX.success();
      toast('🎨 Idee gespeichert');
      creativity();
    });
  }

  // ---------- Goals & Vision view ----------
  function goals(){
    const st = Store.get();
    const today = todayKey();
    const list = st.goals||[];
    const catIcon = c => ({alltag:'🌅', gesundheit:'💚', beziehungen:'🤝', arbeit:'💼', kreativitaet:'🎨', sinn:'🌱'}[c]||'🎯');
    const catLabel = c => ({alltag:'Alltag', gesundheit:'Gesundheit', beziehungen:'Beziehungen', arbeit:'Arbeit', kreativitaet:'Kreativität', sinn:'Sinn & Entwicklung'}[c]||c);
    const statusLabel = s => ({active:'aktiv', drift:'ins Stocken', changed:'geändert', done:'erreicht', obsolete:'obsolet'}[s]||s||'aktiv');
    html(`
      <section class="view goals">
        <div class="hero">
          <h1>🎯 Ziele & Vision</h1>
          <p class="muted">Längerfristig denken, regelmäßig checken – und merken, wenn sich ein Ziel verschiebt. Das ist manchmal der Flow, nicht das Scheitern.</p>
        </div>
        <div class="card vision-card">
          <h3>🖼️ Deine Vision</h3>
          <p class="muted small">Ein Bild, das <strong>du selbst wählst</strong> – kein Generator, kein Stock. Es erscheint bei deiner nächsten Session als Anker.</p>
          <input id="visionUpload" type="file" accept="image/*" style="margin-top:10px" />
          ${st.visionImage ? `<div class="vision-preview"><img src="${esc(st.visionImage)}" alt="Deine Vision" /><button class="btn ghost small" id="visionRemove">Entfernen</button></div>` : ''}
        </div>
        <div class="card vision-howto">
          <p class="muted small">💡 Kein Bild parat? Bau dir ein <strong>physisches Visionboard</strong>, fotografier es und lad es hoch – dann ist es wirklich deins.</p>
          <a href="https://www.youtube.com/watch?v=-Pe9PlQj62g" target="_blank" rel="noopener" class="btn ghost small" style="margin-top:8px">📺 So baust du eins (YT) ↗</a>
        </div>
        <div class="card">
          <h3>✍️ Visionen zum Eintragen (statt Bild)</h3>
          <p class="muted small">Kein Bild nötig. Schreib auf, was du in 1 Jahr, 3 Jahren, 10 Jahren und fürs ganze Leben siehst – es bleibt statisch stehen.</p>
          ${[['1j','In 1 Jahr'],['3j','In 3 Jahren'],['10j','In 10 Jahren'],['life','Lifetime']].map(([k,label])=>`
            <div class="field">
              <label>${label}</label>
              <textarea id="vision${k}" class="vision-text" data-vision="${k}" rows="2" placeholder="${esc(label)} …">${esc((st.visions||{})[k]||'')}</textarea>
            </div>
          `).join('')}
          <button class="btn primary small" id="saveVisions">Visionen speichern</button>
        </div>
        <div class="card">
          <h3>Neues Ziel</h3>
          <div class="row">
            <input id="goalTitle" type="text" placeholder="Was willst du erreichen?" style="flex:1" />
            <select id="goalCat">
              <option value="alltag">Alltag</option>
              <option value="gesundheit">Gesundheit</option>
              <option value="beziehungen">Beziehungen</option>
              <option value="arbeit">Arbeit</option>
              <option value="kreativitaet">Kreativität</option>
              <option value="sinn">Sinn & Entwicklung</option>
            </select>
            <input id="goalDate" type="date" />
          </div>
          <textarea id="goalVision" rows="2" placeholder="Vision: Wie fühlt es sich an, wenn es da ist?" style="margin-top:8px"></textarea>
          <textarea id="goalWhy" rows="2" placeholder="WARUM ist dir das wichtig? (der Satz, der bleibt)" style="margin-top:8px"></textarea>
          <button class="btn primary small" id="addGoal" style="margin-top:8px">Ziel anlegen</button>
        </div>
        ${list.length===0 ? '<div class="card"><p class="muted">Noch keine Ziele. Ein Ziel reicht – der Rest kommt von selbst.</p></div>' : list.map((g,gi)=>{
          const days = g.targetDate ? Math.ceil((new Date(g.targetDate).getTime()-Date.now())/86400000) : null;
          const last = (g.checkIns||[]).slice(-1)[0];
          return `<div class="card goal-card goal-${esc(g.status||'active')}">
            <div class="goal-top">
              <div class="goal-icon">${catIcon(g.category)}</div>
              <div style="flex:1">
                <h3>${esc(g.title)}</h3>
                <p class="goal-vision">„${esc(g.vision||'—')}"</p>
                ${g.why?`<p class="goal-why">WARUM: ${esc(g.why)}</p>`:''}
              </div>
              <span class="goal-status">${statusLabel(g.status)}</span>
            </div>
            <div class="muted small">${catLabel(g.category)}${days!==null?' · '+(days>=0?'Noch '+days+' Tage':Math.abs(days)+' Tage über dem Ziel'):''} · angelegt ${g.created}</div>
            ${last?`<div class="goal-last">Letzter Check: <strong>${statusLabel(last.status)}</strong>${last.reflection?' · '+esc(last.reflection):''} <span class="muted small">${esc(last.date)}</span></div>`:''}
            ${(()=>{ const lc=(g.checkIns||[]).slice(-1)[0]; const refDate=lc?lc.date:g.created; const days=refDate?Math.round((Date.now()-new Date(refDate).getTime())/86400000):null; const active14=(st.sessions||[]).some(s=>{ if(!s.startedAt||new Date(s.startedAt).getTime()<Date.now()-14*86400000) return false; const tk=(st.tasks||[]).find(x=>String(x.id)===String(s.taskId)); return tk&&String(tk.goalId)===String(g.id); }); return (days!==null&&days>=14&&!active14)?`<div class="goal-last muted small">🧭 ${esc(t('goal.stale'))} (${days} ${esc(t('goal.days'))}) <button class="btn ghost small" onclick="App.navigate('focus')">→ 5 Min</button></div>`:''; })()}
            ${['changed','drift'].includes(g.status||'') ? `<div class="goal-why-bridge">
              <p class="muted small">${esc(t('goal.why.bridge'))}</p>
              <textarea id="whygoal${gi}" data-whygoal="${gi}" rows="2" placeholder="${esc(t('goal.why.ph'))}">${esc(g.why||'')}</textarea>
              <button class="btn ghost small" data-whysave="${gi}" style="margin-top:6px">${esc(t('goal.why.save'))}</button>
            </div>` : ''}
            <textarea class="goal-reflection" data-refl="${gi}" rows="2" placeholder="Kurze Reflexion (optional) …"></textarea>
            <div class="goal-actions">
              <button class="btn small" data-check="${gi}" data-val="ontrack">✓ On track</button>
              <button class="btn ghost small" data-check="${gi}" data-val="drift">~ Ins Stocken</button>
              <button class="btn ghost small" data-check="${gi}" data-val="changed">↻ Ziel geändert</button>
              <button class="btn ghost small ${g.main?'main-goal':''}" data-main="${gi}" title="Hauptziel">${g.main?'◆ Hauptziel':'◇ Hauptziel'}</button>
              <button class="btn ghost small ${g.priority?'prioritized':''}" data-priority="${gi}" title="Priorisieren">${g.priority?'★ Priorisiert':'☆ Priorisieren'}</button>
              <button class="btn ghost small" data-obsolete="${gi}" title="Als obsolet markieren">${g.status==='obsolete'?'↺ Aktivieren':'⊘ Obsolet'}</button>
              <button class="icon-btn" data-delgoal="${gi}" title="Löschen">🗑️</button>
            </div>
            ${(g.history||[]).length?`<details class="goal-history"><summary>${g.history.length} frühere Fassungen</summary>${g.history.map(h=>`<div class="muted small">${esc(h.title)} · ${esc(h.vision||'')} <span>${esc(h.date)}</span></div>`).join('')}</details>`:''}
          </div>`;
        }).join('')}
        <div class="card">
          <h3>💡 Reflektionsfrage</h3>
          <p class="muted small">„Hat sich das Ziel verändert – und ist das gut so?" Ein Ziel zu wechseln ist kein Scheitern. Manchmal ist es der Flow, der dich weiterträgt. Manchmal ist es Ausweichen – und auch das darfst du sehen.</p>
        </div>
      </section>
    `);
    document.getElementById('visionUpload')?.addEventListener('change', (e)=>{
      const file = e.target.files && e.target.files[0];
      if(!file) return;
      if(!file.type.startsWith('image/')){ toast('⚠️ Nur Bilder'); return; }
      if(file.size > 12*1024*1024){ toast('⚠️ Bild zu groß (max 12 MB)'); return; }
      const reader = new FileReader();
      reader.onload = (ev)=>{
        const img = new Image();
        img.onload = ()=>{
          try {
            const max = 900;
            const scale = Math.min(1, max/Math.max(img.width, img.height));
            const c = document.createElement('canvas');
            c.width = Math.round(img.width*scale); c.height = Math.round(img.height*scale);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            const data = c.toDataURL('image/jpeg', 0.82);
            Store.update(s=>{ s.visionImage = data; });
            AudioFX.success();
            toast('🖼️ Vision gespeichert');
            goals();
          } catch(err){ toast('⚠️ Bild konnte nicht gelesen werden'); }
        };
        img.onerror = ()=> toast('⚠️ Bild konnte nicht gelesen werden');
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
    document.getElementById('saveVisions')?.addEventListener('click', ()=>{
      const v = {};
      document.querySelectorAll('.vision-text').forEach(ta=>{ v[ta.dataset.vision] = ta.value.trim(); });
      const filledV = Object.values(v).filter(Boolean);
      if(!filledV.length){ markFieldError('vision1j', ERR.vision); return; }
      Store.update(s=>{ s.visions = v; });
      AudioFX.success();
      toast('✍️ Visionen gespeichert');
      App.navigate('home');
    });
    document.getElementById('visionRemove')?.addEventListener('click', ()=>{
      Store.update(s=>{ s.visionImage = null; });
      toast('🗑️ Vision entfernt');
      goals();
    });
    document.getElementById('addGoal')?.addEventListener('click', ()=>{
      const title = document.getElementById('goalTitle').value.trim();
      if(!title){ markFieldError('goalTitle', ERR.goal); return; }
      const category = document.getElementById('goalCat').value;
      const targetDate = document.getElementById('goalDate').value;
      const vision = document.getElementById('goalVision').value.trim();
      const why = (document.getElementById('goalWhy')?.value||'').trim();
      Store.update(s=>{
        if(!s.goals) s.goals=[];
        s.goals.push({id:Date.now(), title, vision, why, category, targetDate, status:'active', created:today, checkIns:[], history:[]});
      });
      AudioFX.success();
      toast('🎯 Ziel angelegt');
      goals();
    });
    document.querySelectorAll('[data-whysave]').forEach(b=> b.addEventListener('click', ()=>{
      const el=document.querySelector('[data-whygoal="'+b.dataset.whysave+'"]');
      const value=(el?.value||'').trim();
      if(!value){ markFieldError(el?.id||('whygoal'+b.dataset.whysave), ERR.mirror); return; }
      Store.update(s=>{
        const g=s.goals[+b.dataset.whysave];
        if(g) g.why=value;
        s.mirrorProfile = Object.assign({}, s.mirrorProfile||{}, {step4:value});
      });
      AudioFX.success(); toast('🪞');
      goals();
    }));
    document.querySelectorAll('[data-check]').forEach(b=>{
      b.addEventListener('click', ()=>{
        const gi = +b.dataset.check;
        const val = b.dataset.val;
        const reflEl = document.querySelector('[data-refl="'+gi+'"]');
        const reflection = reflEl ? reflEl.value.trim() : '';
        Store.update(s=>{
          const g = s.goals[gi];
          if(!g) return;
          if(val==='changed'){
            g.history = g.history||[];
            g.history.push({title:g.title, vision:g.vision, date:today});
            g.status='changed';
            if(reflection){
              g.title = reflection.length>60 ? reflection.slice(0,60)+'…' : reflection;
              g.vision = 'Neues Ziel – aus der Reflexion vom '+today;
            }
          } else {
            g.status = val==='ontrack'?'active':'drift';
          }
          g.checkIns = g.checkIns||[];
          g.checkIns.push({date:today, status:val, reflection});
        });
        AudioFX.click();
        toast(val==='changed'?'↻ Ziel aktualisiert':val==='ontrack'?'✓ On track':'~ Notiert');
        goals();
      });
    });
    document.querySelectorAll('[data-delgoal]').forEach(b=>{
      b.addEventListener('click', ()=>{
        if(!confirm('Ziel löschen?')) return;
        Store.update(s=>{ s.goals.splice(+b.dataset.delgoal,1); });
        toast('🗑️');
        goals();
      });
    });
    document.querySelectorAll('[data-main]').forEach(b=>{
      b.addEventListener('click', ()=>{
        const gi = +b.dataset.main;
        Store.update(s=>{
          s.goals.forEach(g=>{ g.main=false; });
          const g = s.goals[gi]; if(g) g.main=true;
        });
        AudioFX.success();
        toast('◆ Hauptziel gesetzt');
        goals();
      });
    });
    document.querySelectorAll('[data-priority]').forEach(b=>{
      b.addEventListener('click', ()=>{
        Store.update(s=>{ const g=s.goals[+b.dataset.priority]; if(g) g.priority=!g.priority; });
        AudioFX.click();
        goals();
      });
    });
    document.querySelectorAll('[data-obsolete]').forEach(b=>{
      b.addEventListener('click', ()=>{
        Store.update(s=>{
          const g=s.goals[+b.dataset.obsolete]; if(!g) return;
          g.status = g.status==='obsolete' ? 'active' : 'obsolete';
        });
        toast(g_status());
        goals();
      });
      function g_status(){ return Store.get().goals[+b.dataset.obsolete]?.status==='obsolete' ? '⊘ Als obsolet markiert' : '↺ Wieder aktiv'; }
    });
  }

  // ---------- Guided first sessions + quick guide ----------
  function guideOverlay(inner){
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `<div class="guide-card">${inner}</div>`;
    document.body.appendChild(overlay);
    const close = ()=> overlay.remove();
    overlay.querySelectorAll('[data-close]').forEach(b=> b.addEventListener('click', close));
    overlay.addEventListener('click', e=>{ if(e.target===overlay) close(); });
    return overlay;
  }
  function showSessionGuide(){
    const st = Store.get();
    if(!st.onboarded) return;
    if(st.fromDaily){ Store.set('fromDaily', false); return; } // no stacked overlays
    const n = (st.sessions||[]).length;
    if(n===0 && !st.guideShown1){
      Store.set('guideShown1', true);
      const ov = guideOverlay(`
        <button class="guide-x" data-close aria-label="Schließen">✕</button>
        <div class="dm-eyebrow">WILLKOMMEN BEI FOCUSFORGE</div>
        <div class="dm-icon">⚡</div>
        <h2>Schön, dass du da bist.</h2>
        <p class="muted small" style="font-size:13px;line-height:1.6">Hier ist eine Empfehlung, wie du startest – oder sieh dich einfach um.</p>
        <ol class="guide-steps">
          <li><strong>Empfehlung:</strong> 5-Minuten-Regel. Start drücken, danach darfst du aufhören.</li>
          <li><strong>Oder:</strong> Sieh dich um. Visionen, Aufgaben und Reflexionen warten auf dich.</li>
        </ol>
        <div class="guide-choices">
          <button class="btn primary" id="guideStart">5 Min. starten</button>
          <button class="btn ghost" id="guideExplore">Ich seh mich um</button>
        </div>
        <div class="dm-sign">— dein Begleiter</div>
      `);
      document.getElementById('guideStart')?.addEventListener('click', ()=>{
        ov.remove();
        Store.set('_pendingFocus', { method:'fivemin', taskId:null, duration:5 });
        App.navigate('focus');
      });
      document.getElementById('guideExplore')?.addEventListener('click', ()=>{
        ov.remove();
        App.navigate('home');
      });
    } else if(n===1 && !st.guideShown2){
      Store.set('guideShown2', true);
      guideOverlay(`
        <button class="guide-x" data-close aria-label="Schließen">✕</button>
        <div class="dm-eyebrow">DEINE ZWEITE SESSION</div>
        <div class="dm-icon">🌱</div>
        <h2>Du warst schon da. Beim zweiten Mal wird's leichter.</h2>
        <p class="muted small" style="font-size:14px;line-height:1.6">Heute darfst du einen Gedanken einfach auf den Parkplatz stellen, statt ihm nachzujagen. Das ist der ganze Trick.</p>
        <button class="btn primary" data-close style="margin-top:16px">Los</button>
        <div class="dm-sign">— dein Begleiter</div>
      `);
    }
  }
  window.showSessionGuide = showSessionGuide;
  function showFullGuide(){
    guideOverlay(`
      <div class="dm-eyebrow">KURZANLEITUNG</div>
      <div class="dm-icon">📖</div>
      <h2>Drei Tiefen – du wählst, was heute passt.</h2>
      <div class="guide-levels">
        <div class="guide-level"><strong>1 · Nur anfangen</strong><span>Home → 5 Min. → fertig. Kein Tracker, kein Journal. Für Tage, an denen alles zu viel ist.</span></div>
        <div class="guide-level"><strong>2 · Die Journey</strong><span>Morgens 3 Dankbarkeiten → Fokus → abends Tagebuch. Nach 3 Sessions zeigt der Pattern Report, was wirklich wirkt.</span></div>
        <div class="guide-level"><strong>3 · Die Tiefe</strong><span>Schattenarbeit, Wahre Alchemie, Gateway und Selbsttests. Für Wochen, in denen du mehr willst.</span></div>
      </div>
      <p class="muted small" style="margin-top:12px">Stufe 1 ist immer richtig. Du kannst nie „falsch" unterwegs sein.</p>
      <button class="btn primary" data-close style="margin-top:14px">Verstanden</button>
      <div class="dm-sign">— dein Begleiter</div>
    `);
  }
  window.showFullGuide = showFullGuide;

  // ---------- Optional access (email + password, no confirmation) ----------
  function showAccessModal(){
    const sync = window.FFSync;
    if(!sync || !sync.ready()){ toast('Zugang noch nicht eingerichtet'); return; }
    const signed = sync.isSignedIn();
    const session = sync.getSession();
    const mail = (session && session.user && session.user.email) || '';
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="guide-card access-card">
        <button class="guide-x" data-close aria-label="Schließen">✕</button>
        <div class="dm-eyebrow">DEIN ZUGANG · OPTIONAL</div>
        <div class="dm-icon">🔑</div>
        <h2>${signed?'Du bist angemeldet':'Deine Reise, auch auf anderen Geräten.'}</h2>
        ${signed ? `
          <p class="muted small">Angemeldet als <strong>${esc(mail)}</strong></p>
          <p class="muted small" style="margin-top:8px">Letzte Synchronisierung: ${esc(localStorage.getItem('ff_last_sync')||'—')}</p>
          <div class="guide-choices">
            <button class="btn primary" id="accSyncNow">Jetzt synchronisieren</button>
            <button class="btn ghost" id="accSignOut">Abmelden</button>
          </div>
        ` : `
          <p class="muted small">E-Mail + Passwort. Keine Bestätigung, keine Werbung. Wir speichern dein Passwort nicht – du kannst es nicht zurücksetzen. Bitte aufschreiben.</p>
          <div class="access-fields">
            <input id="accEmail" type="email" placeholder="deine@email.de" />
            <input id="accPass" type="password" placeholder="Passwort (merken!)" />
          </div>
          <div class="guide-choices">
            <button class="btn primary" id="accSignIn">Login</button>
            <button class="btn ghost" id="accSignUp">Zugang anlegen</button>
          </div>
          <div id="accCard" style="display:none" class="access-reveal">
            <strong>✅ Zugang angelegt – einmalig sichtbar:</strong>
            <p id="accCardText"></p>
            <div class="row">
              <button class="btn small" id="accCopy">Kopieren</button>
              <button class="btn primary small" id="accDone">Fertig, aufgeschrieben</button>
            </div>
            <p class="muted small">Danach nicht mehr sichtbar. Aufschreiben!</p>
          </div>
        `}
        <p class="muted small" style="margin-top:12px">Ohne Zugang funktioniert alles lokal wie immer.</p>
        <div class="dm-sign">— dein Begleiter</div>
      </div>`;
    document.body.appendChild(overlay);
    const close = ()=>{
      overlay.remove();
      const m = document.getElementById('dropdownMenu');
      if(m) m.style.display='none';
    };
    overlay.querySelectorAll('[data-close]').forEach(b=> b.addEventListener('click', close));
    overlay.addEventListener('click', e=>{ if(e.target===overlay) close(); });
    const values = ()=> [document.getElementById('accEmail')?.value.trim(), document.getElementById('accPass')?.value||''];
    const reveal = (email, pass)=>{
      const box = document.getElementById('accCard');
      if(!box) return;
      document.getElementById('accCardText').textContent = email+'  ·  '+pass;
      box.style.display='block';
    };
    document.getElementById('accSignUp')?.addEventListener('click', async ()=>{
      const [email, pass] = values();
      if(!email || pass.length<8){ toast('⚠️ E-Mail + Passwort (min. 8 Zeichen)'); return; }
      try {
        const r = await sync.signUp(email, pass);
        if(r.immediate){
          reveal(email, pass);
          Store.update(s=>{ s.accessEmail=email; });
          toast('🔑 Zugang angelegt');
          setTimeout(()=> document.getElementById('accCard')?.scrollIntoView({behavior:'smooth', block:'center'}), 60);
        }
        else toast('⚠️ Bestätigung erforderlich – Auto-Confirm in Supabase anschalten');
      } catch(e){ toast('⚠️ '+e.message); }
    });
    const signIn = async ()=>{
      const [email, pass] = values();
      if(!email || !pass){ markFieldError(!email?'accEmail':'accPass', ERR.access); return; }
      try {
        await sync.signIn(email, pass);
        const cloud = await sync.pullState();
        const cloudAt = cloud && cloud.updated_at ? Date.parse(cloud.updated_at) : 0;
        const localAt = Date.parse(Store.get('_updatedAt')||'') || 0;
        let pulled = null;
        if(cloud && cloud.data && (cloudAt > localAt || !localAt)){
          Object.keys(cloud.data).forEach(k=>{ if(k!=='accessEmail') Store.set(k, cloud.data[k]); });
          pulled = cloud.data;
          toast('☁️ Neuere Daten übernommen');
        } else {
          await sync.pushState(Store.get());
          toast('☁️ Lokale Daten hochgeladen');
        }
        if(typeof window.checkAppVersion==='function') window.checkAppVersion(true);
        // Nach dem Login wieder bei der Mindset-Karte anfangen – nicht mit „Was schiebst du gerade auf".
        close(); App.navigate('mindset');
      } catch(e){
        const msg = String(e.message||'');
        const shown = /invalid login|invalid_grant/i.test(msg) ? t('acc.wrongpw') : msg;
        markFieldError('accPass', shown);
        toast('⚠️ '+shown);
      }
    };
    document.getElementById('accSignIn')?.addEventListener('click', signIn);
    ['accEmail','accPass'].forEach(id=> document.getElementById(id)?.addEventListener('keydown', e=>{
      if(e.key==='Enter'){ e.preventDefault(); signIn(); }
    }));
    document.getElementById('accSyncNow')?.addEventListener('click', async ()=>{
      try {
        await sync.pushState(Store.get());
        if(typeof window.checkAppVersion==='function') window.checkAppVersion(true);
        toast(t('sync.done'));
        close(); App.navigate('mindset');
      } catch(e){ toast('⚠️ '+e.message); }
    });
    document.getElementById('accSignOut')?.addEventListener('click', async ()=>{
      try { await sync.signOut(); } catch(e){}
      close(); toast('Abgemeldet'); App.navigate('mindset');
    });
    document.getElementById('accCopy')?.addEventListener('click', ()=>{
      const text = document.getElementById('accCardText').textContent;
      const finish = (msg)=>{ toast(msg); close(); App.navigate('mindset'); };
      if(navigator.clipboard) navigator.clipboard.writeText(text).then(()=> finish('📋 Kopiert – du bist angemeldet')).catch(()=> finish('📋 Bitte manuell kopieren – du bist angemeldet'));
      else finish('📋 Kopiert – du bist angemeldet');
    });
    document.getElementById('accDone')?.addEventListener('click', ()=>{ close(); App.navigate('mindset'); toast('🔑 Angemeldet'); });
  }
  window.showAccessModal = showAccessModal;

  // ---------- Gesamt / Journey map ----------
  function map(){
    const st = Store.get();
    const journey = [
      {v:'mindset', i:'🌱', n:'Mindset', d:'Dankbarkeit, Schattenarbeit, Alchemie'},
      {v:'focus', i:'🎯', n:'Fokus', d:'Session starten, Methoden, Parkplatz'},
      {v:'tasks', i:'✅', n:'Aufgaben', d:'Dein One Thing, nächster Schritt'},
      {v:'diary', i:'📓', n:'Tagebuch', d:'Kalender, Fragen, Reflexion'},
      {v:'health', i:'💚', n:'Gesundheit', d:'Schlaf, Hydration, Bewegung, Ziele'},
      {v:'insights', i:'📊', n:'Insights', d:'Pattern Report, Gewohnheits-Stärke'}
    ];
    const groups = [
      {t:'Fokus & Alltag', items:[['methods','🧰','Methoden'],['habits','✅','Habits'],['finances','💰','Finanzen'],['learning','📚','Lernen'],['creativity','🎨','Kreativität']]},
      {t:'Innenwelt', items:[['selftests','📋','Selbsttests'],['shadow','🌑','Schattenarbeit'],['alchemy','⚗️','Wahre Alchemie'],['gateway','🌀','Gateway']]},
      {t:'Verbindung & Sinn', items:[['relationships','🤝','Beziehungen'],['goals','🎯','Ziele & Vision']]},
      {t:'App', items:[['settings','⚙️','Einstellungen'],['mindset','🌱','Mindset'],['home','🏠','Home']]}
    ];
    const cur = currentViewName();
    function currentViewName(){
      const h1 = document.querySelector('main h1')?.textContent||'';
      return h1;
    }
    html(`
      <section class="view map">
        <div class="hero">
          <h1>🗺️ Gesamt</h1>
          <p class="muted">Alle Bereiche auf einen Blick – und wo du gerade stehst.</p>
        </div>
        <div class="card">
          <h3>Deine Reise</h3>
          <div class="map-journey">
            ${journey.map((s,i)=>`
              <button class="map-step" data-view="${s.v}">
                <div class="ms-num">${i+1}</div>
                <div class="ms-icon">${s.i}</div>
                <div><strong>${esc(s.n)}</strong><span class="muted small">${esc(s.d)}</span></div>
              </button>
            `).join('')}
          </div>
        </div>
        ${groups.map(g=>`<div class="card">
          <h3>${esc(g.t)}</h3>
          <div class="map-grid">
            ${g.items.map(([v,i,n])=>`<button class="map-tile" data-view="${v}"><span>${i}</span>${esc(n)}</button>`).join('')}
          </div>
        </div>`).join('')}
        <div class="card">
          <p class="muted small">Breite bleibt erreichbar. Die Reise bleibt der Weg.</p>
        </div>
      </section>
    `);
    document.querySelectorAll('.map-step').forEach(b=> b.addEventListener('click', ()=>{
      const step = journey.find(j=>j.v===b.dataset.view);
      Store.set('journeyLast', {view:b.dataset.view, label:step?step.n:b.dataset.view, at:new Date().toISOString()});
    }));
    document.querySelectorAll('.map [data-view]').forEach(b=>{
      if(b.disabled) return;
      b.addEventListener('click', ()=>{ AudioFX.click(); App.navigate(b.dataset.view); });
    });
  }
  // ---------- Homescreen guide (plain language, all platforms) ----------
  function showHomescreenGuide(){
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="guide-card homescreen-card">
        <button class="guide-x" data-close aria-label="Schließen">✕</button>
        <div class="dm-eyebrow">FOCUSFORGE AUF DEINEN HOMESCREEN</div>
        <div class="dm-icon">📱</div>
        <h2>Dann ist sie mit einem Tap da.</h2>
        <p class="muted small">Wähle einfach dein Gerät und folge den Schritten. Dauert 20 Sekunden.</p>
        <div class="hs-steps">
          <p><strong>Apple:</strong> Safari → Teilen-Symbol (□↑) → „Zum Home-Bildschirm". Chrome → „⋮" → „Zum Home-Bildschirm".</p>
          <p><strong>Android:</strong> Chrome oder Samsung Browser → Menü (⋮) → „Zum Startbildschirm".</p>
          <p><strong>Windows:</strong> Edge → „…" → „Als App installieren". Chrome → „⋮" → „Als App installieren".</p>
          <p><strong>Linux:</strong> Chromium → „⋮" → „Als App installieren". Oder einfach im Browser nutzen – geht auch.</p>
        </div>
        <p class="muted small" style="margin-top:10px">Keine Sorge – nichts davon kostet Geld und die App funktioniert auch ohne.</p>
        <button class="btn primary" data-close style="margin-top:14px">Alles klar</button>
        <div class="dm-sign">— dein Begleiter</div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.querySelectorAll('[data-close]').forEach(b=> b.addEventListener('click', ()=> overlay.remove()));
    overlay.addEventListener('click', e=>{ if(e.target===overlay) overlay.remove(); });
  }
  window.showHomescreenGuide = showHomescreenGuide;

  // ---------- First-run quest: 3 focus killers → 1 thing → goal? → vision ----------
  function showStartQuest(){
    const st = Store.get();
    if(!st.onboarded || st.onboardingQuestDone) return;
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="guide-card quest-card">
        <button class="guide-x" data-close aria-label="Später">✕</button>
        <div class="dm-eyebrow">DEIN START · 3 SCHRITTE</div>
        <div class="dm-icon">🎯</div>
        <h2>Was zieht dich gerade am stärksten?</h2>
        <p class="muted small">Drei Fokus-Killer. Ehrlich – keiner sieht sie außer dir.</p>
        ${[0,1,2].map(i=>`<input class="quest-killer" data-k="${i}" type="text" placeholder="Ablenkung ${i+1} …" style="margin-top:8px" />`).join('')}
        <div id="questStep2" style="display:none">
          <p class="muted small" style="margin-top:14px"><strong>Und was würdest du als Erstes angehen?</strong> Eine Sache reicht.</p>
          <input id="questThing" type="text" placeholder="Meine eine Sache …" />
          <p class="muted small" style="margin-top:10px">Soll das dein erstes Ziel sein?</p>
          <div class="guide-choices">
            <button class="btn primary small" id="questGoalYes">Ja, als Ziel</button>
            <button class="btn ghost small" id="questGoalNo">Nein, erstmal nur die Sache</button>
          </div>
        </div>
        <div id="questStep3" style="display:none">
          <p class="muted small" style="margin-top:14px"><strong>Hast du schon eine Langzeit-Vision?</strong></p>
          <div class="guide-choices">
            <button class="btn primary small" id="questVisionYes">Ja, eintragen →</button>
            <button class="btn ghost small" id="questVisionNo">Nein, später</button>
          </div>
        </div>
        <div class="quest-actions" style="margin-top:12px">
          <button class="btn primary" id="questNext">Weiter →</button>
          <button class="btn ghost small" id="questSkip">Später</button>
        </div>
        <div class="dm-sign">— dein Begleiter</div>
      </div>`;
    document.body.appendChild(overlay);
    const close = ()=> overlay.remove();
    overlay.querySelectorAll('[data-close]').forEach(b=> b.addEventListener('click', close));
    overlay.addEventListener('click', e=>{ if(e.target===overlay) close(); });
    const finish = ()=>{
      const killers = [...overlay.querySelectorAll('.quest-killer')].map(x=>x.value.trim()).filter(Boolean);
      const thing = (document.getElementById('questThing')?.value||'').trim();
      if(!thing){ markFieldError('questThing', ERR.start); return; }
      Store.update(s=>{
        s.onboardingQuestDone = true;
        s.focusKillers = killers;
        s.firstThing = thing;
        if(thing){ s.tasks.unshift({id:Date.now(), title:thing, nextAction:'3 Atemzüge, dann los', priority:'high', tag:'Start', done:false, createdAt:Date.now(), breakdown:[]}); }
      });
      close();
      AudioFX.success();
      Confetti.burst();
      toast('🎯 Dein Start ist gespeichert');
      if(typeof home === 'function') home();
    };
    document.getElementById('questSkip')?.addEventListener('click', ()=>{
      Store.update(s=>{ s.onboardingQuestDone = true; });
      close();
    });
    document.getElementById('questNext')?.addEventListener('click', ()=>{
      const step2 = document.getElementById('questStep2');
      if(step2.style.display==='none'){ step2.style.display='block'; document.getElementById('questNext').textContent='Weiter →'; return; }
      finish();
    });
    document.getElementById('questGoalYes')?.addEventListener('click', ()=>{
      const thing = (document.getElementById('questThing')?.value||'').trim();
      if(thing) Store.update(s=>{
        if(!s.goals) s.goals=[];
        s.goals.forEach(g=>{ g.main=false; });
        s.goals.push({id:Date.now(), title:thing, vision:'Aus deinem ersten Schritt', category:'sinn', targetDate:'', status:'active', created:todayKey(), checkIns:[], history:[], main:true});
      });
      document.getElementById('questStep3').style.display='block';
      document.getElementById('questNext').style.display='none';
      toast('🎯 Als erstes Ziel gespeichert');
    });
    document.getElementById('questGoalNo')?.addEventListener('click', ()=>{
      document.getElementById('questStep3').style.display='block';
      document.getElementById('questNext').style.display='none';
    });
    document.getElementById('questVisionYes')?.addEventListener('click', ()=>{ finish(); Store.set('lang', Store.get('lang')); App.navigate('goals'); });
    document.getElementById('questVisionNo')?.addEventListener('click', finish);
  }
  window.showStartQuest = showStartQuest;

  // ---------- On-track reflection (honest self-check) ----------
  function showOnTrackReflection(){
    const questions = [
      'Woher weißt du, dass du noch auf Kurs bist – nicht nur, dass du es dir wünschst?',
      'Was hast du in den letzten 7 Tagen konkret dafür getan?',
      'Trägt dich dieses Ziel gerade wirklich – oder nur noch aus Gewohnheit?',
      'Wenn du ehrlich bist: Würdest du dieses Ziel heute wieder wählen?',
      'Was wäre das kleinste Zeichen, dass du gerade *nicht* auf Kurs bist?',
      'Wer oder was zieht dich gerade am stärksten vom Ziel weg?',
      'Was hast du gelassen, obwohl es dir wichtig war? Warum?',
      'Ist dein Ziel noch deins – oder ist es inzwischen das Ziel eines anderen?',
      'Was würde sich verändern, wenn du dieses Ziel loslässt?',
      'Welche kleine Sache könntest du heute tun, die morgen „auf Kurs" wahr macht?'
    ];
    const st = Store.get();
    const allTargets = (st.goals||[]).map((g,i)=>({g,i})).filter(x=> x.g.status==='drift' || x.g.status==='changed');
    if(!allTargets.length){ toast('Keine offenen Ziele zum Prüfen'); return; }
    // Priorisierte zuerst, dann geänderte, dann neueste – max 3, der Rest bleibt sichtbar
    allTargets.sort((a,b)=> (b.g.priority?1:0)-(a.g.priority?1:0) || (a.g.status==='changed'?0:1)-(b.g.status==='changed'?0:1) || String(b.g.created||'').localeCompare(String(a.g.created||'')));
    const targets = allTargets.slice(0,3);
    const hiddenCount = Math.max(0, allTargets.length - targets.length);
    const rot = (st.reflectionCount||0) + new Date().getDate();
    const q = questions[rot % questions.length];
    let selected = targets[0].i;
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="guide-card ontrack-card">
        <button class="guide-x" data-close aria-label="Abbrechen">✕</button>
        <div class="dm-eyebrow">EHR-LICHER CHECK</div>
        <div class="dm-icon">🪞</div>
        <h2>Bevor du bestätigst …</h2>
        ${targets.length>1 ? `<p class="muted small">Welches Ziel meinst du?</p><div class="ontrack-goals">${targets.map((x,n)=>`<button class="ontrack-goal ${n===0?'selected':''}" data-goal="${x.i}">${esc(x.g.title)}</button>`).join('')}</div>` : `<p class="muted small">Ziel: <strong>${esc(targets[0].g.title)}</strong></p>`}
        <p class="ontrack-question">„${esc(q)}"</p>
        <textarea id="onTrackAnswer" rows="3" placeholder="Deine ehrliche Antwort (optional) …"></textarea>
        <div class="guide-choices">
          <button class="btn primary" id="onTrackConfirm">✓ Ja, auf Kurs</button>
          <button class="btn ghost" id="onTrackReview">Doch prüfen →</button>
        </div>
        ${hiddenCount ? `<p class="ontrack-note">${targets.length} von ${allTargets.length} Zielen. Den Rest kannst du priorisieren oder als obsolet markieren. <button class="link-btn" id="onTrackManage">Ziele öffnen →</button></p>` : `<p class="ontrack-note">Schließen speichert nichts – die Spur bleibt bestehen.</p>`}
        <div class="dm-sign">— dein Begleiter</div>
      </div>`;
    document.body.appendChild(overlay);
    const close = ()=> overlay.remove();
    overlay.querySelectorAll('[data-close]').forEach(b=> b.addEventListener('click', close));
    overlay.addEventListener('click', e=>{ if(e.target===overlay) close(); });
    overlay.querySelectorAll('.ontrack-goal').forEach(b=>{
      b.addEventListener('click', ()=>{
        selected = +b.dataset.goal;
        overlay.querySelectorAll('.ontrack-goal').forEach(x=> x.classList.toggle('selected', x===b));
      });
    });
    document.getElementById('onTrackConfirm')?.addEventListener('click', ()=>{
      const answer = document.getElementById('onTrackAnswer').value.trim();
      Store.update(s=>{
        s.reflectionCount = (s.reflectionCount||0)+1;
        if(!s.goals) s.goals=[];
        const g = s.goals[selected];
        if(g){
          g.status='active';
          g.checkIns = g.checkIns||[];
          g.checkIns.push({date:todayKey(), status:'ontrack', reflection: answer || 'Auf Kurs bestätigt (ohne Antwort)'});
        }
      });
      close();
      AudioFX.success();
      toast('✓ Auf Kurs bestätigt');
      home();
    });
    document.getElementById('onTrackManage')?.addEventListener('click', ()=>{ close(); App.navigate('goals'); });
    document.getElementById('onTrackReview')?.addEventListener('click', ()=>{ close(); App.navigate('goals'); });
  }

  // ---------- Daily personal message (the companion's voice) ----------
  function buildDailyMessage(){
    const st = Store.get();
    const name = (st.user.name||'').trim();
    const sessions = st.sessions||[];
    const streak = st.streak.current||0;
    let title, body;
    if(sessions.length===0){
      title = 'Heute reichen 5 Minuten.';
      body = 'Mehr musst du nicht tun. Ich bin da, wenn du anfängst – und danach auch noch.';
    } else if(streak===0){
      title = 'Schön, dass du wieder da bist.';
      body = 'Gestern war Pause. Kein Drama. Ein winziger Schritt zählt – ich fang mit dir an.';
    } else {
      title = 'Du bist wieder da.';
      body = 'Gestern hast du angefangen. Heute reichen 5 Minuten. Wirklich.';
    }
    // topic layer – makes it personal, not generic
    const topicLines = {
      'Grenzen setzen':'Heute darf „Nein" ein vollständiger Satz sein.',
      'Angst & Sorgen':'Du darfst Sorgen haben – und trotzdem anfangen.',
      'Perfektionismus':'Heute gilt: fertig ist besser als perfekt.',
      'Selbstwert & Selbstvertrauen':'Du musst nichts verdienen, um heute hier zu sein.',
      'Stress & Burnout':'Du darfst heute langsamer machen. Langsam ist auch ein Tempo.',
      'Selbstkritik / Innerer Kritiker':'Sprich heute mit dir wie mit einem guten Freund.',
      'Beziehungen & Einsamkeit':'Eine kleine Nachricht an jemanden reicht.',
      'Sinn & Lebenszweck':'Du musst den Sinn nicht heute wissen. Nur den nächsten Schritt.',
      'Emotionale Regulation':'Gefühle sind Gäste. Du musst sie nicht rauswerfen.',
      'Selbstmitgefühl':'Sei heute nicht strenger mit dir als mit anderen.',
      'Prokrastination (Mindset)':'Der erste Schritt ist der ganze Schritt. Den Rest macht der Tag.',
      'Wachstum & Entwicklung':'Du musst nicht springen. Ein Millimeter zählt auch.'
    };
    const topics = st.user.mindsetTopics||[];
    const tline = topics.map(x=>topicLines[x]).find(Boolean);
    if(tline) body += ' ' + tline;
    return { title, body, name };
  }
  function showDailyMessage(force){
    const st = Store.get();
    const today = todayKey();
    if(!force && st.lastDailyMessage===today) return;
    if(!st.onboarded || !st.firstSuccess) return;
    const msg = buildDailyMessage();
    Store.update(s=>{ s.lastDailyMessage = today; });
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay daily-overlay';
    overlay.innerHTML = `
      <div class="daily-card">
        <div class="dm-eyebrow">DEINE NACHRICHT FÜR HEUTE · ${esc(msg.name||'DU')}</div>
        <div class="dm-icon">⚡</div>
        <h2>${esc(msg.title)}</h2>
        <p>${esc(msg.body)}</p>
        <button class="btn primary big" id="dmStart">5 Min. starten</button>
        <div class="dm-alts">
          <button id="dmExplore">Frei erkunden →</button>
          <button id="dmGoals">Eigene Ziele →</button>
        </div>
        <button class="dm-later" id="dmLater">Später</button>
        <div class="dm-sign">— dein Begleiter</div>
      </div>`;
    document.body.appendChild(overlay);
    const close = ()=> overlay.remove();
    document.getElementById('dmStart')?.addEventListener('click', ()=>{
      close();
      Store.set('_pendingFocus', { method:'fivemin', taskId:null, duration:5 });
      Store.set('fromDaily', true);
      App.navigate('focus');
      AudioFX.click();
    });
    document.getElementById('dmExplore')?.addEventListener('click', ()=>{ close(); App.navigate('home'); });
    document.getElementById('dmGoals')?.addEventListener('click', ()=>{ close(); App.navigate('goals'); });
    document.getElementById('dmLater')?.addEventListener('click', ()=>{ close(); AudioFX.click();  });
    overlay.addEventListener('click', e=>{ if(e.target===overlay){ close();  } });
  }
  window.showDailyMessage = showDailyMessage;

  // ---------- Mood modal ----------
  // NLP-lite: Keyword-Vorauswahl fürs Gefühls-Modal (offline, nur Hinweis – kein Zwang).
  const FEEL_HINTS = {
    overwhelm:['überford','zu viel','alles gleichzeitig','nicht geschafft','overwhelm','too much'],
    boredom:['langweil','öde','bored','meh'],
    fear:['angst','fehler','blamier','nicht gut genug','scared','fear','failing'],
    defiance:['soll ','muss ','sollen die','will ich nicht','muss ich','rebell','have to'],
    exhaustion:['müde','erschöp','keine energie','kaputt','tired','exhaust','drained'],
  };
  function feelGuess(text){
    const t2 = String(text||'').toLowerCase();
    if(!t2) return null;
    let best = null, bestN = 0;
    Object.entries(FEEL_HINTS).forEach(([id,words])=>{
      const n = words.filter(w=>t2.includes(w)).length;
      if(n > bestN){ best = id; bestN = n; }
    });
    return best;
  }
  // Gemeinsamer 1-Tap-Gefühls-Dialog (Parkplatz + Abbruch). Schamfrei: Skip ist immer gleichwertig.
  function showFeelModal(opts){
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <h3>${esc(t(opts.titleKey))}</h3>
        <p class="muted small">${esc(t('feel.sub'))}</p>
        <div class="emoji-scale" style="justify-content:center;margin:12px 0;flex-wrap:wrap;gap:8px">
          ${FEELINGS.map(f=>{ const hintHit = opts.hint && feelGuess(opts.hint)===f.id; return `<button class="scale-btn feelpick" data-id="${f.id}" style="font-size:15px${hintHit?';border-color:var(--accent);box-shadow:0 0 0 2px rgba(94,234,212,.25)':''}">${hintHit?'💡 ':''}${f.icon} ${esc(t('feel.'+f.id))}</button>`; }).join('')}
        </div>
        <button class="btn ghost" id="feelSkip">${esc(t('feel.skip'))}</button>
      </div>`;
    document.body.appendChild(overlay);
    const done = ()=>{ overlay.remove(); if(opts.onDone) opts.onDone(); };
    overlay.querySelectorAll('.feelpick').forEach(b=> b.addEventListener('click', ()=>{
      Store.update(s=>{ opts.apply(s, b.dataset.id); });
      toast(t('feel.saved'));
      done();
    }));
    document.getElementById('feelSkip')?.addEventListener('click', ()=>{
      Store.update(s=>{ opts.apply(s, null); });
      done();
    });
    // Fluidity: Klick neben dem Dialog = gleichwertiges Skip (nie eine Sackgasse).
    overlay.addEventListener('click', e=>{ if(e.target===overlay){ Store.update(s=>{ opts.apply(s, null); }); done(); } });
  }

  function showMoodModal(){
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <h3>${esc(t('focus.mood.after'))}</h3>
        <div class="emoji-scale" style="justify-content:center;margin:12px 0">
          ${['😫','😕','😐','🙂','😄'].map((e,i)=>`<button class="scale-btn moodpick" data-val="${i+1}">${e}</button>`).join('')}
        </div>
        <button class="btn ghost" id="moodSkip">${t('common.skip')}</button>
      </div>`;
    document.body.appendChild(overlay);
    const closeMood = (withDiff)=>{
      overlay.remove();
      if(withDiff) setTimeout(()=> showDifferenceModal(), 120);
    };
    overlay.querySelectorAll('.moodpick').forEach(b=> b.addEventListener('click', ()=>{
      const n = +b.dataset.val;
      Store.update(s=>{ const last=s.sessions[s.sessions.length-1]; if(last) last.moodAfter=n; s.xp += 2; recalcLevel(s); });
      closeMood(true);
      toast('💙');
    }));
    document.getElementById('moodSkip').addEventListener('click', ()=> closeMood(false));
    overlay.addEventListener('click', (e)=>{ if(e.target===overlay) closeMood(false); });
  }

  // Stiller Spiegel: Vorher und Nachher stehen nebeneinander. Kein Score, kein Lob.
  function showDifferenceModal(){
    const last = Store.get().sessions.slice(-1)[0];
    if(!last || !last.moodBefore) return;
    const faces = ['😫','😕','😐','🙂','😄'];
    const beforeFace = faces[(last.moodBefore||1)-1] || '😐';
    const afterFace = last.moodAfter ? faces[last.moodAfter-1] : '—';
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal diff-modal">
        <h3>${esc(t('focus.diff.title'))}</h3>
        <div class="diff-row">
          <div><span class="muted small">${esc(t('focus.diff.before'))}</span><div class="diff-emoji">${beforeFace}</div></div>
          <span class="diff-arrow">→</span>
          <div><span class="muted small">${esc(t('focus.diff.after'))}</span><div class="diff-emoji">${afterFace}</div></div>
        </div>
        <textarea id="diffNote" rows="2" placeholder="${esc(t('focus.diff.ph'))}">${esc(last.difference||'')}</textarea>
        <div class="row" style="margin-top:10px;justify-content:flex-end">
          <button class="btn ghost" id="diffToDiary" style="display:none">${esc(t('focus.diff.todiary'))}</button>
          <button class="btn ghost" id="diffSkip">${esc(t('common.skip'))}</button>
          <button class="btn primary" id="diffSave">${esc(t('focus.diff.save'))}</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    if(typeof applyI18n==='function') applyI18n();
    const close = ()=> overlay.remove();
    const diffNoteEl = document.getElementById('diffNote');
    const diffDiaryBtn = document.getElementById('diffToDiary');
    const syncDiffDiary = ()=>{ if(diffDiaryBtn) diffDiaryBtn.style.display = (diffNoteEl.value||'').trim() ? 'inline-block' : 'none'; };
    diffNoteEl?.addEventListener('input', syncDiffDiary);
    syncDiffDiary();
    diffDiaryBtn?.addEventListener('click', ()=>{
      const note = (diffNoteEl.value||'').trim();
      if(!note) return;
      Store.update(s=>{
        if(!s.journal) s.journal=[];
        s.journal.push({date:todayKey(), text:note, mood:last.moodAfter||null});
      });
      AudioFX.success();
      toast('📓');
      close(); App.navigate('diary');
    });
    document.getElementById('diffSave').addEventListener('click', ()=>{
      const note = (diffNoteEl.value||'').trim();
      Store.update(s=>{ const x=s.sessions[s.sessions.length-1]; if(x) x.difference=note; });
      close();
    });
    document.getElementById('diffSkip').addEventListener('click', close);
    overlay.addEventListener('click', (e)=>{ if(e.target===overlay) close(); });
    document.getElementById('diffNote')?.focus();
  }

  window.showMoodModal = showMoodModal;
  window.showDifferenceModal = showDifferenceModal;
  // Kleine Brücke nach der Selbstreflektion – bleibt in der App, führt nicht in ein Popup-Fenster weg.
  function showFoodBridge(){
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <h3>Der größere Tracker wartet</h3>
        <p class="muted small">Du hast sieben Tage hingeschaut. Im Foodtool kannst du weiter notieren – ohne Bewertung, in deinem Tempo.</p>
        <div class="row" style="margin-top:12px;justify-content:flex-end">
          <button class="btn ghost" id="fbLater">Später</button>
          <button class="btn primary" id="fbOpen">Food öffnen →</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    if(typeof applyI18n==='function') applyI18n();
    const close = ()=> overlay.remove();
    document.getElementById('fbLater').addEventListener('click', close);
    document.getElementById('fbOpen').addEventListener('click', ()=>{ close(); App.navigate('food'); });
    overlay.addEventListener('click', (e)=>{ if(e.target===overlay) close(); });
  }
  window.showFoodBridge = showFoodBridge;

  // Schnellfinder: lokal, kein Netz, keine Tokens. Tippen → Ort in der App.
  const QF_INDEX = [
    {v:'mindset', t:'Dankbarkeit · Spiegel · Hinschauen', k:['dankbarkeit','spiegel','hinschauen','mindset','reflektion','gratitude','mirror','gratitud','agradecimiento','mirror','ver']},
    {v:'goalpath', t:'Ziele setzen · Ich weiß schon, was ich will', k:['ziel','ziele','goal','plan','wunsch','meta','metas','objetivo']},
    {v:'food', t:'Food · Ernährung · Mahlzeiten', k:['essen','ernährung','food','mahlzeit','lebensmittel','comida','alimentacion','comer']},
    {v:'training', t:'Trainings-Tagebuch · Bewegung', k:['training','bewegung','kniebeugen','sport','fitness','übung','entrenamiento','movimiento','ejercicio']},
    {v:'health', t:'Gesundheit · Schlaf · Wasser · Körper', k:['gesundheit','schlaf','wasser','körper','hydration','health','salud','sueño','agua','cuerpo']},
    {v:'focus', t:'Fokus-Session · Timer', k:['fokus','session','timer','konzentration','focus','enfoque','concentracion']},
    {v:'tasks', t:'Aufgaben', k:['aufgabe','aufgaben','task','todo','tarea','tareas']},
    {v:'diary', t:'Tagebuch', k:['tagebuch','journal','notizen','diario','notas']},
    {v:'selftests', t:'Selbsttests · 7-Tage-Check', k:['test','selbsttest','7 tage','check','prueba','autotest']},
    {v:'shadow', t:'Schattenarbeit', k:['schatten','schattenarbeit','shadow','sombra']},
    {v:'alchemy', t:'Wahre Alchemie', k:['alchemie','gold','wandlung']},
    {v:'gateway', t:'Gateway · Gedankenreise', k:['gateway','monroe','gedankenreise','reise','viaje']},
    {v:'relationships', t:'Beziehungen', k:['beziehung','beziehungen','freund','partner','relacion','relaciones']},
    {v:'goals', t:'Ziele & Vision', k:['vision','ziel','ziele','lifetime','visión','metas']},
    {v:'habits', t:'Habits · Gewohnheiten', k:['habit','gewohnheit','routine','hábito','rutina']},
    {v:'insights', t:'Insights · Muster', k:['insights','muster','statistik','fortschritt','analisis','patrones','progreso']},
    {v:'finances', t:'Finanzen', k:['geld','finanzen','abo','budget','dinero','finanzas']},
    {v:'learning', t:'Lernen', k:['lernen','studium','buch','aprender','libro']},
    {v:'creativity', t:'Kreativität · Ideen', k:['kreativität','idee','ideen','creatividad','ideas']},
    {v:'methods', t:'Methoden-Bibliothek', k:['methode','methoden','pomodoro','metodo','metodos']},
    {v:'map', t:'Gesamt · Karte', k:['gesamt','karte','map','übersicht','general','mapa']},
    {v:'settings', t:'Einstellungen · Zugang', k:['einstellung','sprache','theme','zugang','ajustes','acceso','idioma']}
  ];
  function showQuickFind(){
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal qf-modal">
        <h3>${esc(t('qf.title'))}</h3>
        <input id="qfInput" type="search" placeholder="${esc(t('qf.ph'))}" autocomplete="off" />
        <div id="qfResults" class="qf-results"></div>
        <p class="muted small">${esc(t('qf.hint'))}</p>
      </div>`;
    document.body.appendChild(overlay);
    const dist=(a,b)=>{
      if(Math.abs(a.length-b.length)>2) return 3;
      let prev=Array.from({length:b.length+1},(_,i)=>i), cur;
      for(let i=1;i<=a.length;i++){
        cur=[i];
        for(let j=1;j<=b.length;j++) cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
        prev=cur;
      }
      return prev[b.length];
    };
    const render = ()=>{
      const q=(document.getElementById('qfInput').value||'').trim().toLowerCase();
      const box=document.getElementById('qfResults');
      let hits=q ? QF_INDEX.filter(x=> x.t.toLowerCase().includes(q) || x.k.some(k=>k.includes(q))) : QF_INDEX.slice(0,6);
      let fuzzy=false;
      if(q && !hits.length){
        hits=QF_INDEX.filter(x=> x.k.some(k=> dist(k,q)<=2 || (q.length>=3 && k.startsWith(q.slice(0,3)))) || dist(x.t.toLowerCase().split(' · ')[0],q)<=2);
        fuzzy=hits.length>0;
      }
      box.innerHTML = hits.length
        ? (fuzzy?`<p class="muted small">${esc(t('qf.fuzzy'))}</p>`:'') + hits.slice(0,8).map(x=>`<button class="qf-result" data-qf="${x.v}">${esc(t(x.t))}</button>`).join('')
        : `<p class="muted small">${esc(t('qf.none'))}</p>`;
      box.querySelectorAll('[data-qf]').forEach(b=> b.addEventListener('click', ()=>{ close(); App.navigate(b.dataset.qf); }));
    };
    const close=()=> overlay.remove();
    document.getElementById('qfInput').addEventListener('input', render);
    document.getElementById('qfInput').addEventListener('keydown', (e)=>{
      if(e.key==='Enter'){ const first=document.querySelector('#qfResults [data-qf]'); if(first) first.click(); }
      if(e.key==='Escape') close();
    });
    overlay.addEventListener('click', e=>{ if(e.target===overlay) close(); });
    render();
    document.getElementById('qfInput').focus();
  }
  window.showQuickFind = showQuickFind;

  // Anti-Funnel als ruhige Karte: nach vielen Taten pro Tag genau einmal. Kein Score, kein Zählen.
  function showProfileSetup(){
    const st = Store.get();
    const emojis = ['🦊','🐯','🦉','🐬','🐙','🦄','🐝','🐼','🦁','🐸'];
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <h3>${esc(t('profile.card.title'))}</h3>
        <div class="field"><label>${esc(t('onboard.name'))}</label><input id="psName" type="text" value="${esc(st.user.name)}" placeholder="Name" /></div>
        <div class="field"><label>${esc(t('onboard.emoji'))}</label>
          <div class="emoji-grid">${emojis.map(e=>`<button class="emoji-btn ${st.user.emoji===e?'selected':''}" data-emoji="${e}">${e}</button>`).join('')}</div>
        </div>
        <div class="field"><label>${esc(t('profile.setup.reminder'))}</label><input id="psCue" type="time" value="${esc(st.user.cueTime||'')}" /></div>
        <div class="row" style="margin-top:12px;justify-content:flex-end">
          <button class="btn ghost" id="psLater">${esc(t('common.skip'))}</button>
          <button class="btn primary" id="psSave">${esc(t('common.save'))}</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    if(typeof applyI18n==='function') applyI18n();
    const close=()=>overlay.remove();
    let emoji = st.user.emoji;
    overlay.querySelectorAll('[data-emoji]').forEach(b=> b.addEventListener('click', ()=>{
      overlay.querySelectorAll('[data-emoji]').forEach(x=>x.classList.remove('selected'));
      b.classList.add('selected'); emoji=b.dataset.emoji;
    }));
    document.getElementById('psLater').addEventListener('click', close);
    document.getElementById('psSave').addEventListener('click', ()=>{
      const name=(document.getElementById('psName').value||'').trim();
      const cue=(document.getElementById('psCue').value||'').trim();
      Store.update(s=>{ s.user.name=name; s.user.emoji=emoji; s.user.cueTime=cue; if(cue) s.settings.reminderTime=cue; });
      if(cue) requestNotifPermission();
      AudioFX.success(); toast(t('msg.saved')); close(); home();
    });
  }
  window.showProfileSetup = showProfileSetup;

  function showCareLimit(){
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal care-modal limit-modal">
        <h3>${esc(t('limit.title'))}</h3>
        <p class="muted small">${esc(t('limit.sub'))}</p>
        <div class="row" style="margin-top:12px;justify-content:flex-end">
          <button class="btn ghost" id="limitLater">${esc(t('common.skip'))}</button>
          <button class="btn primary" id="limitAway">${esc(t('Handy weglegen'))}</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    if(typeof applyI18n==='function') applyI18n();
    const close=()=> overlay.remove();
    document.getElementById('limitLater').addEventListener('click', close);
    document.getElementById('limitAway').addEventListener('click', close);
    overlay.addEventListener('click', (e)=>{ if(e.target===overlay) close(); });
  }
  window.showCareLimit = showCareLimit;

  function showCarePrompt(){
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal care-modal">
        <h3>Du hast heute schon viel getan.</h3>
        <p class="muted small">Kein Score. Nur ein paar Dinge, die dir guttun könnten – wenn du magst.</p>
        <div class="care-grid">
          <span class="care-item">🌿 <strong>Handy weglegen</strong><small>Die Session bleibt offen. Du musst nichts speichern.</small></span>
          <span class="care-item">💧 <strong>Wasser</strong><small>Ein Glas, ganz nebenbei.</small></span>
          <span class="care-item">🦵 <strong>Kniebeugen</strong><small>Zehn, in deinem Tempo.</small></span>
          <span class="care-item">🧘 <strong>Stillsitzen</strong><small>Drei Minuten, ohne Ziel.</small></span>
          <span class="care-item">🌬️ <strong>Atem</strong><small>Vier ein, vier halten, vier aus.</small></span>
          <span class="care-item">📖 <strong>Lesen</strong><small>Zwei Seiten reichen.</small></span>
          <span class="care-item">🛋️ <strong>Nichts tun</strong><small>Darf auch genug sein.</small></span>
          <span class="care-item">🚶 <strong>Spaziergang</strong><small>Ein paar Schritte, in deinem Tempo.</small></span>
        </div>
        <div class="care-exercise">
          <p class="muted small">Wenn du etwas zählen willst:</p>
          <div class="row" style="margin-top:6px">
            <select id="careExercise">
              <option value="Kniebeugen">Kniebeugen</option>
              <option value="Liegestütze">Liegestütze</option>
              <option value="Plank (Sek.)">Plank (Sek.)</option>
              <option value="Dehnen">Dehnen</option>
              <option value="Hampelmann">Hampelmann</option>
            </select>
            <input id="careCount" type="number" value="10" min="1" max="500" style="width:80px" />
            <button class="btn primary small" id="careSave">Notieren</button>
          </div>
        </div>
        <div class="row" style="margin-top:12px;justify-content:flex-end">
          <button class="btn ghost" id="careLater">Später</button>
          <button class="btn primary" id="careAway">Handy weglegen</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    if(typeof applyI18n==='function') applyI18n();
    const close = ()=> overlay.remove();
    document.getElementById('careLater').addEventListener('click', close);
    document.getElementById('careAway').addEventListener('click', close);
    document.getElementById('careSave').addEventListener('click', ()=>{
      const exercise=document.getElementById('careExercise').value;
      const count=Math.max(1, +document.getElementById('careCount').value||10);
      Store.update(s=>{
        if(!s.trainingLog) s.trainingLog=[];
        s.trainingLog.push({id:Date.now(), type:'bewegung', min:5, date:todayKey(), note:exercise+' × '+count});
      });
      AudioFX.success(); toast('💪'); close();
    });
    overlay.addEventListener('click', (e)=>{ if(e.target===overlay) close(); });
  }
  window.showCarePrompt = showCarePrompt;

  // Anti-Funnel: selten, still, ohne Timer und ohne Belohnung. Die App darf sagen: geh raus.
  function showLeaveApp(){
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal leave-modal">
        <h3>Verlass die App</h3>
        <p class="muted small">Du musst hier heute nichts mehr tun. Leg das Handy drei Minuten weg – nichts denken üben. Wir zählen nichts, wir warten nicht.</p>
        <div class="row" style="margin-top:12px;justify-content:flex-end">
          <button class="btn ghost" id="leaveLater">Später</button>
          <button class="btn primary" id="leaveNow">Handy weglegen</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    if(typeof applyI18n==='function') applyI18n();
    const close = ()=> overlay.remove();
    document.getElementById('leaveLater').addEventListener('click', close);
    document.getElementById('leaveNow').addEventListener('click', close);
    overlay.addEventListener('click', (e)=>{ if(e.target===overlay) close(); });
  }
  window.showLeaveApp = showLeaveApp;

  // ---------- Trainings-Tagebuch – lokal, ohne Bewertung ----------
  function training(){
    const st = Store.get();
    const types = [['kraft','Kraft'],['ausdauer','Ausdauer'],['mobilitaet','Mobilität'],['atem','Atem'],['bewegung','Bewegung']];
    const logs = (st.trainingLog||[]).slice(-30).reverse();
    const label = k => (types.find(t=>t[0]===k)||types[4])[1];
    html(`
      <section class="view training">
        <div class="hero"><h1>💪 Trainings-Tagebuch</h1><p class="muted">Nur hinsschreiben, was war. Kein Plan, kein Vergleich, kein Score.</p></div>
        <div class="card">
          <h3>Einheit eintragen</h3>
          <div class="row" style="margin-top:8px">
            <select id="trType">${types.map(t=>`<option value="${t[0]}">${esc(t[1])}</option>`).join('')}</select>
            <input id="trMin" type="number" value="20" min="1" max="600" style="width:80px" title="Minuten" />
            <input id="trDate" type="date" value="${todayKey()}" />
          </div>
          <textarea id="trNote" rows="2" placeholder="Was war daran? (optional – nur für dich)" style="margin-top:8px"></textarea>
          <button class="btn primary small" id="trSave" style="margin-top:8px">Eintragen</button>
        </div>
        <div class="card" id="trainingLog">
          <h3>Letzte Einheiten</h3>
          ${logs.length ? logs.map(e=>`
            <div class="meal-item">
              <div class="meal-top"><span class="meal-emoji">💪</span><strong>${esc(label(e.type))} · ${esc(e.min)} Min.</strong><span class="muted small">${esc(e.date)}</span><button class="icon-btn" data-tr-del="${esc(e.id)}" title="Entfernen">🗑️</button></div>
              ${e.note?`<div class="meal-note">„${esc(e.note)}"</div>`:''}
            </div>`).join('') : '<p class="muted small">Noch keine Einheit.</p>'}
        </div>
      </section>`);
    document.getElementById('trSave')?.addEventListener('click', ()=>{
      Store.update(s=>{
        if(!s.trainingLog) s.trainingLog=[];
        s.trainingLog.push({id:Date.now(), type:document.getElementById('trType').value, min:Math.max(1,+document.getElementById('trMin').value||20), date:document.getElementById('trDate').value||todayKey(), note:(document.getElementById('trNote').value||'').trim()});
      });
      AudioFX.success(); toast('💪 Eingetragen'); noteAction(); training(); scrollToNext('#trainingLog');
    });
    document.querySelectorAll('[data-tr-del]').forEach(b=> b.addEventListener('click', ()=>{
      Store.update(s=>{ if(s.trainingLog) s.trainingLog=s.trainingLog.filter(e=>String(e.id)!==b.dataset.trDel); });
      training();
    }));
  }

  // ---------- Ziele anders definieren – kurz, verbunden mit Plan, Fokus und dem passenden Tool ----------
  function goalPath(){
    const st = Store.get();
    const mp = st.mirrorProfile;
    const prefill = mp ? {title:(mp.step5||'').slice(0,80), why:(mp.step4||'').slice(0,120)} : {title:'',why:''};
    const catFromMirror = mp ? ({gesundheit:'gesundheit',gesundheitStress:'gesundheit',beziehungen:'beziehungen',sinn:'sinn',aufschieben:'arbeit',stress:'alltag',selbstwert:'sinn'}[mp.q1]||'gesundheit') : 'gesundheit';
    const catLinks = {
      alltag:[['habits','Habits']], gesundheit:[['health','Gesundheit'],['food','Foodtool'],['selftests','Selbsttests']],
      beziehungen:[['relationships','Beziehungen']], arbeit:[['tasks','Aufgaben'],['focus','Fokus']],
      kreativitaet:[['creativity','Kreativität']], sinn:[['gateway','Gateway'],['alchemy','Wahre Alchemie']]
    };
    const cats = [['alltag','🌅','Alltag'],['gesundheit','💚','Gesundheit'],['beziehungen','🤝','Beziehungen'],['arbeit','💼','Arbeit'],['kreativitaet','🎨','Kreativität'],['sinn','🌱','Sinn & Entwicklung']];
    html(`
      <section class="view goalpath">
        <div class="hero"><h1>🧭 Ziele anders definieren</h1><p class="muted">Du musst keinen Test machen. Vier Fragen – und das Ziel hängt an Plan, Fokus und dem Werkzeug, das zu ihm passt.</p></div>
        <div class="card">
          <div class="field"><label>Was ist das Ziel?</label><input id="gpTitle" type="text" value="${esc(prefill.title)}" placeholder="In einem Satz" /></div>
          <div class="field" style="margin-top:10px"><label>WARUM ist es dir wichtig?</label><input id="gpWhy" type="text" value="${esc(prefill.why)}" placeholder="Der Satz, der bleibt" /></div>
          <div class="field" style="margin-top:10px"><label>Welcher Bereich ist es?</label>
            <div class="mirror-opts">${cats.map(c=>`<button class="mirror-opt ${c[0]===catFromMirror?'selected':''}" data-gpcat="${c[0]}">${c[1]} ${esc(c[2])}</button>`).join('')}</div>
          </div>
          <div class="field" style="margin-top:10px"><label>Was ist der kleinste erste Schritt?</label><input id="gpStep" type="text" placeholder="5 Minuten reichen" /></div>
          <button class="btn primary" id="gpSave" style="margin-top:12px">Ziel & Plan anlegen</button>
        </div>
        <div id="gpResult" style="display:none"></div>
      </section>`);
    let cat=catFromMirror;
    document.querySelectorAll('[data-gpcat]').forEach(b=> b.addEventListener('click', ()=>{
      document.querySelectorAll('[data-gpcat]').forEach(x=>x.classList.remove('selected'));
      b.classList.add('selected'); cat=b.dataset.gpcat;
    }));
    document.getElementById('gpSave')?.addEventListener('click', ()=>{
      const title=(document.getElementById('gpTitle').value||'').trim();
      if(!title){ markFieldError('gpTitle', ERR.goalpath); return; }
      const why=(document.getElementById('gpWhy').value||'').trim();
      const step=(document.getElementById('gpStep').value||'').trim() || title;
      Store.update(s=>{
        if(!s.goals) s.goals=[];
        s.goals.push({id:Date.now(), title, why, vision:'', category:cat, targetDate:'', status:'active', created:todayKey(), checkIns:[], history:[], main:!s.goals.some(g=>g.main)});
        if(!s.planSteps) s.planSteps=[];
        s.planSteps.push({title:step, done:false});
        s.startChoice={key:'goalpath', icon:'🧭', label:'Ziele anders definieren', at:new Date().toISOString()};
      });
      AudioFX.success(); noteAction();
      const context = (catLinks[cat]||[]).map(([v,l])=>`<button class="mirror-rec" data-gp-go="${v}">→ ${esc(l)}</button>`).join('');
      const r=document.getElementById('gpResult');
      r.style.display='block';
      r.innerHTML=`<div class="card"><h3>Das steht jetzt.</h3><p class="muted small">„${esc(title)}" ist angelegt. Der erste Schritt liegt im Plan – und du kannst ihn direkt starten.</p>
        <div class="mirror-recs"><button class="mirror-rec" data-gp-go="home">→ Mein Plan</button><button class="mirror-rec" data-gp-go="focus">→ 5 Min. starten</button>${context}<button class="mirror-rec" data-gp-go="goals">→ Ziele & Vision</button></div></div>`;
      r.querySelectorAll('[data-gp-go]').forEach(b=> b.addEventListener('click', ()=>{ AudioFX.click(); App.navigate(b.dataset.gpGo); }));
    });
  }

  // ---------- Food – einfaches, lokales Ernährungsprotokoll (ohne Foto, ohne API) ----------
  function food(){
    const st = Store.get();
    const lang = (window.Store && window.Store.get('lang')) || 'de';
    const foods = window.FF_FOODS || [];
    const foodName = f => (f.name && (f.name[lang] || f.name.de)) || f.id;
    const today = todayKey();
    const meals = (st.meals||[]).filter(m=>m.date===today);
    const types = [['frueh','Frühstück','🌅'],['mittag','Mittagessen','☀️'],['abend','Abendessen','🌙'],['snack','Snack','🍎'],['getraenk','Getränk','🥤']];
    const typeOf = k => types.find(t=>t[0]===k) || types[3];
    const goals = (st.goals||[]).filter(g=>g.status!=='obsolete');
    html(`
      <section class="view food">
        <div class="hero"><h1>🥗 Food</h1><p class="muted">Was war da?</p></div>
        <div class="card food-add">
          <h3>Mahlzeit hinzufügen</h3>
          <p class="muted small">Kein Zählen, kein Bewerten. Ein Spiegel deiner Mahlzeiten.</p>
          <div class="row" style="margin-top:8px">
            <select id="mealType" style="width:auto">${types.map(t=>`<option value="${t[0]}">${t[2]} ${esc(t[1])}</option>`).join('')}</select>
            <div class="food-search-wrap" style="position:relative;flex:1">
              <input id="mealText" type="text" placeholder="Was war es?" autocomplete="off" style="width:100%" />
              <div id="foodSuggest" class="food-suggest" style="display:none"></div>
            </div>
            <button class="btn primary small" id="mealSave">Notieren</button>
          </div>
          <div class="food-quick">
            <span class="muted small">Häufige Lebensmittel</span>
            ${foods.slice(0,8).map(f=>`<button class="link-btn food-chip" data-food="${esc(foodName(f))}">${esc(foodName(f))}${f.g?`<small>${esc(f.g)} g · ${esc((f.hh&&f.hh[lang])||f.hh?.de||'')}</small>`:''}</button>`).join('')}
          </div>
          <div class="field" style="margin-top:10px">
            <label>Ziel zuordnen (optional)</label>
            <select id="mealGoal"><option value="">Kein Ziel</option>${goals.map(g=>`<option value="${esc(g.id)}">${esc(g.title)}</option>`).join('')}</select>
          </div>
          <div class="field" style="margin-top:8px">
            <textarea id="mealNote" rows="2" placeholder="Was war daran? (nur für dich)"></textarea>
          </div>
        </div>
        <div class="card" id="foodToday">
          <h3>Heute</h3>
          ${meals.length ? meals.map(m=>{
            const ty = typeOf(m.type);
            const g = goals.find(x=>String(x.id)===String(m.goalId));
            return `<div class="meal-item">
              <div class="meal-top"><span class="meal-emoji">${ty[2]}</span><strong>${esc(m.text)}</strong><span class="muted small">${esc(m.time||'')}</span><button class="icon-btn" data-meal-del="${esc(m.id)}" title="Entfernen">🗑️</button></div>
              <div class="meal-meta">${esc(ty[1])}${m.portion?` · ${esc(m.portion.g)} g · ${esc(m.portion.hh)}`:''}${g?' · 🎯 '+esc(g.title):''}</div>
              ${m.note?`<div class="meal-note">„${esc(m.note)}"</div>`:''}
            </div>`;
          }).join('') : '<p class="muted small">Noch keine Mahlzeit heute.</p>'}
        </div>
        <p class="muted small" style="text-align:center;margin-top:14px">Kein Konto. Kein Upload. Kein Urteil.</p>
      </section>`);
    document.querySelectorAll('.food-chip').forEach(b=> b.addEventListener('click', ()=>{
      const i=document.getElementById('mealText');
      if(i){ i.value=b.dataset.food; i.focus(); }
    }));
    // Suchbar mit der Offline-Lebensmittelliste verbinden – klickbare Vorschläge, kein API.
    const mealInput = document.getElementById('mealText');
    const suggestBox = document.getElementById('foodSuggest');
    const hhOf = f => (f.hh && f.hh[lang]) || (f.hh && f.hh.de) || '';
    const renderSuggest = (q)=>{
      if(!suggestBox || !mealInput) return;
      const s=(q||'').trim().toLowerCase();
      const matches = foods.filter(f=> !s || foodName(f).toLowerCase().includes(s)).slice(0,8);
      if(!matches.length || (!s && document.activeElement!==mealInput)){
        suggestBox.style.display='none'; suggestBox.innerHTML=''; return;
      }
      suggestBox.innerHTML = matches.map(f=>`<button type="button" data-suggest="${esc(foodName(f))}"><span>${esc(foodName(f))}</span>${f.g?`<span class="muted small">${esc(f.g)} g · ${esc(hhOf(f))}</span>`:''}</button>`).join('');
      suggestBox.style.display='block';
    };
    mealInput?.addEventListener('input', ()=>renderSuggest(mealInput.value));
    mealInput?.addEventListener('focus', ()=>renderSuggest(mealInput.value));
    mealInput?.addEventListener('keydown', e=>{
      if(e.key==='Escape'){ suggestBox.style.display='none'; return; }
      if(e.key==='ArrowDown'){
        const first=suggestBox?.querySelector('button');
        if(first && suggestBox.style.display!=='none'){ e.preventDefault(); first.focus(); }
      }
    });
    suggestBox?.addEventListener('click', e=>{
      const b=e.target.closest('[data-suggest]');
      if(!b || !mealInput) return;
      mealInput.value=b.dataset.suggest;
      suggestBox.style.display='none';
      mealInput.focus();
    });
    suggestBox?.addEventListener('keydown', e=>{
      const btns=[...suggestBox.querySelectorAll('button')];
      const i=btns.indexOf(document.activeElement);
      if(e.key==='ArrowDown' && i>=0 && i<btns.length-1){ e.preventDefault(); btns[i+1].focus(); }
      if(e.key==='ArrowUp'){
        e.preventDefault();
        if(i>0) btns[i-1].focus(); else mealInput?.focus();
      }
    });
    if(!window._foodOutsideBound){
      document.addEventListener('click', e=>{
        const box=document.getElementById('foodSuggest');
        if(box && !e.target.closest('.food-search-wrap')) box.style.display='none';
      });
      window._foodOutsideBound=true;
    }
    document.getElementById('mealSave')?.addEventListener('click', ()=>{
      const text=(document.getElementById('mealText').value||'').trim();
      if(!text){ markFieldError('mealText', ERR.food); return; }
      const match = foods.find(f=>foodName(f).toLowerCase()===text.toLowerCase());
      const portion = match ? {g:match.g, hh:(match.hh&&match.hh[lang])||''} : null;
      Store.update(s=>{
        if(!s.meals) s.meals=[];
        s.meals.push({id:Date.now(), date:todayKey(), time:new Date().toTimeString().slice(0,5),
          type:document.getElementById('mealType').value,
          goalId:document.getElementById('mealGoal').value,
          text, portion, note:(document.getElementById('mealNote').value||'').trim()});
      });
      AudioFX.success(); toast('Mahlzeit notiert'); noteAction(); food(); scrollToNext('#foodToday');
    });
    document.querySelectorAll('[data-meal-del]').forEach(b=> b.addEventListener('click', ()=>{
      Store.update(s=>{ if(s.meals) s.meals=s.meals.filter(m=>String(m.id)!==b.dataset.mealDel); });
      food();
    }));
  }

  // ---------- exports ----------
  // ---------- Identität: Ergebnisse, nicht Startseite ----------
  const ID_FACETS = [
    {id:'self', icon:'🪞', label:'id.facet.self', qs:['id.q.self1','id.q.self2'], opts:['id.a.zeug','id.a.huet','id.a.gest','id.a.weiss']},
    {id:'character', icon:'🧭', label:'id.facet.character', qs:['id.q.char1','id.q.char2'], opts:['id.a.huet','id.a.gest','id.a.verbu','id.a.forsch']},
    {id:'ego', icon:'🌑', label:'id.facet.ego', qs:['id.q.ego1','id.q.ego2'], opts:['id.a.zeug','id.a.huet','id.a.weiss','id.a.forsch']},
    {id:'higher', icon:'✨', label:'id.facet.higher', qs:['id.q.high1','id.q.high2'], opts:['id.a.weiss','id.a.verbu','id.a.gest','id.a.zeug']},
    {id:'shadow', icon:'🌿', label:'id.facet.shadow', qs:['id.q.shad1','id.q.shad2'], opts:['id.a.huet','id.a.forsch','id.a.verbu','id.a.weiss']},
    {id:'growth', icon:'🌱', label:'id.facet.growth', qs:['id.q.grow1','id.q.grow2'], opts:['id.a.gest','id.a.forsch','id.a.verbu','id.a.weiss']}
  ];
  const ID_ARCH = [['zeug','👁️'],['huet','🛡️'],['gest','🛠️'],['forsch','🔍'],['verbu','🤝'],['weiss','🌕']];
  function identityDirection(entries){
    const counts = {};
    ID_ARCH.forEach(([k])=>{ counts[k]=0; });
    (entries||[]).forEach(e=> (e.answers||[]).forEach(a=>{
      const k=String(a).replace(/^id\.a\./,'');
      if(counts[k]!==undefined) counts[k]++;
    }));
    const total = Object.values(counts).reduce((a,b)=>a+b,0);
    const ranked = ID_ARCH.map(([k,icon])=>({k,icon,pct: total ? Math.round(counts[k]/total*100) : 0})).sort((a,b)=>b.pct-a.pct);
    const topPct = ranked.length ? ranked[0].pct : 0;
    const tied = topPct>0 ? ranked.filter(r=>r.pct===topPct) : [];
    const dirLabel = tied.map(r=>`${r.icon} ${esc(t('id.a.'+r.k))}`).join(' · ');
    const second = ranked.find(r=>!tied.includes(r) && r.pct>0);
    return {counts,total,ranked,topPct,tied,dirLabel,second,n:(entries||[]).length,visited:new Set((entries||[]).map(e=>e.facet)).size};
  }
  // 1 Signal → 1 Konsequenz → 1 ehrlicher Satz. Kein Score, keine Textanalyse, kein Urteil.
  function identityEcho(entries){
    const since = new Date(); since.setDate(since.getDate()-13);
    const sinceKey = todayKey(since), untilKey = todayKey();
    const dayOf = (e)=> /^\d{4}-\d{2}-\d{2}$/.test(String(e?.date||'')) ? e.date : dayKey(e?.date);
    const counts = {};
    ID_FACETS.forEach(f=>{ counts[f.id]=0; });
    (entries||[]).forEach(e=>{
      const dk = dayOf(e);
      if(dk>=sinceKey && dk<=untilKey && counts[e.facet]!==undefined) counts[e.facet]++;
    });
    const max = Math.max(0, ...Object.values(counts));
    const leaders = max>=3 ? ID_FACETS.filter(f=>counts[f.id]===max) : [];
    const ordered = [...leaders, ...ID_FACETS.filter(f=>!leaders.includes(f))];
    let line = '';
    if(leaders.length===1){
      const f=leaders[0];
      line = `${esc(t('identity.echo.a'))} ${f.icon} ${esc(t(f.label))} ${max}× ${esc(t('identity.echo.b'))}`;
    } else if(leaders.length>1){
      const names = leaders.map(f=>`${f.icon} ${esc(t(f.label))}`).join(esc(t('identity.echo.join')));
      line = `${esc(t('identity.echo.a'))} ${names} je ${max}× ${esc(t('identity.echo.multi'))}`;
    }
    return {leaders,ordered,counts,max,line};
  }
  function identity(){
    const st = Store.get();
    const entries = st.identityEntries||[];
    const n = entries.length;
    const today = todayKey();
    const doneToday = new Set(entries.filter(e=>e.date===today).map(e=>e.facet));
    // Stufen: 1 = erster Spiegel mit Richtung, Updates bei 10 / 25 / 50 / 100.
    const UPDATES = [10,25,50,100];
    const stage = n>=100 ? 100 : n>=50 ? 50 : n>=25 ? 25 : n>=10 ? 10 : n>=1 ? 1 : 0;
    const stageKey = {0:'identity.stage0',1:'identity.stage1',10:'identity.stage10',25:'identity.stage25',50:'identity.stage50',100:'identity.stage100'}[stage];
    const nextUpdate = UPDATES.find(u=>n<u) || null;
    // Richtung = Spitzenwert(e). Bei Gleichstand ehrlich mehrere zeigen statt willkürlich einen zu küren.
    const {ranked,dirLabel,second,visited} = identityDirection(entries);
    const echo = identityEcho(entries);
    const facetById = (id)=> ID_FACETS.find(x=>x.id===id);
    html(`
      <section class="view identity">
        <div class="hero">
          <h1>${esc(t('identity.title'))}</h1>
          <p class="muted">${esc(t('identity.sub'))}</p>
        </div>
          <div class="card">
            <span class="muted small">${visited} ${esc(t('identity.of'))} ${ID_FACETS.length} ${esc(t('identity.facetsWord'))} · ${esc(t('identity.today'))}: ${doneToday.size}/${ID_FACETS.length}</span>
          </div>
          <div class="card" style="border-color:var(--accent)">
            <h3>${esc(t(stageKey))}</h3>
            ${n===0 ? `<p class="muted small" style="margin-top:8px">${esc(t('identity.facets'))}</p>` : `
              <p class="muted small" style="margin-top:8px"><strong>${esc(t('identity.direction'))}:</strong> ${dirLabel}</p>
              <div class="id-bars">
                ${ranked.map(r=>`<div class="id-bar-row"><span>${r.icon} ${esc(t('id.a.'+r.k))}</span><div class="id-bar"><i style="width:${r.pct}%"></i></div><strong>${r.pct}%</strong></div>`).join('')}
              </div>
              ${nextUpdate ? `<p class="muted small" style="margin-top:10px">${esc(t('identity.more'))} ${esc(t('identity.nextUpdate'))} ${nextUpdate} ${esc(t('identity.entries'))}.</p>` : ''}
              ${stage>=10 ? `<p class="muted small" style="margin-top:8px">${esc(t('identity.line'))} ${esc(t('identity.narrativeA'))} ${dirLabel}.${second ? ` ${esc(t('identity.narrativeB'))} ${second.icon} ${esc(t('id.a.'+second.k))}.` : ''}</p>` : ''}
            `}
          </div>
          <div class="card">
            <h3>${esc(t('identity.facets'))}</h3>
            <p class="muted small" style="margin-top:4px">${esc(t('identity.pickHint'))}</p>
            ${echo.line ? `<p class="muted small" style="margin-top:6px;color:var(--accent)">${echo.line}</p>` : ''}
            <div class="id-facets">
              ${echo.ordered.map(f=>`<button class="id-facet ${doneToday.has(f.id)?'done':''}" data-idf="${f.id}"><span>${f.icon}</span><span class="id-facet-text"><strong>${esc(t(f.label))}</strong><span class="muted small id-desc">${esc(t('id.desc.'+f.id))}</span></span>${doneToday.has(f.id)?`<span class="id-done">✓ ${esc(t('identity.today'))}</span>`:''}</button>`).join('')}
            </div>
          </div>
          <div id="idForm"></div>
          <div class="card">
            <h3>${esc(t('identity.review'))}</h3>
            ${n ? `<div class="id-review">
              ${entries.slice(-10).reverse().map(e=>{
                const f = facetById(e.facet);
                return `<div class="id-entry">
                  <div class="muted small">${esc(e.date||'')} · ${f ? `${f.icon} ${esc(t(f.label))}` : esc(e.facet||'')}</div>
                  <div style="margin-top:4px">${(e.answers||[]).map(a=>esc(t(a))).join(' · ')}</div>
                  ${e.note ? `<div class="muted small" style="margin-top:4px">${esc(e.note)}</div>` : ''}
                </div>`;
              }).join('')}
            </div>` : `<p class="muted small" style="margin-top:6px">${esc(t('identity.noEntries'))}</p>`}
          </div>
      </section>
    `);

    const openForm = (fid)=>{
      const f = ID_FACETS.find(x=>x.id===fid);
      if(!f) return;
      const box = document.getElementById('idForm');
      if(!box) return;
      box.innerHTML = `
        <div class="card">
          <h3>${f.icon} ${esc(t(f.label))}</h3>
          <p class="muted small" style="margin-top:4px">${esc(t('id.desc.'+f.id))}</p>
          ${f.qs.map((q,qi)=>`
            <div class="field id-question" id="idq_${f.id}_${qi}" style="margin-top:10px">
              <label><span class="muted small">${qi+1}/2 · </span>${esc(t(q))}</label>
              <div class="id-opts">${f.opts.map(k=>`<label class="id-opt"><input type="radio" name="id_${f.id}_${qi}" value="${k}" /> ${esc(t(k))}</label>`).join('')}</div>
            </div>
          `).join('')}
          <textarea id="idNote" rows="2" placeholder="${esc(t('identity.note'))}" style="margin-top:10px"></textarea>
          <button class="btn ghost small" id="idSave" style="margin-top:8px">${esc(t('identity.save'))}</button>
        </div>`;
      box.querySelectorAll('.id-question input[type=radio]').forEach(r=> r.addEventListener('change', ()=> r.closest('.id-question')?.classList.remove('id-missing')));
      document.getElementById('idSave')?.addEventListener('click', ()=>{
        const answers = f.qs.map((_,qi)=>{
          const el = document.querySelector(`input[name="id_${f.id}_${qi}"]:checked`);
          return el ? el.value : null;
        });
        const missing = answers.map((a,qi)=>a?null:qi).filter(x=>x!==null);
        if(missing.length){
          toast(t('identity.both'));
          missing.forEach(qi=> document.getElementById(`idq_${f.id}_${qi}`)?.classList.add('id-missing'));
          return;
        }
        const note = (document.getElementById('idNote')?.value||'').trim();
        Store.update(s=>{
          if(!s.identityEntries) s.identityEntries=[];
          s.identityEntries.push({date:todayKey(), facet:f.id, answers, note});
        });
        AudioFX.success();
        identity();
        const all = Store.get().identityEntries||[];
        const echoAfter = identityEcho(all);
        const seen = new Set(all.map(e=>e.facet));
        const done = new Set(all.filter(e=>e.date===todayKey()).map(e=>e.facet));
        const next = echoAfter.leaders.find(x=>!done.has(x.id))
                  || echoAfter.ordered.find(x=>!seen.has(x.id) && !done.has(x.id))
                  || echoAfter.ordered.find(x=>!done.has(x.id)) || null;
        const panel = document.getElementById('idForm');
        if(panel){
          panel.innerHTML = `<div class="card"><h3>${esc(t('identity.savedNext'))}</h3>
            ${next ? `<button class="btn primary small" id="idNextBtn" style="margin-top:8px">${next.icon} ${esc(t(next.label))} →</button>`
                   : `<p class="muted small" style="margin-top:8px">${esc(t(done.size>=ID_FACETS.length?'identity.allToday':'identity.allDone'))}</p>`}</div>`;
          document.getElementById('idNextBtn')?.addEventListener('click', ()=>openForm(next.id));
          panel.scrollIntoView({behavior:'smooth', block:'center'});
        }
      });
      box.scrollIntoView({behavior:'smooth', block:'center'});
    };
    document.querySelectorAll('[data-idf]').forEach(b=> b.addEventListener('click', ()=>openForm(b.dataset.idf)));
  }

  // Auswahlseite: ALLE Menüziele mit Fortschritts-Leiste (Leiste = Anteil am 14-Tage-Rhythmus, wertfrei).
  function picker(){
    const st = Store.get();
    const g14 = arr => (arr||[]).filter(x=>{ const d=x.date||x.startedAt||x.createdAt; return d && new Date(d).getTime() >= Date.now()-14*86400000; }).length;
    const groups = [
      {label:'Sich organisieren & Produktivität', items:[
        ['focus','🎯','Fokus', g14(st.sessions), 3],
        ['tasks','📋','Aufgaben', g14(st.tasks), 1],
        ['methods','🧰','Methoden', g14(st.sessions), 5],
        ['habits','✅','Gewohnheiten', g14(st.habits), 3],
        ['learning','📚','Lernen', g14(st.learning), 3],
        ['finances','💰','Finanzen', g14(st.finances), 1],
      ]},
      {label:'Körper & Ernährung', items:[
        ['health','💚','Gesundheit', g14(st.sleepLog)+g14(st.hydration)+g14(st.movementLog), 3],
        ['food','🍽️','Food', g14(st.meals), 3],
        ['training','💪','Trainings-Tagebuch', g14(st.trainingLog), 3],
      ]},
      {label:'Mindset & Schattenarbeit', items:[
        ['identity','🪞','Spiegel', g14(st.identityEntries), 3],
        ['selftests','📋','Selbsttests', Object.keys(st.selfTestHistory||{}).length, 6],
        ['mindset','🌱','Dankbarkeit', g14(st.gratitude), 3],
        ['shadow','🌑','Schattenarbeit', g14(st.shadow), 3],
        ['alchemy','⚗️','Wahre Alchemie', g14(st.alchemy), 3],
        ['gateway','🌀','Gateway', Object.keys((st.user&&st.user.gatewayProgress)||{}).length, 3],
      ]},
      {label:'Beziehungen, Ziele & Kreativität', items:[
        ['relationships','🤝','Beziehungen', g14(st.relationships), 3],
        ['goals','🎯','Ziele & Vision', g14((st.goals||[]).filter(g=>g.status!=='done')), 1],
        ['creativity','🎨','Kreativität', g14(st.creativity), 3],
        ['diary','📓','Tagebuch', g14(st.journal), 3],
      ]},
      {label:'Übersicht', items:[
        ['map','🗺️','Gesamt', 0, 0],
        ['insights','📊','Insights', g14(st.sessions), 5],
      ]},
    ];
    html(`<section class="view picker">
      <div class="hero"><h1>${esc(t('picker.hero.title'))}</h1><p class="muted">${esc(t('picker.hero.sub'))}</p></div>
      ${groups.map(g=>`<div class="card"><h3 class="muted small" style="letter-spacing:.05em;text-transform:uppercase">${esc(g.label)}</h3>
        ${g.items.map(([v,icon,label,cur,total])=>{
          const pct = total>0 ? Math.min(100, Math.round(cur/total*100)) : (cur>0?100:0);
          return `<button class="start-entry" data-pick="${v}" style="width:100%;text-align:left;margin-top:8px">
            <span class="se-icon">${icon}</span>
            <span class="se-body"><strong>${esc(label)}</strong>
              <div style="height:6px;background:var(--card2);border-radius:999px;margin-top:5px"><div style="height:6px;width:${pct}%;background:var(--accent);border-radius:999px;transition:width .3s"></div></div>
            </span><span class="se-arrow">→</span></button>`;
        }).join('')}</div>`).join('')}
    </section>`);
    document.querySelectorAll('[data-pick]').forEach(b=> b.addEventListener('click', ()=>{ AudioFX.click(); App.navigate(b.dataset.pick); }));
  }
  window.Views = { onboarding, home, picker, methods, tasks, focus, insights, settings, mindset, diary, health, food, training, identity, goalpath: goalPath, gateway, shadow, alchemy, selftests, relationships, habits, finances, learning, creativity, goals, map };

  // helpers
  function toast(msg){
    const el = document.getElementById('toast');
    el.textContent = msg; el.classList.add('show');
    clearTimeout(window._toastT); window._toastT = setTimeout(()=>el.classList.remove('show'), 2200);
  }
  window.toast = toast;
})();
