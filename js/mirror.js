// mirror.js – stiller Spiegel für den ersten Moment in Mindset.
// Kein Score, kein Urteil. Abhängige Fragen → drei passende Wege in die App.
// Kein Netz, kein Tracking.DE/EN/ES fest verdrahtet.
(function(){
  const DE = {
    title: '🪞 Was bringt dich hierher?',
    intro: 'Ein paar ehrliche Fragen. Kein Urteil von außen – danach zeigen wir dir, was wirklich zu dir passt.',
    q1: 'Was ist gerade am lautesten?',
    o1: {stress:'Stress & Überforderung', gesundheitStress:'Gesundheit & Stress', aufschieben:'Aufschieben', gesundheit:'Gesundheit & Körper', selbstwert:'Selbstwert & Zweifel', beziehungen:'Beziehungen', sinn:'Sinn & Orientierung'},
    q2: {
      stress:{q:'Wo sitzt der Stress gerade?', opts:[{k:'kopf',t:'Im Kopf – Gedanken kreisen'},{k:'koerper',t:'Im Körper – Anspannung'},{k:'kalender',t:'Im Kalender – zu viel'}]},
      gesundheitStress:{q:'Was zieht gerade mehr?', opts:[{k:'koerper',t:'Eher der Körper'},{k:'kopf',t:'Eher die Gedanken'},{k:'beides',t:'Beides gleichzeitig'}]},
      aufschieben:{q:'Was bleibt liegen?', opts:[{k:'aufgabe',t:'Eine Aufgabe'},{k:'gefuehl',t:'Eher ein Gefühl'}]},
      gesundheit:{q:'Woran geht es zuerst?', opts:[{k:'schlaf',t:'Schlaf'},{k:'bewegung',t:'Bewegung'},{k:'ernaehrung',t:'Ernährung'}]},
      selbstwert:{q:'Wann ist es am lautesten?', opts:[{k:'vergleich',t:'Beim Vergleichen'},{k:'fehler',t:'Nach Fehlern'},{k:'stille',t:'Einfach so'}]},
      beziehungen:{q:'Wo spürst du es?', opts:[{k:'grenzen',t:'Grenzen setzen'},{k:'naehe',t:'Nähe & Ehrlichkeit'}]},
      sinn:{q:'Was fehlt?', opts:[{k:'richtung',t:'Eine Richtung'},{k:'bedeutung',t:'Bedeutung im Alltag'}]}
    },
    q3: 'Wie fühlt sich dein Alltag gerade an?',
    o3: {voll:'Viel los', leer:'Still', wechselhaft:'Mal so, mal so', gut:'Eher gut'},
    q4: 'Was hast du schon probiert – egal, ob es half? (optional)',
    q5: 'Ein kleiner Schritt, der sich gut anfühlt – welchen? (optional)',
    cta: 'Spiegel ansehen',
    resultTitle: 'So sehen wir dich.',
    quote: 'Du sagst:',
    because: 'Deshalb liegen diese drei Dinge nahe – nicht als Auftrag, sondern als Angebot.',
    change: 'Reflexion ändern',
    r: {
      stressTest:'Stress-Level-Test', breath:'Atem-Ritual', gratitude:'Dankbarkeit', bodyCheck:'Körper-Check',
      ido:'Ido Portal – Bewegung als Praxis', movement:'Bewegung tracken', training:'Trainings-Tagebuch', tasks:'Aufgaben', fiveMin:'5-Minuten-Regel',
      shield:'Schutz-Tag', smallest:'Nächster kleinster Schritt', plan:'Mein Plan', perfection:'Perfektionismus-Test',
      shadow:'Schattenarbeit', mood:'Stimmung & Warum', diary:'Tagebuch', sleepTest:'Schlafqualität-Test',
      sleepTrack:'Schlaf-Tracker', helms:'Dr. Eric Helms – Ernährung', food:'Foodtool', week:'7-Tage-Check',
      selfworth:'Selbstwert-Test', selfcare:'Selbstmitgefühl', attachment:'Bindungsstil-Test', relationships:'Beziehungen',
      boundaries:'Grenzen setzen', alchemy:'Wahre Alchemie', goals:'Ziele & Vision', gateway:'Gateway'
    }
  };
  const EN = {
    title: '🪞 What brings you here?',
    intro: 'A few honest questions. No judgment from outside – afterwards we show what actually fits you.',
    q1: 'What is loudest right now?',
    o1: {stress:'Stress & overwhelm', gesundheitStress:'Health & stress', aufschieben:'Procrastination', gesundheit:'Health & body', selbstwert:'Self-worth & doubt', beziehungen:'Relationships', sinn:'Meaning & direction'},
    q2: {
      stress:{q:'Where does the stress sit?', opts:[{k:'kopf',t:'In my head – thoughts spinning'},{k:'koerper',t:'In my body – tension'},{k:'kalender',t:'In my calendar – too much'}]},
      gesundheitStress:{q:'What pulls more right now?', opts:[{k:'koerper',t:'More my body'},{k:'kopf',t:'More my thoughts'},{k:'beides',t:'Both at once'}]},
      aufschieben:{q:'What is being left undone?', opts:[{k:'aufgabe',t:'A task'},{k:'gefuehl',t:'More like a feeling'}]},
      gesundheit:{q:'Where would you like to start?', opts:[{k:'schlaf',t:'Sleep'},{k:'bewegung',t:'Movement'},{k:'ernaehrung',t:'Nutrition'}]},
      selbstwert:{q:'When is it loudest?', opts:[{k:'vergleich',t:'When comparing'},{k:'fehler',t:'After mistakes'},{k:'stille',t:'Out of nowhere'}]},
      beziehungen:{q:'Where do you feel it?', opts:[{k:'grenzen',t:'Setting boundaries'},{k:'naehe',t:'Closeness & honesty'}]},
      sinn:{q:'What is missing?', opts:[{k:'richtung',t:'A direction'},{k:'bedeutung',t:'Meaning in everyday life'}]}
    },
    q3: 'How does everyday life feel right now?',
    o3: {voll:'A lot going on', leer:'Quiet', wechselhaft:'Up and down', gut:'Rather good'},
    q4: 'What have you tried – whether it helped or not? (optional)',
    q5: 'A small step that would feel good – which one? (optional)',
    cta: 'See the mirror',
    resultTitle: 'This is how we see you.',
    quote: 'You said:',
    because: 'So these three things are close at hand – not as an order, but as an offer.',
    change: 'Change reflection',
    r: {
      stressTest:'Stress level test', breath:'Breathing ritual', gratitude:'Gratitude', bodyCheck:'Body check',
      ido:'Ido Portal – movement as practice', movement:'Track movement', training:'Training diary', tasks:'Tasks', fiveMin:'5-minute rule',
      shield:'Protection day', smallest:'Smallest next step', plan:'My plan', perfection:'Perfectionism test',
      shadow:'Shadow work', mood:'Mood & why', diary:'Journal', sleepTest:'Sleep quality test',
      sleepTrack:'Sleep tracker', helms:'Dr. Eric Helms – nutrition', food:'Food tool', week:'7-day check',
      selfworth:'Self-worth test', selfcare:'Self-compassion', attachment:'Attachment style test', relationships:'Relationships',
      boundaries:'Setting boundaries', alchemy:'True alchemy', goals:'Goals & vision', gateway:'Gateway'
    }
  };
  const ES = {
    title: '🪞 ¿Qué te trae aquí?',
    intro: 'Unas preguntas honestas. Sin juicios externos – después te mostramos lo que realmente encaja contigo.',
    q1: '¿Qué es lo más fuerte ahora mismo?',
    o1: {stress:'Estrés y agobio', gesundheitStress:'Salud y estrés', aufschieben:'Procrastinación', gesundheit:'Salud y cuerpo', selbstwert:'Autoestima y dudas', beziehungen:'Relaciones', sinn:'Sentido y dirección'},
    q2: {
      stress:{q:'¿Dónde está el estrés?', opts:[{k:'kopf',t:'En la cabeza – pensamientos que giran'},{k:'koerper',t:'En el cuerpo – tensión'},{k:'kalender',t:'En la agenda – demasiado'}]},
      gesundheitStress:{q:'¿Qué tira más ahora?', opts:[{k:'koerper',t:'Más el cuerpo'},{k:'kopf',t:'Más los pensamientos'},{k:'beides',t:'Ambos a la vez'}]},
      aufschieben:{q:'¿Qué se queda sin hacer?', opts:[{k:'aufgabe',t:'Una tarea'},{k:'gefuehl',t:'Más bien una sensación'}]},
      gesundheit:{q:'¿Por dónde empezamos?', opts:[{k:'schlaf',t:'Sueño'},{k:'bewegung',t:'Movimiento'},{k:'ernaehrung',t:'Alimentación'}]},
      selbstwert:{q:'¿Cuándo es más fuerte?', opts:[{k:'vergleich',t:'Al compararme'},{k:'fehler',t:'Después de errores'},{k:'stille',t:'A veces, sin más'}]},
      beziehungen:{q:'¿Dónde lo sientes?', opts:[{k:'grenzen',t:'Poner límites'},{k:'naehe',t:'Cercanía y honestidad'}]},
      sinn:{q:'¿Qué falta?', opts:[{k:'richtung',t:'Una dirección'},{k:'bedeutung',t:'Sentido en el día a día'}]}
    },
    q3: '¿Cómo se siente el día a día ahora?',
    o3: {voll:'Mucho movimiento', leer:'Tranquilo', wechselhaft:'Va y viene', gut:'Bastante bien'},
    q4: '¿Qué has probado ya – aunque no funcionara? (opcional)',
    q5: 'Un paso pequeño que se sienta bien – ¿cuál? (opcional)',
    cta: 'Ver el espejo',
    resultTitle: 'Así te vemos.',
    quote: 'Dijiste:',
    because: 'Por eso estas tres cosas están cerca – no como una orden, sino como una oferta.',
    change: 'Cambiar reflexión',
    r: {
      stressTest:'Test de estrés', breath:'Ritual de respiración', gratitude:'Gratitud', bodyCheck:'Revisión corporal',
      ido:'Ido Portal – movimiento como práctica', movement:'Registrar movimiento', training:'Diario de entrenamiento', tasks:'Tareas', fiveMin:'Regla de 5 minutos',
      shield:'Día de protección', smallest:'Paso mínimo siguiente', plan:'Mi plan', perfection:'Test de perfeccionismo',
      shadow:'Trabajo de sombra', mood:'Ánimo y porqué', diary:'Diario', sleepTest:'Test de calidad de sueño',
      sleepTrack:'Registro de sueño', helms:'Dr. Eric Helms – nutrición', food:'Herramienta de comida', week:'Check de 7 días',
      selfworth:'Test de autoestima', selfcare:'Autocompasión', attachment:'Test de apego', relationships:'Relaciones',
      boundaries:'Poner límites', alchemy:'Alquimia verdadera', goals:'Metas y visión', gateway:'Gateway'
    }
  };

  const DICT = {de:DE, en:EN, es:ES};
  function rec(q1, q2, q3){
    const base = [];
    const add = (k,view,url)=> base.push({k, view:view||null, url:url||null});
    if(q1==='gesundheitStress'){
      add('training','training'); add('ido',null,'https://www.youtube.com/@portaldo'); add('week','selftests');
    } else if(q1==='stress'){
      if(q2==='kopf'){ add('breath','focus'); add('gratitude','mindset'); add('stressTest','selftests'); }
      else if(q2==='koerper'){ add('bodyCheck','health'); add('ido',null,'https://www.youtube.com/@portaldo'); add('week','selftests'); }
      else { add('tasks','tasks'); add('fiveMin','focus'); add('shield','home'); }
    } else if(q1==='aufschieben'){
      if(q2==='aufgabe'){ add('smallest','focus'); add('plan','home'); add('perfection','selftests'); }
      else { add('mood','home'); add('shadow','shadow'); add('diary','diary'); }
    } else if(q1==='gesundheit'){
      if(q2==='schlaf'){ add('sleepTrack','health'); add('gratitude','mindset'); add('sleepTest','selftests'); }
      else if(q2==='bewegung'){ add('ido',null,'https://www.youtube.com/@portaldo'); add('training','training'); add('week','selftests'); }
      else { add('food','food'); add('helms',null,'https://www.youtube.com/@EricHelms'); add('week','selftests'); }
    } else if(q1==='selbstwert'){
      add('selfcare','shadow'); add('gratitude','mindset'); add('selfworth','selftests');
    } else if(q1==='beziehungen'){
      add('relationships','relationships'); add('boundaries','mindset'); add('attachment','selftests');
    } else if(q1==='sinn'){
      add('goals','goals'); add('alchemy','alchemy'); add('gateway','gateway');
    } else {
      add('gratitude','mindset'); add('diary','diary'); add('gateway','gateway');
    }
    return base;
  }
  window.FF_MIRROR = {
    text(lang){ return DICT[lang] || DE; },
    rec,
    optionText(lang, q1, key){
      const t = DICT[lang] || DE;
      if(q1==='q1') return t.o1[key]||key;
      if(q1==='q3') return t.o3[key]||key;
      const block = t.q2[q1];
      const found = block && block.opts.find(o=>o.k===key);
      return found ? found.t : key;
    }
  };
})();
