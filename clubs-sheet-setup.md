# Clubs spreadsheet

The club form on `asa.html` and `asa-fr.html` can add one row per child to a Google Sheet.

1. Signed in as the clubs account, create a Google Sheet.
2. Extensions, Apps Script. Replace the code with the code below and save.
3. Deploy, New deployment, type Web app. Execute as: Me. Who has access: Anyone. Deploy and authorize.
4. Put the web app URL in `CLUB_SHEET_ENDPOINT` in `script.js` and bump the `script.js?v=` number on every page.

The sheet itself stays private; the URL can only add rows.

```js
var HEADERS = ['Date', 'Status', "Child's name", 'Age', 'Grade / class', 'BrightSteps student', 'School',
  'Clubs wanted', 'Choice 1', 'Choice 2', 'Choice 3', 'Allergies / medical', 'Can swim', 'Swimming consent',
  'Henna consent', 'Parent', 'Phone', 'Email', 'Neighborhood', 'Emergency contact', 'May pick up',
  'Photos allowed', 'Payment method', 'Heard about us', 'Notes', 'Form language'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var d = JSON.parse(e.postData.contents);
    var kids = d.children;
    if (!d.parent || !Array.isArray(kids) || !kids.length || kids.length > 10) return reply(false);
    var book = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = book.getSheetByName('Registrations') || book.insertSheet('Registrations', 0);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#5C1220').setFontColor('#FFFFFF');
      sheet.setFrozenRows(1);
    }
    var rows = kids.map(function (k) {
      return [new Date(), 'New'].concat([k.name, k.age, k.grade, k.student, k.school, k.count, k.choice1, k.choice2,
        k.choice3, k.medical, k.swim, k.swimConsent, k.hennaConsent, d.parent, d.phone, d.email, d.neighborhood,
        d.emergency, d.pickup, d.photos, d.payment, d.heard, d.notes, d.language].map(clean));
    });
    var range = sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, HEADERS.length);
    range.offset(0, 2, rows.length, HEADERS.length - 2).setNumberFormat('@'); // keep phone numbers as text
    range.setValues(rows);
    return reply(true);
  } catch (err) {
    return reply(false);
  } finally {
    lock.releaseLock();
  }
}

// Text only, limited length, never treated as a formula.
function clean(v) {
  var s = String(v === null || v === undefined ? '' : v).slice(0, 600);
  return /^[=@]/.test(s) ? "'" + s : s;
}

function reply(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
}
```
