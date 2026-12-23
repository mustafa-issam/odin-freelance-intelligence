const j = $input.first().json || {};
const now = new Date();
const pad = n => String(n).padStart(2, '0');
const stamp = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + pad(now.getUTCSeconds());
return [{ json: {
  run_id: j.run_id || ('TEST-' + stamp),
  mode: String(j.mode || 'ANALYZE_QUEUE').toUpperCase(),
  job_id: j.job_id || (j.manual_job && j.manual_job.job_id) || '',
  max_jobs: j.max_jobs || null,
  progress: j.progress || null,
  started_at: now.toISOString()
} }];
