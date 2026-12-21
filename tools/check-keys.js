// Lists t('key') literals used in the V4 code that exist in neither the base English master nor the V4 additions.
// Dynamic keys ('pr.' + id + '.t') are not checked here: the browser tests scan rendered text for unresolved keys.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
global.window = { AIQR: { strings: {} } };
require('../ob/lang/en.js'); require('../ob/lang/v4.js');
const en = Object.assign({}, window.AIQR.strings.en, window.AIQR.strings4.en), missing = new Set();
const dirs = ['core', 'config', 'demos', 'services', 'steps'].map((d) => path.join(root, 'ob', d));
for (const d of dirs) for (const f of fs.readdirSync(d).filter((f) => f.endsWith('.js'))) {
  const src = fs.readFileSync(path.join(d, f), 'utf8');
  for (const m of src.matchAll(/\bt\(\s*'([^']+)'\s*[,)]/g)) if (!(m[1] in en) && !Object.keys(en).some((k) => k.startsWith(m[1]))) missing.add(f + ': ' + m[1]);
}
console.log(missing.size ? 'MISSING:\n' + [...missing].join('\n') : 'no missing literal keys');
process.exit(missing.size ? 1 : 0);
