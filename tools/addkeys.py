#!/usr/bin/env python3
"""Append translation keys to ob/lang/{en,hi,mr,hing,mren}.js.
Usage: python3 tools/addkeys.py <block-name> <keys.json>
keys.json: {"key.name": {"en": "...", "hi": "...", "mr": "...", "hing": "...", "mren": "..."}, ...}
All five languages are required for every key; an existing key is replaced in place (so the script can be re-run).
Uses a file lock so several people can run it at once."""
import fcntl, json, os, re, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
L = ['en', 'hi', 'mr', 'hing', 'mren']
name, src = sys.argv[1], sys.argv[2]
keys = json.load(open(src, encoding='utf-8'))
for k, v in keys.items():
    miss = [l for l in L if not v.get(l)]
    if miss: sys.exit('key %s missing %s' % (k, miss))
lock = open(os.path.join(root, 'tools', '.addkeys.lock'), 'w'); fcntl.flock(lock, fcntl.LOCK_EX)
for l in L:
    p = os.path.join(root, 'ob', 'lang', l + '.js'); s = open(p, encoding='utf-8').read()
    fresh = []
    for k, v in keys.items():
        line = '    %s: %s' % (json.dumps(k), json.dumps(v[l], ensure_ascii=False))
        m = re.search(r'^    %s: .*?(,?)$' % re.escape(json.dumps(k)), s, re.M)
        if m and m.group(0).count('\n') == 0 and (m.group(0).rstrip().endswith(',') or True):
            s = s[:m.start()] + line + m.group(1) + s[m.end():]
        else: fresh.append(line)
    if fresh:
        m = re.search(r'\n  \};\n\}\)\(\);\s*$', s); assert m, p
        s = s[:m.start()] + ',\n    // v2: ' + name + '\n' + ',\n'.join(fresh) + s[m.start():]
    open(p, 'w', encoding='utf-8').write(s)
print('ok', len(keys), 'keys ->', name)
