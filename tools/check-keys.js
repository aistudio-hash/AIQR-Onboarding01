// Lists t('key') / label:'key' style literals used in ob/*.js that are missing from the English master.
const fs = require('fs'), path = require('path');
global.window = { AIQR: {} };
require('../ob/lang/en.js');
const en = window.AIQR.strings.en, missing = new Set(), dyn = new Set();
for (const f of fs.readdirSync(path.join(__dirname, '../ob')).filter(f => /^(p\d|d-[a-z]+|lead|stage|motion|app|ui|core|mobile|photos|assets)\.js$/.test(f))) {
  const src = fs.readFileSync(path.join(__dirname, '../ob', f), 'utf8');
  for (const m of src.matchAll(/\bt\(\s*'([^']+)'/g)) if (!(m[1] in en) && !Object.keys(en).some(k => k.startsWith(m[1]))) missing.add(f + ': ' + m[1]); // prefixes are dynamic keys like 'cmp.r' + i
}
console.log(missing.size ? 'MISSING:\n' + [...missing].join('\n') : 'no missing literal keys');
process.exit(missing.size ? 1 : 0);
