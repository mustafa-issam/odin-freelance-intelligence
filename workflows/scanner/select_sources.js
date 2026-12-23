const input = $('Scan Input').first().json;
const mode = input.mode;
const settings = {};
for (const r of $('Load Settings').all()) if (r.json.key) settings[r.json.key] = r.json.value;
const sources = $('Load Sources').all().map(i => i.json).filter(s => s.source_id);
let sel = [];
if (mode === 'MANUAL_INTAKE') {
  sel = [{ source_id: 'manual_intake', name: 'Manual Intake', connector: 'manual', endpoint_url: '', intake: input.intake || {} }];
} else if (mode === 'TEST_SOURCE') {
  sel = sources.filter(s => s.source_id === input.source_id && s.connector);
} else if (mode === 'RETRY_FAILED_SOURCES') {
  sel = sources.filter(s => s.enabled && s.connector && s.last_error);
} else if (mode === 'FULL_SCAN') {
  sel = sources.filter(s => s.enabled && s.connector);
}
if (!sel.length) sel = [{ source_id: '__none__', connector: 'none', name: 'none', endpoint_url: '' }];
const maxItems = Number(settings.max_items_per_source || 40);
return sel.map(s => ({ json: { ...s, _mode: mode, _run_id: input.run_id, _max_items: maxItems } }));
