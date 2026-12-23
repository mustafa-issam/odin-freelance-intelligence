// Merges proposal/plan (if any), validates claims, prepares rows for odin_analysis + odin_jobs.
const p = $('Parse Analysis').item.json;
const cur = $input.item.json;
let proposal = null, propErr = '', quotaHit = p.quota_hit;
if (p.ok && p.need_proposal) {
  const code = Number(cur.statusCode || 0);
  if (code === 200) {
    const cand = ((cur.body || {}).candidates || [])[0] || {};
    const text = ((cand.content || {}).parts || []).filter(x => !x.thought).map(x => x.text || '').join('');
    try { proposal = JSON.parse(text); } catch (e) { const m = text.match(/\{[\s\S]*\}/); try { proposal = m ? JSON.parse(m[0]) : null; } catch (e2) { proposal = null; } }
    if (!proposal) propErr = 'رد العرض ليس JSON صالحًا';
  } else { propErr = 'Gemini HTTP ' + (code || 'ERR') + ' أثناء كتابة العرض'; if (code === 429) quotaHit = true; }
}
// ---- claim validator: blocks invented experience ----
const CLAIMS = [
  [/\b\d+\s*\+?\s*(years?|yrs)\b/i, 'سنوات خبرة رقمية'], [/\bI(?:'ve| have)\s+(?:successfully\s+)?(worked|completed|done|built|delivered|helped|created|developed)\b/i, 'ادعاء عمل سابق'],
  [/\bmy (portfolio|previous|past) (work|clients|projects)\b/i, 'أعمال/عملاء سابقون'], [/\b(certified|certification|certificate)\b/i, 'شهادات'],
  [/\b\d+\s*\+?\s*(projects|clients|customers)\b/i, 'عدد مشاريع/عملاء'], [/\b(5[- ]star|top[- ]rated|100% (satisfaction|success))\b/i, 'تقييمات/ضمانات'],
  [/(سنوات?|عامًا|أعوام)\s*(من\s*)?(ال)?خبر/, 'سنوات خبرة'], [/خبرة\s*(تزيد عن|أكثر من|تمتد)?\s*\d+/, 'خبرة رقمية'], [/(أعمالي|مشاريعي) السابقة/, 'أعمال سابقة'],
  [/(عملت|قمت|نفذت)\s*(سابقًا|سابقا|من قبل)/, 'ادعاء عمل سابق'], [/عملائي/, 'عملاء سابقون'], [/شهادة معتمدة|حاصل على شهادة/, 'شهادات'],
  [/\d+\s*(مشروع|مشروعًا|عميل)/, 'عدد مشاريع/عملاء'], [/ضمان\s*(100|كامل)|نجاح مضمون/, 'ضمانات']
];
let claim = 'NOT_APPLICABLE', approval = 'NO_PROPOSAL', hits = [];
const ptext = proposal ? String(proposal.proposal_text || '') : '';
const ptextAlt = proposal && p.proposal_language_alt ? String(proposal.proposal_text_alt || '') : '';
if (proposal) {
  const txt = (ptext + '\n' + ptextAlt).replace(/\[[^\]]*\]/g, ' ');
  hits = CLAIMS.filter(([re]) => re.test(txt)).map(([, l]) => l);
  claim = hits.length ? 'FAILED: ' + [...new Set(hits)].join('، ') : 'PASSED';
  approval = hits.length ? 'BLOCKED_NEEDS_EDIT' : 'DRAFT_NEEDS_USER_APPROVAL';
} else if (p.need_proposal) { approval = 'PROPOSAL_FAILED'; }
const a = p.analysis || {};
const fz = a.feasibility || {};
const te = a.time_estimate_hours || {};
const money = a.money || {};
const plan = proposal ? (proposal.plan || null) : null;
const netText = (money.est_net_min != null || money.est_net_max != null) ? ((money.est_net_min ?? '?') + ' - ' + (money.est_net_max ?? '?') + ' ' + (money.currency || '') + ' (تقديري)') : 'غير معروف';
const status = p.ok ? 'ANALYZED' : p.new_status;
return { json: {
  ok: p.ok, quota_hit: quotaHit, error: p.error || propErr || '', job_id: p.job.job_id, run_id: p.run_id, model: p.model, job: p.job,
  new_status: status, attempts: p.attempts,
  row: p.ok ? {
    job_id: p.job.job_id, run_id: p.run_id, model: p.model.replace('models/', ''),
    analysis_json: JSON.stringify({ ...a, red_flags: p.red_flags, gate_reasons: p.gate_reasons, band: p.band, confidence_notes: p.confidence_notes, proposal_error: propErr || undefined }).slice(0, 60000),
    client_problem: String(a.client_problem || '').slice(0, 2000), feasibility: p.verdict, automation_percent: Math.round(Number(fz.automation_percent) || 0),
    est_hours: Number(plan && plan.est_hours) || Number(te.max) || Number(te.min) || 0, net_profit_text: netText,
    total_score: p.total_score, score_breakdown: JSON.stringify(p.score_components), risk_level: p.red_flags.length ? 'HIGH' : (String(a.scope_ambiguity_risk || 'medium').toUpperCase()),
    recommendation: p.recommendation, confidence: p.confidence, proposal_language: proposal ? p.proposal_language : '',
    proposal_text: ptext.slice(0, 8000), proposal_text_alt: ptextAlt.slice(0, 8000), proposal_assumptions: proposal ? JSON.stringify(proposal.assumptions || []) : '', claim_validation: claim,
    approval_status: approval, plan_json: plan ? JSON.stringify(plan).slice(0, 30000) : '', version: 1, analyzed_at: p.analyzed_at
  } : null,
  card: p.ok ? { job_id: p.job.job_id, title: p.job.title, url: p.job.canonical_url, platform: p.job.platform, job_type: p.job.job_type, budget_text: p.job.budget_text || '', bids: p.job.bids_count,
    summary: a.summary_ar || '', client_problem: a.client_problem || '', verdict: p.verdict, automation_percent: Math.round(Number(fz.automation_percent) || 0),
    hours: te, net: netText, competition: (a.competition || {}).level || 'unknown', score: p.total_score, band: p.band, confidence: p.confidence, confidence_notes: p.confidence_notes,
    components: p.score_components, recommendation: p.recommendation, gate_reasons: p.gate_reasons, red_flags: p.red_flags, risks: (a.risks || []).slice(0, 3), questions: (a.clarifying_questions || []).slice(0, 3),
    proposal: ptext, proposal_alt: ptextAlt, proposal_language: proposal ? p.proposal_language : '', proposal_language_alt: ptextAlt ? p.proposal_language_alt : '', claim_validation: claim, approval_status: approval, plan_steps: plan && Array.isArray(plan.steps) ? plan.steps.slice(0, 8).map(s => (s.n || '') + '. ' + (s.title_ar || '') + (s.tool ? ' — ' + s.tool : '') + (String(s.human_review) === 'true' ? ' (مراجعة بشرية)' : '')) : [], plan_hours: plan ? plan.est_hours : null, plan: plan || null } : null
} };
