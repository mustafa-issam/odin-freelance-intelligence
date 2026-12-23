const S = {};
for (const r of $('Load Settings').all()) if (r.json.key) S[r.json.key] = r.json.value;
const chat = String(S.telegram_chat_id || '');
return $input.all().map(i => {
  const j = i.json;
  let kind = j.kind || 'text';
  if (kind === 'button' && !/^https?:\/\//.test(j.button_url || '')) kind = 'text';
  if (kind === 'photo' && !/^https?:\/\//.test(j.photo_url || '')) kind = 'text';
  // Opportunity cards carry "🆔 <code>JOB_ID</code>"; the job id feeds the rating buttons under the card.
  const m = String(j.text || '').match(/🆔 <code>([A-Za-z0-9_-]{2,40})<\/code>/);
  return { json: { run_id: j.run_id, part: Number(j.part), kind, text: j.text, photo_url: j.photo_url || '', button_text: j.button_text || '🔗 افتح الإعلان', button_url: j.button_url || '', job_id: m ? m[1] : '', chat_id: chat } };
});
