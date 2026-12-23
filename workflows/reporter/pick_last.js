// REBUILD_REPORT: resend the most recent saved report (or the one for the requested run_id).
const inp = $('Reporter Input').first().json;
const S = {};
for (const r of $('Load Settings').all()) if (r.json.key) S[r.json.key] = r.json.value;
const chat = String(S.telegram_chat_id || '');
const rows = $input.all().map(i => i.json).filter(r => r.run_id && r.text);
if (!rows.length) return [{ json: { run_id: inp.run_id || 'NONE', part: 1, total_parts: 1, kind: 'text', text: 'ℹ️ ODIN: لا يوجد تقرير محفوظ لإعادة إرساله بعد.', photo_url: '', button_text: '', button_url: '', chat_id: chat, resend: true } }];
let target = inp.run_id && rows.some(r => r.run_id === inp.run_id) ? inp.run_id : null;
if (!target) target = rows.slice().sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')))[0].run_id;
return rows.filter(r => r.run_id === target).sort((a, b) => Number(a.part) - Number(b.part))
  .map((r, i) => ({ json: { run_id: r.run_id, part: Number(r.part), kind: r.kind || 'text', text: (i === 0 && (r.kind || 'text') !== 'photo' ? '‏🔁 إعادة إرسال\n' : '') + r.text, photo_url: r.photo_url || '', button_text: r.button_text || '', button_url: r.button_url || '', chat_id: chat, resend: true } }));
