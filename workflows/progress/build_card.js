// ODIN live progress card -> Vega v5 spec (rendered to PNG by kroki.io). d = real run data.
function cardSpec(d) {
  const M = [];
  const v = x => ({ value: x });
  const AR = 'DejaVu Sans', MONO = 'DejaVu Sans Mono';
  const P = '#8b5cf6', P2 = '#a78bfa', P3 = '#c4b5fd', MUTED = '#a99bc9', DIM = '#7c6f99';
  const RL = s => '‏' + s + '‏';
  const T = (x, y, text, o = {}) => M.push({ type: 'text', encode: { enter: {
    x: v(x), y: v(y), text: v(String(text)), fontSize: v(o.s || 20), fill: v(o.c || '#ffffff'), align: v(o.a || 'right'),
    baseline: v('middle'), fontWeight: v(o.b ? 'bold' : 'normal'), font: v(o.f || AR), opacity: v(o.o == null ? 1 : o.o) } } });
  const R = (x, y, w, h, o = {}) => M.push({ type: 'rect', encode: { enter: Object.assign({ x: v(x), y: v(y), width: v(w), height: v(h), cornerRadius: v(o.r || 0) },
    o.fill ? { fill: v(o.fill) } : {}, o.stroke ? { stroke: v(o.stroke), strokeWidth: v(o.sw || 1) } : {}, { opacity: v(o.o == null ? 1 : o.o) }) } });
  const C = (x, y, r, o = {}) => M.push({ type: 'symbol', encode: { enter: Object.assign({ x: v(x), y: v(y), shape: v('circle'), size: v(Math.PI * r * r * 1.27) },
    o.fill ? { fill: v(o.fill) } : { fillOpacity: v(0) }, o.stroke ? { stroke: v(o.stroke), strokeWidth: v(o.sw || 2) } : {}, { opacity: v(o.o == null ? 1 : o.o) }) } });
  const PATH = (x, y, p, o = {}) => M.push({ type: 'path', encode: { enter: Object.assign({ x: v(x), y: v(y), path: v(p) },
    o.fill ? { fill: v(o.fill) } : {}, o.stroke ? { stroke: v(o.stroke), strokeWidth: v(o.sw || 2.5), strokeCap: v('round'), strokeJoin: v('round') } : {}) } });
  const ARC = (x, y, r1, r2, a0, a1, c, o = 1) => M.push({ type: 'arc', encode: { enter: { x: v(x), y: v(y), innerRadius: v(r1), outerRadius: v(r2), startAngle: v(a0), endAngle: v(a1), fill: v(c), opacity: v(o), cornerRadius: v((r2 - r1) / 2) } } });
  const L = (x1, y1, x2, y2, c, w = 1.5) => M.push({ type: 'rule', encode: { enter: { x: v(x1), y: v(y1), x2: v(x2), y2: v(y2), stroke: v(c), strokeWidth: v(w) } } });
  const monoW = (s, fs) => String(s).length * fs * 0.602;
  const tick = Number(d.tick || 0), rot = tick * 0.9;
  const ST = { running: ['قيد التشغيل', '#4ade80', '#0c2a19', '#22c55e'], done: ['اكتمل', '#4ade80', '#0c2a19', '#22c55e'],
    warn: ['اكتمل بملاحظات', '#fbbf24', '#2a210a', '#f59e0b'], failed: ['فيه مشكلة', '#f87171', '#2a0f12', '#ef4444'], locked: ['في الانتظار', '#fbbf24', '#2a210a', '#f59e0b'] }[d.state] || ['قيد التشغيل', '#4ade80', '#0c2a19', '#22c55e'];

  // card + glow
  R(24 - 9, 24 - 9, 1152 + 18, 612 + 18, { r: 36, stroke: P, sw: 6, o: 0.07 });
  R(24 - 5, 24 - 5, 1152 + 10, 612 + 10, { r: 32, stroke: P, sw: 4, o: 0.15 });
  R(24, 24, 1152, 612, { r: 28, fill: { gradient: 'linear', x1: 0, y1: 0, x2: 0, y2: 1, stops: [{ offset: 0, color: '#170c2c' }, { offset: 1, color: '#0d0719' }] }, stroke: P, sw: 2.5 });
  // header
  C(66, 72, 13, { fill: P, o: 0.3 }); C(66, 72, 9, { fill: P });
  T(88, 72, 'ODIN', { s: 34, b: true, a: 'left', c: '#ece6ff' });
  T(196, 72, '/', { s: 26, a: 'left', c: DIM });
  T(218, 72, 'محرك سير العمل', { s: 22, a: 'left', c: MUTED });
  R(930, 47, 206, 50, { r: 25, fill: ST[2], stroke: ST[3], sw: 1.5 });
  C(958, 72, 12, { fill: ST[3], o: 0.3 }); C(958, 72, 7, { fill: ST[1] });
  T(1116, 72, ST[0], { s: 21, b: true, c: ST[1] });
  L(24, 116, 1176, 116, '#2a1d45');
  // title row
  R(64, 134, 76, 68, { r: 14, fill: '#1e1236', stroke: '#3b2a63', sw: 1.5 });
  PATH(102, 168, 'M-6,-18h12v10h-12z M0,-8v7 M-20,-1h40 M-20,-1v7 M0,-1v7 M20,-1v7 M-26,6h12v10h-12z M-6,6h12v10h-12z M14,6h12v10h-12z', { stroke: P2, sw: 2.5 });
  T(164, 168, d.title || 'السير العام للعملية', { s: 34, b: true, a: 'left' });
  T(1136, 172, Math.round(d.pct) + '%', { s: 58, b: true, c: '#f5f3ff' });
  // segmented bar (fills from the right)
  const segW = (1072 - 90) / 10, cells = d.pct / 10;
  for (let k = 0; k < 10; k++) {
    const x = 1136 - (k + 1) * segW - k * 10;
    R(x, 226, segW, 22, { r: 7, fill: '#2a2140' });
    const f = Math.max(0, Math.min(1, cells - k));
    if (f > 0) {
      if (f === 1) R(x - 2, 224, segW + 4, 26, { r: 9, fill: P, o: 0.25 });
      R(x + segW * (1 - f), 226, segW * f, 22, { r: 7, fill: { gradient: 'linear', x1: 0, y1: 0, x2: 0, y2: 1, stops: [{ offset: 0, color: '#b79cff' }, { offset: 1, color: '#8b5cf6' }] } });
    }
  }
  // under bar
  const sn = d.stageNo + '/' + d.stageTotal;
  T(1136, 282, sn, { s: 20, f: MONO, c: '#d6ccf5' });
  T(1136 - monoW(sn, 20) - 10, 282, 'مراحل', { s: 20, c: MUTED });
  if (d.state === 'running' || d.state === 'locked') { ARC(80, 282, 8, 11, 0, Math.PI * 2, '#3b2a63'); ARC(80, 282, 8, 11, rot, rot + 2.2, P2); }
  else { C(80, 282, 11, { fill: ST[3] }); PATH(80, 282, 'M-5,0l3.5,3.5l6.5,-7', { stroke: '#0d0719', sw: 2.5 }); }
  T(102, 282, RL(d.statusLine || ''), { s: 19, a: 'left', c: MUTED });
  // inner panel
  R(64, 312, 1072, 138, { r: 20, fill: '#140b26', stroke: '#2e2150', sw: 1.5 });
  // remaining
  T(1104, 352, 'المتبقي', { s: 19, c: MUTED });
  const rem = String(d.remaining);
  T(1104, 392, rem, { s: 26, b: true, f: MONO });
  T(1104 - monoW(rem, 26) - 10, 394, d.remUnit || 'مهمة', { s: 22, b: true });
  PATH(958, 372, 'M-16,-14v28a16,6 0 0,0 32,0v-28z', { fill: P2 });
  PATH(958, 372, 'M-16,-14a16,6 0 1,0 32,0a16,6 0 1,0 -32,0z', { fill: P3 });
  PATH(958, 372, 'M-16,-3a16,6 0 0,0 32,0 M-16,7a16,6 0 0,0 32,0', { stroke: '#140b26', sw: 2.5 });
  L(918, 338, 918, 424, '#3b2a63');
  // engine
  T(884, 352, 'المحرك', { s: 19, c: MUTED });
  T(884, 392, d.engine || 'MASTER', { s: 19, b: true, f: MONO, c: '#ece6ff' });
  PATH(692, 372, 'M-14,-14h28v28h-28z', { stroke: P2, sw: 2.5 });
  R(684, 364, 16, 16, { r: 3, fill: P2 });
  PATH(692, 372, 'M-7,-14v-6 M0,-14v-6 M7,-14v-6 M-7,14v6 M0,14v6 M7,14v6 M-14,-7h-6 M-14,0h-6 M-14,7h-6 M14,-7h6 M14,0h6 M14,7h6', { stroke: P2, sw: 2.5 });
  L(654, 338, 654, 424, '#3b2a63');
  // current operation
  C(626, 344, 6, { fill: P });
  T(610, 344, 'العملية الحالية', { s: 20, b: true, c: P3 });
  T(624, 382, d.opTitle || '', { s: 26, b: true });
  if (d.opSub) T(624, 418, d.opSub, { s: 17, c: '#9d8fbf', f: MONO });
  else T(624, 418, RL(d.opDesc || ''), { s: 18, c: '#9d8fbf' });
  // gear with rotating rings
  const gx = 148, gy = 381;
  ARC(gx, gy, 50, 54, 0, Math.PI * 2, '#2a1d45');
  for (let q = 0; q < 3; q++) { const a = rot + q * 2.094; ARC(gx, gy, 50, 54, a, a + 1.2, P, 0.95); }
  ARC(gx, gy, 40, 42, -rot * 0.6, -rot * 0.6 + 4.2, '#4c3a7a');
  let g = '';
  for (let t = 0; t < 8; t++) {
    const a = rot * 0.5 + t * Math.PI / 4;
    const pts = [[a - 0.22, 18], [a - 0.16, 25], [a + 0.16, 25], [a + 0.22, 18], [a + Math.PI / 4 - 0.22, 18]];
    pts.forEach(([ang, r], i) => { g += (t === 0 && i === 0 ? 'M' : 'L') + (Math.sin(ang) * r).toFixed(1) + ',' + (-Math.cos(ang) * r).toFixed(1); });
  }
  PATH(gx, gy, g + 'Z', { fill: P2 });
  C(gx, gy, 8, { fill: '#140b26' });
  // counters
  L(24, 470, 1176, 470, '#24183d'); L(24, 576, 1176, 576, '#24183d');
  L(421, 492, 421, 556, '#3b2a63'); L(779, 492, 779, 556, '#3b2a63');
  const col = (cx, label, num, icon, color) => {
    T(cx + 70, 500, label, { s: 19, c: MUTED });
    T(cx + 70, 540, String(num), { s: 34, b: true, f: MONO });
    icon(cx - 80, 522, color);
  };
  col(242, 'المكتملة', d.done, (x, y) => { C(x, y, 19, { fill: P2 }); PATH(x, y, 'M-8,0l5.5,5.5l10,-10', { stroke: '#140b26', sw: 3.5 }); });
  col(600, 'في الانتظار', d.pending, (x, y) => { C(x, y, 18, { stroke: P2, sw: 3.5 }); PATH(x, y, 'M0,-10v10l7,5', { stroke: P2, sw: 3 }); });
  col(957, 'الفاشلة', d.failed, (x, y) => { C(x, y, 18, { stroke: d.failed ? '#f87171' : P2, sw: 3.5 }); PATH(x, y, 'M0,-9v10 M0,8v0.5', { stroke: d.failed ? '#f87171' : P2, sw: 3.5 }); });
  // footer
  PATH(70, 606, 'M-6,-8l14,8l-14,8z', { fill: P });
  const rid = d.runId || '-';
  T(88, 606, rid, { s: 18, a: 'left', f: MONO, c: '#d6ccf5' });
  T(88 + monoW(rid, 18) + 12, 606, 'رقم التشغيل', { s: 18, a: 'left', c: MUTED });
  const live = d.state === 'running' || d.state === 'locked';
  C(1126, 606, 6, { fill: live ? '#22c55e' : DIM });
  T(1110, 606, live ? 'بث مباشر' : 'انتهى التشغيل', { s: 19, b: true, c: live ? '#4ade80' : MUTED });
  if (d.elapsed) T(1110 - (live ? 100 : 150), 606, d.elapsed, { s: 17, f: MONO, c: DIM });
  return { $schema: 'https://vega.github.io/schema/vega/v5.json', width: 1200, height: 660, padding: 0, background: '#07040d', marks: M };
}

// ---- map the real run state to the card ----
const j = $input.first().json || {};
let P = null;
try { P = typeof j.progress === 'string' ? JSON.parse(j.progress || 'null') : j.progress; } catch (e) { P = null; }
if (!P || !P.chat_id || !P.msg_id) return [];
const mode = String(P.mode || 'FULL_SCAN');
const step = String(j.step || 'start');
const i = Number(j.i || 0), n = Number(j.n || 0);
let S = {};
const rawSt = String(j.status || '');
if (rawSt.trim().startsWith('{')) { try { S = JSON.parse(rawSt); } catch (e) { S = {}; } } else if (rawSt) S = { st: rawSt };
const N = x => Math.max(0, Number(x) || 0);
const LABEL = { FULL_SCAN: 'فحص كامل', ANALYZE_QUEUE: 'تحليل الفرص المستنية', REBUILD_REPORT: 'إعادة إرسال آخر تقرير', MANUAL_INTAKE: 'تحليل إعلان', RETRY_FAILED_SOURCES: 'إعادة المصادر الفاشلة', TEST_SOURCE: 'اختبار مصدر' };
const doScan = ['FULL_SCAN', 'RETRY_FAILED_SOURCES', 'MANUAL_INTAKE', 'TEST_SOURCE'].includes(mode);
const doAn = ['FULL_SCAN', 'RETRY_FAILED_SOURCES', 'ANALYZE_QUEUE', 'MANUAL_INTAKE'].includes(mode);
const phases = [{ k: 'prep', t: 'تجهيز التشغيل', w: 5 }];
if (doScan) phases.push({ k: 'scan', t: mode === 'MANUAL_INTAKE' ? 'استلام الإعلان' : 'فحص المصادر', w: mode === 'MANUAL_INTAKE' ? 5 : 30 });
if (doAn) phases.push({ k: 'analyze', t: 'تحليل الفرص بالـ AI', w: 55 });
phases.push({ k: 'report', t: 'تجهيز وإرسال التقرير', w: 10 });
const idx = k => phases.findIndex(p => p.k === k);
let cur = 0, frac = 0;
if (step === 'start') cur = doScan ? idx('scan') : doAn ? idx('analyze') : idx('report');
else if (step === 'scan') { cur = idx('scan'); frac = n ? i / n : 0; }
else if (step === 'scan_done') cur = doAn ? idx('analyze') : idx('report');
else if (step === 'analyze_start') { cur = idx('analyze'); frac = n ? (i - 1) / n : 0; }
else if (step === 'analyze') { cur = idx('analyze'); frac = n ? i / n : 0; }
else if (step === 'report') cur = idx('report');
else if (step === 'done') cur = phases.length;
if (cur < 0) cur = phases.length - 1;
const totalW = phases.reduce((s, p) => s + p.w, 0);
let doneW = 0; for (let q = 0; q < Math.min(cur, phases.length); q++) doneW += phases[q].w;
const pct = step === 'done' ? 100 : step === 'locked' ? 0 : Math.min(99, Math.round(((doneW + (phases[cur] ? phases[cur].w * frac : 0)) / totalW) * 100));
const secs = P.started ? Math.max(0, Math.round((Date.now() - new Date(P.started).getTime()) / 1000)) : 0;
const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const hasAr = s => /[؀-ۿ]/.test(String(s || ''));
const clip = (s, k) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > k ? s.slice(0, k - 1) + '…' : s; };
const d = { state: 'running', pct, stageNo: Math.min(cur, phases.length), stageTotal: phases.length, runId: P.run_id || '', tick: Math.floor(Date.now() / 1000), elapsed: mmss(secs),
  remaining: 0, remUnit: 'مرحلة', engine: 'MASTER', opTitle: '', opDesc: '', opSub: '', done: 0, pending: 0, failed: 0, statusLine: '' };
const f = N(S.f);
if (step === 'start') {
  Object.assign(d, { opTitle: 'تجهيز التشغيل', opDesc: 'بقفل التشغيل وبجهّز المصادر والإعدادات.', statusLine: 'جارِ التجهيز...', remaining: phases.length - cur, remUnit: 'مراحل' });
} else if (step === 'scan') {
  Object.assign(d, { engine: 'SOURCE_SCANNER', opTitle: phases[cur].t, opDesc: 'بيسحب الإعلانات الجديدة من كل مصدر.', statusLine: 'جارِ فحص المصادر...', remaining: N(n - i), remUnit: 'مصدر', done: N(i - f), pending: N(n - i), failed: f });
} else if (step === 'scan_done') {
  Object.assign(d, { opTitle: 'فرز الفرص الجديدة', opDesc: 'بيرتّب الفرص الجديدة ويجهّزها للتحليل.', statusLine: 'خلص الفحص، بيجهّز التحليل...', remaining: N(S.q), remUnit: 'فرصة', done: N(S.ok), pending: N(S.q), failed: f });
} else if (step === 'analyze_start' || step === 'analyze') {
  const started = step === 'analyze_start';
  const left = started ? N(n - i + 1) : N(n - i);
  const t = clip(S.t, 40);
  Object.assign(d, { engine: 'AI_ANALYST', opTitle: 'تحليل الفرص المجمعة', opDesc: 'يتم معالجة المهام وتقييم جدواها.', opSub: started && t && !hasAr(t) ? t : '',
    statusLine: 'جارِ تحليل الفرص...', remaining: left, remUnit: 'فرصة', done: N((started ? i - 1 : i) - f), pending: left, failed: f });
} else if (step === 'report') {
  Object.assign(d, { engine: 'REPORTER', opTitle: 'بناء التقرير وإرساله', opDesc: 'بيجمع النتايج ويبعتلك التقرير على تيليجرام.', statusLine: 'ثواني وخلاص...', remaining: 1, remUnit: 'خطوة', done: N(S.ok), pending: 0, failed: f });
} else if (step === 'done') {
  const st = String(S.st || 'DONE');
  d.state = st === 'FAILED' ? 'failed' : st === 'DONE_WITH_WARNINGS' ? 'warn' : 'done';
  Object.assign(d, { opTitle: d.state === 'failed' ? 'التشغيل فيه مشكلة' : 'اكتمل التشغيل', opDesc: d.state === 'failed' ? 'التفاصيل اتسجلت في سجل الأخطاء.' : 'التقرير وصلك في رسالة تحت.',
    statusLine: d.state === 'failed' ? 'وقف بسبب خطأ' : 'خلص التشغيل', remaining: N(S.ql), remUnit: 'فرصة مستنية', done: N(S.ok) + N(S.an), pending: N(S.ql), failed: f });
} else if (step === 'locked') {
  Object.assign(d, { state: 'locked', opTitle: 'فيه تشغيل تاني شغّال', opDesc: 'استنى لما يخلص وبعدين جرّب تاني.', statusLine: 'في الانتظار', stageNo: 0 });
}
const spec = JSON.stringify(cardSpec(d));
const label = LABEL[mode] || mode;
const caption = step === 'done'
  ? (d.state === 'failed' ? '⚠️ <b>خلص بس فيه مشكلة</b>' : '✅ <b>خلصت!</b>') + '  •  ' + label + '  •  ⏱ ' + mmss(secs)
  : step === 'locked' ? '⏸ <b>فيه تشغيل تاني شغّال دلوقتي</b>' : '⏳ <b>ODIN شغّال…</b>  •  ' + label + '  •  <b>' + pct + '%</b>';
const media = JSON.stringify({ type: 'photo', media: 'attach://card', caption: '‏' + caption, parse_mode: 'HTML' });
return [{ json: { chat_id: String(P.chat_id), message_id: Number(P.msg_id), spec, media, caption: '‏' + caption + '\n‏' + d.opTitle + '  •  ' + d.stageNo + '/' + d.stageTotal } }];
