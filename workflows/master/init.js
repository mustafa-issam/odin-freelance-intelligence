// Normalises input from Manual / Schedule / Form / Telegram-bot triggers into one run request.
const j = $input.first().json || {};
const MODES = ['FULL_SCAN', 'RETRY_FAILED_SOURCES', 'ANALYZE_QUEUE', 'REBUILD_REPORT', 'MANUAL_INTAKE', 'TEST_SOURCE'];
let trig = 'manual';
try { if ($('Daily Schedule').isExecuted) trig = 'schedule'; } catch (e) {}
try { if ($('ODIN Control Panel').isExecuted) trig = 'form'; } catch (e) {}
if (j.trigger === 'telegram') trig = 'telegram';
const pick = (...keys) => { for (const k of keys) if (j[k] != null && String(j[k]).trim() !== '') return String(j[k]).trim(); return ''; };
let mode = (pick('mode', 'Mode', 'الوضع') || 'FULL_SCAN').toUpperCase().split(' ')[0];
if (!MODES.includes(mode)) mode = 'FULL_SCAN';
const d = new Date();
const p = n => String(n).padStart(2, '0');
const run_id = 'R-' + d.getUTCFullYear() + p(d.getUTCMonth() + 1) + p(d.getUTCDate()) + '-' + p(d.getUTCHours()) + p(d.getUTCMinutes()) + p(d.getUTCSeconds());
let intake = null;
if (mode === 'MANUAL_INTAKE') {
  const title = pick('intake_title', 'Job title');
  const description = pick('intake_description', 'Job description');
  if (!title && !description) mode = 'ANALYZE_QUEUE';
  else intake = { title: title || description.slice(0, 80), description, url: pick('intake_url', 'Job URL') || ('manual://intake/' + run_id), budget: pick('intake_budget', 'Budget') || null, currency: pick('intake_currency', 'Currency') || null, platform: pick('intake_platform', 'Platform') || 'Manual', job_type: pick('intake_type', 'Job type') || 'AUTO' };
}
// Telegram loading message (set by ODIN - TELEGRAM BOT) so stages can update its progress bar.
const progress = (j.progress && j.progress.chat_id && j.progress.msg_id) ? { chat_id: String(j.progress.chat_id), msg_id: Number(j.progress.msg_id), mode, started: j.progress.started || d.toISOString() } : null;
return [{ json: { run_id, mode, trigger: trig, started_at: d.toISOString(), source_id: pick('source_id', 'Source ID'), job_id: pick('job_id', 'Job ID'), intake, progress } }];
