// Fitness Coach — programme salle Phase 1. Vanilla JS, données stockées sur le téléphone.
'use strict';

const STORE_KEY = 'fitness-coach.v1';
const $app = document.getElementById('app');

// ---------------- Utilitaires ----------------
const fmt = (n) => {
  if (n === null || n === undefined || isNaN(n)) return '–';
  const r = Math.round(n * 100) / 100;
  return (Number.isInteger(r) ? String(r) : String(r)).replace('.', ',');
};
const mmss = (s) => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dayMs = 86400000;
const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const dateLong = (t) => { const d = new Date(t); return DAYS[d.getDay()][0].toUpperCase() + DAYS[d.getDay()].slice(1) + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()]; };
const dateShort = (t) => { const d = new Date(t); return d.getDate() + '.' + String(d.getMonth() + 1).padStart(2, '0'); };
const parseNum = (v) => { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? null : n; };
const HEART = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" class="beat"><path d="M12 21s-7.5-4.6-9.5-9.3C1 8 3.6 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.7 1.2-1.6 2.8-2.7 4.8-2.7 3.6 0 6.2 3.5 4.7 7.2C19.5 16.4 12 21 12 21z"/></svg>';
const ICON = {
  close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  warn: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0"><path d="M12 3l9 16H3L12 3zM12 10v4M12 17h.01"/></svg>',
  trophy: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#B4441A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/></svg>',
  today: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9v6M18 9v6M3 11v2M21 11v2M6 12h12"/></svg>',
  history: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2"/></svg>',
  measure: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17l6-6 4 4 8-8M15 7h6v6"/></svg>',
  settings: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'
};

// ---------------- État persistant ----------------
function defaultState() {
  const weights = {}; const prog = {}; // pullV2 : migration traction assistée → tirage poulie haute
  Object.keys(EXERCISES).forEach((id) => { weights[id] = EXERCISES[id].start; prog[id] = { fails: 0, count: 0 }; });
  return {
    v: 1,
    settings: { barKg: 20, trapBarKg: 20, smallestPlate: 1.25, hrMax: 190, bodyKg: 84, age: 28, sheetUrl: '', vibrate: true },
    weights, prog, records: {}, sessions: [], measures: [], queue: [], active: null, pullV2: true
  };
}
let S = load();
function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultState();
    const d = JSON.parse(raw); const base = defaultState();
    const st = { ...base, ...d, settings: { ...base.settings, ...(d.settings || {}) }, weights: { ...base.weights, ...(d.weights || {}) }, prog: { ...base.prog, ...(d.prog || {}) }, records: { ...(d.records || {}) } };
    if (!d.pullV2) {
      // La traction assistée devient le tirage poulie haute : on repart du dernier poids noté, sans ancien record.
      const last = (st.sessions || []).slice().reverse().find((s) => s.results && s.results.pull);
      st.weights.pull = last ? last.results.pull[last.results.pull.length - 1].w : EXERCISES.pull.start;
      delete st.records.pull; st.prog.pull = { fails: 0, count: 0 }; st.pullV2 = true;
    }
    return st;
  } catch (e) { console.error(e); return defaultState(); }
}
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { toast('Stockage plein : exporte une sauvegarde'); } }

// ---------------- Règles d'entraînement ----------------
function plateStep() { return 2 * S.settings.smallestPlate; }
function barFor(ex) { return ex.kind === 'trapbar' ? S.settings.trapBarKg : S.settings.barKg; }
function incFor(exId) {
  const ex = EXERCISES[exId];
  if (ex.kind === 'barbell' || ex.kind === 'trapbar') { const st = plateStep(); return Math.max(st, Math.round(ex.inc / st) * st); }
  return ex.inc;
}
function roundLoad(exId, w) {
  const ex = EXERCISES[exId];
  if (ex.kind === 'barbell' || ex.kind === 'trapbar') { const st = plateStep(); return Math.max(barFor(ex), Math.round(w / st) * st); }
  if (ex.kind === 'assist') return Math.max(0, Math.round(w / ex.inc) * ex.inc);
  return Math.max(ex.inc, Math.round(w / ex.inc) * ex.inc);
}
function platesFor(exId, w) {
  const ex = EXERCISES[exId];
  let side = Math.max(0, (w - barFor(ex)) / 2);
  const avail = [20, 15, 10, 5, 2.5, 1.25, 0.5].filter((p) => p >= S.settings.smallestPlate - 1e-9);
  const list = [];
  avail.forEach((p) => { while (side >= p - 1e-9) { list.push(p); side -= p; } });
  return { list, rest: side, side: Math.max(0, (w - barFor(ex)) / 2) };
}
function weekNumber(t) {
  if (!S.sessions.length) return 1;
  return Math.floor(((t || Date.now()) - S.sessions[0].startedAt) / (7 * dayMs)) + 1;
}
function isDeloadWeek() { const w = weekNumber(); return w > 1 && w % 8 === 0; }
function nextType() { const last = S.sessions[S.sessions.length - 1]; return !last ? 'A' : (last.type === 'A' ? 'B' : 'A'); }
function hoursSinceLast() { const last = S.sessions[S.sessions.length - 1]; return last ? (Date.now() - last.endedAt) / 3600000 : Infinity; }
function rowersLast7d() { return S.sessions.filter((s) => s.rower && Date.now() - s.endedAt < 7 * dayMs).length; }

// Décision de progression pour un exercice à partir de ses séries.
function decide(exId, sets, deload) {
  const ex = EXERCISES[exId];
  if (!sets.length) return { next: S.weights[exId], text: 'pas fait · on garde', kind: 'keep' };
  const w = sets[sets.length - 1].w;
  const dir = ex.kind === 'assist' ? -1 : 1;
  if (deload) return { next: S.weights[exId], text: 'semaine légère · on garde', kind: 'keep' };
  const failed = sets.some((s) => s.feel === 'rate' || s.reps < ex.reps);
  const limite = sets.some((s) => s.feel === 'limite');
  const allEasy = sets.every((s) => s.feel === 'facile');
  const calib = (S.prog[exId] || {}).count < 3;
  const inc = incFor(exId);
  if (failed) {
    const fails = ((S.prog[exId] || {}).fails || 0) + 1;
    if (fails >= 2) {
      const next = roundLoad(exId, ex.kind === 'assist' ? w + inc : w * 0.9);
      return { next, text: '2 ratés de suite : ' + fmt(next) + ' kg', kind: 'down', fails: 0 };
    }
    return { next: w, text: 'on garde ' + fmt(w) + ' kg', kind: 'keep', fails };
  }
  if (limite) return { next: w, text: 'on garde ' + fmt(w) + ' kg', kind: 'keep', fails: 0 };
  const steps = allEasy ? (calib ? 4 : 2) : (calib ? 2 : 1);
  const next = roundLoad(exId, w + dir * steps * inc);
  return { next, text: fmt(w) + ' → ' + fmt(next) + ' kg', kind: 'up', fails: 0 };
}

function loadLabel(exId, w) {
  const ex = EXERCISES[exId];
  if (ex.kind === 'dumbbell') return '2 haltères de ' + fmt(w) + ' kg';
  if (ex.kind === 'assist') return 'Assistance ' + fmt(w) + ' kg';
  if (ex.kind === 'machine') return fmt(w) + ' kg à la machine';
  return fmt(w) + ' kg';
}

// ---------------- Session active ----------------
function buildSession(type) {
  const deload = isDeloadWeek();
  let steps = SESSIONS[type].steps.map((s) => s.slice());
  if (deload) steps = steps.filter(([id, n]) => n < EXERCISES[id].sets || EXERCISES[id].sets === 1);
  const loads = {};
  Object.keys(EXERCISES).forEach((id) => { loads[id] = deload ? roundLoad(id, EXERCISES[id].kind === 'assist' ? S.weights[id] * 1.2 : S.weights[id] * 0.8) : S.weights[id]; });
  return { type, deload, startedAt: Date.now(), step: 0, steps, loads, results: {}, hr: [], screen: 'prep', showTips: true, feel: null, reps: null, restEndAt: 0, restTotal: 0, rower: null, sauna: null };
}
function A() { return S.active; }
function curStep() { const a = A(); return a.steps[Math.min(a.step, a.steps.length - 1)]; }
function firstOccurrence(i) { const a = A(); return a.steps.findIndex((s) => s[0] === a.steps[i][0]) === i; }

// ---------------- Navigation et rendu ----------------
let view = { tab: 'home', measureTab: 'waist', confirmReset: false };
let lastScreenKey = '';

function screenKey() {
  if (A() && !view.browsing) return 'active:' + A().screen + ':' + A().step;
  return 'tab:' + view.tab;
}
function render(force) {
  const key = screenKey();
  const enter = force || key !== lastScreenKey;
  lastScreenKey = key;
  let html;
  if (A() && !view.browsing) {
    const a = A();
    html = ({ prep: viewPrep, feedback: viewFeedback, rest: viewRest, cardio: viewCardio, rower: viewRower, sauna: viewSauna })[a.screen]();
  } else if (view.tab === 'summary') {
    html = viewSummary();
  } else {
    html = ({ home: viewHome, history: viewHistory, measures: viewMeasures, settings: viewSettings })[view.tab]() + viewTabs();
  }
  $app.innerHTML = html.replace('class="screen', 'class="screen' + (enter ? ' enter' : ''));
  if (enter) window.scrollTo(0, 0);
  tick();
}
function rerender() { render(false); }

function viewTabs() {
  const t = (id, label, icon) => '<button data-a="tab" data-v="' + id + '" class="' + (view.tab === id ? 'on' : '') + '">' + icon + label + '</button>';
  return '<nav class="tabs"><div>' + t('home', 'Aujourd’hui', ICON.today) + t('history', 'Historique', ICON.history) + t('measures', 'Mensurations', ICON.measure) + t('settings', 'Réglages', ICON.settings) + '</div></nav>';
}
function hrPill() {
  if (HR.live()) return '<span class="pill-hr" data-hr-pill>' + HEART + '<span data-hr>' + HR.bpm + '</span></span>';
  if (HR.status === 'connecting') return '<span class="pill-hr off" data-hr-pill>Capteur : connexion…</span>';
  if (HR.status === 'lost') return '<button class="pill-hr off" data-a="hrConnect" data-hr-pill style="color:#B91C1C">Reconnecter le capteur</button>';
  return '<button class="pill-hr off" data-a="hrConnect" data-hr-pill>Connecter le capteur</button>';
}

// ---------------- Écran : accueil ----------------
function viewHome() {
  const type = A() ? A().type : nextType();
  const sess = SESSIONS[type];
  const week = weekNumber();
  const deload = isDeloadWeek();
  const h = hoursSinceLast();
  let stations = '';
  sess.stations.forEach((st, i) => {
    const rows = st.ex.map((id, j) => {
      const ex = EXERCISES[id];
      return '<div class="list-item"><span class="badge-n">' + (j + 1) + '</span><span class="grow" style="font-size:15px;font-weight:500">' + ex.name +
        '</span><span class="small muted">' + ex.sets + ' × ' + ex.reps + (ex.perSide ? '/jambe' : '') + ' · ' + loadLabel(id, S.weights[id]).replace('Assistance ', 'assist. ').replace('2 haltères de ', '2×') + '</span></div>';
    }).join('');
    const cardio = !st.ex.length ? '<div class="list-item"><span class="grow" style="font-size:15px;font-weight:500">Tapis 4×4 en pente</span><span class="small muted">' + zoneLow() + '–' + zoneHigh() + ' bpm</span></div><div class="list-item"><span class="grow" style="font-size:15px;font-weight:500">Sauna</span><span class="small muted">15 min</span></div>' : '';
    stations += '<div class="card' + (i === 0 ? ' big' : '') + '" style="animation:fadeUp .5s ' + (0.06 + i * 0.06) + 's ease both"><div class="between"><span class="eyebrow" style="color:' + (st.ex.length ? 'var(--blue)' : '#C2410C') + '">' + st.name + '</span><span class="xs muted">' + st.note + '</span></div>' + rows + cardio + '</div>';
  });
  const lastWaist = S.measures.filter((m) => m.waist).slice(-1)[0];
  const firstWaist = S.measures.find((m) => m.waist);
  const delta = lastWaist && firstWaist && lastWaist !== firstWaist ? (lastWaist.waist - firstWaist.waist) : null;
  const thisWeek = S.sessions.filter((s) => Date.now() - s.endedAt < 7 * dayMs).length;
  return '<div class="screen nav-pad">' +
    '<div class="col"><span class="small muted">' + dateLong(Date.now()) + ' · semaine ' + week + '</span><h1 style="font-size:34px">' + sess.label + '</h1></div>' +
    (deload ? '<div class="alert blue">Semaine légère : une série en moins et des charges réduites, pour récupérer.</div>' : '') +
    (h < 40 && !A() ? '<div class="alert">' + ICON.warn + 'Ta dernière séance date de ' + Math.round(h) + ' h. Laisse au moins un jour de repos.</div>' : '') +
    stations +
    watchCard() +
    '<div class="grid2"><div class="stat"><span class="xs muted">Séances sur 7 jours</span><span class="v">' + thisWeek + '</span></div><div class="stat"><span class="xs muted">Tour de taille</span><span class="v">' + (delta === null ? '–' : (delta > 0 ? '+' : '') + fmt(delta) + ' cm') + '</span></div></div>' +
    '<div class="bottom" style="margin-top:6px"><button class="btn" data-a="start">' + (A() ? 'Reprendre la séance' : 'Démarrer la séance') + '</button></div>' +
    '</div>';
}
function watchCard() {
  const on = HR.live();
  const status = !HR.supported() ? 'Bluetooth indisponible dans ce navigateur' : on ? 'Connectée · FC en direct' : HR.status === 'lost' ? 'Connexion perdue · reconnexion…' : HR.status === 'connecting' ? 'Connexion…' : 'Bouton du CIRQA 3 s (LED jaune), puis Connecter';
  return '<div class="card row"><span class="ping' + (on ? ' on' : '') + '"><i></i></span><div class="col grow" style="gap:2px"><span style="font-size:14px;font-weight:600">' + esc((HR.device && HR.device.name) || S.settings.hrName || 'Garmin CIRQA') + '</span><span class="xs muted" data-watch-status>' + status + '</span></div>' +
    (on ? '<span class="num" style="font-size:18px;color:var(--blue)"><span data-hr>' + HR.bpm + '</span> bpm</span>' : (HR.supported() ? '<button class="btn small ghost" data-a="hrConnect" style="color:var(--blue)">Connecter</button>' : '')) + '</div>' +
    (view.hrHelp && !on ? hrHelp() : '');
}
function hrHelp() {
  return '<div class="card col" style="gap:8px;animation:fadeUp .35s ease both"><span style="font-weight:700">Le capteur n\u2019apparaît pas ?</span>' +
    '<div class="tip"><span class="dot-n">1</span>Garmin Connect → ton CIRQA → Santé et bien-être → Diffuser la fréquence cardiaque : active « Contrôle de l\u2019appareil ».</div>' +
    '<div class="tip" style="animation-delay:.08s"><span class="dot-n">2</span>Maintiens le bouton du CIRQA 3 secondes, jusqu\u2019à ce que la LED clignote en jaune : il diffuse.</div>' +
    '<div class="tip" style="animation-delay:.16s"><span class="dot-n">3</span>Sur le téléphone : Bluetooth et Localisation activés, et Chrome autorisé pour « Appareils à proximité ».</div>' +
    '<div class="row" style="flex-wrap:wrap"><button class="btn small" data-a="hrConnect">Réessayer</button><button class="btn small ghost" data-a="hrConnect" data-v="all">Voir tous les appareils</button></div>' +
    '<span class="xs muted">« Voir tous les appareils » liste tout ce qui est autour : choisis le nom de ton CIRQA.</span></div>';
}
function zoneLow() { return Math.round(S.settings.hrMax * 0.9); }
function zoneHigh() { return Math.round(S.settings.hrMax * 0.95); }

// ---------------- Écran : préparation (technique + charge) ----------------
function viewPrep() {
  const a = A(); const [id, n] = curStep(); const ex = EXERCISES[id]; const w = a.loads[id];
  const total = a.steps.filter((s) => s[0] === id).length;
  const exIndex = SESSIONS[a.type].steps.map((s) => s[0]).filter((v, i, arr) => arr.indexOf(v) === i).indexOf(id) + 1;
  const exCount = SESSIONS[a.type].steps.map((s) => s[0]).filter((v, i, arr) => arr.indexOf(v) === i).length;
  const tips = a.showTips ? ex.tips.map((t, i) => '<div class="tip" style="animation-delay:' + (0.12 + i * 0.1) + 's"><span class="dot-n">' + (i + 1) + '</span>' + t + '</div>').join('') +
    (ex.safety ? '<div class="alert">' + ICON.warn + ex.safety + '</div>' : '') : '<button class="btn link" data-a="showTips" style="align-self:flex-start">Revoir les 3 conseils</button>';
  let loadVis = '';
  if (ex.kind === 'barbell' || ex.kind === 'trapbar') {
    const p = platesFor(id, w);
    const H = { 20: 60, 15: 54, 10: 46, 5: 36, 2.5: 28, 1.25: 22, 0.5: 18 }, W = { 20: 16, 15: 14, 10: 12, 5: 10, 2.5: 8, 1.25: 7, 0.5: 5 };
    const C = { 20: '#2547D0', 15: '#D9531E', 10: '#141414', 5: '#5C5C58', 2.5: '#A7A6A1', 1.25: '#C9C8C3', 0.5: '#E2E1DC' };
    loadVis = '<div class="bar"><div class="sleeve"></div><div class="collar"></div>' + p.list.map((pl, i) => '<div class="plate" style="width:' + W[pl] + 'px;height:' + H[pl] + 'px;background:' + C[pl] + ';animation-delay:' + (i * 0.07) + 's"></div>').join('') + '<div class="end"></div></div>' +
      '<span class="small" style="font-weight:600;color:var(--ink2)">' + (p.side === 0 ? (ex.kind === 'trapbar' ? 'Trap bar seule' : 'Barre seule') + ' (' + fmt(barFor(ex)) + ' kg)' : (ex.kind === 'trapbar' ? 'Trap bar ' : 'Barre ') + fmt(barFor(ex)) + ' kg + ' + fmt(p.side) + ' kg de chaque côté (' + p.list.map(fmt).join(' + ') + ')') + (p.rest > 0.01 ? ' · arrondi' : '') + '</span>';
  } else if (ex.kind === 'machine') {
    loadVis = '<span class="small" style="font-weight:600;color:var(--ink2)">Règle la goupille de la pile sur ' + fmt(w) + ' kg (ou le plus proche).</span>';
  } else if (ex.kind === 'dumbbell') {
    loadVis = '<span class="small" style="font-weight:600;color:var(--ink2)">Un haltère de ' + fmt(w) + ' kg dans chaque main.</span>';
  } else {
    loadVis = '<span class="small" style="font-weight:600;color:var(--ink2)">Contrepoids de la machine. Moins d’assistance = plus dur : c’est ce chiffre qui doit baisser.</span>';
  }
  const label = ex.kind === 'assist' ? 'Assistance' : ex.kind === 'dumbbell' ? 'Par haltère' : ex.kind === 'machine' ? 'Charge de la machine' : 'Charge à mettre';
  return '<div class="screen">' +
    '<div class="between"><button class="iconbtn" data-a="quit" aria-label="Quitter la séance">' + ICON.close + '</button><span class="tag">' + SESSIONS[a.type].stationOf[id] + '</span>' + hrPill() + '</div>' +
    '<div class="progress"><div style="width:' + (a.step / a.steps.length * 100).toFixed(1) + '%"></div></div>' +
    '<div class="between" style="align-items:flex-end"><div class="col" style="gap:2px"><h1 style="font-size:28px">' + ex.name + '</h1><span class="small muted" style="font-size:14px">Série ' + n + ' / ' + total + ' · ' + ex.reps + ' reps' + (ex.perSide ? ' par jambe' : '') + (a.deload ? ' · semaine légère' : '') + '</span></div><span class="xs muted" style="font-weight:600;padding-bottom:3px">Exercice ' + exIndex + ' / ' + exCount + '</span></div>' +
    swapHtml(id, n) +
    '<div class="figure">' + figureSvg(id, 164) + '</div>' + tips +
    '<div class="card big col" style="gap:10px"><div class="between"><button class="step" data-a="load" data-v="-1" aria-label="Moins">−</button><div class="col" style="align-items:center;gap:0"><span class="eyebrow xs muted" style="font-size:11px">' + label + '</span><span class="weight">' + fmt(w) + '<small> kg</small></span></div><button class="step" data-a="load" data-v="1" aria-label="Plus">+</button></div>' + loadVis + '</div>' +
    '<div class="bottom"><button class="btn ghost" style="flex:1;font-size:14px" data-a="video">Voir une vidéo</button><button class="btn" style="flex:2" data-a="setDone">Série faite</button></div>' +
    '</div>';
}

// Choisir un autre exercice si la station est occupée (seulement avant la 1re série de l'exercice).
function swapOptions() {
  const a = A();
  const cur = a.steps[a.step][0];
  return a.steps.slice(a.step).map((s) => s[0]).filter((v, i, arr) => arr.indexOf(v) === i && v !== cur && !(a.results[v] || []).length);
}
function swapHtml(id, n) {
  const a = A();
  if ((a.results[id] || []).length) return '';
  const opts = swapOptions();
  if (!opts.length) return '';
  if (!view.pickEx) return '<button class="btn link" data-a="pickEx" style="align-self:flex-start;margin:-6px 0 -6px">Station occupée ? Changer d\u2019exercice</button>';
  return '<div class="card col" style="gap:8px;animation:fadeUp .3s ease both"><span style="font-weight:700">Faire plutôt :</span>' +
    opts.map((o) => '<button class="btn ghost" style="height:52px;text-align:left;padding:0 16px;display:flex;justify-content:space-between;align-items:center" data-a="swapEx" data-v="' + o + '"><span>' + EXERCISES[o].name + '</span><span class="xs muted">' + (SESSIONS[a.type].stationOf[o] || '') + '</span></button>').join('') +
    '<button class="btn link" data-a="pickEx" style="align-self:flex-start">Annuler</button></div>';
}

// ---------------- Écran : ressenti ----------------
function viewFeedback() {
  const a = A(); const [id, n] = curStep(); const ex = EXERCISES[id]; const w = a.loads[id];
  const reps = a.reps === null ? ex.reps : a.reps;
  const prev = a.results[id] || [];
  const any = !!a.feel;
  const feels = FEELS.map((f) => {
    const on = a.feel === f.id;
    const proj = decide(id, prev.concat([{ w, reps, feel: f.id }]), a.deload);
    const bg = on ? f.c : f.tint, fg = on ? '#fff' : '#141414';
    return '<button class="feel" data-a="feel" data-v="' + f.id + '" aria-pressed="' + on + '" style="background:' + bg + ';border-color:' + (on ? f.c : f.tint) + ';color:' + fg + ';opacity:' + (any && !on ? 0.5 : 1) + ';transform:scale(' + (on ? 1.02 : 1) + ');box-shadow:' + (on ? '0 10px 22px ' + f.c + '55' : 'none') + '">' +
      '<span class="ic" style="background:' + (on ? 'rgba(255,255,255,.22)' : f.c) + '"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + f.icon + '"/></svg></span>' +
      '<span class="col grow" style="gap:2px"><span class="lbl">' + f.label + '</span><span class="hint">' + f.hint + '</span></span>' +
      '<span class="nx"><span>Prochaine fois</span><span style="color:' + (on ? '#fff' : f.dark) + '">' + fmt(proj.next) + ' kg</span></span></button>';
  }).join('');
  const rec = S.records[id];
  const better = ex.kind === 'assist' ? (rec === undefined || w < rec) : (rec === undefined ? false : w > rec);
  const showRecord = better && reps >= ex.reps && (a.feel === 'bien' || a.feel === 'facile') && rec !== undefined;
  const sel = FEELS.find((f) => f.id === a.feel);
  const repsColor = reps < ex.reps ? '#B91C1C' : reps > ex.reps ? '#15803D' : '#141414';
  return '<div class="screen">' +
    '<div class="col"><span class="small muted" style="font-weight:600">' + ex.name + ' · série ' + n + ' · ' + loadLabel(id, w) + '</span><h1>Comment c’était ?</h1></div>' +
    '<div class="card col" style="gap:6px;padding:12px 14px"><div class="between"><span style="font-size:14px;font-weight:600;color:var(--ink2)">Reps faites' + (ex.perSide ? ' (par jambe)' : '') + '</span><div class="row"><button class="step" style="width:44px;height:44px" data-a="reps" data-v="-1" aria-label="Une de moins">−</button><span class="num" style="font-size:28px;min-width:62px;text-align:center;color:' + repsColor + '">' + reps + '<span style="font-size:16px;color:#8E8D88"> / ' + ex.reps + '</span></span><button class="step" style="width:44px;height:44px" data-a="reps" data-v="1" aria-label="Une de plus">+</button></div></div>' +
    (reps !== ex.reps ? '<span class="xs" style="font-weight:600;color:' + repsColor + '">' + (reps < ex.reps ? 'Moins que prévu : choisis plutôt « Raté »' : 'Plus que prévu : la charge peut monter') + '</span>' : '') + '</div>' +
    '<div class="col" style="gap:8px">' + feels + '</div>' +
    '<span class="xs muted">La charge monte seulement si toutes les séries de l’exercice sont réussies.</span>' +
    (showRecord ? recordHtml(id, w, reps, rec) : '') +
    '<div class="bottom"><button class="btn" data-a="validate" style="background:' + (sel ? sel.c : '#A7A6A1') + '" ' + (sel ? '' : 'disabled') + '>' + (sel ? 'Valider · ' + sel.label.toLowerCase() : 'Choisis ton ressenti') + '</button></div>' +
    '</div>';
}
function recordHtml(id, w, reps, rec) {
  const conf = [['#D9531E', -26, -54], ['#2547D0', 34, -60], ['#15803D', 70, -36], ['#F2A65A', 110, -50], ['#141414', -40, -20]]
    .map(([c, dx, dy]) => '<span class="confetti" style="width:7px;height:6px;background:' + c + ';--dx:' + dx + 'px;--dy:' + dy + 'px"></span>').join('');
  return '<div class="record">' + conf + ICON.trophy + '<div class="col" style="gap:2px"><span style="font-size:15px;font-weight:700">Nouveau record</span><span class="small">' + loadLabel(id, w) + ' × ' + reps + ' · avant ' + fmt(rec) + ' kg</span></div></div>';
}

// ---------------- Écran : repos ----------------
const RING = 2 * Math.PI * 100;
function viewRest() {
  const a = A(); const [nid, nn] = curStep(); const nex = EXERCISES[nid];
  const prevId = a.steps[a.step - 1] ? a.steps[a.step - 1][0] : nid;
  let hint = 'Même charge : ne touche à rien.';
  if (prevId !== nid) {
    const pk = EXERCISES[prevId].kind, nk = nex.kind;
    if ((pk === 'barbell') && nk === 'barbell') {
      const diff = (a.loads[nid] - a.loads[prevId]) / 2;
      hint = diff > 0 ? 'Même barre : ajoute ' + fmt(diff) + ' kg de chaque côté.' : diff < 0 ? 'Même barre : enlève ' + fmt(-diff) + ' kg de chaque côté.' : 'Même barre, même charge.';
    } else hint = 'Prépare : ' + loadLabel(nid, a.loads[nid]) + '.';
  }
  return '<div class="screen">' +
    '<div class="between"><button class="iconbtn" data-a="quit" aria-label="Quitter la séance">' + ICON.close + '</button><span class="tag">' + SESSIONS[a.type].stationOf[nid] + '</span>' + hrPill() + '</div>' +
    '<div class="card big col" style="align-items:center;gap:14px;padding:22px 0 20px">' +
    '<div class="ring-wrap"><svg width="230" height="230" viewBox="0 0 230 230" aria-hidden="true"><circle cx="115" cy="115" r="100" fill="none" stroke="#EFEEEA" stroke-width="12"/><circle data-ring cx="115" cy="115" r="100" fill="none" stroke="#2547D0" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + RING.toFixed(1) + '" stroke-dashoffset="0" style="transition:stroke-dashoffset .5s linear, stroke .4s"/></svg>' +
    '<div class="ring-in"><span class="eyebrow xs muted" data-rest-title>Repos</span><span class="timer" data-rest>0:00</span><span class="small muted" data-rest-hr></span></div></div>' +
    '<div class="row"><button class="btn small ghost" data-a="restAdd">+30 s</button><button class="btn small ghost" data-a="restSkip">Passer</button></div></div>' +
    '<div class="card col"><span class="xs muted" style="font-weight:600">Ensuite</span><span style="font-size:16px;font-weight:700">' + nex.name + ' · série ' + nn + ' · ' + loadLabel(nid, a.loads[nid]) + '</span><span class="small" style="color:var(--ink2)">' + hint + '</span></div>' +
    '<div class="bottom"><button class="btn" data-a="ready" data-ready-btn>Je suis prêt</button></div>' +
    '</div>';
}

// ---------------- Écran : choix du cardio ----------------
function viewCardio() {
  const done = rowersLast7d();
  const reco = done < 2;
  return '<div class="screen">' +
    '<div class="col"><span class="small muted" style="font-weight:600">Muscu terminée</span><h1>Tapis 4×4 aujourd’hui ?</h1></div>' +
    '<div class="card col" style="gap:6px"><span style="font-size:15px;font-weight:600">' + (reco ? 'Oui, conseillé.' : 'Pas nécessaire.') + '</span><span class="small" style="color:var(--ink2)">Tu as fait ' + done + ' séance' + (done > 1 ? 's' : '') + ' de 4×4 ces 7 derniers jours. L’objectif est 2 par semaine, pas plus, pour bien récupérer en déficit.</span></div>' +
    '<div class="card col" style="gap:6px"><span class="eyebrow" style="color:#C2410C">Station · tapis de course</span><span class="small" style="color:var(--ink2)">3 min de marche à plat, puis ' + effortsCount() + ' × (4 min en pente à ' + zoneLow() + '–' + zoneHigh() + ' bpm + 3 min de marche à plat). Environ ' + Math.round((180 + effortsCount() * 420 - 180) / 60) + ' min.</span></div>' +
    '<div class="tip"><span class="dot-n">1</span>Effort en pente : 10 à 12 %, marche rapide (5,5-7 km/h)</div>' +
    '<div class="tip" style="animation-delay:.08s"><span class="dot-n">2</span>Ne te tiens pas aux poignées : bras libres</div>' +
    '<div class="tip" style="animation-delay:.16s"><span class="dot-n">3</span>Trottine seulement si la pente ne suffit pas à atteindre ta zone</div>' +
    watchCard() + (HR.live() ? '' : '<span class="xs muted">Mets le CIRQA au biceps, lance la diffusion (bouton 3 s) et connecte-le avant de commencer. Sans elle, le 4×4 marche quand même.</span>') +
    '<div class="bottom" style="flex-direction:column"><button class="btn" data-a="rowerStart" style="' + (reco ? '' : 'background:var(--card);color:var(--ink);border:1px solid #E2E1DC;box-shadow:none') + '">Lancer le tapis</button><button class="btn ghost" data-a="rowerSkip" style="' + (reco ? '' : 'background:var(--ink);color:#fff;border:none') + '">Pas aujourd’hui</button></div>' +
    '</div>';
}
function effortsCount() { return weekNumber() <= 2 ? 3 : 4; }

// ---------------- Écran : tapis de course (4×4 en pente) ----------------
function rowerPhases() {
  const ph = [{ type: 'warm', dur: 180, label: 'Échauffement à plat' }];
  const n = effortsCount();
  for (let i = 1; i <= n; i++) {
    ph.push({ type: 'effort', dur: 240, label: 'Effort en pente ' + i + ' / ' + n, n: i });
    if (i < n) ph.push({ type: 'rec', dur: 180, label: 'Récupération à plat' });
  }
  ph.push({ type: 'cool', dur: 120, label: 'Retour au calme' });
  return ph;
}
function viewRower() {
  const r = A().rower; const ph = r.phases[r.i];
  const segs = r.phases.map((p, i) => '<div style="flex:' + p.dur + ';background:' + (i < r.i ? '#141414' : p.type === 'effort' ? '#F6DCCB' : 'var(--line)') + '"><div data-seg="' + i + '" style="width:' + (i < r.i ? 0 : 0) + '%"></div></div>').join('');
  const isEffort = ph.type === 'effort';
  return '<div class="screen">' +
    '<div class="between"><span class="tag orange">Station · tapis</span><span class="small" style="font-weight:700;color:var(--ink2)">' + ph.label + '</span></div>' +
    '<div class="segs">' + segs + '</div>' +
    '<div class="col" style="align-items:center;gap:2px;padding-top:4px"><span class="eyebrow" style="color:' + (isEffort ? '#C2410C' : 'var(--blue)') + ';font-size:13px">' + (isEffort ? 'Effort' : ph.type === 'warm' ? 'Échauffement' : ph.type === 'cool' ? 'Calme' : 'Récupération') + '</span><span class="timer xl" data-row-timer>0:00</span><span class="small muted" data-row-next></span></div>' +
    '<div class="card big col" style="gap:14px;padding:20px">' +
    '<div class="between"><div class="row" style="gap:10px;color:var(--orange)">' + HEART.replace('width="14" height="14"', 'width="26" height="26"') + '<span class="num" style="font-size:50px;line-height:1;color:var(--ink)" data-hr>' + (HR.live() ? HR.bpm : '–') + '</span><span class="small muted" style="align-self:flex-end;padding-bottom:6px">bpm</span></div><span class="small" style="font-weight:600;color:var(--ink2)" data-hr-pct></span></div>' +
    '<div class="zonebar"><div class="target" style="left:' + zonePct(zoneLow()) + '%;width:' + (zonePct(zoneHigh()) - zonePct(zoneLow())).toFixed(1) + '%"></div><div class="marker" data-marker style="left:0%"></div></div>' +
    '<div class="between xs muted"><span>' + ZMIN + '</span><span style="font-weight:600;color:var(--orange-d)">Cible ' + zoneLow() + '–' + zoneHigh() + '</span><span>' + zoneMax() + '</span></div>' +
    '<div class="zonetext" data-zone-text></div>' +
    '<button class="btn small ghost" data-a="hrConnect" data-hr-reco style="display:none;color:var(--blue);align-self:flex-start">Reconnecter le capteur</button></div>' +
    '<div class="bottom"><button class="btn ghost" style="flex:1" data-a="rowerPause">' + (r.paused ? 'Reprendre' : 'Pause') + '</button><button class="btn ghost" style="flex:1" data-a="rowerNext">Phase suivante</button><button class="btn" style="flex:1" data-a="rowerEnd">Terminer</button></div>' +
    '</div>';
}
const ZMIN = 110;
function zoneMax() { return S.settings.hrMax + 5; }
function zonePct(b) { return Math.min(100, Math.max(0, (b - ZMIN) / (zoneMax() - ZMIN) * 100)); }

// ---------------- Écran : sauna ----------------
function viewSauna() {
  const s = A().sauna;
  return '<div class="screen">' +
    '<div class="col"><span class="small muted" style="font-weight:600">Pour finir</span><h1>Sauna</h1></div>' +
    '<div class="card big col" style="align-items:center;gap:8px;padding:28px 16px"><span class="timer xl" data-sauna>' + mmss(s && s.endAt ? (s.endAt - Date.now()) / 1000 : 900) + '</span><span class="small muted">10 à 15 minutes, toujours après la salle</span></div>' +
    '<div class="tip"><span class="dot-n">1</span>Bois environ 0,5 L d’eau en sortant</div>' +
    '<div class="tip" style="animation-delay:.1s"><span class="dot-n">2</span>Étourdi après le 4×4 ? Attends 10 min avant d’entrer</div>' +
    '<div class="tip" style="animation-delay:.2s"><span class="dot-n">3</span>Sors dès que tu ne te sens pas bien</div>' +
    '<div class="bottom" style="flex-direction:column">' + (s && s.endAt ? '' : '<button class="btn" data-a="saunaStart">Lancer 15 min</button>') + '<button class="btn ghost" data-a="finish">' + (s && s.endAt ? 'Terminer la séance' : 'Pas de sauna · terminer') + '</button></div>' +
    '</div>';
}

// ---------------- Écran : bilan ----------------
function viewSummary() {
  const s = S.sessions[S.sessions.length - 1];
  if (!s) { view.tab = 'home'; return viewHome(); }
  const z = s.hrStats;
  const zonesHtml = z ? '<div class="card col" style="gap:10px;animation:fadeUp .45s .3s ease both"><span style="font-size:14px;font-weight:600">Temps par zone</span><div class="zones">' +
    [['#DCDBD6', z.zones[0]], ['#A9BBF3', z.zones[1]], ['#2547D0', z.zones[2]], ['#D9531E', z.zones[3]]].map(([c, v]) => '<div style="flex:' + Math.max(0.0001, v) + ';background:' + c + '"></div>').join('') + '</div>' +
    '<div class="legend"><span><i style="background:#DCDBD6"></i>Léger · ' + Math.round(z.zones[0] / 60) + ' min</span><span><i style="background:#A9BBF3"></i>Modéré · ' + Math.round(z.zones[1] / 60) + ' min</span><span><i style="background:#2547D0"></i>Élevé · ' + Math.round(z.zones[2] / 60) + ' min</span><span><i style="background:#D9531E"></i>Cible · ' + Math.round(z.zones[3] / 60) + ' min</span></div></div>' : '';
  const dec = s.decisions.map((d) => '<div class="line-row"><span>' + EXERCISES[d.ex].name + '</span><span style="font-weight:700;color:' + (d.kind === 'up' ? 'var(--blue)' : d.kind === 'down' ? '#B91C1C' : 'var(--ink2)') + '">' + d.text + '</span></div>').join('');
  const stats = [
    ['Durée', Math.round(s.durationMin) + ' min'],
    ['FC moyenne', z ? z.avg + ' bpm' : '–'],
    ['FC max', z ? z.max + ' bpm' : '–'],
    [s.rower ? 'En zone cible (4×4)' : 'Calories (estim.)', s.rower ? mmss(s.rower.inZone) + ' / ' + mmss(s.rower.effortSec) : (z ? '≈ ' + z.kcal + ' kcal' : '–')]
  ].map(([k, v], i) => '<div class="stat" style="animation-delay:' + (0.05 + i * 0.07) + 's"><span class="xs muted">' + k + '</span><span class="v">' + v + '</span></div>').join('');
  return '<div class="screen">' +
    '<div class="col"><span class="small muted" style="font-weight:600">' + dateLong(s.startedAt) + (z && s.rower ? ' · ≈ ' + z.kcal + ' kcal' : '') + '</span><h1>' + SESSIONS[s.type].label + ' terminée</h1></div>' +
    '<div class="grid2">' + stats + '</div>' + zonesHtml +
    (s.newRecords && s.newRecords.length ? '<div class="record">' + ICON.trophy + '<span style="font-size:14px;font-weight:700">' + s.newRecords.length + ' record' + (s.newRecords.length > 1 ? 's' : '') + ' : ' + s.newRecords.map((r) => EXERCISES[r].name.toLowerCase()).join(', ') + '</span></div>' : '') +
    '<div class="card" style="padding:6px 16px;animation:fadeUp .45s .4s ease both"><div style="padding:10px 0 4px;font-size:14px;font-weight:600">Prochaine séance ' + s.type + '</div>' + dec + '</div>' +
    '<span class="xs muted">' + (S.settings.sheetUrl ? 'Envoyé dans ton Google Sheet.' : 'Astuce : relie ton Google Sheet dans Réglages pour sauvegarder automatiquement.') + '</span>' +
    '<div class="bottom"><button class="btn" data-a="tab" data-v="home">Retour à l’accueil</button></div>' +
    '</div>';
}

// ---------------- Écran : historique ----------------
function viewHistory() {
  const current = Object.keys(EXERCISES).map((id) => '<div class="line-row"><span>' + EXERCISES[id].name + '</span><span style="font-weight:700">' + loadLabel(id, S.weights[id]) + (S.records[id] !== undefined ? '<span class="xs muted" style="font-weight:500"> · record ' + fmt(S.records[id]) + '</span>' : '') + '</span></div>').join('');
  const list = S.sessions.slice().reverse().map((s, i) => {
    const ex = Object.keys(s.results).map((id) => { const r = s.results[id]; return EXERCISES[id].name.split(' ')[0] + ' ' + fmt(r[r.length - 1].w); }).join(' · ');
    return '<div class="card col" style="gap:4px;animation:fadeUp .4s ' + Math.min(i, 8) * 0.04 + 's ease both"><div class="between"><span style="font-weight:700">' + SESSIONS[s.type].label + '</span><span class="xs muted">' + dateLong(s.startedAt) + '</span></div><span class="small" style="color:var(--ink2)">' + ex + '</span><span class="xs muted">' + Math.round(s.durationMin) + ' min' + (s.hrStats ? ' · FC moy. ' + s.hrStats.avg + ' · ≈ ' + s.hrStats.kcal + ' kcal' : '') + (s.rower ? ' · 4×4 ' + mmss(s.rower.inZone) + ' en zone' : '') + '</span></div>';
  }).join('');
  return '<div class="screen nav-pad"><h1>Historique</h1>' +
    '<div class="card" style="padding:6px 16px"><div style="padding:10px 0 4px;font-size:14px;font-weight:600">Charges actuelles</div>' + current + '</div>' +
    (list || '<div class="card small muted">Aucune séance pour l’instant. Ta première apparaîtra ici.</div>') + '</div>';
}

// ---------------- Écran : mensurations ----------------
const MFIELDS = [['waist', 'Tour de taille (cm)'], ['weight', 'Poids (kg)'], ['thigh', 'Tour de cuisse (cm)'], ['hips', 'Tour de hanches (cm)']];
function viewMeasures() {
  const last = S.measures[S.measures.length - 1] || {};
  const inputs = MFIELDS.map(([k, l]) => '<label class="field">' + l + '<input inputmode="decimal" data-m="' + k + '" placeholder="' + (last[k] ? fmt(last[k]) : (k === 'thigh' || k === 'hips' ? 'optionnel' : '')) + '"></label>').join('');
  const tabs = MFIELDS.map(([k, l]) => '<button class="chip' + (view.measureTab === k ? ' on' : '') + '" data-a="mtab" data-v="' + k + '">' + ({ waist: 'Taille', weight: 'Poids', thigh: 'Cuisse', hips: 'Hanches' })[k] + '</button>').join('');
  const pts = S.measures.filter((m) => m[view.measureTab]).map((m) => [m.date, m[view.measureTab]]);
  const unit = view.measureTab === 'weight' ? 'kg' : 'cm';
  let chart = '<div class="small muted" style="padding:20px 0">Il faut au moins 2 mesures pour voir une courbe.</div>';
  if (pts.length >= 2) {
    const W = 320, H = 150, P = 18;
    const ys = pts.map((p) => p[1]); const min = Math.min(...ys), max = Math.max(...ys); const span = Math.max(0.5, max - min);
    const x = (i) => P + i * (W - 2 * P) / (pts.length - 1);
    const y = (v) => 20 + (max - v) / span * (H - 50);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p[1]).toFixed(1)).join(' ');
    const color = view.measureTab === 'weight' ? '#D9531E' : '#2547D0';
    const lx = x(pts.length - 1), ly = y(pts[pts.length - 1][1]);
    chart = '<svg class="chart" width="100%" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Évolution ' + esc(view.measureTab) + '">' +
      '<line x1="' + P + '" y1="' + (H - 22) + '" x2="' + (W - P) + '" y2="' + (H - 22) + '" stroke="#EFEEEA"/>' +
      '<path class="l" d="' + d + '" fill="none" stroke="' + color + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      pts.map((p, i) => '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(p[1]).toFixed(1) + '" r="' + (i === pts.length - 1 ? 5.5 : 3.5) + '" fill="' + (i === pts.length - 1 ? '#fff' : color) + '" stroke="' + color + '" stroke-width="' + (i === pts.length - 1 ? 3 : 0) + '"/>').join('') +
      '<text x="' + Math.min(lx, W - P) + '" y="' + Math.max(12, ly - 16) + '" font-size="12" font-weight="700" text-anchor="end" fill="#141414">' + fmt(pts[pts.length - 1][1]) + ' ' + unit + '</text>' +
      '<text x="' + P + '" y="' + (H - 6) + '" font-size="11" fill="#5C5C58">' + dateShort(pts[0][0]) + '</text><text x="' + (W - P) + '" y="' + (H - 6) + '" font-size="11" fill="#5C5C58" text-anchor="end">' + dateShort(pts[pts.length - 1][0]) + '</text></svg>';
  }
  const delta = pts.length >= 2 ? pts[pts.length - 1][1] - pts[0][1] : null;
  const rows = S.measures.slice().reverse().slice(0, 12).map((m) => '<div class="line-row"><span>' + dateShort(m.date) + '</span><span class="small">' + MFIELDS.filter(([k]) => m[k]).map(([k]) => fmt(m[k]) + (k === 'weight' ? ' kg' : ' cm')).join(' · ') + '</span></div>').join('');
  return '<div class="screen nav-pad"><div class="col"><span class="small muted">Une fois par semaine, même jour, à jeun</span><h1>Mensurations</h1></div>' +
    '<div class="card col" style="gap:12px"><div class="grid2">' + inputs + '</div><button class="btn" style="height:48px;font-size:15px" data-a="saveMeasure">Enregistrer</button></div>' +
    '<div class="card col" style="gap:10px"><div class="between"><div class="chips">' + tabs + '</div></div>' +
    (delta !== null ? '<span class="num" style="font-size:16px;color:var(--blue)">' + (delta > 0 ? '+' : '') + fmt(delta) + ' ' + unit + ' depuis le début</span>' : '') + chart + '</div>' +
    (rows ? '<div class="card" style="padding:6px 16px">' + rows + '</div>' : '') + '</div>';
}

// ---------------- Écran : réglages ----------------
function viewSettings() {
  const st = S.settings;
  const num = (k, l, step) => '<label class="field">' + l + '<input inputmode="decimal" data-s="' + k + '" value="' + fmt(st[k]) + '"' + (step ? ' step="' + step + '"' : '') + '></label>';
  const weights = Object.keys(EXERCISES).map((id) => '<label class="field">' + EXERCISES[id].name + (EXERCISES[id].kind === 'assist' ? ' (assistance)' : EXERCISES[id].kind === 'dumbbell' ? ' (par haltère)' : '') + '<input inputmode="decimal" data-w="' + id + '" value="' + fmt(S.weights[id]) + '"></label>').join('');
  return '<div class="screen nav-pad"><h1>Réglages</h1>' + harmonyPlanning() +
    '<div class="card col" style="gap:12px"><span style="font-weight:700">Matériel de ta salle</span><div class="grid2">' + num('barKg', 'Barre (kg)') + num('trapBarKg', 'Trap bar (kg)') +
    '<label class="field">Plus petit disque<select data-s="smallestPlate">' + [0.5, 1.25, 2.5].map((p) => '<option value="' + p + '"' + (st.smallestPlate === p ? ' selected' : '') + '>' + fmt(p) + ' kg</option>').join('') + '</select></label></div>' +
    '<span class="xs muted">Sans disques de 1,25 kg, la plus petite hausse sera de 5 kg. Les petits disques de 0,5 kg permettent +1 kg au militaire.</span></div>' +
    '<div class="card col" style="gap:12px"><span style="font-weight:700">Toi</span><div class="grid2">' + num('hrMax', 'FC max (bpm)') + num('bodyKg', 'Poids par défaut (kg)') + num('age', 'Âge') + '</div><span class="xs muted">Zone cible du 4×4 : ' + zoneLow() + '–' + zoneHigh() + ' bpm (90–95 % de ta FC max). Si tu dépasses souvent ' + st.hrMax + ' au tapis, mets ta vraie valeur.</span></div>' +
    '<div class="card col" style="gap:10px"><span style="font-weight:700">Capteur cardio</span>' + (HR.supported() ? '<span class="small muted">Maintiens le bouton du CIRQA 3 s (LED jaune) pour lancer la diffusion, puis appuie sur Connecter et choisis-le dans la liste. Arrête la diffusion après la séance : elle vide la batterie.</span><div class="row"><button class="btn small" data-a="hrConnect">' + (HR.live() ? 'Connectée : ' + HR.bpm + ' bpm' : 'Connecter / tester') + '</button>' + (HR.status !== 'off' ? '<button class="btn small ghost" data-a="hrOff">Déconnecter</button>' : '') + '</div>' + (view.hrHelp && !HR.live() ? hrHelp() : '') : '<span class="small muted">Ce navigateur ne gère pas le Bluetooth. Ouvre l’app dans Chrome sur Android.</span>') +
    '<label class="row small" style="font-weight:600"><input type="checkbox" data-s="vibrate"' + (st.vibrate ? ' checked' : '') + ' style="width:22px;height:22px"> Vibrer à la fin des repos et des phases</label></div>' +
    '<div class="card col" style="gap:12px"><span style="font-weight:700">Charges actuelles</span><span class="xs muted">Corrige ici si une charge ne te convient pas.</span><div class="grid2">' + weights + '</div></div>' +
    '<div class="card col" style="gap:10px"><span style="font-weight:700">Google Sheet</span><span class="small muted">Colle l’adresse du script (voir le guide). Chaque séance et mensuration y est copiée.</span><label class="field">Adresse du script<input data-s="sheetUrl" value="' + esc(st.sheetUrl) + '" placeholder="https://script.google.com/macros/s/…/exec" inputmode="url"></label><div class="row"><button class="btn small" data-a="sheetTest">Envoyer un test</button>' + (S.queue.length ? '<span class="xs muted">' + S.queue.length + ' en attente</span>' : '') + '</div></div>' +
    '<div class="card col" style="gap:10px"><span style="font-weight:700">Sauvegarde</span><div class="row" style="flex-wrap:wrap"><button class="btn small" data-a="export">Exporter</button><label class="btn small ghost" style="display:inline-flex;align-items:center;cursor:pointer">Importer<input type="file" accept="application/json" data-import hidden></label></div>' +
    '<button class="btn small ghost" style="color:#B91C1C;align-self:flex-start" data-a="reset">' + (view.confirmReset ? 'Appuie encore pour tout effacer' : 'Tout effacer') + '</button></div>' +
    '</div>';
}

// Planning des cours collectifs Harmony : types en lignes, jours en colonnes (défilement horizontal).
function harmonyPlanning() {
  const head = '<tr><th class="sticky">Type</th>' + HARMONY_DAYS.map((d) => '<th>' + d + '</th>').join('') + '</tr>';
  const body = HARMONY_TYPES.map((type) => '<tr><th class="sticky">' + esc(type) + '</th>' + HARMONY_DAYS.map((day) => {
    const items = HARMONY_CLASSES.filter((c) => c[0] === day && c[5] === type)
      .map((c) => '<div class="hp-item"><span class="num">' + c[1] + '</span> ' + esc(c[2]) + ' <span class="muted">(' + c[3] + '’)</span><br><span class="xs muted">' + esc(c[4]) + '</span></div>').join('');
    return '<td>' + (items || '<span class="xs muted">–</span>') + '</td>';
  }).join('') + '</tr>').join('');
  return '<div class="card col" style="gap:10px"><span style="font-weight:700">Cours collectifs Harmony</span>' +
    '<span class="xs muted">Yoga et mobility stretching dans les clubs de Genève. Fais glisser le tableau pour voir toute la semaine.</span>' +
    '<div class="hp-wrap"><table class="hp">' + head + body + '</table></div>' +
    '<span class="xs muted">D’après les plannings des clubs (août–nov. 2026). Vérifie en réception pendant les fêtes.</span></div>';
}

// ---------------- Boucle de mise à jour (timers, FC) ----------------
let restBuzzed = false;
function tick() {
  const a = A();
  const now = Date.now();
  document.querySelectorAll('[data-hr]').forEach((el) => { el.textContent = HR.live() ? HR.bpm : '–'; });
  if (a && HR.live() && (!a.hr.length || now - a.hr[a.hr.length - 1][0] >= 2000)) a.hr.push([now, HR.bpm]);
  if (!a || view.browsing) return;
  if (a.screen === 'rest') {
    const left = (a.restEndAt - now) / 1000;
    const el = document.querySelector('[data-rest]');
    if (el) {
      el.textContent = mmss(left);
      const ring = document.querySelector('[data-ring]');
      const frac = a.restTotal ? Math.max(0, left) / a.restTotal : 0;
      ring.setAttribute('stroke-dashoffset', (RING * (1 - frac)).toFixed(1));
      const done = left <= 0;
      ring.setAttribute('stroke', done ? '#D9531E' : '#2547D0');
      document.querySelector('[data-rest-title]').textContent = done ? 'C’est reparti' : 'Repos';
      document.querySelector('[data-rest-hr]').textContent = HR.live() ? 'FC ' + HR.bpm + ' bpm' : '';
      const btn = document.querySelector('[data-ready-btn]');
      if (btn) btn.style.background = done ? '#D9531E' : '';
      if (done && !restBuzzed) { restBuzzed = true; buzz([250, 120, 250]); }
    }
  }
  if (a.screen === 'rower' && a.rower) rowerTick(now);
  if (a.screen === 'sauna' && a.sauna && a.sauna.endAt) {
    const el = document.querySelector('[data-sauna]');
    const left = (a.sauna.endAt - now) / 1000;
    if (el) el.textContent = mmss(left);
    if (left <= 0 && !a.sauna.buzzed) { a.sauna.buzzed = true; buzz([400, 150, 400]); save(); }
  }
}
function rowerTick(now) {
  const r = A().rower;
  if (r.paused) return;
  let ph = r.phases[r.i];
  let elapsed = (now - r.phaseStart) / 1000;
  if (elapsed >= ph.dur) {
    if (r.i < r.phases.length - 1) {
      r.i++; r.phaseStart = now; buzz(r.phases[r.i].type === 'effort' ? [500] : [200, 100, 200]); save(); rerender(); return;
    }
    elapsed = ph.dur;
  }
  if (ph.type === 'effort' && HR.live()) {
    const dt = r.lastTick ? Math.min(3, (now - r.lastTick) / 1000) : 0;
    r.effortSec += dt;
    if (HR.bpm >= zoneLow() && HR.bpm <= zoneHigh() + 3) r.inZone += dt;
  } else if (ph.type === 'effort') {
    r.effortSec += r.lastTick ? Math.min(3, (now - r.lastTick) / 1000) : 0;
  }
  r.lastTick = now;
  const t = document.querySelector('[data-row-timer]'); if (t) t.textContent = mmss(ph.dur - elapsed);
  // Compte à rebours : 3 petites vibrations avant chaque effort.
  const leftS = Math.ceil(ph.dur - elapsed);
  if (r.phases[r.i + 1] && r.phases[r.i + 1].type === 'effort' && leftS <= 3 && leftS >= 1 && r.cd !== r.i + ':' + leftS) { r.cd = r.i + ':' + leftS; buzz([90]); }
  const nxt = r.phases[r.i + 1];
  const ne = document.querySelector('[data-row-next]'); if (ne) ne.textContent = nxt ? 'puis ' + nxt.label.toLowerCase() + ' (' + mmss(nxt.dur) + ')' : 'dernière phase';
  const seg = document.querySelector('[data-seg="' + r.i + '"]'); if (seg) seg.style.width = (elapsed / ph.dur * 100).toFixed(1) + '%';
  const m = document.querySelector('[data-marker]'); const zt = document.querySelector('[data-zone-text]'); const pct = document.querySelector('[data-hr-pct]');
  const reco = document.querySelector('[data-hr-reco]'); if (reco) reco.style.display = HR.live() || !HR.supported() ? 'none' : 'inline-flex';
  if (HR.live()) {
    if (m) m.style.left = zonePct(HR.bpm).toFixed(1) + '%';
    if (pct) pct.textContent = Math.round(HR.bpm / S.settings.hrMax * 100) + ' % FC max';
    let txt = 'Dans la zone · garde ce rythme', bg = '#FFF1E6', fg = '#9A3A12';
    if (ph.type === 'warm') { txt = 'Échauffement : marche à plat, environ 5 km/h'; bg = '#EEF1FC'; fg = '#1A3399'; }
    else if (ph.type !== 'effort') { txt = 'Reviens à plat, marche lente'; bg = '#EEF1FC'; fg = '#1A3399'; }
    else if (HR.bpm < zoneLow()) { txt = 'Monte la pente ou accélère un peu'; bg = '#EEF1FC'; fg = '#1A3399'; }
    else if (HR.bpm > zoneHigh()) { txt = 'Baisse un peu la pente ou la vitesse'; bg = '#141414'; fg = '#FFFFFF'; }
    if (zt) { zt.textContent = txt; zt.style.background = bg; zt.style.color = fg; }
  } else if (zt) {
    zt.textContent = ph.type === 'effort' ? 'Pente 10-12 % : tu dois pouvoir dire 2-3 mots, pas une phrase' : ph.type === 'warm' ? 'Échauffement : marche à plat, environ 5 km/h' : 'Reviens à plat, marche lente';
    zt.style.background = '#F1F0EC'; zt.style.color = '#3A3A37';
    if (pct) pct.textContent = '';
  }
}
setInterval(tick, 500);
// Re-rendu seulement quand l'état de connexion change (pas à chaque battement, pour ne pas relancer les animations).
let hrShape = '';
HR.onChange(() => {
  const shape = HR.status + ':' + HR.live();
  if (shape !== hrShape) { hrShape = shape; if (!(A() && A().screen === 'rower')) rerender(); }
  tick();
});

// ---------------- Actions ----------------
function buzz(p) { if (S.settings.vibrate && navigator.vibrate) navigator.vibrate(p); }
let toastTimer;
function toast(msg) {
  document.querySelectorAll('.toast').forEach((t) => t.remove());
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg; document.body.appendChild(el);
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.remove(), 2600);
}
let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); }
    if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (e) { /* refusé : pas grave */ }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    if (A()) keepAwake(true);
    if (HR.device && HR.status !== 'on') HR.reconnect(); else if (!HR.device) HR.restore(S.settings.hrName);
    flushQueue(); tick();
  }
});

function startRest(seconds) {
  const a = A(); a.screen = 'rest'; a.restTotal = seconds; a.restEndAt = Date.now() + seconds * 1000; restBuzzed = false;
}

const actions = {
  tab(v) { view.tab = v; view.browsing = false; view.confirmReset = false; render(true); },
  start() {
    if (!A()) { S.active = buildSession(nextType()); save(); }
    view.browsing = false; keepAwake(true); render(true);
  },
  quit() {
    const a = A();
    const doneSets = Object.values(a.results).reduce((n, r) => n + r.length, 0);
    if (!confirm(doneSets ? 'Arrêter la séance ? Les ' + doneSets + ' séries faites seront enregistrées.' : 'Abandonner cette séance ?')) return;
    if (doneSets) actions.finish(); else { S.active = null; save(); keepAwake(false); view.tab = 'home'; render(true); }
  },
  showTips() { A().showTips = true; save(); rerender(); },
  pickEx() { view.pickEx = !view.pickEx; rerender(); },
  swapEx(v) {
    const a = A();
    const done = a.steps.slice(0, a.step), rest = a.steps.slice(a.step);
    a.steps = done.concat(rest.filter((s) => s[0] === v), rest.filter((s) => s[0] !== v));
    a.showTips = true; view.pickEx = false; save(); render(true);
    toast(EXERCISES[v].name + ' en premier, l\u2019autre viendra après');
  },
  load(v) {
    const a = A(); const [id] = curStep(); const ex = EXERCISES[id];
    const st = ex.kind === 'barbell' || ex.kind === 'trapbar' ? plateStep() : ex.inc;
    a.loads[id] = roundLoad(id, a.loads[id] + Number(v) * st); save(); rerender();
  },
  video() {
    const [id] = curStep();
    window.open('https://www.youtube.com/results?search_query=' + encodeURIComponent(EXERCISES[id].name + ' technique'), '_blank', 'noopener');
  },
  setDone() { view.pickEx = false; const a = A(); a.screen = 'feedback'; a.feel = null; a.reps = null; save(); render(true); },
  reps(v) { const a = A(); const [id] = curStep(); const cur = a.reps === null ? EXERCISES[id].reps : a.reps; a.reps = Math.max(0, cur + Number(v)); if (a.reps < EXERCISES[id].reps && !a.feel) a.feel = 'rate'; save(); rerender(); },
  feel(v) { A().feel = v; save(); rerender(); },
  validate() {
    const a = A(); if (!a.feel) return;
    const [id] = curStep(); const ex = EXERCISES[id];
    const reps = a.reps === null ? ex.reps : a.reps;
    (a.results[id] = a.results[id] || []).push({ w: a.loads[id], reps, feel: a.feel, at: Date.now() });
    a.feel = null; a.reps = null;
    if (a.step >= a.steps.length - 1) { a.step = a.steps.length; a.screen = 'cardio'; save(); render(true); return; }
    a.step++;
    const [nid] = a.steps[a.step];
    // Repos de l'exercice qu'on vient de faire.
    startRest(ex.rest);
    a.showTips = firstOccurrence(a.step);
    save(); render(true);
  },
  restAdd() { const a = A(); a.restEndAt = Math.max(a.restEndAt, Date.now()) + 30000; a.restTotal += 30; restBuzzed = false; save(); tick(); },
  restSkip() { A().restEndAt = Date.now(); save(); tick(); },
  ready() { const a = A(); a.screen = 'prep'; save(); render(true); },
  rowerStart() { const a = A(); a.rower = { phases: rowerPhases(), i: 0, phaseStart: Date.now(), paused: false, inZone: 0, effortSec: 0 }; a.screen = 'rower'; buzz([200]); save(); render(true); },
  rowerSkip() { const a = A(); a.screen = 'sauna'; a.sauna = {}; save(); render(true); },
  rowerPause() {
    const r = A().rower;
    if (r.paused) { r.phaseStart += Date.now() - r.pausedAt; r.paused = false; r.lastTick = 0; } else { r.paused = true; r.pausedAt = Date.now(); }
    save(); rerender();
  },
  rowerNext() { const r = A().rower; if (r.i < r.phases.length - 1) { r.i++; r.phaseStart = Date.now(); r.paused = false; buzz([200]); save(); rerender(); } else actions.rowerEnd(); },
  rowerEnd() { const a = A(); a.rower.done = true; a.screen = 'sauna'; a.sauna = {}; save(); render(true); },
  saunaStart() { A().sauna = { endAt: Date.now() + 15 * 60000 }; save(); rerender(); },
  finish() {
    const a = A(); const end = Date.now();
    const decisions = []; const newRecords = [];
    Object.keys(a.results).forEach((id) => {
      const sets = a.results[id]; const ex = EXERCISES[id];
      const d = decide(id, sets, a.deload);
      decisions.push({ ex: id, ...d });
      if (!a.deload) { S.weights[id] = d.next; S.prog[id] = { fails: d.fails !== undefined ? d.fails : (S.prog[id] || {}).fails || 0, count: ((S.prog[id] || {}).count || 0) + 1 }; }
      const good = sets.filter((s) => s.reps >= ex.reps && s.feel !== 'rate').map((s) => s.w);
      if (good.length) {
        const best = ex.kind === 'assist' ? Math.min(...good) : Math.max(...good);
        const rec = S.records[id];
        if (rec === undefined || (ex.kind === 'assist' ? best < rec : best > rec)) { if (rec !== undefined) newRecords.push(id); S.records[id] = best; }
      }
    });
    const session = {
      id: a.startedAt, type: a.type, deload: a.deload, startedAt: a.startedAt, endedAt: end, durationMin: (end - a.startedAt) / 60000,
      results: a.results, decisions, newRecords, hrStats: hrStats(a.hr),
      rower: a.rower ? { inZone: Math.round(a.rower.inZone), effortSec: Math.round(a.rower.effortSec), efforts: a.rower.phases.filter((p) => p.type === 'effort').length } : null,
      sauna: !!(a.sauna && a.sauna.endAt)
    };
    S.sessions.push(session); S.active = null;
    enqueue(sessionRows(session));
    save(); keepAwake(false); flushQueue();
    view.tab = 'summary'; view.browsing = false; render(true);
  },
  mtab(v) { view.measureTab = v; rerender(); },
  saveMeasure() {
    const m = { date: Date.now() }; let any = false;
    document.querySelectorAll('[data-m]').forEach((el) => { const n = parseNum(el.value); if (n !== null) { m[el.dataset.m] = n; any = true; } });
    if (!any) { toast('Entre au moins une valeur'); return; }
    S.measures.push(m); if (m.weight) S.settings.bodyKg = m.weight;
    enqueue([{ sheet: 'Mensurations', row: [new Date(m.date).toISOString().slice(0, 10), m.waist || '', m.weight || '', m.thigh || '', m.hips || ''] }]);
    save(); flushQueue(); toast('Mensurations enregistrées'); rerender();
  },
  async hrConnect(v) {
    try { await HR.connect(v === 'all'); view.hrHelp = false; if (HR.device && HR.device.name) { S.settings.hrName = HR.device.name; save(); } toast('Capteur connecté'); }
    catch (e) {
      view.hrHelp = true;
      if (e && e.name === 'NotFoundError') toast('Capteur introuvable : regarde les conseils');
      else toast('Connexion impossible : ' + (e.message || e));
    }
    rerender();
  },
  hrOff() { HR.disconnect(); rerender(); },
  async sheetTest() {
    if (!S.settings.sheetUrl) { toast('Colle d’abord l’adresse du script'); return; }
    enqueue([{ sheet: 'Test', row: [new Date().toISOString(), 'Test depuis Fitness Coach'] }]);
    await flushQueue(); toast(S.queue.length ? 'Échec de l’envoi, réessaie plus tard' : 'Envoyé : regarde l’onglet Test du Sheet'); rerender();
  },
  export() {
    const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'fitness-coach-' + new Date().toISOString().slice(0, 10) + '.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  reset() {
    if (!view.confirmReset) { view.confirmReset = true; rerender(); return; }
    S = defaultState(); save(); view.confirmReset = false; toast('Tout est effacé'); render(true);
  }
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.a];
  if (fn) fn(el.dataset.v);
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset.s) {
    const k = el.dataset.s;
    if (k === 'vibrate') S.settings.vibrate = el.checked;
    else if (k === 'sheetUrl') S.settings.sheetUrl = el.value.trim();
    else { const n = parseNum(el.value); if (n !== null && n > 0) S.settings[k] = n; }
    save(); flushQueue();
  }
  if (el.dataset.w) {
    const n = parseNum(el.value);
    if (n !== null && n >= 0) { S.weights[el.dataset.w] = roundLoad(el.dataset.w, n); save(); toast('Charge mise à jour'); }
  }
  if (el.dataset.import !== undefined && el.files && el.files[0]) {
    el.files[0].text().then((txt) => {
      try { const d = JSON.parse(txt); if (!d.settings || !d.weights) throw new Error('fichier invalide'); localStorage.setItem(STORE_KEY, txt); S = load(); toast('Sauvegarde importée'); render(true); }
      catch (err) { toast('Import impossible : ' + err.message); }
    });
  }
});

// ---------------- Statistiques FC ----------------
function hrStats(samples) {
  if (!samples || samples.length < 5) return null;
  const max = S.settings.hrMax; const zones = [0, 0, 0, 0];
  let sum = 0, tot = 0, peak = 0, kcal = 0;
  const kg = S.settings.bodyKg, age = S.settings.age;
  for (let i = 1; i < samples.length; i++) {
    const dt = Math.min(5, (samples[i][0] - samples[i - 1][0]) / 1000);
    const b = samples[i][1]; const p = b / max;
    zones[p < 0.7 ? 0 : p < 0.8 ? 1 : p < 0.9 ? 2 : 3] += dt;
    sum += b * dt; tot += dt; peak = Math.max(peak, b);
    kcal += Math.max(0, (-55.0969 + 0.6309 * b + 0.1988 * kg + 0.2017 * age) / 4.184) * dt / 60; // Keytel 2005, homme
  }
  return { avg: Math.round(sum / tot), max: peak, zones: zones.map(Math.round), kcal: Math.round(kcal), seconds: Math.round(tot) };
}

// ---------------- Google Sheet ----------------
function sessionRows(s) {
  const day = new Date(s.startedAt).toISOString().slice(0, 10);
  const rows = [];
  Object.keys(s.results).forEach((id) => s.results[id].forEach((set, i) => rows.push({ sheet: 'Séries', row: [day, s.type, EXERCISES[id].name, i + 1, set.w, set.reps, (FEELS.find((f) => f.id === set.feel) || {}).label || set.feel] })));
  rows.push({ sheet: 'Séances', row: [day, s.type, Math.round(s.durationMin), s.hrStats ? s.hrStats.avg : '', s.hrStats ? s.hrStats.max : '', s.hrStats ? s.hrStats.kcal : '', s.rower ? Math.round(s.rower.inZone / 60 * 10) / 10 : '', s.sauna ? 'oui' : 'non', s.decisions.map((d) => EXERCISES[d.ex].name + ' : ' + d.text).join(' | ')] });
  return rows;
}
function enqueue(rows) { S.queue.push(...rows); save(); }
let flushing = false;
async function flushQueue() {
  if (flushing || !S.settings.sheetUrl || !S.queue.length || !navigator.onLine) return;
  flushing = true;
  const batch = S.queue.slice();
  try {
    await fetch(S.settings.sheetUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ app: 'fitness-coach', rows: batch }) });
    S.queue = S.queue.slice(batch.length); save();
  } catch (e) { console.warn('Envoi Sheet échoué', e); }
  flushing = false;
}
window.addEventListener('online', flushQueue);

// ---------------- Démarrage ----------------
HR.restore(S.settings.hrName);
if (A()) keepAwake(true);
render(true);
flushQueue();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
