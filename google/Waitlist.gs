// Run setup once in a new standalone Google Apps Script project.
// Only the web app accepts public submissions. Keep the spreadsheet private.
function setup() {
  const config = PropertiesService.getScriptProperties();
  let id = config.getProperty('WAITLIST_SHEET');
  if (!id) {
    const book = SpreadsheetApp.create('BaePose launch waitlist');
    const sheet = book.getSheets()[0].setName('Waitlist');
    sheet.appendRow(['Email', 'Joined (UTC)', 'Source', 'Medium', 'Campaign', 'Referrer']);
    sheet.setFrozenRows(1);
    sheet.getRange('A1:F1').setBackground('#191816').setFontColor('#ffffff').setFontWeight('bold');
    sheet.setColumnWidths(1, 6, 180);
    sheet.setColumnWidth(1, 285);
    SpreadsheetApp.flush();
    id = book.getId();
    config.setProperty('WAITLIST_SHEET', id);
  }
  console.log('Private waitlist: https://docs.google.com/spreadsheets/d/' + id + '/edit');
}

function reply_(ok) {
  return ContentService.createTextOutput(JSON.stringify({ok: ok}))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return reply_(!!PropertiesService.getScriptProperties().getProperty('WAITLIST_SHEET'));
}

function doPost(e) {
  const data = e && e.parameter;
  if (!data || data.website || !data.email) return reply_(false);
  const email = String(data.email).trim().toLowerCase();
  // Reject spreadsheet formula prefixes, including in files exported as CSV.
  if (email.length > 254 || !/^[a-z0-9_][a-z0-9._%+'-]*@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)) {
    return reply_(false);
  }
  const clean = (value, limit) => String(value || '').slice(0, limit)
    .replace(/[^a-zA-Z0-9 ._+~-]/g, '').replace(/^[^a-zA-Z0-9]+/, '');
  const lock = LockService.getScriptLock();
  try {
    if (!lock.tryLock(10000)) return reply_(false);
    const id = PropertiesService.getScriptProperties().getProperty('WAITLIST_SHEET');
    const sheet = SpreadsheetApp.openById(id).getSheetByName('Waitlist');
    const count = sheet.getLastRow() - 1;
    const exists = count > 0 && sheet.getRange(2, 1, count, 1).createTextFinder(email)
      .useRegularExpression(false).matchEntireCell(true).matchCase(false).findNext();
    if (!exists) {
      const referrer = clean(data.referrer, 200);
      sheet.appendRow([email, new Date().toISOString(), clean(data.source, 80) || referrer || 'direct',
        clean(data.medium, 80), clean(data.campaign, 80), referrer]);
      SpreadsheetApp.flush();
    }
    return reply_(true);
  } catch (error) {
    return reply_(false);
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}
