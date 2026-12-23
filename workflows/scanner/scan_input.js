const j = $input.first().json || {};
const mode = String(j.mode || 'FULL_SCAN').toUpperCase().trim();
return [{ json: {
  run_id: j.run_id || ('TEST-' + new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14)),
  mode,
  source_id: String(j.source_id || '').trim(),
  intake: j.intake || null,
  progress: j.progress || null
} }];
