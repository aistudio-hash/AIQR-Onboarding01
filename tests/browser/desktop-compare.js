// compare two snapshot dirs by rect JSON (+ png byte equality count)
const fs = require('fs'); const [A, B] = process.argv.slice(2); let diff = 0, files = 0, pngSame = 0, pngDiff = 0;
for (const f of fs.readdirSync(A).filter(x => x.endsWith('.json'))) {
  if (!fs.existsSync(B + '/' + f)) { console.log('missing', f); continue; } files++;
  const a = JSON.parse(fs.readFileSync(A + '/' + f)), b = JSON.parse(fs.readFileSync(B + '/' + f));
  let d = []; if (a.length !== b.length) d.push('count ' + a.length + ' vs ' + b.length);
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (JSON.stringify(a[i]) !== JSON.stringify(b[i])) { d.push(i + ' ' + JSON.stringify(a[i]) + ' => ' + JSON.stringify(b[i])); if (d.length > 3) break; }
  if (d.length) { diff++; console.log('DIFF', f, d.slice(0, 3).join(' | ').slice(0, 400)); }
  const pa = f.replace('.json', '.png'); if (fs.readFileSync(A + '/' + pa).equals(fs.readFileSync(B + '/' + pa))) pngSame++; else pngDiff++;
}
console.log('compared', files, 'files; rect diffs', diff, '; png identical', pngSame, 'png different', pngDiff);
