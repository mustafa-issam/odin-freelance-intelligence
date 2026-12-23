// Stops calling Gemini for the rest of this run once a quota (429) error was seen.
let quotaHit = false;
for (let r = 0; r < 300; r++) {
  let a; try { a = $('Parse Analysis').all(0, r); } catch (e) { break; }
  if (!a || !a.length) break;
  if (a.some(i => i.json.quota_hit)) { quotaHit = true; break; }
}
return $input.all().map(i => ({ json: { ...i.json, skip_gemini: quotaHit } }));
