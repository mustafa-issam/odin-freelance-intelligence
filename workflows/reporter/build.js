// ODIN Telegram report v2: infographic photo + dashboard summary + one rich card per recommended job
// (with "open job" button), an AI playbook message, a copyable proposal, then a compact watch/skip list.
// Every item = one Telegram message: kind 'photo' | 'text' | 'button'.
const inp = $('Reporter Input').first().json;
const S = {};
for (const r of $('Load Settings').all()) if (r.json.key) S[r.json.key] = r.json.value;
const scan = inp.scan || {}, an = inp.analysis || {};
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cut = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const RLM = '‏';
const rtl = t => t.split('\n').map(l => (l ? RLM + l : l)).join('\n');
const SEP = '━━━━━━━━━━━━━━━━━━';
const BAND = { EXCELLENT: '🟢 ممتازة', GOOD: '🟢 جيدة', POSSIBLE: '🟡 محتملة', WEAK: '🔴 ضعيفة' };
const SQ = { EXCELLENT: '🟩', GOOD: '🟩', POSSIBLE: '🟨', WEAK: '🟥' };
const bar = (score, band) => { const n = Math.max(0, Math.min(10, Math.round(Number(score || 0) / 10))); return (SQ[band] || '🟦').repeat(n) + '⬜'.repeat(10 - n); };
const mini = p => { const n = Math.max(0, Math.min(10, Math.round(Number(p || 0) / 10))); return '▰'.repeat(n) + '▱'.repeat(10 - n); };
const VERDICT = { FULLY_AUTOMATABLE: 'يتعمل بالـ AI بالكامل تقريبًا', MOSTLY_AI_WITH_REVIEW: 'AI في الأغلب + مراجعة منك', AI_ASSISTED: 'شغلك بمساعدة الـ AI', HUMAN_SPECIALIST_REQUIRED: 'محتاج متخصص', NOT_FEASIBLE: 'مش ممكن تنفيذه', UNKNOWN: 'غير محدد' };
const REC = { APPLY_CANDIDATE: '✅ قدّم عليها بعد ما تراجع العرض', REVIEW_THEN_APPLY: '🟡 راجعها كويس وبعدين قرر', WATCH: '👀 تابعها', SKIP: '⛔ تخطّاها' };
const COMP = { low: '🟢 قليلة', medium: '🟡 متوسطة', high: '🔴 عالية', unknown: '⚪ مش معروفة' };
const TYPE = { FREELANCE_PROJECT: 'مشروع حر', MICROTASK: 'مهمة صغيرة', CONTEST: 'مسابقة (الجائزة مش مضمونة)', CONTRACT: 'عقد', PART_TIME_JOB: 'دوام جزئي', FULL_TIME_JOB: 'دوام كامل', INTERNSHIP: 'تدريب', VOLUNTEER: 'تطوع', UNKNOWN: 'نوع غير معروف' };
const COMPN = [['ai_feasibility', '🤖 الأتمتة', 20], ['profitability', '💰 الربح', 20], ['skills_fit', '🧠 مهاراتك', 15], ['ease_time', '⏱ السهولة', 15], ['clarity', '📝 الوضوح', 10], ['repeat_client_potential', '🔁 تكرار العميل', 10], ['delivery_risk_low', '🛡 الأمان', 10]];
const NUM = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣'];
const now = new Date();
const dateStr = now.toLocaleString('ar-EG', { timeZone: 'Africa/Cairo', weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
const msgs = [];
const push = (kind, text, extra) => msgs.push({ kind, text: text.length > 4000 ? text.slice(0, 3990) + '…' : text, ...(extra || {}) });

const top = Number(S.top_cards_in_report || 5);
const all = (an.cards || []).slice();
const rec = all.filter(c => c.recommendation === 'APPLY_CANDIDATE' || c.recommendation === 'REVIEW_THEN_APPLY').slice(0, top);
const watch = all.filter(c => c.recommendation === 'WATCH');
const skip = all.filter(c => c.recommendation === 'SKIP');
// Quiet runs (every 2 hours): stay silent unless something worth applying appeared; full cards only for score >= alert_min_score.
const quiet = inp.quiet === true;
const alertMin = Number(S.alert_min_score || 75);
const hot = rec.filter(c => Number(c.score) >= alertMin);
const warm = rec.filter(c => Number(c.score) < alertMin);
if (quiet && !rec.length) return [];

// ---------- 1) infographic (QuickChart: free, no account; only rank, platform and score are sent) ----------
if (!quiet && String(S.report_infographic || 'true') !== 'false' && all.length) {
  const chartCards = all.slice(0, 8);
  const color = b => ({ EXCELLENT: '#22c55e', GOOD: '#4ade80', POSSIBLE: '#facc15', WEAK: '#f87171' }[b] || '#60a5fa');
  const thr = Number(S.score_threshold || 65);
  const cfg = {
    type: 'horizontalBar',
    data: { labels: chartCards.map((c, i) => '#' + (i + 1) + ' ' + String(c.platform || '').slice(0, 14)), datasets: [{ data: chartCards.map(c => c.score), backgroundColor: chartCards.map(c => color(c.band)), barThickness: 26 }] },
    options: {
      legend: { display: false },
      title: { display: true, text: ['ODIN  |  Opportunity scores', 'green = recommended   yellow = watch   red = skip   (dashed line = ' + thr + ')'], fontColor: '#e2e8f0', fontSize: 18 },
      scales: { xAxes: [{ ticks: { min: 0, max: 100, stepSize: 10, fontColor: '#94a3b8' }, gridLines: { color: 'rgba(148,163,184,0.15)' } }], yAxes: [{ ticks: { fontColor: '#e2e8f0', fontSize: 14 }, gridLines: { display: false } }] },
      annotation: { annotations: [{ type: 'line', mode: 'vertical', scaleID: 'x-axis-0', value: thr, borderColor: '#38bdf8', borderWidth: 2, borderDash: [6, 4] }] },
      plugins: { datalabels: { anchor: 'end', align: 'right', color: '#ffffff', font: { weight: 'bold', size: 14 } } }
    }
  };
  const h = 150 + chartCards.length * 48;
  const url = 'https://quickchart.io/chart?bkg=%230f172a&w=900&h=' + h + '&f=png&c=' + encodeURIComponent(JSON.stringify(cfg));
  push('photo', rtl('📊 <b>خريطة درجات فرص اليوم</b>\n🟢 مرشحة  •  🟡 متابعة  •  🔴 تخطّي'), { photo_url: url });
}

// ---------- 2) dashboard summary ----------
const D = [];
D.push('🧭 <b>ODIN  •  تقرير الفرص</b>');
D.push('📅 ' + esc(dateStr));
if (inp.mode === 'TEST_SOURCE') D.push('🧪 اختبار مصدر: <b>' + esc(inp.source_id || '') + '</b>');
if (inp.mode === 'MANUAL_INTAKE') D.push('✍️ تحليل إعلان أدخلته بنفسك');
D.push('');
D.push(SEP);
D.push('📊 <b>نظرة سريعة</b>');
D.push('');
if (all.length) {
  D.push('🟢 مرشحة للتقديم:  <b>' + rec.length + '</b>');
  D.push('🟡 تحت المتابعة:  <b>' + watch.length + '</b>');
  D.push('🔴 اتستبعدت بعد التحليل:  <b>' + skip.length + '</b>');
  D.push('');
}
if (scan.sources_checked) {
  D.push('🌐 المصادر:  <b>' + (scan.sources_ok || 0) + '/' + scan.sources_checked + '</b> ' + (scan.sources_failed ? '⚠️' : '✅'));
  D.push('📥 إعلانات جديدة:  <b>' + (scan.new_jobs || 0) + '</b>  من ' + (scan.jobs_found || 0));
  D.push('🎯 مناسبة للعمل الحر:  <b>' + (scan.freelance_eligible_new || 0) + '</b>');
  for (const f of (scan.failed_sources || []).slice(0, 4)) D.push('   ❌ ' + esc(f.name || f.source_id) + ': ' + esc(cut(f.error, 70)));
}
const GS = { OK: '✅ شغال', QUOTA_LIMITED: '⏸ الحصة المجانية خلصت، الباقي بكرة', ERRORS: '⚠️ فيه أخطاء', NO_MODEL: '⚠️ مفيش موديل متاح', SKIPPED: '➖ ماشتغلش المرة دي' };
D.push('🤖 التحليل:  <b>' + (an.analyzed || 0) + '</b> فرصة  •  Gemini ' + (GS[an.gemini_status] || GS.SKIPPED));
if (an.queued_left != null && an.queued_left > 0) D.push('⏳ مستنية تحليل:  <b>' + an.queued_left + '</b>');
if (an.proposals_blocked) D.push('⛔ عروض اتحجبت لأن فيها ادعاء خبرة:  <b>' + an.proposals_blocked + '</b>');
if (an.profile_empty) D.push('⚠️ ملف قدراتك فاضي، فدرجة "مهاراتك" محدودة.');
for (const e of (inp.errors || []).slice(0, 3)) D.push('⚠️ ' + esc(cut(e, 120)));
D.push(SEP);
D.push('');
if (rec.length) {
  const b = rec[0];
  D.push('🏆 <b>أحسن فرصة النهارده</b>');
  D.push('<a href="' + esc(b.url) + '">' + esc(cut(b.title, 90)) + '</a>');
  D.push(bar(b.score, b.band) + '  <b>' + b.score + '</b>');
  D.push('');
  D.push('👇 التفاصيل وخطة الحل بالـ AI في الرسايل الجاية');
} else if (all.length) {
  D.push('ℹ️ <b>مفيش فرصة عدّت حد الترشيح (' + Number(S.score_threshold || 65) + ') المرة دي.</b>');
  D.push('👇 تحت الأقرب للترشيح وسبب كل واحدة');
} else {
  D.push((an.deferred || 0) > 0 ? '⏸ التحليل اتأجل بسبب حدود Gemini المجانية وهيكمل في الدورة الجاية.' : 'ℹ️ مفيش فرص جديدة اتحللت في الدورة دي.');
}
if (!quiet) push('text', rtl(D.join('\n')));
else {
  const ln = c => (SQ[c.band] || '▪️') + ' <b>' + c.score + '</b>  •  <a href="' + esc(c.url) + '">' + esc(cut(c.title, 70)) + '</a>  •  ' + esc(c.platform);
  const A = [];
  A.push(hot.length ? '🔔 <b>ODIN  •  فرصة قوية لسه نازلة!</b>' : '🔔 <b>ODIN  •  فرص جديدة تستاهل نظرة</b>');
  A.push('📅 ' + esc(dateStr));
  A.push('');
  if (hot.length) { A.push('🔥 سكورها ' + alertMin + ' أو أكتر:  <b>' + hot.length + '</b>'); for (const c of hot) A.push(ln(c)); A.push(''); A.push('👇 التفاصيل والعرض الجاهز في الرسايل الجاية'); }
  if (warm.length) { if (hot.length) A.push(''); A.push('🟢 <b>مرشحة برضه</b> (افتحها لو عندك وقت):'); for (const c of warm) A.push(ln(c)); }
  A.push('');
  A.push('⚡ الفرص الحلوة بتتاخد بسرعة، قدّم بدري.');
  push('text', rtl(A.join('\n')));
}

// ---------- 3) card + AI playbook + proposal per recommended opportunity ----------
(quiet ? hot : rec).forEach((c, i) => {
  const C = [];
  const h = c.hours || {};
  C.push('🏆 <b>فرصة #' + (i + 1) + '</b>   ' + (BAND[c.band] || ''));
  C.push('<b>' + esc(cut(c.title, 140)) + '</b>');
  C.push('');
  C.push(bar(c.score, c.band) + '  <b>' + c.score + '/100</b>');
  C.push('🎯 الثقة في التحليل:  <b>' + c.confidence + '%</b>');
  C.push('');
  C.push('🏷 ' + esc(c.platform) + '  •  ' + esc(TYPE[c.job_type] || c.job_type));
  C.push('💰 الميزانية:  <b>' + esc(c.budget_text || 'مش مذكورة') + '</b>');
  C.push('💵 الصافي المتوقع:  ' + esc(c.net));
  C.push('🔥 المنافسة:  ' + (COMP[c.competition] || esc(c.competition)) + (c.bids != null ? '  (' + c.bids + ' عرض)' : ''));
  C.push('⏱ الوقت:  ' + esc((h.min != null ? h.min : '?') + '–' + (h.max != null ? h.max : '?')) + ' ساعة');
  C.push('🤖 الأتمتة:  ' + mini(c.automation_percent) + '  ' + c.automation_percent + '%');
  C.push('🛠 ' + esc(VERDICT[c.verdict] || c.verdict));
  C.push('');
  C.push('🧩 <b>العميل محتاج إيه؟</b>');
  C.push(esc(cut(c.client_problem || c.summary, 380)));
  C.push('');
  C.push('📐 <b>تفصيل الدرجة</b>');
  const comp = c.components || {};
  for (let k = 0; k < COMPN.length; k += 2) C.push(COMPN.slice(k, k + 2).map(([key, l, m]) => l + ' <b>' + (comp[key] != null ? comp[key] : '?') + '</b>/' + m).join('      '));
  if ((c.red_flags || []).length) { C.push(''); C.push('🚩 <b>انتبه:</b> ' + esc(c.red_flags.map(f => cut(f.note || f.code, 90)).join(' • '))); }
  if ((c.questions || []).length) {
    C.push('');
    C.push('❓ <b>اسأل العميل قبل ما تبدأ</b>');
    for (const q of c.questions.slice(0, 3)) C.push('• ' + esc(cut(q, 160)));
  }
  C.push('');
  C.push(esc(REC[c.recommendation] || ''));
  C.push('🆔 <code>' + esc(c.job_id) + '</code>');
  push(c.url ? 'button' : 'text', rtl(C.join('\n')), { button_text: '🔗 افتح الإعلان وقدّم', button_url: c.url || '' });

  const p = c.plan || null;
  if (p && Array.isArray(p.steps) && p.steps.length) {
    const P = [];
    P.push('🚀 <b>خطة الحل بالذكاء الاصطناعي</b>  •  فرصة #' + (i + 1));
    if (p.summary_ar) P.push('💡 ' + esc(cut(p.summary_ar, 260)));
    P.push('');
    if (p.start_here_ar) { P.push('▶️ <b>ابدأ دلوقتي بـ:</b>'); P.push(esc(cut(p.start_here_ar, 260))); P.push(''); }
    P.push(SEP);
    p.steps.slice(0, 7).forEach((s, k) => {
      P.push('');
      P.push((NUM[k] || '▪️') + ' <b>' + esc(cut(s.title_ar, 90)) + '</b>' + (s.minutes ? '   ⏱ ' + esc(s.minutes) + ' د' : ''));
      const how = s.how_ar || s.detail_ar;
      if (how) P.push('   ↳ ' + esc(cut(how, 260)));
      if (s.tool) P.push('   🧰 الأداة: <b>' + esc(cut(s.tool, 60)) + '</b>' + (String(s.human_review) === 'true' ? '  •  👁 راجعها بنفسك' : ''));
      if (s.prompt) P.push('   💬 البرومبت (دوس عليه يتنسخ):\n<code>' + esc(cut(s.prompt, 600)) + '</code>');
      if (s.output_ar) P.push('   📦 الناتج: ' + esc(cut(s.output_ar, 160)));
    });
    P.push('');
    P.push(SEP);
    if ((p.inputs_needed_ar || []).length) P.push('📥 <b>اطلب من العميل:</b> ' + esc(p.inputs_needed_ar.slice(0, 4).map(x => cut(x, 80)).join(' • ')));
    if ((p.qa_tests_ar || []).length) { P.push('✅ <b>قبل التسليم اتأكد من:</b>'); for (const q of p.qa_tests_ar.slice(0, 4)) P.push('   ☑️ ' + esc(cut(q, 150))); }
    if ((p.outputs_ar || []).length) P.push('🎁 <b>هتسلّم:</b> ' + esc(p.outputs_ar.slice(0, 3).map(x => cut(x, 90)).join(' • ')));
    if (p.est_hours) P.push('⏳ الوقت الكلي التقريبي:  <b>' + esc(p.est_hours) + ' ساعة</b>');
    let pt = rtl(P.join('\n'));
    if (pt.length > 3950) { pt = pt.slice(0, 3900); pt = pt.slice(0, pt.lastIndexOf('\n')) + '\n…'; }
    push('text', pt);
  }

  if (c.proposal) {
    // v2.1: one block per language. <pre><code class="language-X"> shows a labelled block with Telegram's own Copy button
    // (Telegram's copy_text inline button is capped at 256 chars, too short for a proposal).
    const blocked = c.approval_status === 'BLOCKED_NEEDS_EDIT';
    const LN = { ar: 'عربي', en: 'English' };
    const clean = t => String(t || '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 1700);
    const block = (t, l) => '<pre><code class="language-' + ({ ar: 'Arabic', en: 'English' }[l] || 'text') + '">' + esc(clean(t)) + '</code></pre>';
    const versions = [[c.proposal, c.proposal_language || (/[\u0600-\u06FF]/.test(c.proposal) ? 'ar' : 'en')]];
    if (c.proposal_alt) versions.push([c.proposal_alt, c.proposal_language_alt || (versions[0][1] === 'ar' ? 'en' : 'ar')]);
    const H = [];
    H.push(blocked ? '⛔ <b>مسودة العرض محجوبة</b>  •  فرصة #' + (i + 1) : '📝 <b>مسودة العرض جاهزة</b>  •  فرصة #' + (i + 1));
    if (blocked) H.push('فيها ادعاء مش في ملفك: ' + esc(String(c.claim_validation).replace('FAILED: ', '')) + '. عدّلها قبل ما تستخدمها.');
    else {
      H.push(versions.length > 1 ? '🌐 نسختين: ' + versions.map(v => LN[v[1]] || v[1]).join(' و ') + '. اختار لغة الإعلان، أو لغة العميل لو باينة.' : '🌐 النسخة: ' + (LN[versions[0][1]] || versions[0][1]));
      H.push('📋 دوس على زرار Copy اللي فوق المربع (أو دوس على المربع نفسه) يتنسخ كله.');
      H.push('✍️ كمّل الأقواس [ ] بحاجات حقيقية، وابعته بنفسك من المنصة.');
    }
    const head = rtl(H.join('\n'));
    const blocks = versions.map(v => block(v[0], v[1]));
    const one = head + '\n\n' + blocks.join('\n');
    if (one.length <= 4000) push('text', one);
    else { push('text', head + '\n\n' + blocks[0]); for (const b of blocks.slice(1)) push('text', b); }
  }
});

// ---------- 4) watch list + skipped + footer ----------
const W = [];
const line = c => (SQ[c.band] || '▪️') + ' <b>' + c.score + '</b>  •  <a href="' + esc(c.url) + '">' + esc(cut(c.title, 70)) + '</a>';
if (watch.length) {
  W.push('👀 <b>تحت المتابعة</b>  (قريبة من الترشيح)');
  W.push('');
  for (const c of watch.slice(0, 6)) {
    W.push(line(c));
    W.push('      🏷 ' + esc(c.platform) + '  •  ناقصها: ' + esc(cut((c.gate_reasons || []).join('، '), 110)));
    W.push('');
  }
}
if (skip.length) {
  W.push('⛔ <b>اتستبعدت</b>');
  W.push('');
  for (const c of skip.slice(0, 8)) {
    const why = (c.red_flags || []).length ? '🚩 ' + cut(c.red_flags[0].note || c.red_flags[0].code, 70) : cut((c.gate_reasons || []).slice(-1)[0] || '', 70);
    W.push(line(c));
    W.push('      ' + esc(why));
  }
  W.push('');
}
W.push(SEP);
W.push('🛡 ODIN مبيقدّمش ولا بيكلم أي عميل. القرار والإرسال منك.');
W.push('⭐ قيّم كل فرصة من الزراير اللي تحت الكارت بتاعها (قدّمت / اتقبلت / اترفضت / مش مناسبة)، ODIN بيتعلم منها.');
if (!quiet) push('text', rtl(W.join('\n')));

const created = now.toISOString();
const chat = String(S.telegram_chat_id || '');
return msgs.map((m, i) => ({ json: { run_id: inp.run_id, part: i + 1, total_parts: msgs.length, kind: m.kind, text: m.text, photo_url: m.photo_url || '', button_text: m.button_text || '', button_url: m.button_url || '', status: 'PENDING', created_at: created, chat_id: chat } }));
