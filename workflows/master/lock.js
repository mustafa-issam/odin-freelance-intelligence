// Concurrency lock: only one ODIN run at a time. Runs stuck longer than lock_timeout_minutes are treated as stale.
const run = $('Init Run').first().json;
const S = {};
for (const r of $('Load Settings').all()) if (r.json.key) S[r.json.key] = r.json.value;
const timeoutMin = Number(S.lock_timeout_minutes || 60);
const running = $input.all().map(i => i.json).filter(r => r.run_id && r.status === 'RUNNING');
const now = Date.now();
const active = running.filter(r => (now - new Date(r.started_at).getTime()) / 60000 < timeoutMin);
const stale = running.filter(r => !active.includes(r));
return [{ json: { ...run, locked: active.length > 0, blocking_run: active.length ? active[0].run_id : '', stale_runs: stale.map(r => r.run_id), chat_id: String(S.telegram_chat_id || '') } }];
