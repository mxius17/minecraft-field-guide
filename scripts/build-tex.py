"""Bundle every PNG in a textures folder into tex.js (one data URI per texture).
Usage: python3 scripts/build-tex.py path/to/textures > tex.js"""
import base64, glob, json, os, sys
folder = sys.argv[1] if len(sys.argv) > 1 else 'textures'
d = {os.path.basename(f)[:-4]: 'data:image/png;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
     for f in sorted(glob.glob(os.path.join(folder, '*.png')))}
sys.stdout.write('const TEX=' + json.dumps(d, separators=(',', ':')) + ';')
