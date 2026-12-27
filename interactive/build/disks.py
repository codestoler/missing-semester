"""Group physical 16 KiB VirtIO blocks by the files a lesson needs.

Keep the disk byte-identical. One SquashFS fragment can belong to several
lessons. A multi-bit mask shares the corresponding pack without duplicating it.
"""
import json
import hashlib
import re
import struct
from pathlib import Path
import PySquashfsImage as sq
from PySquashfsImage.macro import SQUASHFS_COMPRESSED_SIZE_BLOCK as compressed

BLOCK=16384
HERE=Path(__file__).resolve().parent
ORIGINAL='d8cb276dc1ee63d617de1f2f1cf8af9129981c1f7c7bd630d0798c4987aaca65'
# 0 = initial working set, 1..9 = chapter numbers, 10 = demand only.
def chapters(path):
    name=path.rsplit('/',1)[-1]
    if path.startswith(('/home/student/course/.lab/', '/usr/local/bin/lab-', '/usr/share/terminfo/x/xterm','/etc/ssh/')):
        return [0]
    match=re.match(r'/home/student/course/0(\d)-',path)
    if match:
        return [int(match[1])]
    if name in 'gawk gawk-5.3.0 sed xargs diff cmp make printenv tree less mkdir bash busybox coreutils grep find script'.split():
        return [0]
    if name.startswith(('libreadline.so','libncursesw.so','libpcre2-8.so','libgmp.so','libmpfr.so','libfts.so','libintl.so','libz.so')):
        return [0]
    if name.startswith(('ssh','scp','sftp','tmux','libevent','libedit','libutempter','libproc2')) or name in ['rsync','ps','pgrep','watch','htop','pstree','killall','lsof']:
        return [2]
    if name in ['vim','vimtutor','rg','fd','xxd'] or '/share/vim/' in path:
        return [3]
    if name.startswith(('git','libcurl','libnghttp','libssl','libssh2')) or '/git-core/' in path:
        return [5,9]
    if name in ['gdb','strace','hyperfine','perf'] or '/share/gdb/' in path:
        return [4]
    if '/_distutils_hack/' in path or name.endswith('.pth') or name.startswith('libexpat'):
        return [4,5,6,7,8,9]
    if '/site-packages/' in path or name.startswith(('pip','pyproject','virtualenv')):
        return [6,9]
    if '/python3.' in path or name.startswith(('libpython','libbz2','libffi','libsqlite3','liblzma','libmpdec','libexpat')):
        return [4,6,7,8,9]
    if name in ['tar','zip','unzip','gzip','uv','redis-cli','redis-server']:
        return [6]
    if name.startswith(('pytest','coverage','pre-commit','ruff','shellcheck')) or '/opt/shellcheck/' in path:
        return [9]
    return []

def group(path,hot):
    count=(path.stat().st_size+BLOCK-1)//BLOCK
    masks=[0]*count
    def assign(start,size,mask):
        if size:
            for i in range(start//BLOCK,(start+size-1)//BLOCK+1):
                masks[i]|=mask
    for i in hot:
        masks[i]=1
    with sq.SquashFsImage.from_file(str(path)) as img:
        assign(0,96,1)
        assign(img.sblk.inode_table_start,path.stat().st_size-img.sblk.inode_table_start,1)
        for f in img.root.riter():
            if not f.is_file:
                continue
            mask=sum(1<<n for n in chapters(f.path))
            if not mask:
                continue
            inode=f.inode
            if inode.blocks:
                lengths=img._read_block_list(inode.block_start,inode.block_offset,inode.blocks)
                assign(inode.start,sum(map(compressed,lengths)),mask)
            if inode.frag_bytes:
                offset,size=img._read_fragment(inode.fragment)
                assign(offset,compressed(size),mask)
    groups={}
    for i,m in enumerate(masks):
        groups.setdefault(1 if m&1 else m or 1024,[]).append(i)
    return groups

def split(disk,extra,hot,put):
    groups=group(disk,hot)
    locations=[0]*sum(map(len,groups.values()))
    with disk.open('rb') as file:
        for mask,blocks in sorted(groups.items()):
            per=32 if mask==1 else 96
            for i in range(0,len(blocks),per):
                piece=bytearray()
                for b in blocks[i:i+per]:
                    file.seek(b*BLOCK)
                    piece.extend(file.read(BLOCK))
                k=put(piece,mask)
                for j,b in enumerate(blocks[i:i+per]):
                    locations[b]=k*256+j
    first=None
    with extra.open('rb') as file:
        while piece:=file.read(2**21):
            idx=put(piece,2048)
            if first is None:
                first=idx
    info=dict(block=BLOCK,size=disk.stat().st_size,tools=extra.stat().st_size,firstTool=first)
    return info,struct.pack('<%dI'%len(locations),*locations)


