// Données du programme Phase 1 : exercices, séances, silhouettes.
'use strict';

// kind: 'barbell' | 'trapbar' | 'dumbbell' | 'assist'
// start: charge de départ (barre vide, etc.). inc: progression normale. lower: bas du corps.
const EXERCISES = {
  squat: {
    name: 'Squat barre', kind: 'barbell', reps: 5, sets: 3, rest: 120, start: 20, inc: 2.5, lower: true,
    tips: ['Pieds largeur d’épaules, pointes un peu ouvertes', 'Genoux dans l’axe des pieds', 'Poitrine haute, pousse le sol pour remonter']
  },
  bench: {
    // Développé incliné guidé à la machine (remplace le développé couché barre, déc. 2026). Même identifiant : l'historique est conservé.
    name: 'Développé incliné machine', kind: 'machine', reps: 5, sets: 3, rest: 90, start: 20, inc: 2.5, lower: false,
    tips: ['Règle le siège : poignées à hauteur du haut des pectoraux', 'Omoplates collées au dossier, pieds bien au sol', 'Pousse fort et vite, redescends en 2 secondes sans poser la charge']
  },
  row: {
    name: 'Rowing barre', kind: 'barbell', reps: 8, sets: 3, rest: 90, start: 20, inc: 2.5, lower: false,
    tips: ['Buste penché, dos plat', 'Tire la barre vers le nombril', 'Serre les omoplates en haut']
  },
  deadlift: {
    name: 'Soulevé de terre', kind: 'trapbar', reps: 5, sets: 2, rest: 120, start: 40, inc: 5, lower: true,
    tips: ['Barre contre les tibias, dos plat', 'Pousse le sol avec les jambes', 'Hanches et épaules montent ensemble']
  },
  ohp: {
    name: 'Développé militaire', kind: 'barbell', reps: 5, sets: 3, rest: 90, start: 20, inc: 1.25, lower: false,
    tips: ['Fessiers et abdos serrés', 'Barre qui monte au ras du visage', 'Tête qui passe sous la barre en haut']
  },
  pull: {
    name: 'Tirage poulie haute', kind: 'machine', reps: 8, sets: 3, rest: 90, start: 30, inc: 2.5, lower: false,
    tips: ['Cuisses bloquées sous les boudins', 'Tire les coudes vers les hanches', 'Poitrine vers la barre, sans te balancer']
  },
  split: {
    name: 'Fentes bulgares', kind: 'dumbbell', reps: 8, sets: 3, rest: 60, start: 6, inc: 2, lower: true, perSide: true,
    tips: ['Pied arrière posé sur le banc', 'Descends droit, genou avant stable', 'Pousse avec le talon avant']
  }
};

// Ordre des séries : [exerciceId, numéro de série]. Un exercice après l'autre, pas d'alternance.
const SESSIONS = {
  A: {
    label: 'Séance A',
    stations: [
      { name: 'Station 1 · rack', note: '1 barre : squat puis rowing', ex: ['squat', 'row'] },
      { name: 'Station 2 · machine inclinée', note: 'Développé incliné guidé', ex: ['bench'] },
      { name: 'Station 3 · cardio', note: 'Tapis puis sauna', ex: [] }
    ],
    steps: [['squat', 1], ['squat', 2], ['squat', 3], ['row', 1], ['row', 2], ['row', 3], ['bench', 1], ['bench', 2], ['bench', 3]],
    stationOf: { squat: 'Station 1 · rack, ne bouge pas', row: 'Station 1 · rack, ne bouge pas', bench: 'Station 2 · machine inclinée' }
  },
  B: {
    label: 'Séance B',
    stations: [
      { name: 'Station 1 · barre', note: 'Soulevé de terre puis militaire', ex: ['deadlift', 'ohp'] },
      { name: 'Station 2 · poulie haute', note: 'Puis haltères et banc', ex: ['pull', 'split'] },
      { name: 'Station 3 · cardio', note: 'Tapis puis sauna', ex: [] }
    ],
    steps: [['deadlift', 1], ['deadlift', 2], ['ohp', 1], ['ohp', 2], ['ohp', 3], ['pull', 1], ['pull', 2], ['pull', 3], ['split', 1], ['split', 2], ['split', 3]],
    stationOf: { deadlift: 'Station 1 · barre', ohp: 'Station 1 · barre', pull: 'Station 2 · poulie haute', split: 'Station 2 · haltères + banc' }
  }
};

const FEELS = [
  { id: 'facile', label: 'Trop facile', hint: 'Il en restait 3 ou plus', c: '#2547D0', tint: '#EEF1FC', dark: '#1A3399', icon: 'M7 13l5-5 5 5M7 18l5-5 5 5' },
  { id: 'bien', label: 'Bien', hint: 'Il en restait 1 ou 2', c: '#15803D', tint: '#E8F5EC', dark: '#14532D', icon: 'M5 12l5 5 9-10' },
  { id: 'limite', label: 'Limite', hint: 'Plus rien en réserve', c: '#B45309', tint: '#FFF3DF', dark: '#7C3A06', icon: 'M4 18a8 8 0 1 1 16 0M12 18l4-5' },
  { id: 'rate', label: 'Raté', hint: 'Reps pas toutes faites', c: '#B91C1C', tint: '#FDECEC', dark: '#7F1D1D', icon: 'M7 7l10 10M17 7L7 17' }
];

// ---------- Silhouettes animées (SVG + SMIL) ----------
function _anim(attr, values, dur, keyTimes) {
  return '<animate attributeName="' + attr + '" dur="' + dur + 's" repeatCount="indefinite" keyTimes="' + keyTimes + '" values="' + values.join(';') + '"/>';
}
function _line(points, w, frames, dur, kt) {
  return '<polyline fill="none" stroke="#141414" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" points="' + points + '">' +
    (frames ? _anim('points', frames, dur, kt) : '') + '</polyline>';
}
function _dot(cx, cy, r, fill, cxs, cys, dur, kt, extra) {
  return '<circle r="' + r + '" fill="' + fill + '" cx="' + cx + '" cy="' + cy + '"' + (extra || '') + '>' +
    (cxs ? _anim('cx', cxs, dur, kt) : '') + (cys ? _anim('cy', cys, dur, kt) : '') + '</circle>';
}
const _GROUND = '<line x1="30" y1="201" x2="210" y2="201" stroke="#E2E1DC" stroke-width="3" stroke-linecap="round"/>';
const _PLATE = '#2547D0';

const FIGURES = {
  squat: function () {
    const d = 3.2, kt = '0;0.45;0.55;0.75;1';
    const A = '138,200 120,200 122,160 118,118 122,62', B = '138,200 120,200 144,166 104,152 142,111';
    const a = '122,62 104,80 110,68', b = '142,111 124,128 130,118';
    return _GROUND + _line(A, 9, [A, B, B, A, A], d, kt) + _line(a, 7, [a, b, b, a, a], d, kt) +
      _dot(124, 44, 13, '#141414', [124, 153, 153, 124, 124], [44, 96, 96, 44, 44], d, kt) +
      _dot(108, 68, 15, _PLATE, [108, 130, 130, 108, 108], [68, 118, 118, 68, 68], d, kt, ' fill-opacity=".9"');
  },
  bench: function () {
    // Développé incliné à la machine, assis vu de côté : poignées au haut de la poitrine, puis bras tendus vers l'avant et le haut.
    const d = 2.8, kt = '0;0.4;0.5;0.85;1';
    const a = '94,96 84,122 112,104', b = '94,96 124,80 152,62';
    return _GROUND +
      '<line x1="104" y1="160" x2="78" y2="74" stroke="#C9C8C3" stroke-width="10" stroke-linecap="round"/>' +
      '<rect x="96" y="152" width="50" height="9" rx="4" fill="#C9C8C3"/>' +
      '<line x1="118" y1="161" x2="118" y2="201" stroke="#C9C8C3" stroke-width="6" stroke-linecap="round"/>' +
      '<line x1="196" y1="201" x2="196" y2="40" stroke="#E2E1DC" stroke-width="5" stroke-linecap="round"/>' +
      '<line x1="196" y1="44" x2="112" y2="104" stroke="#8E8D88" stroke-width="3" stroke-linecap="round">' + _anim('x2', [112, 152, 152, 112, 112], d, kt) + _anim('y2', [104, 62, 62, 104, 104], d, kt) + '</line>' +
      _line('180,200 164,200 160,150 114,148 94,96', 9) + _dot(86, 76, 13, '#141414') +
      _line(a, 7, [a, b, b, a, a], d, kt) +
      _dot(112, 104, 8, _PLATE, [112, 152, 152, 112, 112], [104, 62, 62, 104, 104], d, kt);
  },
  row: function () {
    const d = 2.4, kt = '0;0.3;0.45;0.85;1';
    const a = '146,94 148,122 150,150', b = '146,94 120,104 132,130';
    return _GROUND + _line('128,200 110,200 118,162 100,124 146,94', 9) + _dot(164, 80, 13, '#141414') +
      _line(a, 7, [a, b, b, a, a], d, kt) +
      _dot(150, 152, 17, _PLATE, [150, 132, 132, 150, 150], [152, 131, 131, 152, 152], d, kt, ' fill-opacity=".9"');
  },
  deadlift: function () {
    const d = 3, kt = '0;0.35;0.5;0.85;1';
    const B = '132,200 116,200 132,168 96,138 140,104', T = '132,200 116,200 118,160 116,118 120,62';
    const b = '140,104 138,140 134,176', t = '120,62 121,94 122,126';
    return _GROUND + _line(B, 9, [B, T, T, B, B], d, kt) + _line(b, 7, [b, t, t, b, b], d, kt) +
      _dot(156, 90, 13, '#141414', [156, 122, 122, 156, 156], [90, 44, 44, 90, 90], d, kt) +
      _dot(134, 183, 17, _PLATE, [134, 122, 122, 134, 134], [183, 128, 128, 183, 183], d, kt, ' fill-opacity=".9"');
  },
  ohp: function () {
    const d = 2.8, kt = '0;0.35;0.5;0.85;1';
    const b = '118,72 128,94 132,72', t = '118,72 120,44 121,16';
    return _GROUND + _line('132,200 116,200 118,162 116,122 118,72', 9) + _dot(121, 54, 13, '#141414') +
      _line(b, 7, [b, t, t, b, b], d, kt) +
      _dot(132, 70, 15, _PLATE, [132, 121, 121, 132, 132], [70, 14, 14, 70, 70], d, kt, ' fill-opacity=".9"');
  },
  pull: function () {
    // Tirage poulie haute, assis, vu de côté : bras tendus en haut, puis barre vers le haut de la poitrine.
    const d = 2.6, kt = '0;0.35;0.5;0.85;1';
    const a = '114,92 112,60 110,30', b = '114,92 102,120 126,92';
    return '<line x1="110" y1="2" x2="110" y2="10" stroke="#8E8D88" stroke-width="4"/>' +
      '<line x1="110" y1="8" x2="110" y2="30" stroke="#8E8D88" stroke-width="2">' + _anim('x2', [110, 126, 126, 110, 110], d, kt) + _anim('y2', [30, 92, 92, 30, 30], d, kt) + '</line>' +
      '<rect x="86" y="150" width="50" height="9" rx="4" fill="#C9C8C3"/>' +
      '<line x1="110" y1="159" x2="110" y2="201" stroke="#C9C8C3" stroke-width="6" stroke-linecap="round"/>' +
      _GROUND + '<circle cx="142" cy="138" r="7" fill="#C9C8C3"/>' +
      _line('168,198 152,198 150,150 110,148 114,92', 9) + _dot(117, 72, 13, '#141414') +
      _line(a, 7, [a, b, b, a, a], d, kt) +
      _dot(110, 30, 7, _PLATE, [110, 126, 126, 110, 110], [30, 92, 92, 30, 30], d, kt);
  },
  split: function () {
    const d = 3, kt = '0;0.45;0.55;0.8;1';
    const F = '150,200 136,200 138,160 126,118 130,62', FB = '150,200 136,200 158,168 122,156 128,100';
    const R = '126,118 102,158 72,148', RB = '122,156 96,186 72,148';
    const a = '130,62 128,92 126,120', ab = '128,100 126,130 124,158';
    return _GROUND + '<rect x="40" y="152" width="52" height="9" rx="4" fill="#C9C8C3"/>' +
      '<line x1="50" y1="161" x2="50" y2="200" stroke="#C9C8C3" stroke-width="5" stroke-linecap="round"/>' +
      '<line x1="82" y1="161" x2="82" y2="200" stroke="#C9C8C3" stroke-width="5" stroke-linecap="round"/>' +
      _line(R, 9, [R, RB, RB, R, R], d, kt) + _line(F, 9, [F, FB, FB, F, F], d, kt) +
      _line(a, 7, [a, ab, ab, a, a], d, kt) +
      _dot(132, 44, 13, '#141414', [132, 130, 130, 132, 132], [44, 82, 82, 44, 44], d, kt) +
      _dot(126, 126, 9, _PLATE, [126, 124, 124, 126, 126], [126, 164, 164, 126, 126], d, kt);
  }
};

function figureSvg(exId, size) {
  const s = size || 164;
  const vb = exId === 'ohp' ? '0 -8 240 228' : '0 0 240 220';
  return '<svg width="' + s + '" height="' + Math.round(s * 220 / 240) + '" viewBox="' + vb + '" role="img" aria-label="Silhouette : ' +
    EXERCISES[exId].name + '">' + FIGURES[exId]() + '</svg>';
}

// Cours collectifs Harmony (Genève) : yoga, mobility stretching et cours apparentés.
// Copie de l'onglet « Planning » du Sheet, d'après les plannings PDF des clubs (mis à jour août–nov. 2026).
// [jour, heure, cours, durée en min, club, type]
const HARMONY_TYPES = ['Yoga', 'Mobility / stretching', 'Apparenté'];
const HARMONY_DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const HARMONY_CLASSES = [
  ['Lundi', '10:00', 'Yoga', 60, 'Meyrin', 'Yoga'],
  ['Lundi', '10:00', 'Les Mills BodyBalance', 60, 'La Praille', 'Apparenté'],
  ['Lundi', '10:30', 'Yoga Dos', 60, 'Veyrier', 'Yoga'],
  ['Lundi', '12:45', 'Mobilité Stretching', 45, 'Blandonnet', 'Mobility / stretching'],
  ['Lundi', '14:00', 'Mobilité Stretching', 45, 'Eaux-Vives', 'Mobility / stretching'],
  ['Lundi', '14:15', 'Yoga', 60, 'La Praille', 'Yoga'],
  ['Lundi', '17:30', 'Flow by Harmony', 30, 'La Praille', 'Apparenté'],
  ['Mardi', '10:00', 'Mobilité Stretching', 60, 'Meyrin', 'Mobility / stretching'],
  ['Mardi', '12:15', 'Yoga', 60, 'Veyrier', 'Yoga'],
  ['Mardi', '14:00', 'Stretching', 60, 'Veyrier', 'Mobility / stretching'],
  ['Mardi', '19:15', 'Yoga', 60, 'Meyrin', 'Yoga'],
  ['Mercredi', '10:00', 'Yoga', 60, 'Eaux-Vives', 'Yoga'],
  ['Mercredi', '10:00', 'Les Mills BodyBalance', 60, 'Meyrin', 'Apparenté'],
  ['Mercredi', '10:15', 'Yoga', 60, 'La Praille', 'Yoga'],
  ['Mercredi', '12:30', 'Yoga', 60, 'Versoix', 'Yoga'],
  ['Mercredi', '17:30', 'Yoga', 60, 'Veyrier', 'Yoga'],
  ['Mercredi', '17:45', 'Yoga', 45, 'Eaux-Vives', 'Yoga'],
  ['Jeudi', '09:15', 'Yoga', 60, 'Versoix', 'Yoga'],
  ['Jeudi', '10:00', 'Mobilité Stretching', 60, 'La Praille', 'Mobility / stretching'],
  ['Jeudi', '10:00', 'Pilates Stretching', 60, 'Meyrin', 'Apparenté'],
  ['Jeudi', '10:00', 'Stretching', 60, 'Veyrier', 'Mobility / stretching'],
  ['Jeudi', '17:30', 'Air Yoga', 60, 'Veyrier', 'Yoga'],
  ['Jeudi', '18:15', 'Les Mills BodyBalance', 45, 'La Praille', 'Apparenté'],
  ['Jeudi', '18:30', 'Mobilité Stretching', 60, 'Meyrin', 'Mobility / stretching'],
  ['Jeudi', '19:00', 'Yoga', 45, 'Eaux-Vives', 'Yoga'],
  ['Jeudi', '19:15', 'Mobilité Stretching', 45, 'Versoix', 'Mobility / stretching'],
  ['Vendredi', '10:00', 'Les Mills BodyBalance', 60, 'La Praille', 'Apparenté'],
  ['Vendredi', '12:15', 'Air Yoga', 60, 'Veyrier', 'Yoga'],
  ['Vendredi', '14:00', 'Yoga Dos', 60, 'Veyrier', 'Yoga'],
  ['Samedi', '10:30', 'Cours Zen', 45, 'Veyrier', 'Apparenté'],
  ['Samedi', '11:00', 'Yoga', 90, 'Meyrin', 'Yoga'],
  ['Dimanche', '09:30', 'Hatha Yoga', 60, 'Veyrier', 'Yoga'],
  ['Dimanche', '10:30', 'Yoga', 60, 'Veyrier', 'Yoga'],
  ['Dimanche', '10:30', 'Yoga', 60, 'Versoix', 'Yoga'],
  ['Dimanche', '15:15', 'Cours Zen', 60, 'La Praille', 'Apparenté']
];
