const r = $('After Scan').first().json;
let analysis = null; const errors = [...(r.errors || [])];
if (r.plan.analyze) {
  let out = null;
  try { out = $('Run Analyzer').first().json; } catch (e) { out = null; }
  if (!out || out.error || out.stage !== 'ANALYZE_DONE') errors.push('المحلل فشل: ' + String((out && (out.error && (out.error.message || out.error))) || 'لا يوجد رد').slice(0, 200));
  else analysis = out;
}
const rebuild = r.mode === 'REBUILD_REPORT';
const reporter_payload = rebuild ? { mode: 'REBUILD_REPORT', run_id: '' } : { run_id: r.run_id, mode: r.mode, source_id: r.source_id, scan: r.scan || {}, analysis: analysis || { gemini_status: r.plan.analyze ? 'ERRORS' : 'SKIPPED', cards: [] }, errors };
return [{ json: { ...r, analysis, errors, reporter_payload } }];
