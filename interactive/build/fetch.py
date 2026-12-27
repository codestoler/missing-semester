"""Pin browser and VM dependencies. The offline build can reuse verified mirrors."""
import concurrent.futures
import hashlib
from pathlib import Path
import subprocess

CDN = 'https://cdn.jsdelivr.net/'
BELLARD = 'https://bellard.org/jslinux/x86_64emu-wasm.'
SOURCES = {
    'dark_modern.json': (CDN+'gh/microsoft/vscode@1.96.4/extensions/theme-defaults/themes/dark_modern.json','0541757e35b25773a9972a0b40eb72e1fe3729242aa356a9e6575da2ad027d4f'),
    'xterm.js': (CDN+'npm/@xterm/xterm@6.0.0/lib/xterm.js','14903579ff54664cd72f8e8699e6961a6272c21863ec1c3b118cdc8af5d4a972'),
    'xterm.css': (CDN+'npm/@xterm/xterm@6.0.0/css/xterm.css','854a7c0fb70e8b1a083c16797ab827299fb18744f5ad34f227b48337e33293c6'),
    'fit.js': (CDN+'npm/@xterm/addon-fit@0.11.0/lib/addon-fit.js','ba3ea256ce0620a0992a197d6c9baea64823fc93d8da07a9e366ca9943c18527'),
    'serialize.js': (CDN+'npm/@xterm/addon-serialize@0.14.0/lib/addon-serialize.js','65d8dd7c2b3b37a77f583ea5e0d14a23bbcc846e4ae0d6bb534ae12a380aea0d'),
    'x86_64emu-wasm.js': (BELLARD+'js','b9e33d974608283d6f00ce9459b2320bfccf3cd553ccded098bffeda5061429e'),
    'x86_64emu-wasm.wasm': (BELLARD+'wasm','2f41a743733d8369e53dbe068b243d91dc7136183e325e62cd6d1e895824e65b')
}
MIRROR=Path(__file__).resolve().parent/'mirror'

def verify(path, expected):
    return path.exists() and hashlib.sha256(path.read_bytes()).hexdigest()==expected

def acquire(name):
    url,digest=SOURCES[name]
    dest=MIRROR/name
    if verify(dest,digest):
        return
    print('Fetching',url,flush=True)
    part=dest.with_suffix(dest.suffix+'.part')
    subprocess.run(['curl','-fsSL','--retry','3','--connect-timeout','10','--max-time','90',url,'-o',str(part)],check=True)
    if not verify(part,digest):
        raise ValueError('Upstream version changed, review before updating '+name)
    part.replace(dest)

def prepare():
    MIRROR.mkdir(exist_ok=True)
    with concurrent.futures.ThreadPoolExecutor(6) as pool:
        list(pool.map(acquire,SOURCES))

if __name__=='__main__':
    prepare()
