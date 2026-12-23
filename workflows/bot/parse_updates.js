// Reads Telegram updates, keeps ONLY updates from the owner's chat (telegram_chat_id).
// Commands/buttons map to one action; rating taps under opportunity cards (fb:<job_id>:<code>) are collected as feedback.
const prep = $('Prep Poll').first().json;
const res = $input.first().json || {};
const ups = Array.isArray(res.result) ? res.result : [];
if (!ups.length) return [];
let maxId = prep.offset - 1;
let action = null;
const feedback = [];
const ACK = {
  FULL_SCAN: '⏳ بدأت فحص كامل لكل المصادر + تحليل أهم الفرص.\nالتقرير هيوصلك هنا خلال 5–8 دقايق تقريبًا.',
  ANALYZE_QUEUE: '⏳ بدأت أحلل الفرص اللي مستنية في الطابور.\nالتقرير هيوصلك خلال 4–7 دقايق تقريبًا.',
  REBUILD_REPORT: '🔁 ببعتلك آخر تقرير دلوقتي…',
  RETRY_FAILED_SOURCES: '⏳ بعيد تجربة المصادر اللي فشلت…',
  MANUAL_INTAKE: '⏳ استلمت الإعلان وبحلله دلوقتي.\nالنتيجة هتوصلك خلال دقيقة أو اتنين.'
};
// Rating buttons: code -> what gets stored in odin_feedback + the toast text.
const RATE = {
  ap: { rating: 'APPLIED', user_decision: 'APPLIED', won_lost: '', reply_received: '', toast: '📨 اتسجل إنك قدّمت. بالتوفيق!' },
  wn: { rating: 'WON', user_decision: 'APPLIED', won_lost: 'WON', reply_received: 'yes', toast: '🎉 مبروك! اتسجل إنك اتقبلت.' },
  ls: { rating: 'LOST', user_decision: 'APPLIED', won_lost: 'LOST', reply_received: '', toast: '❌ اتسجل إنك اترفضت. ODIN هيتعلم من ده.' },
  nf: { rating: 'NOT_SUITABLE', user_decision: 'NOT_SUITABLE', won_lost: '', reply_received: '', toast: '🙅 اتسجل إنها مش مناسبة. ODIN هيتعلم من ده.' }
};
const run = (mode, extra) => ({ type: 'run', mode, ack: '‏' + ACK[mode].replace(/\n/g, '\n‏'), ...(extra || {}) });
function parse(raw) {
  const t = String(raw || '').trim();
  const low = t.toLowerCase();
  const cmd = low.split(/\s+/)[0].replace(/@\w+$/, '');
  if (low.startsWith('run:')) { const m = t.slice(4).toUpperCase(); return ACK[m] ? run(m) : { type: 'menu' }; }
  if (low === 'status' || cmd === '/status' || /^(الحالة|حالة)$/.test(t)) return { type: 'status' };
  if (cmd === '/scan' || /^(شغل|شغّل|ابدأ|افحص|scan)$/.test(low)) return run('FULL_SCAN');
  if (cmd === '/queue' || /^(حلل|حلّل)$/.test(t)) return run('ANALYZE_QUEUE');
  if (cmd === '/report' || /^(تقرير|التقرير)$/.test(t)) return run('REBUILD_REPORT');
  if (cmd === '/retry') return run('RETRY_FAILED_SOURCES');
  if (cmd === '/analyze' || cmd === '/حلل' || t.length >= 150) {
    const body = t.replace(/^\/\S+\s*/, '').trim();
    if (body.length < 30) return { type: 'menu', note: 'ابعت /analyze وبعدها نص الإعلان كامل (العنوان والوصف والميزانية لو موجودة).' };
    const url = (body.match(/https?:\/\/\S+/) || [''])[0];
    const firstLine = body.split('\n').map(s => s.trim()).find(s => s && !/^https?:/.test(s)) || body;
    return run('MANUAL_INTAKE', { intake_title: firstLine.slice(0, 120), intake_description: body.slice(0, 6000), intake_url: url, intake_platform: url ? (url.match(/https?:\/\/(?:www\.)?([^/]+)/) || [, 'Telegram'])[1] : 'Telegram' });
  }
  return { type: 'menu' };
}
// Rebuilds the card's keyboard so the chosen rating shows ✅ (the "open job" URL button is kept as is).
function markKeyboard(markup, jobId, code) {
  const rows = (markup && Array.isArray(markup.inline_keyboard)) ? markup.inline_keyboard : [];
  return { inline_keyboard: rows.map(row => row.map(b => {
    const m = String(b.callback_data || '').match(/^fb:([^:]+):(\w+)$/);
    if (!m || m[1] !== jobId) return b;
    const base = String(b.text || '').replace(/^✅\s*/, '');
    return { text: (m[2] === code ? '✅ ' : '') + base, callback_data: b.callback_data };
  })) };
}
for (const u of ups) {
  maxId = Math.max(maxId, Number(u.update_id));
  let chatId = '', text = '';
  if (u.callback_query) { chatId = String(((u.callback_query.message || {}).chat || {}).id || ''); text = u.callback_query.data || ''; }
  else if (u.message) { chatId = String((u.message.chat || {}).id || ''); text = u.message.text || u.message.caption || ''; }
  else continue;
  if (!prep.chat_id || chatId !== prep.chat_id) continue; // ignore everyone except the owner
  const fb = u.callback_query ? String(text).match(/^fb:([A-Za-z0-9_-]{2,40}):(ap|wn|ls|nf)$/) : null;
  if (fb) {
    const msg = u.callback_query.message || {};
    const r = RATE[fb[2]];
    const now = new Date().toISOString();
    feedback.push({ job_id: fb[1], code: fb[2], rating: r.rating, user_decision: r.user_decision, won_lost: r.won_lost, reply_received: r.reply_received, applied_at: r.user_decision === 'APPLIED' ? now : '', created_at: now, toast: r.toast, callback_id: String(u.callback_query.id || ''), chat_id: chatId, message_id: Number(msg.message_id || 0), keyboard: JSON.stringify(markKeyboard(msg.reply_markup, fb[1], fb[2])) });
    continue;
  }
  action = parse(text);
}
return [{ json: { next_offset: String(maxId + 1), action, feedback, chat_id: prep.chat_id } }];
