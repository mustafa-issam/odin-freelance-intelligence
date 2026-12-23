// Free-tier quota is per model, and some listed models are retired for new users.
// When a model fails (429/403/404/5xx) the job comes back here and we switch to the next free model.
// Only when every candidate failed do we defer the rest of the jobs to the next run.
function allRuns(name) { const out = []; for (let r = 0; r < 300; r++) { let a; try { a = $(name).all(0, r); } catch (e) { break; } if (!a || !a.length) break; out.push(...a); } return out; }
const S = {};
for (const r of $('Load Settings').all()) if (r.json.key) S[r.json.key] = r.json.value;
const list = v => String(v || '').split(',').map(s => s.trim()).filter(Boolean);
const lm = $('List Gemini Models').first().json || {};
const available = (((lm.body || {}).models) || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name);
const FALLBACK = ['models/gemini-flash-latest', 'models/gemini-3.5-flash-lite', 'models/gemini-flash-lite-latest', 'models/gemini-3.5-flash', 'models/gemini-3.1-flash-lite', 'models/gemini-2.5-flash', 'models/gemini-2.5-flash-lite'];
const forced = String(S.gemini_model || 'auto').trim();
let candidates = forced && forced !== 'auto' ? [forced.startsWith('models/') ? forced : 'models/' + forced] : [...new Set([...list(S.gemini_preferred_models), ...FALLBACK])].filter(m => available.includes(m));
const exhausted = new Set();
const bad = e => /^Gemini (429|MODEL_UNAVAILABLE)/.test(String(e || ''));
for (const i of allRuns('Parse Analysis')) if (bad(i.json.error)) exhausted.add(i.json.model);
for (const i of allRuns('Finalize')) if (String(i.json.error || '').includes('HTTP 429')) exhausted.add(i.json.model);
let model = candidates.find(m => !exhausted.has(m)) || '';
let skipReason = model ? '' : 'تم التأجيل: حصة Gemini المجانية انتهت في هذا التشغيل';
// Time budget: with 10-15 jobs per run, stop starting new jobs after analyzer_time_budget_sec; the rest wait for the next run.
const started = Date.parse(String($('Analyzer Input').first().json.started_at || ''));
const budget = Number(S.analyzer_time_budget_sec || 900);
if (model && started && budget > 0 && Date.now() - started > budget * 1000) { model = ''; skipReason = 'تم التأجيل: وقت التحليل في التشغيل ده خلص (' + Math.round(budget / 60) + ' دقيقة)، هتتحلل في اللي بعده'; }
// If Gemini refused the structured-output schema once in this run, send the rest without it.
const noSchema = allRuns('Parse Analysis').some(i => String(i.json.error || '').startsWith('Gemini SCHEMA_REJECTED'));
const strip = b => { if (!noSchema) return b; try { const o = JSON.parse(b); if (o.generationConfig) delete o.generationConfig.responseSchema; return JSON.stringify(o); } catch (e) { return b; } };
return $input.all().map(i => ({ json: { ...i.json, ok: undefined, error: '', retry_model: false, quota_hit: false, model: model || i.json.model, skip_gemini: !model, skip_reason: skipReason, gemini_body: strip(i.json.gemini_body), exhausted_models: [...exhausted] } }));
