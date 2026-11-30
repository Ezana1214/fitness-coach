// Fitness Coach → Google Sheet
// Colle ce code dans Extensions > Apps Script de ton Google Sheet, puis déploie-le en « Application Web ».
// Chaque envoi de l'app ajoute des lignes dans les onglets Séries, Séances, Mensurations (créés automatiquement).

const HEADERS = {
  'Séries': ['Date', 'Séance', 'Exercice', 'Série', 'Charge (kg)', 'Reps', 'Ressenti'],
  'Séances': ['Date', 'Séance', 'Durée (min)', 'FC moyenne', 'FC max', 'Calories (estim.)', '4×4 en zone (min)', 'Sauna', 'Décisions'],
  'Mensurations': ['Date', 'Tour de taille (cm)', 'Poids (kg)', 'Tour de cuisse (cm)', 'Tour de hanches (cm)'],
  'Test': ['Date', 'Message']
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.app !== 'fitness-coach' || !Array.isArray(data.rows)) return out({ ok: false, error: 'format' });
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    data.rows.forEach(function (item) {
      if (!HEADERS[item.sheet] || !Array.isArray(item.row)) return;
      let sh = ss.getSheetByName(item.sheet);
      if (!sh) {
        sh = ss.insertSheet(item.sheet);
        sh.appendRow(HEADERS[item.sheet]);
        sh.getRange(1, 1, 1, HEADERS[item.sheet].length).setFontWeight('bold');
        sh.setFrozenRows(1);
      }
      sh.appendRow(item.row.slice(0, HEADERS[item.sheet].length));
    });
    return out({ ok: true, count: data.rows.length });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return out({ ok: true, app: 'fitness-coach' });
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
