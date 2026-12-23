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
const results = allRuns('Normalize Source').map(i => i.json).filter(r => !r.skip);
const classified = $('Classify & Dedupe').all().map(i => i.json).filter(j => !j._empty);
const inRunDup = Number(($('Classify & Dedupe').first().json || {})._in_run_duplicates || ($('Classify & Dedupe').first().json || {}).in_run_duplicates || 0);
const newOnes = $('Is New Job?').all().map(i => i.json).filter(j => j.dedupe_key);
const byType = {};
for (const j of classified) byType[j.job_type] = (byType[j.job_type] || 0) + 1;
const real = results.filter(r => r.source_id !== 'manual_intake');
let manualJob = null;
if (input.mode === 'MANUAL_INTAKE' && classified[0]) {
  const c = classified[0];
  const isNew = newOnes.some(n => n.dedupe_key === c.dedupe_key);
  manualJob = { job_id: c.job_id, is_new: isNew, job_type: c.job_type, type_reason: c.type_reason, status: c.status, exclusion_reason: c.exclusion_reason, title: c.title, url: c.canonical_url, platform: c.platform };
}
return [{ json: {
  stage: 'SCAN_DONE', run_id: input.run_id, mode: input.mode,
  sources_checked: real.length,
  sources_ok: real.filter(r => r.ok).length,
  sources_failed: real.filter(r => !r.ok).length,
  ok_sources: real.filter(r => r.ok).map(r => ({ source_id: r.source_id, name: r.name, fetched: r.fetched, sample_url: r.sample_url, sample_title: r.sample_title })),
  failed_sources: real.filter(r => !r.ok).map(r => ({ source_id: r.source_id, name: r.name, error: r.error })),
  jobs_found: results.reduce((a, r) => a + (r.fetched || 0), 0),
  unique_in_run: classified.length,
  in_run_duplicates: inRunDup,
  new_jobs: newOnes.length,
  duplicates: classified.length - newOnes.length + inRunDup,
  freelance_eligible_new: newOnes.filter(j => j.status === 'QUEUED').length,
  excluded_new: newOnes.filter(j => j.status === 'EXCLUDED').length,
  jobs_track_new: newOnes.filter(j => j.track === 'JOBS').length,
  types_seen: byType,
  manual_job: manualJob
} }];
