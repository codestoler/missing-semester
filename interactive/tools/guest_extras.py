"""Install offline tools missing from the Alpine 3.20 x86 package repository."""
import hashlib
import io
import lzma
import subprocess
import tarfile
import zipfile


def download(url, path, expected):
    if not path.exists():
        tmp = path.with_suffix(".partial")
        subprocess.run(["curl", "-fsSL", "--retry", "3", "--max-time", "200", url, "-o", str(tmp)], check=True)
        tmp.replace(path)
    data = path.read_bytes()
    if expected and hashlib.sha256(data).hexdigest() != expected:
        raise ValueError(f"Unexpected checksum: {path.name}")
    return data


def add_uv(image, cache):
    name = "uv-0.8.23-py3-none-musllinux_1_1_i686.whl"
    url = "https://files.pythonhosted.org/packages/15/07/6ab974393935d37c4f6fa05ee27096ba5fd28850ae8ae049fad6f11febf8/" + name
    digest = "287430978458afbeab22aa2aafbfe3f5ec90f1054e7d4faec4156282930c44cb"
    with zipfile.ZipFile(io.BytesIO(download(url, cache / name, digest))) as wheel:
        for path in wheel.namelist():
            if path.endswith(("/scripts/uv", "/scripts/uvx")):
                image.file("usr/local/bin/"+path.rsplit("/",1)[1],wheel.read(path),0o755)
            if "/licenses/" in path:
                image.file("usr/share/licenses/uv/"+path.rsplit("/",1)[1],wheel.read(path))
    return {"name":"uv", "version":"0.8.23", "license":"Apache-2.0 OR MIT",
            "source":"https://github.com/astral-sh/uv/tree/0.8.23", "sha256":digest}


def add_shellcheck(image, cache):
    base = "https://deb.debian.org/debian/"
    db = download(base+"dists/bookworm/main/binary-i386/Packages.xz", cache/"debian-bookworm-i386.xz",None)
    names = {"shellcheck", "libc6", "libgmp10", "libffi8"}
    manifest = []
    for block in lzma.decompress(db).decode().split("\n\n"):
        if block.partition("\n")[0].removeprefix("Package: ") not in names: continue
        fields = dict(l.split(": ",1) for l in block.splitlines() if l and not l.startswith(" ") and ": " in l)
        name, url = fields["Package"], fields["Filename"]
        blob = download(base+url,cache/url.rsplit("/",1)[1],fields["SHA256"])
        # .deb is a standard ar container with a compressed data.tar member.
        pos = 8
        while pos < len(blob):
            header = blob[pos:pos+60]
            length = int(header[48:58])
            if header[:16].startswith(b"data.tar"):
                tar = tarfile.open(fileobj=io.BytesIO(blob[pos+60:pos+60+length]))
                break
            pos += 60 + length + length%2
        else:
            raise ValueError("Missing Debian archive payload")
        with tar:
            for entry in tar:
                path = entry.name.removeprefix("./")
                dest = None
                if path == "usr/bin/shellcheck": dest = "opt/shellcheck/shellcheck"
                elif path.endswith(f"share/doc/{name}/copyright"): dest = f"usr/share/licenses/debian/{name}"
                elif "i386-linux-gnu/" in path and path.rsplit("/",1)[1].startswith(
                        ("ld-linux", "ld-2.", "libc.so", "libm.so", "libdl.so", "libpthread.so",
                         "librt.so", "libffi.so", "libgmp.so")):
                    dest = "opt/shellcheck/lib/"+path.rsplit("/",1)[1]
                if dest and (entry.isfile() or entry.issym()):
                    image.file(dest,tar.extractfile(entry).read(),entry.mode if entry.isfile() else 0o755)
        manifest.append({"name":"debian/"+name,"version":fields["Version"],"license":"see /usr/share/licenses/debian/"+name,
                         "source":"https://sources.debian.org/src/"+fields.get("Source",name).split()[0]+"/",
                         "sha256":fields["SHA256"]})
    image.file("usr/local/bin/shellcheck", '#!/bin/sh\nexec /opt/shellcheck/lib/ld-linux.so.2 --library-path /opt/shellcheck/lib /opt/shellcheck/shellcheck "$@"\n',0o755)
    return manifest
