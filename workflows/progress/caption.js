// Builds the live loading caption for the Telegram progress message (edited in place as ODIN advances).
const j = $input.first().json || {};
let P = null;
try { P = typeof j.progress === 'string' ? JSON.parse(j.progress || 'null') : j.progress; } catch (e) { P = null; }
if (!P || !P.chat_id || !P.msg_id) return [];
const mode = String(P.mode || 'FULL_SCAN');
const step = String(j.step || 'start');
const i = Number(j.i || 0), n = Number(j.n || 0);
const status = String(j.status || '');
const LABEL = { FULL_SCAN: 'فحص كامل', ANALYZE_QUEUE: 'تحليل الفرص المستنية', REBUILD_REPORT: 'إعادة إرسال آخر تقرير', MANUAL_INTAKE: 'تحليل إعلان', RETRY_FAILED_SOURCES: 'إعادة المصادر الفاشلة', TEST_SOURCE: 'اختبار مصدر' };
const doScan = ['FULL_SCAN', 'RETRY_FAILED_SOURCES', 'MANUAL_INTAKE', 'TEST_SOURCE'].includes(mode);
const doAn = ['FULL_SCAN', 'RETRY_FAILED_SOURCES', 'ANALYZE_QUEUE', 'MANUAL_INTAKE'].includes(mode);
const phases = [{ k: 'prep', t: 'تجهيز التشغيل', w: 5 }];
if (doScan) phases.push({ k: 'scan', t: mode === 'MANUAL_INTAKE' ? 'استلام الإعلان' : 'فحص المصادر', w: mode === 'MANUAL_INTAKE' ? 5 : 30 });
if (doAn) phases.push({ k: 'analyze', t: 'تحليل الفرص بالـ AI', w: 55 });
phases.push({ k: 'report', t: 'تجهيز وإرسال التقرير', w: 10 });
const idx = k => phases.findIndex(p => p.k === k);
let cur = 0, frac = 0;
if (step === 'start') { cur = doScan ? idx('scan') : doAn ? idx('analyze') : idx('report'); }
else if (step === 'scan') { cur = idx('scan'); frac = n ? i / n : 0; }
else if (step === 'scan_done') { cur = doAn ? idx('analyze') : idx('report'); }
else if (step === 'analyze') { cur = idx('analyze'); frac = n ? i / n : 0; }
else if (step === 'report') { cur = idx('report'); }
else if (step === 'done') { cur = phases.length; }
if (cur < 0) cur = phases.length - 1;
const total = phases.reduce((s, p) => s + p.w, 0);
let done = 0; for (let q = 0; q < Math.min(cur, phases.length); q++) done += phases[q].w;
let pct = step === 'done' ? 100 : Math.min(99, Math.round(((done + (phases[cur] ? phases[cur].w * frac : 0)) / total) * 100));
const cells = Math.round(pct / 10);
const bar = '🟩'.repeat(cells) + '⬜'.repeat(10 - cells);
const secs = P.started ? Math.max(0, Math.round((Date.now() - new Date(P.started).getTime()) / 1000)) : 0;
const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const L = [];
if (step === 'locked') {
  L.push('⏸ <b>فيه تشغيل تاني شغال دلوقتي</b>', '', 'استنى لما يخلص (التقرير بتاعه هيوصلك)، وبعدين جرّب تاني.');
} else if (step === 'done') {
  const bad = status === 'FAILED';
  const warn = status === 'DONE_WITH_WARNINGS';
  L.push((bad ? '⚠️ <b>خلص بس فيه مشكلة</b>' : warn ? '✅ <b>خلصت</b> (مع ملاحظات)' : '🎉 <b>خلصت!</b>') + '  •  ' + (LABEL[mode] || mode));
  L.push(bar + '  <b>100%</b>', '');
  for (const p of phases) L.push('✅ ' + p.t);
  L.push('', '⏱ المدة:  <b>' + mmss(secs) + '</b>');
  L.push(bad ? '📋 التفاصيل اتسجلت في odin_errors' : '👇 التقرير وصلك تحت');
} else {
  const moon = ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'][Math.floor(Date.now() / 1000) % 8];
  L.push(moon + ' <b>ODIN شغّال…</b>  •  ' + (LABEL[mode] || mode));
  L.push(bar + '  <b>' + pct + '%</b>', '');
  phases.forEach((p, q) => {
    let line = (q < cur ? '✅ ' : q === cur ? '⏳ <b>' : '▫️ ') + p.t + (q === cur ? '</b>' : '');
    if (q === cur && (p.k === 'scan' || p.k === 'analyze') && n) line += '  (' + i + '/' + n + ')';
    L.push(line);
  });
  let eta = '';
  if (step === 'analyze' && n) { const left = Math.max(0, n - i) * 75 + 20; eta = '  •  فاضل حوالي <b>' + Math.max(1, Math.round(left / 60)) + ' د</b>'; }
  else if (step === 'report') eta = '  •  ثواني وخلاص';
  L.push('', '⏱ عدّى ' + mmss(secs) + eta);
}
const caption = L.map(l => (l ? '‏' + l : l)).join('\n');
return [{ json: { chat_id: String(P.chat_id), message_id: Number(P.msg_id), caption } }];
