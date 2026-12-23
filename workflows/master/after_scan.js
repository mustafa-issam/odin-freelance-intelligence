const r = $('Run Plan').first().json;
let scan = null, errors = [];
if (r.plan.scan) {
  let out = null;
  try { out = $('Run Scanner').first().json; } catch (e) { out = null; }
  if (!out || out.error || out.stage !== 'SCAN_DONE') errors.push('الماسح فشل: ' + String((out && (out.error && (out.error.message || out.error))) || 'لا يوجد رد').slice(0, 200));
  else scan = out;
}
const job_id = r.job_id || (scan && scan.manual_job && scan.manual_job.job_id) || '';
return [{ json: { ...r, job_id, scan, errors, analyzer_payload: { run_id: r.run_id, mode: r.mode, job_id } } }];
