// Writing the proposal hit an overloaded / retired / timed-out model (5xx, 404, 403, no answer):
// try the next free Gemini model, up to proposal_max_models models per job. 429 (quota) is left to Finalize as before.
const cur = $input.item.json;
const p = $('Parse Analysis').item.json;
const code = Number(cur.statusCode || 0);
const keep = () => ({ json: { ...cur, retry: false } });
if (!p.ok || !p.need_proposal) return keep();
if (!([403, 404, 500, 502, 503, 504].includes(code) || (!code && !cur.body))) return keep();
const S = {};
for (const r of $('Load Settings').all()) if (r.json.key) S[r.json.key] = r.json.value;
if (String(S.gemini_model || 'auto').trim() !== 'auto') return keep();
const maxModels = Math.max(1, Number(S.proposal_max_models || 3));
// Models already tried for THIS job's proposal (earlier runs of this node in the same execution).
const tried = new Set([p.model]);
for (let r = 0; r < $runIndex; r++) {
  let a = [];
  try { a = $('Proposal Retry?').all(0, r); } catch (e) { a = []; }
  for (const i of a) if (i.json && i.json.retry && i.json.job_id === p.job.job_id) tried.add(i.json.model);
}
if (tried.size >= maxModels || $runIndex > 80) return keep();
const list = v => String(v || '').split(',').map(s => s.trim()).filter(Boolean);
const lm = $('List Gemini Models').first().json || {};
const available = (((lm.body || {}).models) || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name);
const FALLBACK = ['models/gemini-flash-latest', 'models/gemini-3.5-flash-lite', 'models/gemini-flash-lite-latest', 'models/gemini-3.5-flash', 'models/gemini-3.1-flash-lite'];
const next = [...new Set([...list(S.gemini_preferred_models), ...FALLBACK])].filter(m => available.includes(m)).find(m => !tried.has(m));
if (!next) return keep();
return { json: { retry: true, job_id: p.job.job_id, model: next, proposal_body: p.proposal_body, prev_status: code || 'NO_RESPONSE' } };
