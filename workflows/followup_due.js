// Finds jobs you marked "قدّمت" (APPLIED) with no later result (اتقبلت / اترفضت / مش مناسبة) after followup_after_days,
// at most followup_max_reminders reminders per job. Test rows (TEST_*) are ignored. Nothing is ever sent to a client.
const S = {};
for (const r of $('Load Settings').all()) if (r.json.key) S[r.json.key] = r.json.value;
if (String(S.followup_enabled ?? 'true').trim() === 'false') return [];
const days = Math.max(1, Number(S.followup_after_days || 3));
const maxN = Math.max(1, Number(S.followup_max_reminders || 2));
const DAY = 86400000, now = Date.now();
const FINAL = ['APPLIED', 'WON', 'LOST', 'NOT_SUITABLE'];
const byJob = {};
for (const it of $('Load Feedback').all()) {
  const f = it.json || {};
  const id = String(f.job_id || '');
  const rating = String(f.rating || f.user_decision || '').toUpperCase();
  if (!id || /^TEST/i.test(id) || !FINAL.includes(rating)) continue;
  (byJob[id] = byJob[id] || []).push({ rating, at: f.created_at || f.applied_at || f.createdAt, applied_at: f.applied_at });
}
const sent = {};
for (const it of $('Load Followups').all()) {
  const r = it.json || {};
  if (!r.job_id || r.status !== 'SENT') continue;
  const s = sent[r.job_id] = sent[r.job_id] || { n: 0, last: 0 };
  s.n += 1; s.last = Math.max(s.last, new Date(r.sent_at).getTime() || 0);
}
const due = [];
for (const [job_id, rows] of Object.entries(byJob)) {
  rows.sort((a, b) => String(a.at).localeCompare(String(b.at)));
  const last = rows[rows.length - 1];
  if (last.rating !== 'APPLIED') continue; // already got a result, or marked not suitable
  const appliedAt = new Date(last.applied_at || last.at).getTime();
  if (!appliedAt || now - appliedAt > 30 * DAY) continue; // too old to chase
  const s = sent[job_id] || { n: 0, last: 0 };
  if (s.n >= maxN) continue;
  const from = s.n ? s.last : appliedAt;
  if (now - from < days * DAY) continue;
  due.push({ json: { job_id, applied_at: new Date(appliedAt).toISOString(), days_since: Math.floor((now - appliedAt) / DAY), reminder_no: s.n + 1, max_reminders: maxN, chat_id: String(S.telegram_chat_id || '') } });
}
return due.slice(0, 10);
