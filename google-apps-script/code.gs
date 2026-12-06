/**
 * Lasindu & Dayara wedding: RSVP + Wishes -> Google Sheet
 *
 * Sheet: https://docs.google.com/spreadsheets/d/1blQ7HoxFsB8thmUATl8LatTGpiLqRkWgqxi9M0aFPGo/edit
 *
 * Setup (once):
 *  1. Open the sheet > Extensions > Apps Script, delete everything, paste this file, Save.
 *  2. Deploy > New deployment > type "Web app"
 *       Execute as: Me        Who has access: Anyone
 *  3. Authorise, then copy the Web app URL (ends in /exec) into
 *     GOOGLE_SCRIPT_URL in src/googleSheets.ts and redeploy the site.
 *  After editing this script later: Deploy > Manage deployments > Edit > Version: New version
 *  (this keeps the same URL).
 *
 * The site POSTs form fields:  sheet=rsvp|wishes  payload=<json>
 *   rsvp   payload: { name, status, guestCount, message, invitedAs, submittedAt }
 *   wishes payload: { name, wish, submittedAt }
 * The "RSVP" and "Wishes" tabs and their header rows are created automatically.
 *
 * The site reads the wishes wall with GET ?action=wishes (newest first).
 * To remove a wish from the website, delete its row in the "Wishes" tab.
 */

const SPREADSHEET_ID = '1blQ7HoxFsB8thmUATl8LatTGpiLqRkWgqxi9M0aFPGo';
const TIME_ZONE = 'Asia/Colombo';

const SHEETS = {
  rsvp: {
    name: 'RSVP',
    headers: ['Timestamp', 'Guest Name', 'Attending', 'Guest Count', 'Message', 'Invited As (link)', 'Submitted At (ISO)'],
    row: (p) => [p.name, p.status, Number(p.guestCount) || 0, p.message, p.invitedAs, p.submittedAt],
  },
  wishes: {
    name: 'Wishes',
    headers: ['Timestamp', 'Name', 'Wish', 'Submitted At (ISO)'],
    row: (p) => [p.name, p.wish, p.submittedAt],
  },
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const key = String((e && e.parameter && e.parameter.sheet) || '').toLowerCase();
    const config = SHEETS[key];
    if (!config) return json_({ ok: false, error: 'Invalid sheet. Use rsvp or wishes.' });

    const payload = JSON.parse((e.parameter && e.parameter.payload) || '{}');
    if (!clean_(payload.name)) return json_({ ok: false, error: 'Name is required' });

    lock.waitLock(10000); // avoid two guests writing the same row at once
    const sheet = getSheet_(config);
    const values = config.row(payload).map(clean_);
    sheet.appendRow([Utilities.formatDate(new Date(), TIME_ZONE, 'yyyy-MM-dd HH:mm:ss')].concat(values));

    return json_({ ok: true, sheet: config.name });
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  const action = String((e && e.parameter && e.parameter.action) || '').toLowerCase();
  if (action === 'wishes') {
    try {
      return json_({ ok: true, wishes: readWishes_() });
    } catch (err) {
      return json_({ ok: false, error: String((err && err.message) || err) });
    }
  }
  return json_({ ok: true, service: 'lasindu-dayara-wedding', time: new Date().toISOString() });
}

/** Rows of the Wishes tab as { name, wish, time }, newest first (max 300). */
function readWishes_() {
  const sheet = getSheet_(SHEETS.wishes);
  const last = sheet.getLastRow();
  if (last < 2) return [];
  const rows = sheet.getRange(2, 1, last - 1, 4).getValues();
  const wishes = [];
  rows.forEach((r) => {
    const name = String(r[1] || '').trim();
    const wish = String(r[2] || '').trim();
    if (!name || !wish) return; // skip blank / half-deleted rows
    const iso = String(r[3] || '').trim();
    const time = iso || (r[0] instanceof Date ? r[0].toISOString() : String(r[0] || ''));
    wishes.push({ name: name, wish: wish, time: time });
  });
  wishes.sort((a, b) => (Date.parse(b.time) || 0) - (Date.parse(a.time) || 0));
  return wishes.slice(0, 300);
}

function getSheet_(config) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(config.name) || ss.insertSheet(config.name);
  if (sheet.getLastRow() === 0) {
    const n = config.headers.length;
    sheet.getRange(1, 1, 1, n).setValues([config.headers])
      .setFontWeight('bold').setBackground('#D5DCF2').setFontColor('#2F3C6E');
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, n);
  }
  return sheet;
}

/** Trim text and stop values like "=HYPERLINK(...)" being run as formulas. */
function clean_(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'number') return v;
  const s = String(v).trim().slice(0, 2000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

/** Optional: run once from the editor to create both tabs and check access. */
function setup() {
  Object.keys(SHEETS).forEach((k) => getSheet_(SHEETS[k]));
}
