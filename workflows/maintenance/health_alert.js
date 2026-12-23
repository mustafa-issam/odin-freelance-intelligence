// One Telegram message for all source changes in this check.
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const RLM = '\u200f';
const items = $('Check Sources').all().map(i => i.json);
if (!items.length) return [];
const down = items.filter(i => i.alert_state === 'DOWN');
const back = items.filter(i => i.alert_state === 'OK');
const L = [];
if (down.length) {
  L.push('⚠️ <b>' + (down.length === 1 ? 'مصدر وقف' : down.length + ' مصادر وقفت') + '</b>');
  L.push('');
  for (const d of down) {
    L.push('• <b>' + esc(d.name) + '</b>: ' + (d.hours != null ? 'بقاله ' + d.hours + ' ساعة مبيجيبش فرص.' : 'لسه مجابش فرص خالص.'));
    if (d.last_error) L.push('   آخر خطأ: <code>' + esc(d.last_error) + '</code>');
  }
  L.push('');
  L.push('🔁 ODIN بيحاول لوحده في كل فحص. لو عايز تجرّب دلوقتي ابعت /retry للبوت.');
  L.push('لو فضل واقف يوم كامل، غالبًا الموقع غيّر حاجة عنده. قولي وأنا أشوفه.');
}
if (back.length) {
  if (L.length) L.push('');
  L.push('✅ <b>' + (back.length === 1 ? 'مصدر رجع يشتغل' : back.length + ' مصادر رجعت تشتغل') + '</b>');
  for (const b of back) L.push('• <b>' + esc(b.name) + '</b>');
}
return [{ json: { chat_id: items[0].chat_id, text: L.map(l => (l ? RLM + l : l)).join('\n') } }];
