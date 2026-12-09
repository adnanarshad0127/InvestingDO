/**
 * Receives each new lead from the website and appends it to this Sheet.
 *
 * Setup (about 5 minutes):
 *  1. Create a Google Sheet. Extensions > Apps Script. Paste this whole file.
 *  2. Change the SECRET line below to a long random string (keep it private).
 *  3. Run the `setup` function once and allow access.
 *  4. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Copy the link.
 *  5. In backend/.env set LEADS_SHEET_WEBHOOK_URL (the link) and LEADS_SHEET_SECRET (the same secret),
 *     then restart the site.
 *  6. Share the Sheet with your agent as Editor.
 *
 * Leads already in the Sheet are skipped (matched on the "id" column), so re-sending is safe.
 */
var SECRET = 'CHANGE-ME-TO-A-LONG-RANDOM-STRING';
var SHEET_NAME = 'Leads';
var HEADERS = ['id', 'created_at', 'name', 'phone', 'whatsapp', 'telegram', 'email', 'country',
  'date_of_birth', 'gender', 'interests', 'preferred_contact', 'message', 'source'];

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
}

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    if (!body || body.secret !== SECRET) {
      return json_({ ok: false, error: 'bad secret' });
    }
    var lead = body.lead || {};
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    if (!sheet) { setup(); sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME); }

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var ids = sheet.getLastRow() > 1 ? sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues().map(String) : [];
      if (ids.indexOf(String(lead.id)) !== -1) {
        return json_({ ok: true, skipped: true });
      }
      sheet.appendRow(HEADERS.map(function (h) { return safe_(lead[h]); }));
    } finally {
      lock.releaseLock();
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

// Stops spreadsheet formulas: a value starting with = + - @ is stored as plain text.
function safe_(v) {
  if (v === null || v === undefined) return '';
  var s = String(v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
