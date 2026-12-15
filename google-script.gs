// Вставити в Google Таблицю: Розширення -> Apps Script. Потім Deploy -> New deployment -> Web app
// (Execute as: Me, Who has access: Anyone) і скопіювати URL у assets/config.js (sheetUrl).

const FAMILIES = ['a7k2', 'm9x4'];
const READ_TOKEN = 'ЗМІНИ_МЕНЕ_НА_ДОВІЛЬНИЙ_СЕКРЕТ'; // для Home Assistant: ?token=...

function doPost(e) {
  try {
    const p = JSON.parse(e.postData.contents);
    if (FAMILIES.indexOf(p.family) < 0) throw new Error('bad family');
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('rsvp') ||
               SpreadsheetApp.getActiveSpreadsheet().insertSheet('rsvp');
    if (sh.getLastRow() === 0) sh.appendRow(['family', 'updated_at', 'json']);
    const ids = sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 1).getValues().flat();
    const row = [p.family, new Date().toISOString(), JSON.stringify(p)];
    const i = ids.indexOf(p.family);
    if (i >= 0) sh.getRange(i + 2, 1, 1, 3).setValues([row]); else sh.appendRow(row);
    return out({ ok: true });
  } catch (err) { return out({ ok: false, error: String(err) }); }
}

// Home Assistant читає: GET <url>?token=СЕКРЕТ  -> {"a7k2": {...}, "m9x4": {...}}
function doGet(e) {
  if (!e.parameter || e.parameter.token !== READ_TOKEN) return out({ ok: false });
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('rsvp');
  const res = {};
  if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues()
    .forEach(r => { res[r[0]] = JSON.parse(r[2]); });
  return out(res);
}

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
