// Source health check. An enabled source is DOWN when ODIN kept checking it but it has not
// succeeded for source_down_hours (default 8). Only CHANGES are reported (OK -> DOWN, DOWN -> OK),
// so you get one alert when a source stops and one when it comes back. State lives in odin_sources.alert_state.
const S = {};
for (const r of $('Health Settings').all()) if (r.json.key) S[r.json.key] = r.json.value;
if (String(S.health_enabled ?? 'true').trim() === 'false') return [];
const downH = Math.max(2, Number(S.source_down_hours || 8));
const H = 3600000;
const chat = String(S.telegram_chat_id || '');
const out = [];
for (const it of $('Load Enabled Sources').all()) {
  const s = it.json || {};
  if (!s.source_id || s.enabled !== true) continue;
  const checked = Date.parse(s.last_checked_at) || 0;
  const ok = Date.parse(s.last_success_at) || 0;
  if (!checked) continue;
  const down = ok ? (checked - ok) >= downH * H : !!s.last_error;
  const state = down ? 'DOWN' : 'OK';
  const prev = String(s.alert_state || 'OK').toUpperCase();
  if (state === prev) continue;
  out.push({ json: {
    source_id: s.source_id, name: s.name || s.source_id, alert_state: state, prev,
    hours: ok ? Math.floor((checked - ok) / H) : null,
    last_error: String(s.last_error || '').replace(/\s+/g, ' ').slice(0, 160),
    chat_id: chat,
  } });
}
return out;
