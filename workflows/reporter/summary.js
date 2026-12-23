function allRuns(name) { const out = []; for (let r = 0; r < 300; r++) { let a; try { a = $(name).all(0, r); } catch (e) { break; } if (!a || !a.length) break; out.push(...a); } return out; }
const parts = $('Prepare Send').all().map(p => p.json);
const results = ['Send Infographic', 'Send Card With Button', 'Send Telegram'].flatMap(n => allRuns(n).map(i => i.json || {}));
const okR = results.filter(r => r && r.ok !== false && !r.error && (r.message_id || (r.result && r.result.message_id)));
const errs = results.filter(r => r && r.error).map(r => String(r.error.message || r.error).slice(0, 200));
const ok = okR.length;
const status = ok >= parts.length && ok > 0 ? 'SENT' : (ok > 0 ? 'PARTIAL' : 'FAILED');
return [{ json: { stage: 'REPORT_DONE', report_status: status, parts: parts.length, parts_sent: ok, run_id: parts.length ? parts[0].run_id : '', errors: errs.slice(0, 5) } }];
