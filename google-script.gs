// Вставити в Google Таблицю: Розширення -> Apps Script.
// Перший раз: Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone),
// URL записати в assets/config.js (sheetUrl).
// Оновлення: Deploy -> Manage deployments -> олівець -> Version: New version -> Deploy (URL не змінюється).

const READ_TOKEN = 'ЗМІНИ_МЕНЕ_НА_ДОВІЛЬНИЙ_СЕКРЕТ'; // ключ читання й редагування. НЕ публікувати

// Коди з персональних посилань (?k=...). Справжні значення лише в опублікованому скрипті.
const CODES = { a7k2: '', m9x4: '' };
const FAMILIES = { a7k2: ['Маша', 'Саша', 'Богдан'], m9x4: ['Максим', 'Діма', 'Настя'] };
const PERSONAL = [
  ['word', 'Рік одним словом'], ['wish', 'Побажання'], ['expect', 'Чого чекає'], ['carol', 'Колядка'],
  ['allergy', 'Алергії / не їсть'], ['kid', 'Що приготує (дитина)'], ['gift', 'Подарунок-мрія'],
  ['mandarins', 'Мандаринів'], ['late', 'Найдовше збирається'], ['second', 'Перший по добавку'],
  ['movie', 'Різдвяний фільм'], ['word2', 'Важке слово']
];
const FAMILY_Q = [['bring', 'Принесуть'], ['table', 'Має бути на столі']];

// GET <url>?token=СЕКРЕТ  -> {"a7k2": {...}, "m9x4": {...}}
function doGet(e) {
  if (!e.parameter || e.parameter.token !== READ_TOKEN) return out({ ok: false });
  return out(readAll());
}

// Сторінка гостей: {family, names, rsvp, answers}
// Редагування з ключем: {token, action: 'set', family, names, rsvp, answers} або {token, action: 'delete', family}
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const p = JSON.parse(e.postData.contents);
    if (!Object.prototype.hasOwnProperty.call(FAMILIES, p.family)) throw new Error('bad family');
    if (e.postData.contents.length > 40000) throw new Error('too large');
    if (p.token === undefined && CODES[p.family] && p.k !== CODES[p.family]) throw new Error('bad code');
    if (p.action !== undefined || p.token !== undefined) {
      if (p.token !== READ_TOKEN || READ_TOKEN.indexOf('ЗМІНИ') === 0) throw new Error('bad token');
      if (p.action !== 'set' && p.action !== 'delete') throw new Error('bad action');
    }
    save(p.family, p.action === 'delete' ? null : { family: p.family, names: p.names, rsvp: p.rsvp, answers: p.answers });
    rebuild();
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Сирі дані: один рядок на родину
function save(family, data) {
  const sh = sheet('rsvp');
  if (sh.getLastRow() === 0) sh.appendRow(['family', 'updated_at', 'json']);
  const ids = sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 1).getValues().map(r => r[0]);
  const i = ids.indexOf(family);
  if (!data) { if (i >= 0) sh.deleteRow(i + 2); return; }
  const row = [family, new Date().toISOString(), JSON.stringify(data)];
  if (i >= 0) sh.getRange(i + 2, 1, 1, 3).setValues([row]); else sh.appendRow(row);
}

function readAll() {
  const sh = sheet('rsvp'), res = {};
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues()
    .forEach(r => { if (r[0]) res[r[0]] = JSON.parse(r[2]); });
  return res;
}

// Зручний аркуш «Відповіді»: рядок на людину, колонка на питання.
// Перебудовується з нуля після кожної відповіді, тож правки руками в ньому не зберігаються.
// Можна запустити вручну в редакторі, щоб створити аркуш одразу.
function rebuild() {
  const all = readAll();
  const rows = [['Родина', 'Ім\'я', 'Буде?'].concat(PERSONAL.map(q => q[1]), FAMILY_Q.map(q => q[1]))];
  Object.keys(FAMILIES).forEach(id => {
    const d = all[id] || {}, a = d.answers || {};
    FAMILIES[id].forEach((name, n) => {
      const mine = (a.people || {})[name] || {}, fam = n === 0 ? a.family || {} : {};
      const going = { yes: 'так', no: 'ні' }[(d.rsvp || {})[name]] || 'ще не відповіли';
      rows.push([id, name, going].concat(PERSONAL.map(q => cell(mine[q[0]])), FAMILY_Q.map(q => cell(fam[q[0]]))));
    });
  });
  const sh = sheet('Відповіді');
  sh.clearContents();
  sh.getRange(1, 1, rows.length, rows[0].length).setValues(rows).setWrap(true).setVerticalAlignment('top');
  sh.getRange(1, 1, 1, rows[0].length).setFontWeight('bold');
  sh.setFrozenRows(1);
  sh.setFrozenColumns(2);
}

// Текст гостя не повинен стати формулою
function cell(v) {
  const s = v === undefined || v === null ? '' : String(v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function sheet(name) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  return book.getSheetByName(name) || book.insertSheet(name);
}

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
