// الإعدادات الوحيدة اللي تحتاج تغيّرها بالموقع
// ملاحظة أمان: هذا الملف عام ويشوفه أي أحد. لا تحط بيه أي رمز أو مفتاح سري.
window.MQ_CONFIG = {
  // رابط Web App من Apps Script (ينتهي بـ /exec)
  API_URL: 'https://script.google.com/macros/s/AKfycbwXyGBItIM0JaiOx_xdyyByhoT5qT5v9nCYa7ceFrGkEzvzs4Vtfpt0AQOov8wrigHPNw/exec',
  // App ID من OneSignal (عام، مو سري)
  ONESIGNAL_APP_ID: '9b86c9a4-6d36-4bef-9d02-a271b7afe605',
  // Cloudflare Turnstile Site Key (عام). اتركه فارغ إذا ما فعّلت Turnstile.
  // إذا حطيته، لازم تحط TURNSTILE_SECRET و TURNSTILE_HOSTNAMES بـ Script Properties.
  TURNSTILE_SITEKEY: ''
};

window.mqApi = async function (data) {
  const url = window.MQ_CONFIG.API_URL;
  if (!url || url.indexOf('https://') !== 0) return { ok: false, error: 'النظام بعده ما مربوط بالسيرفر (config.js)' };
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 30000) : null;
  try {
    // text/plain حتى ما يصير preflight مع Apps Script
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(data),
      signal: ctrl ? ctrl.signal : undefined,
      credentials: 'omit'
    });
    const r = await res.json();
    if (!r || typeof r !== 'object') throw new Error('bad');
    if (!r.ok && typeof r.error !== 'string') r.error = 'صار خطأ، حاول مرة ثانية';
    return r;
  } catch (e) {
    return { ok: false, error: 'تأكد من الإنترنت وحاول مرة ثانية', code: 'NET' };
  } finally {
    if (timer) clearTimeout(timer);
  }
};
