"""Package the small source tree used by GitHub Actions."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import os
root=Path(__file__).resolve().parents[1]
os.chdir(root)
files=[Path(f) for f in ['README.md','.gitattributes','.gitignore','preview.py','本地预览.cmd']]
for folder in ['web','build','tools','tests']:
    for f in sorted(Path(folder).rglob('*')):
        if not f.is_file() or {'__pycache__','mirror','.git'} & set(f.parts):
            continue
        if f.suffix in ['.pyc','.log'] or f.name=='guest-languages.json':
            continue
        files.append(f)
dest=Path('Missing-Semester-Pages.zip')
with ZipFile(dest,'w',ZIP_DEFLATED,compresslevel=9) as archive:
    archive.write('../.github/workflows/pages.yml','.github/workflows/pages.yml')
    archive.write('../README.md','README.md')
    for f in files:
        archive.write(f,'interactive/'+f.as_posix())
with ZipFile(dest) as archive:
    assert archive.testzip() is None
    assert {'interactive/build/trace.cjs','interactive/build/site.py','interactive/web/index.html','.github/workflows/pages.yml',
            'interactive/tools/course-fixtures/.lab/lab.bash','interactive/tools/build_guest.py'}<=set(archive.namelist())
    assert not any(n.startswith(('interactive/docs/','interactive/.work/','interactive/source/','interactive/build/mirror/')) for n in archive.namelist())
print(f'{dest}  {len(files)+2} files  {dest.stat().st_size:,} bytes')
