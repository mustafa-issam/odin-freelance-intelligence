const j = $input.first().json || {};
return [{ json: {
  run_id: j.run_id || '',
  mode: String(j.mode || 'REBUILD_REPORT').toUpperCase(),
  source_id: j.source_id || '',
  scan: j.scan || null,
  analysis: j.analysis || null,
  errors: j.errors || [],
  quiet: j.quiet === true,
  rebuild: !j.scan && !j.analysis
} }];
