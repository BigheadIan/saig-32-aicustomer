"""Apply the Bagong House extension to a matching, clean host source tree."""
from pathlib import Path
from hashlib import sha256
import argparse,json
parser=argparse.ArgumentParser()
parser.add_argument('host',type=Path)
parser.add_argument('--apply',action='store_true')
args=parser.parse_args()
root=args.host.resolve(strict=True)
here=Path(__file__).resolve().parent
def target(f):
    p=(root/f).resolve()
    if root not in p.parents:raise ValueError(f)
    return p
# Resolve existing customer labels from the checked host, never from a public repository.
def expand(text):
    for token,name,start,end in [('__LEGACY_OPERATOR__', 'admin/src/pages/SoutheastOverview.jsx', 1958, 1962), ('__LEGACY_CODE__', 'backend/widget.js', 13801, 13813)]:
        text=text.replace(token,target(name).read_bytes().decode()[start:end])
    return text
writes={}
for name,item in json.loads((here/'integration.json').read_text()).items():
    path=target(name)
    before=path.read_bytes()
    if sha256(before).hexdigest()!=item['base']:raise SystemExit('Wrong base: '+name)
    text=before.decode()
    for start,end,replacement in reversed(item['edits']):
        text=text[:start]+expand(replacement)+text[end:]
    data=text.encode()
    if sha256(data).hexdigest()!=item['result']:raise SystemExit('Invalid result: '+name)
    writes[path]=data
for name in [
    'admin/src/pages/BagongHelp.jsx',
    'backend/src/services/bagongText.mjs',
    'backend/src/services/bagongRequests.mjs',
    'backend/src/services/bagongGuestService.js',
    'admin/src/components/BagongCase.jsx',
    'admin/public/bagong-service.js',
    'admin/public/bagong-service.css',
    'admin/public/bagong-locale.js',
    'admin/public/bagong-theme.css',
    'admin/public/bagong-theme.js',
    'admin/public/bagong-topics.js',
    'admin/public/bagong-ui.js',
    'admin/public/bagong-voice.js',
    'admin/public/bagong-widget-test.html',
    'admin/public/bagong.html',
    'admin/src/components/BagongTheme.jsx',
    'admin/src/components/BagongTranslation.jsx',
    'admin/src/components/bagong-desk.css',
    'backend/data/bagong32.json',
    'backend/scripts/provisionBagong.mjs',
    'backend/scripts/renderBagongAudio.mjs',
    'backend/scripts/testBagongDeskTranslation.mjs',
    'backend/scripts/testBagongDialogue.mjs',
    'backend/scripts/testBagongSuggestions.mjs',
    'backend/scripts/upgradeBagong.mjs',
    'backend/src/services/bagong.js',
    'backend/src/services/bagongDeskTranslate.js',
    'backend/src/services/bagongDialogue.js',
    'backend/src/services/bagongModel.js',
    'scripts/bagong-topics.py',
]:
    path=target(name)
    if path.exists(): raise SystemExit('Already exists: '+name)
    writes[path]=expand((here/name).read_text()).encode()
audio='admin/public/bagong-audio/'
manifest=(here/audio/'index.js').read_bytes()
index=json.loads(manifest.decode().removeprefix('window.BagongAudio=').rstrip(';\n'))
assets={'index.js':manifest}
for lang in ('zh','en'):
    for clip in index[lang]['clips'].values():
        name=clip['file']
        if not (Path(name).name==name and name.startswith(lang+'-') and name.endswith('.mp3')):
            raise SystemExit('Invalid audio path')
        data=(here/audio/name).read_bytes()
        if sha256(data).hexdigest()!=clip['sha256']:raise SystemExit('Invalid audio: '+name)
        assets[name]=data
if len(assets)!=93:raise SystemExit('Incomplete audio library')
for name,data in assets.items():
    path=target(audio+name)
    if path.exists():raise SystemExit('Already exists: '+name)
    writes[path]=data
if args.apply:
    for p,data in writes.items():
        p.parent.mkdir(parents=True,exist_ok=True)
        p.write_bytes(data)
print('Applied' if args.apply else 'Validated',len(writes),'files')
