const r = $('Lock Check').first().json;
const m = r.mode;
const plan = {
  scan: ['FULL_SCAN', 'RETRY_FAILED_SOURCES', 'MANUAL_INTAKE', 'TEST_SOURCE'].includes(m),
  analyze: ['FULL_SCAN', 'RETRY_FAILED_SOURCES', 'ANALYZE_QUEUE', 'MANUAL_INTAKE'].includes(m),
  report: true
};
return [{ json: { ...r, plan, scan_payload: { run_id: r.run_id, mode: m, source_id: r.source_id, intake: r.intake } } }];
