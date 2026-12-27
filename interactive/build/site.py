"""Build GitHub Pages output in docs/. Run from the repository root."""
import base64
import gzip
import hashlib
import io
import json
import os
from pathlib import Path
import subprocess
import sys
import zipfile
import re

ROOT=Path(__file__).resolve().parents[1]
os.chdir(ROOT)
WORK=Path('.work')
WORK.mkdir(exist_ok=True)
sys.path.insert(0,str(WORK/'lib'))
from fetch import MIRROR, SOURCES, prepare
import disks

WEB=Path('web')
SITE=Path('docs')
OUT=SITE/'assets'
OUT.mkdir(parents=True,exist_ok=True)
assets=[]
config={'assets':assets}
def sha(data):
    return hashlib.sha256(data).hexdigest()

def put(data,mask=1,url=None):
    key=sha(data)
    f=OUT/(key[:24]+'.bin')
    if not f.exists() or sha(f.read_bytes())!=key:
        f.write_bytes(data)
    assets.append([key,len(data),mask]+([url] if url else []))
    return len(assets)-1

def zipped(data):
    return put(gzip.compress(data,compresslevel=9,mtime=0))

def parts(name):
    data=(WORK/name).read_bytes()
    return [put(data[i:i+524288]) for i in range(0,len(data),524288)]

def machine():
    src=Path('source/missing-lab')
    if not (src/'dist/guest.js').is_file():
        src=Path('.')
        (src/'dist').mkdir(exist_ok=True)
        for args,output in [([],src/'dist/guest.js'),(['--languages'],src/'Linux-工具盘.img')]:
            if not output.exists():
                subprocess.run([sys.executable,"tools/build_guest.py",*args],check=True)
    guest=src/'dist/guest.js'
    extra=src/'Linux-工具盘.img'
    disk=WORK/'course.img'
    if any(not (WORK/f).exists() or (WORK/f).stat().st_mtime<guest.stat().st_mtime for f in ('course.img','kernel','initrd')):
        data=guest.read_text('ascii')
        obj=json.loads(data[data.index('{'):data.rindex('}')+1])
        for name in ('kernel','initrd'):
            (WORK/name).write_bytes(base64.b64decode(obj[name]))
        with disk.open('wb') as out:
            for chunk in obj['disk']:
                out.write(base64.b64decode(chunk))
        del data,obj
    with disk.open('rb') as f:
        disk_hash=hashlib.file_digest(f,'sha256').hexdigest()
    with extra.open('rb') as f:
        tools_hash=hashlib.file_digest(f,'sha256').hexdigest()
    config['version']=sha((''.join([disk_hash,tools_hash,sha((WORK/'kernel').read_bytes()),sha((WORK/'initrd').read_bytes()),SOURCES['x86_64emu-wasm.wasm'][1]])).encode())[:20]
    if disk_hash==disks.ORIGINAL and '--profile' not in sys.argv:
        hot=json.loads(Path('build/boot-blocks.json').read_text())
    else:
        print('Profiling JSLinux boot and lesson 1',flush=True)
        subprocess.run(['node','build/trace.cjs'],check=True)
        hot=json.loads((WORK/'hot.json').read_text())
    info,mapping=disks.split(disk,extra,hot,put)
    config.update(info,map=zipped(mapping),kernel=parts('kernel'),initrd=parts('initrd'))
    return src

def notices(src):
    legal='\n\n'.join(f.name+'\n'+f.read_text('utf8') for f in sorted(Path('build/licenses').glob('*.txt')))
    packages=[]
    for file in ['dist/guest-packages.json','tools/guest-languages.json']:
        packages+=json.loads((src/file).read_text('utf8'))
    archive=io.BytesIO()
    with zipfile.ZipFile(archive,'w') as z:
        fixtures=Path('tools/course-fixtures')
        for file in sorted(fixtures.rglob('*')):
            if file.is_file() and not set(file.parts)&{'.git','__pycache__','.venv'}:
                entry=zipfile.ZipInfo('course/'+file.relative_to(fixtures).as_posix())
                z.writestr(entry,file.read_bytes(),compress_type=zipfile.ZIP_DEFLATED)
    return '\n'.join('window.'+k+'='+json.dumps(v,ensure_ascii=False)+';' for k,v in dict(
        GUEST_PACKAGES=packages,RUNTIME_NOTICES=legal,
        COURSE_ARCHIVE=base64.b64encode(archive.getvalue()).decode('ascii')).items())

def read(name):
    return (WEB/name).read_text(encoding='utf-8-sig')

def main():
    prepare()
    from bellard import bridge
    (WORK/'runtime.cjs').write_text(bridge,encoding='utf8')
    src=machine()
    config['wasm']=zipped((MIRROR/'x86_64emu-wasm.wasm').read_bytes())
    config['vendor']={k:put((MIRROR/k).read_bytes(),url=url) for k,(url,_) in SOURCES.items() if url.startswith('https://cdn.')}
    names='early middle late original-early original-middle original-late lectures illustrations coverage official-labs tasks'.split()
    lecture=';\n'.join(read(name+'.js') for name in names)+';\n'+notices(src)
    js=';\n'.join([bridge]+[read(name+'.js') for name in ['jslinux','linux','english','app']])
    config.update(notes=zipped(lecture.encode()),app=zipped(js.encode()))
    loader=read('loader.js').replace('/* CONFIG */',json.dumps(config,separators=(',',':')))
    html=read('index.html').replace('/* STYLES */',read('style.css')+'\n'+read('transfer.css')).replace('/* LOADER */',loader)
    page=html.encode('utf8')
    sw=read('sw.js').replace('__REVISION__',sha(page))
    (SITE/'index.html').write_bytes(page)
    (SITE/'sw.js').write_bytes(sw.encode())
    (SITE/'.nojekyll').touch()
    filenames={h[:24]+'.bin' for h,*_ in assets}
    for f in OUT.glob('*.bin'):
        if re.fullmatch('[a-f0-9]{24}.bin',f.name) and f.name not in filenames:
            f.unlink()
    head=len(page)+len(sw.encode())
    base=head+sum(size for _,size,m,*_ in assets if m==1)
    shell=head+sum(assets[i][1] for i in [*config['vendor'].values(),config['notes'],config['app']])
    sizes=dict(shell=shell,first=base,course=head+sum(a[1] for a in assets if a[2]!=2048),
               full=head+sum(a[1] for a in assets),chunks=len(assets))
    print(sizes)
    (WORK/'manifest.json').write_text(json.dumps(config),encoding='utf8')
    (WORK/'sizes.json').write_text(json.dumps(sizes))
    if base>=20_000_000 or shell>=5_000_000:
        raise ValueError('First-visit download budget exceeded')
if __name__=='__main__':
    main()
