// Free pre-filter (no AI, costs nothing): before Gemini, take queued jobs that clearly don't fit out of the queue,
// and give a ranking bonus to jobs that match the confirmed skills. Every rule and list is editable in odin_settings.
// A filtered job gets status EXCLUDED + exclusion_reason starting with "فلتر مجاني:"; set it back to QUEUED to undo.
const input = $('Analyzer Input').first().json;
const S = {};
for (const r of $('Load Settings').all()) if (r.json.key) S[r.json.key] = r.json.value;
const terms = (v, d) => String(v == null || v === '' ? d : v).split(/[,،\n]/).map(s => s.trim().toLowerCase()).filter(Boolean);
const D_SKILLS = 'html, css, javascript, python, script, automation, automate, n8n, make.com, zapier, bot, telegram, whatsapp, chatbot, api, apps script, landing page, website, web page, wordpress, bug fix, data entry, excel, google sheets, spreadsheet, pdf, research, lead list, leads, content, article, blog, seo, copywriting, writer, writing, product description, social media, proofreading, resume, cv, cover letter, translation, translate, translator, arabic, localization, transcription, transcribe, subtitles, srt, captions, video, editing, editor, reels, shorts, tiktok, youtube, voice over, design, designer, logo, poster, flyer, banner, thumbnail, presentation, powerpoint, slides, canva, background removal, photo, image, marketing, email, newsletter, virtual assistant, customer service, customer support, prompt, chatgpt, gpt, برمجة, موقع, صفحة هبوط, أتمتة, اتمتة, بوت, سكربت, سكريبت, بايثون, ووردبريس, وردبريس, إدخال بيانات, ادخال بيانات, اكسل, إكسل, جوجل شيت, بيانات, كتابة, كاتب, محتوى, مقال, تسويق, ترجمة, مترجم, تفريغ, مونتاج, فيديو, تصميم, مصمم, شعار, لوجو, بوست, عرض تقديمي, باوربوينت, سوشيال, مساعد افتراضي, خدمة عملاء, ذكاء اصطناعي, تدقيق, تلخيص, صياغة, سيرة ذاتية';
const D_MISMATCH = 'ios, swift, swiftui, kotlin, flutter, react native, xamarin, .net, c#, asp.net, java, spring boot, php, laravel, ruby on rails, golang, rust, solidity, blockchain, smart contract, web3, nft, unity, unreal, c++, embedded, firmware, arduino, plc, autocad, solidworks, revit, blender, maya, kubernetes, devops, salesforce, sap, odoo, mobile app, android app, iphone app, accountant, bookkeeper, cpa, lawyer, attorney, فلاتر, تطبيق موبايل, تطبيق جوال, تطبيق اندرويد, تطبيق أندرويد, تطبيق ايفون, لارافيل, اوتوكاد, أوتوكاد, محاسب قانوني, محامي';
const D_BLOCK = 'homework, assignment help, do my assignment, write my essay, take my exam, take my online class, take my class, online exam, quiz help, thesis writing, dissertation, حل واجب, حل واجبات, حل امتحان, حل اختبار, بحث تخرج, مشروع تخرج, رسالة ماجستير, رسالة دكتوراه, adult content, onlyfans, nsfw, محتوى للكبار, casino, betting, gambling, قمار, مراهنات, fake reviews, buy reviews, buy google reviews, تقييمات وهمية, تقييمات مزيفة, hack account, hack instagram, hack facebook, اختراق حساب, تهكير, registration fee, pay a fee, رسوم تسجيل';
const skills = terms(S.prefilter_skill_terms, D_SKILLS);
const mismatch = terms(S.prefilter_mismatch_terms, D_MISMATCH);
const block = terms(S.prefilter_block_terms, D_BLOCK);
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const latin = /[a-z]/;
const mk = t => latin.test(t) ? new RegExp('(^|[^a-z0-9+#])' + esc(t) + '(?![a-z0-9+#])', 'i') : null;
const compile = list => list.map(t => ({ t, re: mk(t) }));
const SK = compile(skills), MM = compile(mismatch), BL = compile(block);
const hit = (list, text) => { const low = text.toLowerCase(); return list.filter(x => x.re ? x.re.test(low) : low.includes(x.t)).map(x => x.t); };
const RATE = { USD: 1, EUR: 1.1, GBP: 1.25, CAD: 0.72, AUD: 0.65, NZD: 0.6, SGD: 0.75, INR: 0.012, PKR: 0.0036, SAR: 0.27, AED: 0.27, EGP: 0.02 };
const enabled = String(S.prefilter_enabled || 'true') !== 'false' && !input.job_id;
const maxAge = Number(S.max_job_age_days || 7);
const maxBids = Number(S.prefilter_max_bids || 60);
const minUsd = Number(S.prefilter_min_budget_usd || 5);
const now = Date.now();
const rows = $('Get Candidate Jobs').all().map(i => i.json).filter(r => r && r.job_id && r.status === 'QUEUED');
const drops = [], bonus = {}, reasons = {};
const drop = (r, key, why) => { drops.push({ job_id: r.job_id, reason: 'فلتر مجاني: ' + why }); reasons[key] = (reasons[key] || 0) + 1; };
const seen = {};
const byPrio = rows.slice().sort((a, b) => Number(b.priority || 0) - Number(a.priority || 0) || String(b.published_at || '').localeCompare(String(a.published_at || '')));
for (const r of byPrio) {
  const title = String(r.title || '');
  const text = title + ' \n ' + String(r.description || '').slice(0, 1500);
  const sk = hit(SK, text), skT = hit(SK, title);
  bonus[r.job_id] = Math.min(15, sk.length * 3);
  if (!enabled) continue;
  const b = hit(BL, text);
  if (b.length) { drop(r, 'rejected_type', 'نوع شغل انت رافضه في ملفك (' + b[0] + ')'); continue; }
  const pub = Date.parse(r.published_at || '');
  if (pub && now - pub > maxAge * 864e5) { drop(r, 'too_old', 'أقدم من ' + maxAge + ' أيام، غالبًا اتاخدت'); continue; }
  const bids = r.bids_count == null || r.bids_count === '' ? null : Number(r.bids_count);
  if (bids != null && bids >= maxBids) { drop(r, 'too_many_bids', 'عليها ' + bids + ' عرض، المنافسة عالية جدًا'); continue; }
  const cur = String(r.currency || '').toUpperCase(), mx = Number(r.budget_max || 0);
  const hourly = /hour|hr\b|ساعة|بالساعة/i.test(String(r.budget_text || ''));
  if (!hourly && mx > 0 && RATE[cur] && mx * RATE[cur] < minUsd) { drop(r, 'tiny_budget', 'الميزانية ' + r.budget_text + ' أقل من ' + minUsd + ' دولار'); continue; }
  const mm = hit(MM, title);
  if (mm.length && !skT.length) { drop(r, 'skill_mismatch', 'محتاجة ' + mm[0] + ' ودي مش في ملف قدراتك'); continue; }
  const key = title.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, ' ').trim().slice(0, 70);
  if (key.length > 12 && seen[key]) { drop(r, 'duplicate', 'نفس عنوان فرصة تانية في الطابور'); continue; }
  seen[key] = r.job_id;
}
return [{ json: { enabled, checked: rows.length, dropped: drops.length, kept: rows.length - drops.length, reasons, drops, bonus } }];
