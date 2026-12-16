# Renders the Hindi story lines to audio/*.mp3 and writes voice.js (needs espeak-ng + ffmpeg).
# Engines: default espeak-ng (robotic, no setup); ENGINE=indic uses AI4Bharat Indic-TTS (FastPitch+HiFiGAN, Indian speakers),
# needs its venv with the model at INDIC_DIR (default /home/user/tts-work/model/hi) and SPEAKER (female|male).
# shortcut: Indic-TTS is a research model, so run this once per script change and commit the mp3s.
import json, re, subprocess, hashlib, os, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
data = json.loads(subprocess.check_output(['node', '-e', "const c=require('./config.js');console.log(JSON.stringify({S:c.STORY,C:c.CATEGORIES,H:c.SHOTS}))"], cwd=root))
S, C = data['S'], data['C']

# spoken form: espeak reads Latin letters and digits badly, so say them in Hindi
SAY = [
  (r'AIQR', 'ए आई क्यू आर'), (r'WhatsApp', 'व्हाट्सएप'), (r'QR', 'क्यू आर'), (r'5x', 'पाँच गुना'),
  (r'₹1,000', 'एक हज़ार रुपये'), (r'₹100', 'सौ रुपये'), (r'10%', 'दस प्रतिशत'), (r'15%', 'पंद्रह प्रतिशत'),
  (r'250 ग्राम', 'ढाई सौ ग्राम'), (r'\b1 हफ़्ता', 'एक हफ़्ता'),
  (r'\b19\b', 'उन्नीस'), (r'\b20\b', 'बीस'), (r'\b10\b', 'दस'), (r'\b7\b', 'सात'), (r'\b5\b', 'पाँच'), (r'\b1\b', 'एक'),
  (r'ऑफ़र', 'ऑफर'), (r'\.', '।'),
]
def spoken(t):
    for a, b in SAY: t = re.sub(a, b, t)
    return t

ENGINE = os.environ.get('ENGINE', 'espeak')
TEMPO = os.environ.get('TEMPO', '1.18')  # speaking speed, pitch kept
SPEAKER_TAG = (os.environ.get('SPEAKER', '') + TEMPO) if ENGINE == 'indic' else ''
if ENGINE == 'indic':
    d = os.environ.get('INDIC_DIR', '/home/user/tts-work/model/hi')
    from TTS.utils.synthesizer import Synthesizer
    SYN = Synthesizer(d + '/fastpitch/best_model.pth', d + '/fastpitch/config.json', d + '/fastpitch/speakers.pth', None,
                      d + '/hifigan/best_model.pth', d + '/hifigan/config.json', None, None, False)
    SPEAKER = os.environ.get('SPEAKER', 'female')
files, voice = {}, {}
def clip(text):
    sp = spoken(text).strip()
    h = hashlib.sha1((ENGINE + SPEAKER_TAG + sp).encode()).hexdigest()[:10]
    f = 'audio/%s.mp3' % h
    if not os.path.exists(os.path.join(root, f)):
        wav = '/tmp/_v.wav'
        if ENGINE == 'indic':
            out = SYN.tts(sp.replace('।', ','), speaker_name=SPEAKER)
            SYN.save_wav(out, wav)
        else: subprocess.check_call(['espeak-ng', '-v', 'hi', '-s', '135', '-p', '45', '-a', '160', sp, '-w', wav])
        subprocess.check_call(['ffmpeg', '-y', '-v', 'error', '-i', wav, '-af', 'atempo=%s' % TEMPO if ENGINE == 'indic' else 'anull', '-ac', '1', '-ar', '24000', '-b:a', '64k', os.path.join(root, f)])
    return f

def items(tpl, cat):
    out = []
    for piece in re.split(r'(\{shop\})', tpl):
        if piece == '{shop}': out.append({'n': 'shop'}); continue
        piece = piece.replace('{who}', cat['who']).replace('{offer}', cat['offer']['hi'])
        if re.search(r'[ऀ-ॿA-Za-z0-9]', piece): out.append(clip(piece))
    return out

for cat in C:
    for sid, lines in S.items():
        if sid == 'footnote': continue
        for k, tpl in enumerate(lines): voice['%s|%s|%d' % (cat['id'], sid, k)] = items(tpl, cat)
voice['foot'] = [clip(S['footnote'])]
open(os.path.join(root, 'voice.js'), 'w').write('var VOICE = ' + json.dumps(voice, ensure_ascii=False, indent=0) + ';\n')
print(len(set(f for v in voice.values() for f in v if isinstance(f, str))), 'clips')
