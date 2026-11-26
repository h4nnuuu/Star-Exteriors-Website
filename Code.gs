/** Star Exteriors enquiry endpoint. Configure Script Properties before deployment. */
const REQUIRED_FIELDS = ['name', 'phone', 'location'];
const HEADERS = ['Submitted at', 'Name', 'Mobile', 'Location', 'Service', 'Message', 'Source', 'Telegram status'];

function doGet() {
  return json_({ success: true, service: 'Star Exteriors enquiry endpoint', message: 'Endpoint is online. Submit enquiries using POST.' });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    if (!e || !e.postData || !e.postData.contents) return json_({ success: false, message: 'Missing request body.' });
    const lead = JSON.parse(e.postData.contents);
    // Honeypot: bots that fill the hidden website field are silently rejected.
    if (String(lead.website || '').trim()) return json_({ success: true, message: 'Received.' });
    const cleaned = validateLead_(lead);
    const cache = CacheService.getScriptCache();
    const dedupeKey = 'lead_' + cleaned.phone;
    if (cache.get(dedupeKey)) return json_({ success: false, message: 'Duplicate enquiry. Please wait a moment before trying again.' });
    if (!lock.tryLock(10000)) return json_({ success: false, message: 'Busy. Please retry shortly.' });

    const props = PropertiesService.getScriptProperties();
    const sheetId = props.getProperty('SHEET_ID');
    if (!sheetId) throw new Error('SHEET_ID is not configured in Script Properties.');
    const spreadsheet = SpreadsheetApp.openById(sheetId);
    let sheet = spreadsheet.getSheetByName('Enquiries');
    if (!sheet) sheet = spreadsheet.insertSheet('Enquiries');
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
    }
    const now = new Date();
    sheet.appendRow([now, cleaned.name, cleaned.phone, cleaned.location, cleaned.service, cleaned.message, cleaned.source, 'Pending']);
    const row = sheet.getLastRow();
    cache.put(dedupeKey, '1', 45); // short window prevents accidental double taps

    const notificationSent = sendTelegram_(cleaned, now);
    sheet.getRange(row, 8).setValue(notificationSent ? 'Sent' : 'Failed — check Apps Script logs');
    return json_({ success: true, saved: true, notificationSent: notificationSent, message: notificationSent ? 'Enquiry saved and notification sent.' : 'Enquiry saved, but notification could not be sent.' });
  } catch (err) {
    console.error(err && err.stack ? err.stack : err);
    return json_({ success: false, message: 'Could not process enquiry. Please contact the business by phone or WhatsApp.' });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function validateLead_(lead) {
  const out = {};
  REQUIRED_FIELDS.forEach(key => {
    out[key] = String(lead[key] || '').trim().slice(0, key === 'name' ? 100 : 160);
    if (!out[key]) throw new Error('Missing required field: ' + key);
  });
  if (!/^[6-9]\d{9}$/.test(out.phone)) throw new Error('Invalid Indian mobile number.');
  out.service = String(lead.service || '').trim().slice(0, 120);
  out.message = String(lead.message || '').trim().slice(0, 1200);
  out.source = String(lead.source || 'Website').trim().slice(0, 80);
  return out;
}

function sendTelegram_(lead, date) {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty('TELEGRAM_BOT_TOKEN');
  const chatId = props.getProperty('TELEGRAM_CHAT_ID');
  if (!token || !chatId) {
    console.warn('Telegram credentials are missing. Lead was saved to the sheet.');
    return false;
  }
  const timezone = Session.getScriptTimeZone() || 'Asia/Kolkata';
  const dateText = Utilities.formatDate(date, timezone, 'dd MMM yyyy');
  const timeText = Utilities.formatDate(date, timezone, 'h:mm a');
  const message = [
    '🔔 NEW CUSTOMER ENQUIRY — STAR EXTERIORS',
    '', 'Customer: ' + lead.name,
    'Mobile: ' + lead.phone,
    'Location: ' + lead.location,
    'Service: ' + (lead.service || 'Not selected'),
    'Message: ' + (lead.message || '—'),
    'Date: ' + dateText,
    'Time: ' + timeText,
    'Source: ' + lead.source,
    '', 'Call: https://wa.me/91' + lead.phone
  ].join('\n');
  try {
    const response = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'post', contentType: 'application/json', payload: JSON.stringify({ chat_id: chatId, text: message, disable_web_page_preview: true }), muteHttpExceptions: true
    });
    const result = JSON.parse(response.getContentText());
    return response.getResponseCode() >= 200 && response.getResponseCode() < 300 && result.ok === true;
  } catch (err) {
    console.error('Telegram error: ' + err);
    return false;
  }
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
