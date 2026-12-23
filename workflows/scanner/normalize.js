const src = $('Loop Sources').first().json;
const items = $input.all().map(i => i.json || {}).filter(x => x && typeof x === 'object' && Object.keys(x).length > 0);
const now = new Date().toISOString();
const max = Number(src._max_items || 40);
const strip = s => String(s == null ? '' : s)
  .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|h\d|div)>/gi, '\n').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;|&#039;/g, "'").replace(/&#8217;/g, "'")
  .replace(/[ \t\r]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
const iso = v => {
  if (v == null || v === '') return null;
  let d;
  if (typeof v === 'number' || /^\d+$/.test(String(v))) { const n = Number(v); d = new Date(n < 1e12 ? n * 1000 : n); }
  else d = new Date(v);
  return isNaN(d.getTime()) ? null : d.toISOString();
};
const num = v => { if (v == null || v === '') return null; const n = Number(String(v).replace(/[^0-9.]/g, '')); return Number.isFinite(n) && n > 0 ? n : null; };
const httpUrl = u => /^https?:\/\//i.test(String(u || '').trim());

if (src.connector === 'none') {
  return [{ json: { source_id: src.source_id, skip: true, ok: true, error: '', fetched: 0, jobs: [], upd_match: '__none__' } }];
}

let error = '';
let jobs = [];
const errItem = items.find(i => i.error);
if (errItem && items.length <= 1) {
  error = 'FETCH_ERROR: ' + String((errItem.error && (errItem.error.message || errItem.error.description)) || errItem.error).slice(0, 300);
} else if (items.length === 0) {
  // v3.3: empty list from the source (e.g. no active contests) is not a failure; 0 jobs, source stays enabled
  error = '';
} else {
  try {
    const c = src.connector;
    if (c === 'manual') {
      const f = src.intake || {};
      jobs = [{ title: f.title, description: f.description, url: f.url, published_at: now,
        budget_min: num(f.budget), budget_max: num(f.budget), currency: f.currency || null,
        budget_text: f.budget ? (String(f.budget) + ' ' + (f.currency || '')).trim() : '',
        type_hint: f.job_type || '', platform: f.platform || 'Manual', bids: null, raw: f }];
    } else if (c === 'rss') {
      jobs = items.map(x => ({ title: x.title, description: strip(x['content:encoded'] || x.content || x.contentSnippet || x.description),
        url: x.link || x.guid, published_at: iso(x.isoDate || x.pubDate),
        type_hint: [Array.isArray(x.categories) ? x.categories.join(' ') : '', x.type || ''].join(' ').trim(), raw: x }));
    } else if (c === 'json_remoteok') {
      jobs = items.filter(x => x.id && x.position).map(x => ({ title: x.position + (x.company ? ' — ' + x.company : ''),
        description: strip(x.description), url: x.url || ('https://remoteok.com/remote-jobs/' + x.slug), published_at: iso(x.date || x.epoch),
        budget_min: num(x.salary_min), budget_max: num(x.salary_max), currency: num(x.salary_min) ? 'USD' : null,
        budget_text: num(x.salary_min) ? (x.salary_min + '-' + x.salary_max + ' USD/year') : '', type_hint: (x.tags || []).join(' '), raw: x }));
    } else if (c === 'json_remotive') {
      const arr = items.flatMap(x => Array.isArray(x.jobs) ? x.jobs : []);
      jobs = arr.map(x => ({ title: x.title + (x.company_name ? ' — ' + x.company_name : ''), description: strip(x.description), url: x.url,
        published_at: iso(x.publication_date), budget_text: x.salary || '', type_hint: x.job_type || '', raw: x }));
    } else if (c === 'json_himalayas') {
      const arr = items.flatMap(x => Array.isArray(x.jobs) ? x.jobs : []);
      jobs = arr.map(x => ({ title: x.title + (x.companyName ? ' — ' + x.companyName : ''), description: strip(x.description || x.excerpt),
        url: httpUrl(x.guid) ? x.guid : x.applicationLink, published_at: iso(x.pubDate),
        budget_min: num(x.minSalary), budget_max: num(x.maxSalary), currency: x.currency || null,
        budget_text: num(x.minSalary) ? (x.minSalary + '-' + x.maxSalary + ' ' + (x.currency || '')) : '', type_hint: x.employmentType || '', raw: x }));
    } else if (c === 'json_workingnomads') {
      jobs = items.filter(x => x.url && x.title).map(x => ({ title: x.title + (x.company_name ? ' — ' + x.company_name : ''), description: strip(x.description),
        url: x.url, published_at: iso(x.pub_date), type_hint: [x.category_name || '', x.tags || ''].join(' '), raw: x }));
    } else if (c === 'json_freelancer') {
      const arr = items.flatMap(x => (x.result && Array.isArray(x.result.projects)) ? x.result.projects : []);
      jobs = arr.map(x => ({ title: x.title, description: strip(x.description || x.preview_description),
        url: 'https://www.freelancer.com/projects/' + x.seo_url, published_at: iso(x.time_submitted),
        budget_min: num(x.budget && x.budget.minimum), budget_max: num(x.budget && x.budget.maximum),
        currency: (x.currency && x.currency.code) || null,
        budget_text: x.budget ? ((x.budget.minimum || '') + '-' + (x.budget.maximum || '') + ' ' + ((x.currency && x.currency.code) || '') + (x.type === 'hourly' ? '/hour' : ' fixed')) : '',
        bids: (x.bid_stats && Number.isFinite(Number(x.bid_stats.bid_count))) ? Number(x.bid_stats.bid_count) : null,
        type_hint: 'freelance ' + (x.type || '') + ' ' + ((x.jobs || []).map(s => s.name).join(', ')), raw: x }));
    } else if (c === 'json_topcoder') {
      const arr = items.filter(x => x.id && x.name);
      jobs = arr.map(x => { let prize = 0; for (const ps of (x.prizeSets || [])) if (ps.type === 'PLACEMENT' || ps.type === 'placement') for (const p of (ps.prizes || [])) prize += Number(p.value || p.amount || 0) || 0;
        return { title: x.name, description: strip(x.description).slice(0, 6000), url: 'https://www.topcoder.com/challenges/' + x.id,
          published_at: iso(x.startDate || x.created), budget_min: prize || null, budget_max: prize || null, currency: prize ? 'USD' : null,
          budget_text: prize ? ('prizes total ' + prize + ' USD (not guaranteed)') : '', deadline: iso(x.submissionEndDate || x.endDate),
          type_hint: 'contest ' + (x.track && (x.track.name || x.track) || '') + ' ' + (x.type && (x.type.name || x.type) || ''), raw: { id: x.id, name: x.name, track: x.track, type: x.type, prizeSets: x.prizeSets, endDate: x.endDate } }; });
    } else if (c === 'json_hackerearth') {
      const arr = items.flatMap(x => Array.isArray(x.response) ? x.response : []);
      jobs = arr.map(x => ({ title: x.title, description: strip(x.description), url: x.url, published_at: iso(x.start_tz), deadline: x.end_date || null, type_hint: 'contest hackathon', raw: x }));
    } else {
      error = 'UNKNOWN_CONNECTOR: ' + c;
    }
  } catch (e) { error = 'PARSE_ERROR: ' + String(e.message || e).slice(0, 300); }
  jobs = jobs.filter(j => j && j.title && httpUrl(j.url)).slice(0, max);
  if (!error && jobs.length === 0) error = 'STRUCTURE_CHANGED: response had data but 0 parsable jobs with links';
}

const hash = s => { let h = 5381; s = String(s || ''); for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); };
const platform = src.connector === 'manual' ? ((src.intake && src.intake.platform) || 'Manual') : src.name;
jobs = jobs.map(j => ({
  source_id: src.source_id, platform: j.platform || platform, connector: src.connector, source_track: src.track || (src.connector === 'manual' ? 'FREELANCE' : ''),
  title: String(j.title).trim().slice(0, 300), description: String(j.description || '').slice(0, 6000), url: String(j.url).trim(),
  published_at: j.published_at || null, captured_at: now, budget_min: j.budget_min ?? null, budget_max: j.budget_max ?? null,
  currency: j.currency || null, budget_text: j.budget_text || '', bids: j.bids ?? null, deadline: j.deadline || null, type_hint: j.type_hint || '',
  content_hash: hash(String(j.title) + '|' + String(j.description || '').slice(0, 2000)),
  raw_payload: JSON.stringify(j.raw || {}).slice(0, 4000)
}));

const ok = !error;
const structure = error.startsWith('STRUCTURE_CHANGED');
return [{ json: {
  source_id: src.source_id, name: src.name, connector: src.connector, ok, error, fetched: jobs.length,
  sample_url: jobs[0] ? jobs[0].url : '', sample_title: jobs[0] ? jobs[0].title : '', jobs,
  upd_match: src.source_id === 'manual_intake' ? '__none__' : src.source_id,
  upd_last_checked_at: now,
  upd_last_success_at: ok ? now : (src.last_success_at || ''),
  upd_last_error: error,
  upd_last_fetch_count: jobs.length,
  upd_total_fetched: Number(src.total_fetched || 0) + (ok ? jobs.length : 0),
  upd_status: ok ? 'AUTO_VERIFIED' : (structure ? 'UNAVAILABLE' : (src.status || 'PENDING_VERIFICATION')),
  upd_enabled: structure ? false : !!src.enabled
} }];
