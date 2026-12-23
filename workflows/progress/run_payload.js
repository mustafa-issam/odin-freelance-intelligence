const a = $('Pick Action').first().json;
const L = $('Build Loading').first().json;
let msgId = null;
try { const r = $('Send Loading').first().json; msgId = (r && r.result && r.result.message_id) || null; } catch (e) { msgId = null; }
return [{ json: { mode: a.mode, trigger: 'telegram', intake_title: a.intake_title || '', intake_description: a.intake_description || '', intake_url: a.intake_url || '', intake_platform: a.intake_platform || '', progress: msgId ? { chat_id: a.chat_id, msg_id: msgId, started: L.started } : null } }];
