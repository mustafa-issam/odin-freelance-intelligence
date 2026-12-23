// Builds one Telegram reminder per due job, with a ready follow-up message (in the proposal's language) that YOU send yourself.
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cut = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const RLM = '‏';
const rtl = t => t.split('\n').map(l => (l ? RLM + l : l)).join('\n');
const jobs = {}, langs = {};
for (const it of $('Get Job').all()) { const j = it.json || {}; if (j.job_id) jobs[j.job_id] = j; }
for (const it of $('Get Analysis').all()) { const a = it.json || {}; if (a.job_id && a.proposal_language) langs[a.job_id] = a.proposal_language; }
const ARP = ['mostaql', 'khamsat', 'ureed', 'nafezly', 'kafiil', 'bahr'];
const out = [];
for (const it of $('Find Due').all()) {
  const d = it.json;
  const j = jobs[d.job_id];
  if (!j) continue;
  const title = cut(j.title || 'المشروع', 90);
  const plat = String(j.platform || '');
  const lang = langs[d.job_id] || (/[\u0600-\u06FF]/.test(title) || ARP.some(p => plat.toLowerCase().includes(p)) ? 'ar' : 'en');
  const last = d.reminder_no >= d.max_reminders;
  const msg = lang === 'ar'
    ? (d.reminder_no === 1
      ? 'مرحبًا، أتمنى أن تكون بخير.\nأود المتابعة بخصوص عرضي على مشروع «' + title + '». ما زلت مهتمًا به وجاهزًا للبدء فورًا، وإذا احتجت أي توضيح أو تفاصيل إضافية قبل اتخاذ القرار فأنا في الخدمة.\nشكرًا لوقتك.'
      : 'مرحبًا مرة أخرى،\nأردت فقط التأكد من وصول عرضي على «' + title + '». إذا كان المشروع ما زال متاحًا يسعدني مناقشة التفاصيل في أي وقت يناسبك.\nشكرًا لك.')
    : (d.reminder_no === 1
      ? 'Hi, I hope you are doing well.\nI wanted to follow up on my proposal for "' + title + '". I am still very interested and ready to start right away. If you need any clarification or more details before deciding, I am happy to help.\nThanks for your time!'
      : 'Hi again,\nJust checking whether you had a chance to review my proposal for "' + title + '". If the project is still open, I would be glad to discuss the details whenever suits you.\nThank you!');
  const L = [];
  L.push('⏰ <b>متابعة عرض</b>  •  تذكير ' + d.reminder_no + ' من ' + d.max_reminders);
  L.push('قدّمت على:  <b>' + esc(title) + '</b>' + (plat ? '  (' + esc(plat) + ')' : ''));
  L.push('من <b>' + d.days_since + ' ' + (d.days_since >= 3 && d.days_since <= 10 ? 'أيام' : 'يوم') + '</b> ومفيش تحديث متسجل.');
  L.push('');
  L.push('📨 لو العميل لسه مردش، ابعتله رسالة متابعة قصيرة من المنصة. دي مسودة جاهزة (دوس Copy):');
  const head = rtl(L.join('\n'));
  const T = [];
  T.push('✅ لو رد عليك أو اتحسمت، دوس الزرار المناسب تحت عشان ODIN يتعلم ويوقف التذكير.');
  if (last) T.push('🔕 ده آخر تذكير للفرصة دي.');
  T.push('🛡 ODIN مبيبعتش حاجة للعميل، الإرسال منك.');
  T.push('🆔 <code>' + esc(d.job_id) + '</code>');
  const text = head + '\n<pre><code class="language-' + (lang === 'ar' ? 'Arabic' : 'English') + '">' + esc(msg) + '</code></pre>\n' + rtl(T.join('\n'));
  const url = String(j.canonical_url || '');
  out.push({ json: { job_id: d.job_id, reminder_no: d.reminder_no, chat_id: d.chat_id, text, url, has_url: /^https?:\/\//.test(url) } });
}
return out;
