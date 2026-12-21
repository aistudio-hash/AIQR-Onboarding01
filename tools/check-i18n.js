// Usage: node tools/check-i18n.js
// Checks that every language file has exactly the same keys and {placeholders} as English.
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '..', 'ob', 'lang');
const langs = ['en', 'hi', 'mr', 'hing', 'mren'];
const load = (id) => {
  const f = path.join(dir, id + '.js');
  if (!fs.existsSync(f)) return null;
  const win = {}; vm.runInNewContext(fs.readFileSync(f, 'utf8'), { window: win });
  return win.AIQR.strings[id];
};
const ph = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join(',');
const en = load('en'); let bad = 0;
for (const id of langs.slice(1)) {
  const s = load(id);
  if (!s) { console.log(id + ': MISSING FILE'); bad++; continue; }
  const miss = Object.keys(en).filter((k) => !(k in s)), extra = Object.keys(s).filter((k) => !(k in en));
  const phBad = Object.keys(en).filter((k) => k in s && ph(en[k]) !== ph(s[k]));
  const same = Object.keys(en).filter((k) => k in s && !s[k]);
  console.log(`${id}: ${Object.keys(s).length}/${Object.keys(en).length} keys, missing ${miss.length}, extra ${extra.length}, placeholder mismatch ${phBad.length}, empty ${same.length}`);
  [['missing', miss], ['extra', extra], ['placeholder mismatch', phBad], ['empty', same]].forEach(([n, a]) => a.length && console.log('  ' + n + ': ' + a.slice(0, 12).join(', ')));
  bad += miss.length + extra.length + phBad.length + same.length;
}

// V4 additions (ob/lang/v4.js): English is complete; other languages may be partial but must not invent keys or break placeholders.
const win4 = {}; vm.runInNewContext(fs.readFileSync(path.join(dir, 'v4.js'), 'utf8'), { window: { AIQR: win4 } });
const s4 = win4.strings4, en4 = s4.en;
console.log(`v4 en: ${Object.keys(en4).length} keys`);
for (const id of langs.slice(1)) {
  const s = s4[id] || {}, extra = Object.keys(s).filter((k) => !(k in en4)), phBad = Object.keys(s).filter((k) => k in en4 && ph(en4[k]) !== ph(s[k]));
  console.log(`v4 ${id}: ${Object.keys(s).length}/${Object.keys(en4).length} translated (${Math.round(100 * Object.keys(s).length / Object.keys(en4).length)}%), extra ${extra.length}, placeholder mismatch ${phBad.length}`);
  bad += extra.length + phBad.length;
}
process.exit(bad ? 1 : 0);
