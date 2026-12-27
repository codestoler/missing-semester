"""Verify both virtual drives and every deployable response, without booting."""
from pathlib import Path
import json,hashlib,struct,gzip,subprocess,os
os.chdir(Path(__file__).resolve().parents[1])
site=Path('docs')
work=Path('.work')
cfg=json.loads((work/'manifest.json').read_text())
assets=cfg['assets']
def read(i):
    return (site/'assets'/(assets[i][0][:24]+'.bin')).read_bytes()
for i,(sha,size,*_) in enumerate(assets):
    data=read(i)
    assert size==len(data) and hashlib.sha256(data).hexdigest()==sha
assert hashlib.sha256((site/'index.html').read_bytes()).hexdigest() in (site/'sw.js').read_text()
for key in ['app','notes']:
    subprocess.run(['node','--check'],input=gzip.decompress(read(cfg[key])),check=True)
for key in ['kernel','initrd']:
    assert (work/key).read_bytes()==b''.join(map(read,cfg[key]))
stride=cfg['block']
data=gzip.decompress(read(cfg['map']))
rebuilt=bytearray(cfg['size'])
byfile={}
for index,(value,) in enumerate(struct.iter_unpack('<I',data)):
    byfile.setdefault(value//256,[]).append((index,value%256))
for i,blocks in byfile.items():
    chunk=read(i)
    for index,n in blocks:
        rebuilt[index*stride:(index+1)*stride]=chunk[n*stride:(n+1)*stride]
assert rebuilt==(work/'course.img').read_bytes()
extra=Path('Linux-工具盘.img')
if not extra.exists():extra=Path('source/missing-lab')/extra
with extra.open('rb') as f:
    for i,a in enumerate(assets):
        if a[2]==2048: assert f.read(a[1])==read(i)
    assert f.read(1)==b''
initial=sum(a[1] for a in assets if a[2]==1)+sum((site/f).stat().st_size for f in ['index.html','sw.js'])
assert initial<20_000_000
print(f'{initial:,} initial bytes. All {len(assets)} assets verified. Both disks match byte for byte.')
