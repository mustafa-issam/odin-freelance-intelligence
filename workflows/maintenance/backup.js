// Weekly backup of ODIN's own data tables, sent as a JSON file to your Telegram.
// No secrets are included: tokens and passwords live only in n8n Credentials, never in these tables.
const TABLES = [
  ['settings', 'Load Settings'], ['profile', 'Load Profile'], ['sources', 'Load Sources'],
  ['feedback', 'Load Feedback'], ['followups', 'Load Followups'], ['analysis', 'Load Analysis'],
  ['jobs', 'Load Jobs'], ['runs', 'Load Runs'], ['tools', 'Load Tools'],
  ['projects', 'Load Work Projects'], ['project_tasks', 'Load Work Tasks'], ['project_log', 'Load Work Log'],
];
const tables = {}, counts = {};
for (const [name, nodeName] of TABLES) {
  let rows = [];
  try { rows = $(nodeName).all().map(i => i.json).filter(r => r && Object.keys(r).length); } catch (e) { rows = []; }
  tables[name] = rows; counts[name] = rows.length;
}
const S = {};
for (const r of tables.settings) if (r.key) S[r.key] = r.value;
if (String(S.backup_enabled ?? 'true').trim() === 'false') return [];
const now = new Date();
const day = now.toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
const fileName = 'odin-backup-' + day + '.json';
const str = JSON.stringify({ odin_backup_version: 1, created_at: now.toISOString(), timezone: 'Africa/Cairo', counts, tables });
const bytes = Buffer.byteLength(str, 'utf8');
const size = bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
const AR = { settings: 'الإعدادات', profile: 'ملف القدرات', sources: 'المصادر', feedback: 'التقييمات', followups: 'التذكيرات', analysis: 'التحليلات والعروض', jobs: 'الفرص', runs: 'التشغيلات', tools: 'الأدوات', projects: 'مشاريع ODIN Work', project_tasks: 'مهام المشاريع', project_log: 'سجل المشاريع' };
const RLM = '\u200f';
const lines = [
  '🗄 <b>نسخة احتياطية أسبوعية لـ ODIN</b>',
  '📅 ' + day + '  •  الحجم ' + size,
  '',
  ...TABLES.map(([n]) => '• ' + AR[n] + ': <b>' + counts[n] + '</b>'),
  '',
  '💾 احتفظ بالملف ده. لو حصلت أي مشكلة في البيانات نقدر نرجّعها منه.',
  '🔐 مفيهوش أي توكن أو باسورد.',
];
return [{
  json: { chat_id: String(S.telegram_chat_id || ''), caption: lines.map(l => (l ? RLM + l : l)).join('\n'), file_name: fileName, bytes, counts },
  binary: { data: { data: Buffer.from(str, 'utf8').toString('base64'), mimeType: 'application/json', fileName, fileExtension: 'json' } },
}];
