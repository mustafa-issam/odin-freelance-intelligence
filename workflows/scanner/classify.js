function allRuns(name) {
  const out = [];
  for (let r = 0; r < 300; r++) {
    let a;
    try { a = $(name).all(0, r); } catch (e) { break; }
    if (!a || !a.length) break;
    out.push(...a);
  }
  return out;
}
const input = $('Scan Input').first().json;
const settings = {};
for (const r of $('Load Settings').all()) if (r.json.key) settings[r.json.key] = r.json.value;
const list = v => String(v || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
const accepted = list(settings.accepted_job_types || 'FREELANCE_PROJECT,MICROTASK,CONTEST,CONTRACT').map(s => s.toUpperCase());
const keywords = list(settings.keywords);
const excluded = list(settings.excluded_keywords);
const esc = k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wordHit = (text, k) => !/[a-z0-9]/.test(k) ? text.includes(k) : new RegExp('(^|[^\\p{L}\\p{N}])' + esc(k) + '($|[^\\p{L}\\p{N}])', 'u').test(text);
const minBudget = Number(settings.min_budget || 0);
const maxAgeDays = Number(settings.max_job_age_days || 7);
const results = allRuns('Normalize Source').map(i => i.json).filter(r => !r.skip);

function classify(j) {
  const title = String(j.title || '').toLowerCase();
  const hint = String(j.type_hint || '').toLowerCase();
  const t = (title + '\n' + hint + '\n' + String(j.description || '').slice(0, 3000)).toLowerCase();
  if (j.connector === 'json_topcoder' || j.connector === 'json_hackerearth') return ['CONTEST', 'منصة مسابقات/تحديات: الجائزة غير مضمونة'];
  if (/\b(internship|intern)\b|تدريب صيفي|متدرب/.test(t)) return ['INTERNSHIP', 'كلمات تدريب/Internship'];
  if (/\b(volunteer|unpaid)\b|تطوع|بدون مقابل/.test(t)) return ['VOLUNTEER', 'تطوع/غير مدفوع'];
  if (/full[_ -]?time/.test(hint)) return ['FULL_TIME_JOB', 'حقل نوع الوظيفة من المصدر: ' + hint.slice(0, 40)];
  if (/part[_ -]?time/.test(hint)) return ['PART_TIME_JOB', 'حقل نوع الوظيفة من المصدر: ' + hint.slice(0, 40)];
  if (/\bintern\b/.test(hint)) return ['INTERNSHIP', 'حقل نوع الوظيفة من المصدر'];
  if (/freelance/.test(hint) && j.connector !== 'json_freelancer') return ['FREELANCE_PROJECT', 'حقل نوع الوظيفة من المصدر: freelance'];
  if (/contract/.test(hint)) return ['CONTRACT', 'حقل نوع الوظيفة من المصدر: contract'];
  if (/\b(contest|competition)\b|مسابقة/.test(t)) return ['CONTEST', 'كلمات مسابقة'];
  if (j.connector === 'json_freelancer' || j.source_id === 'mostaql') return ['FREELANCE_PROJECT', 'سوق مشروعات عمل حر'];
  const senior = /\b(senior|sr\.?|staff|principal|lead|head of|director|vp|vice president|chief|manager)\b/.test(title);
  const ft = /\b(full[- ]?time|permanent|benefits package|401\(k\)|health insurance|paid time off|pto|annual salary|stock options|on[- ]?call)\b|دوام كامل|وظيفة دائمة/.test(t);
  const fl = /\b(freelance|freelancer|project[- ]based|one[- ]time project|fixed[- ]price|per project|gig)\b|مستقل|عمل حر/.test(t);
  const ct = /\b(contract role|contract position|contractor|1099|b2b contract|fixed[- ]term contract|short[- ]term contract)\b/.test(t);
  const pt = /\b(part[- ]?time)\b|دوام جزئي/.test(t);
  if (ft || senior) return ['FULL_TIME_JOB', senior ? 'مسمى وظيفي Senior/Staff/Lead = وظيفة توظيف حتى لو Remote' : 'كلمات دوام كامل/مزايا وظيفية'];
  if (fl) return ['FREELANCE_PROJECT', 'كلمات freelance/project-based'];
  if (ct) return ['CONTRACT', 'كلمات عقد/contractor'];
  if (pt) return ['PART_TIME_JOB', 'كلمات دوام جزئي'];
  if (j.connector === 'manual') return ['FREELANCE_PROJECT', 'إدخال يدوي بلا مؤشرات توظيف'];
  return ['UNKNOWN', 'معلومات غير كافية؛ Remote لا تعني Freelance'];
}
const normUrl = u => {
  let s = String(u || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '');
  s = s.split('#')[0];
  const q = s.indexOf('?');
  if (q >= 0) s = s.slice(0, q);
  return s.replace(/\/+$/, '');
};
const hash = s => { let h = 5381; s = String(s || ''); for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); };
const now = Date.now();
const seen = new Set();
let inRunDup = 0;
const out = [];
for (const r of results) {
  for (const j of (r.jobs || [])) {
    const key = normUrl(j.url);
    if (!key) continue;
    if (seen.has(key)) { inRunDup++; continue; }
    seen.add(key);
    let [type, reason] = classify(j);
    if (j.connector === 'manual' && j.type_hint && j.type_hint !== 'AUTO') { type = String(j.type_hint).toUpperCase(); reason = 'نوع حدده المستخدم في الإدخال اليدوي'; }
    const text = (j.title + ' ' + j.description).toLowerCase();
    let status = 'QUEUED', excl = '';
    const track = ['FULL_TIME_JOB', 'PART_TIME_JOB', 'INTERNSHIP'].includes(type) ? 'JOBS' : (accepted.includes(type) ? 'FREELANCE' : 'OTHER');
    if (!accepted.includes(type)) { status = 'EXCLUDED'; excl = 'نوع غير مقبول في مسار Freelance: ' + type + ' (' + reason + ')'; }
    const exHit = excluded.find(k => k && wordHit(text, k));
    if (status === 'QUEUED' && exHit) { status = 'EXCLUDED'; excl = 'كلمة مستبعدة: ' + exHit; }
    if (status === 'QUEUED' && minBudget > 0 && j.budget_max != null && j.budget_max < minBudget) { status = 'EXCLUDED'; excl = 'الميزانية أقل من الحد الأدنى'; }
    if (status === 'QUEUED' && j.published_at && j.connector !== 'manual') {
      const age = (now - new Date(j.published_at).getTime()) / 86400000;
      if (age > maxAgeDays) { status = 'EXCLUDED'; excl = 'إعلان أقدم من ' + maxAgeDays + ' أيام'; }
    }
    const kwHits = keywords.filter(k => k && wordHit(text, k)).length;
    let priority = kwHits * 10 + (j.budget_max ? 10 : 0) + (j.source_track === 'FREELANCE' ? 15 : 0);
    if (j.published_at) { const ageH = (now - new Date(j.published_at).getTime()) / 3600000; priority += Math.max(0, 10 - Math.floor(ageH / 12)); }
    if (j.connector === 'manual') priority += 1000;
    out.push({ json: {
      job_id: 'J' + hash(key) + hash(key.split('').reverse().join('')).slice(0, 3), dedupe_key: key, run_id: input.run_id, source_id: j.source_id, platform: j.platform,
      canonical_url: j.url, title: j.title, description: j.description, job_type: type, type_reason: reason, track,
      budget_min: j.budget_min, budget_max: j.budget_max, budget_text: j.budget_text, currency: j.currency, bids_count: j.bids,
      deadline: j.deadline, published_at: j.published_at, captured_at: j.captured_at, last_seen_at: j.captured_at,
      status, exclusion_reason: excl, priority, analysis_attempts: 0, content_hash: j.content_hash, raw_payload: j.raw_payload, connector: j.connector
    } });
  }
}
if (!out.length) return [{ json: { _empty: true, in_run_duplicates: inRunDup } }];
out[0].json._in_run_duplicates = inRunDup;
return out;
