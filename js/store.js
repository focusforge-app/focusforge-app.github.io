// store.js - localStorage state management
(function(){
  const KEY = 'focusforge_state_v1';
  const defaultState = {
    lang: 'de', theme: 'dark', onboarded: false,
    firstUseDate: null,
    lastExportDate: null,
    lastDailyMessage: null,
    visionImage: null,
    reflectionCount: 0,
    visions: { '1j':'', '3j':'', '10j':'', 'life':'' },
    installDismissed: false,
    appInstalled: false,
    onboardingQuestDone: false,
    focusKillers: [],
    firstThing: '',
    firstGoalDecision: null,
    guidanceSeenDays: [],
    guideShown1: false,
    guideShown2: false,
    fromDaily: false,
    user: { name: '', emoji: '🦊', profile: 'overwhelmed', goal: '', phone: '', cueTime: '', waOptin: false, healthGoal: '', mindsetTopics: [], gatewayProgress: {} },
    tasks: [], sessions: [], wins: [], distractions: [], gratitude: [], journal: [], shadow: [], alchemy: [], diaryAnswers: {}, selfTests: {}, shadowChat: [], sleepLog: [], hydration: [], movementLog: [], meals: [], relationships: [], habits: [], finances: [], learning: [], creativity: [], goals: [], startBudget: 0, subscriptions: [], accounts: [], accountBalances: {}, healthScreen: null, planSteps: [], startChoice: null, nutritionCheck: null, lastView: null, mirrorProfile: null, firstSuccess: false, profileAfterSuccess: false, trainingLog: [], leavePromptSeen: false, carePromptDate: null, careLimitDate: null, returnSeenDate: null, journeyLast: null, todayGoal: null, identityCadence: null, identityEntries: [], selfTestHistory: {},
    streak: { current: 0, longest: 0, lastDate: null, freezesUsed: 0, freezeWeek: null, lastShieldDate: null },
    xp: 0, level: 1, badges: [],
    settings: { sound: false, ambient: 'none', notifications: false, pomodoroWork: 25, pomodoroBreak: 5, reducedMotion: false, waGroupLink: '', reminderTime: '', soundOptIn: false, contactEmail: '', contactWhatsapp: '' }
  };
  let state = null;
  const cloneDefaults = ()=> JSON.parse(JSON.stringify(defaultState));
  // Muse-Audit P1-1: zentrale Sanitizing-Schicht. load(), import() und der
  // Cloud-Pull (sync.js pullState) laufen durch sanitizeState, bevor der State
  // genutzt wird. Bewusst wenig Magic:
  //  - Strings werden getrimmt und hart bei 5000 Zeichen gekappt
  //    (einzige Ausnahme: visionImage als Data-URL)
  //  - bekannte Felder werden gegen den Typ aus defaultState geprüft;
  //    fremde Typen fallen auf den Default zurück (Top-Level-Ebene)
  //  - Zahlen müssen endlich sein und werden im Betrag geklemmt
  //  - id/taskId-Werte werden auf [A-Za-z0-9_-] gekürzt (attributsicher,
  //    interne Date.now-IDs bleiben unangetastet)
  const MAX_STR = 5000;
  const LONG_STR = { visionImage: 200000 }; // Data-URL: kappen würde das Bild zerstören
  const ID_KEYS = { id: true, taskId: true };
  function cleanIdVal(v){
    if(typeof v === 'number') return Number.isFinite(v) ? v : null;
    if(typeof v === 'string') return v.replace(/[^\w-]/g, '');
    return v;
  }
  function cleanValue(v, depth, key){
    if(v === null || typeof v === 'boolean') return v;
    if(typeof v === 'string'){ v = v.trim(); const max = (key && LONG_STR[key]) || MAX_STR; return v.length > max ? v.slice(0, max) : v; }
    if(typeof v === 'number') return Number.isFinite(v) ? Math.max(-1e12, Math.min(1e12, v)) : 0;
    if(typeof v !== 'object') return null; // Funktion/Symbol/undefined: verwerfen
    if(depth >= 8) return null;
    if(Array.isArray(v)) return v.map(x => cleanValue(x, depth + 1));
    const out = {};
    Object.keys(v).forEach(k => {
      if(k === '__proto__' || k === 'constructor') return; // kein Prototype-Polluting über Import/Cloud
      let val = cleanValue(v[k], depth + 1, k);
      if(ID_KEYS[k]) val = cleanIdVal(val);
      out[k] = val;
    });
    return out;
  }
  function sanitizeState(raw){
    const base = cloneDefaults();
    if(raw === null || typeof raw !== 'object' || Array.isArray(raw)) return base;
    const out = {};
    Object.keys(base).forEach(k => {
      const def = base[k], v = raw[k];
      if(Array.isArray(def)){
        out[k] = Array.isArray(v) ? v.map(x => cleanValue(x, 0, k)) : def;
      } else if(def !== null && typeof def === 'object'){
        out[k] = (v && typeof v === 'object' && !Array.isArray(v)) ? cleanValue(v, 0, k) : def;
      } else if(typeof def === 'number'){
        out[k] = (typeof v === 'number' && Number.isFinite(v)) ? Math.max(-1e12, Math.min(1e12, v)) : def;
      } else if(typeof def === 'string'){
        if(typeof v === 'string'){ v = v.trim(); out[k] = v.length > MAX_STR ? v.slice(0, MAX_STR) : v; }
        else out[k] = def;
      } else if(typeof def === 'boolean'){
        out[k] = (typeof v === 'boolean') ? v : def;
      } else { // Default null: Feld ist typoffen (z. B. firstUseDate, todayGoal)
        out[k] = (v === undefined) ? null : cleanValue(v, 0, k);
      }
    });
    // Unbekannte Felder (z. B. _lastIntent, _pendingFocus) behalten, generisch säubern
    Object.keys(raw).forEach(k => { if(!(k in out)) out[k] = cleanValue(raw[k], 0, k); });
    return out;
  }
  function load(){ try { const raw = localStorage.getItem(KEY); state = raw ? sanitizeState(Object.assign(cloneDefaults(), JSON.parse(raw))) : cloneDefaults(); } catch(e){ state = cloneDefaults(); } if(state.sessions?.length || state.gratitude?.length) state.firstSuccess=true; if(!state.streak) state.streak={current:0,longest:0,lastDate:null,freezesUsed:0,freezeWeek:null}; if(!state.selfTestHistory || typeof state.selfTestHistory!=='object') state.selfTestHistory={}; if(state.settings && state.settings.sound===true && !state.settings.soundOptIn){ state.settings.sound=false; state.settings.soundOptIn=true; save(); } return state; }
  function save(){ try { state._updatedAt = new Date().toISOString(); localStorage.setItem(KEY, JSON.stringify(state)); } catch(e){ console.warn('save fail', e); } }
  window.Store = {
    init(){ load(); },
    get(k){ if(state===null) load(); if(k===undefined) return state; return state[k]; },
    set(k,v){ if(state===null) load(); state[k]=v; save(); return state[k]; },
    update(fn){ if(state===null) load(); fn(state); save(); return state; },
    reset(){ state = cloneDefaults(); save(); return state; },
    export(){ return JSON.stringify(state, null, 2); },
    sanitizeState,
    import(json){ try { const o = JSON.parse(json); if(typeof o!=='object' || o===null) return false; const safe = sanitizeState(Object.assign(cloneDefaults(), o)); if(!Array.isArray(safe.tasks)) safe.tasks=[]; if(!Array.isArray(safe.sessions)) safe.sessions=[]; if(!Array.isArray(safe.wins)) safe.wins=[]; if(!Array.isArray(safe.distractions)) safe.distractions=[]; if(!Array.isArray(safe.gratitude)) safe.gratitude=[]; if(!Array.isArray(safe.meals)) safe.meals=[]; if(!Array.isArray(safe.trainingLog)) safe.trainingLog=[]; if(!Array.isArray(safe.identityEntries)) safe.identityEntries=[]; if(!safe.selfTestHistory || typeof safe.selfTestHistory!=='object') safe.selfTestHistory={}; if(!Array.isArray(safe.badges)) safe.badges=[]; if(typeof safe.visionImage!=='string') safe.visionImage=null; if(!safe.visions || typeof safe.visions!=='object') safe.visions={'1j':'','3j':'','10j':'','life':''}; state = safe; save(); return true; } catch(e){ return false; } }
  };
  window.Store.init();
})();
