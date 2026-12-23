const r = $('After Analyze').first().json;
let rep = null;
try { rep = $('Run Reporter').first().json; } catch (e) { rep = null; }
const report_status = rep && rep.report_status ? rep.report_status : 'FAILED';
const errors = [...(r.errors || [])];
if (!rep || rep.error) errors.push('التقرير فشل: ' + String((rep && rep.error && (rep.error.message || rep.error)) || 'لا يوجد رد').slice(0, 200));
else if (rep.errors && rep.errors.length) errors.push(...rep.errors.map(e => 'Telegram: ' + e));
const s = r.scan || {}, a = r.analysis || {};
const status = errors.length ? (report_status === 'SENT' ? 'DONE_WITH_WARNINGS' : 'FAILED') : 'DONE';
return [{ json: { run_id: r.run_id, mode: r.mode, status, stage: 'FINISHED', finished_at: new Date().toISOString(),
  sources_checked: s.sources_checked || 0, sources_ok: s.sources_ok || 0, sources_failed: s.sources_failed || 0, jobs_found: s.jobs_found || 0, new_jobs: s.new_jobs || 0, duplicates: s.duplicates || 0,
  freelance_eligible: s.freelance_eligible_new || 0, jobs_excluded: s.excluded_new || 0, analyzed: a.analyzed || 0, queued_left: a.queued_left || 0,
  gemini_status: a.gemini_status || (r.plan.analyze ? 'ERRORS' : 'SKIPPED'), errors: JSON.stringify(errors).slice(0, 4000), report_status } }];
