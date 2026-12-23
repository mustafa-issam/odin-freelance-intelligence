function allRuns(name) { const out = []; for (let r = 0; r < 300; r++) { let a; try { a = $(name).all(0, r); } catch (e) { break; } if (!a || !a.length) break; out.push(...a); } return out; }
const meta = $('Pick Jobs').first().json;
const res = allRuns('Finalize').map(i => i.json);
const analyzed = res.filter(r => r.ok);
const quota = res.some(r => r.quota_hit && !String(r.error || '').includes('وقت التحليل'));
const deferred = res.filter(r => !r.ok && r.new_status === 'QUEUED').length;
const failed = res.filter(r => !r.ok && r.new_status === 'NEEDS_REVIEW').length;
const cards = analyzed.map(r => r.card).sort((x, y) => (y.score - x.score) || (y.confidence - x.confidence));
let gs = meta.gemini_status;
if (gs === 'OK' && quota) gs = 'QUOTA_LIMITED';
if (gs === 'OK' && res.length && !analyzed.length) gs = 'ERRORS';
return [{ json: {
  stage: 'ANALYZE_DONE', run_id: meta.run_id, mode: meta.mode, model: [...new Set(analyzed.map(r => String(r.model || '').replace('models/', '')).filter(Boolean))].join(', ') || (meta.model || '').replace('models/', ''), gemini_status: gs,
  picked: meta.picked_count || 0, analyzed: analyzed.length, deferred, failed_needs_review: failed,
  proposals_ready: cards.filter(c => c.approval_status === 'DRAFT_NEEDS_USER_APPROVAL').length,
  proposals_blocked: cards.filter(c => c.approval_status === 'BLOCKED_NEEDS_EDIT').length,
  queued_left: Math.max(0, (meta.queued_total || 0) - analyzed.length - failed),
  prefiltered: meta.prefiltered || 0, prefilter_reasons: meta.prefilter_reasons || {}, time_budget_hit: res.some(r => String(r.error || '').includes('وقت التحليل')),
  profile_empty: meta.profile_empty, errors: res.filter(r => r.error).map(r => r.job_id + ': ' + r.error).slice(0, 10), cards
} }];
