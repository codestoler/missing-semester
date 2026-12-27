"""Build the offline, 32-bit Alpine Linux practice computer.

Run python tools/build_guest.py for guest.js, or add --languages for the
optional second disk. The build requires Python 3.12, curl and mksquashfs
4.5+ with zstd and tar-stream support. On Windows set GUEST_WSL_DISTRO to
the name of an existing WSL distro with mksquashfs (default Ubuntu-22.04).
GUEST_CACHE picks the parent directory for downloaded, integrity-checked
archives, which can be reused offline after the initial build.
"""
import base64
import concurrent.futures
import gzip
import hashlib
import io
import json
import lzma
import os
from pathlib import Path
import re
import stat
import subprocess
import sys
import tarfile
import tempfile
import zlib
from guest_extras import add_uv, add_shellcheck

ROOT = Path(__file__).resolve().parents[1]
CACHE = Path(os.getenv("GUEST_CACHE", tempfile.gettempdir())) / "missing-semester-alpine-320-x86"
MIRROR = os.getenv("ALPINE_MIRROR", "https://dl-cdn.alpinelinux.org/alpine")
BRANCH = "v3.20"
PACKAGES = """musl busybox bash coreutils findutils grep sed gawk diffutils
file tree less zip unzip tar gzip procps-ng util-linux-misc jq ripgrep fd tmux
vim git make mandoc man-pages openssh-client-default openssh-server
openssh-sftp-server rsync curl strace gdb python3 ncurses-terminfo-base
iproute2-minimal ca-certificates-bundle bash-doc git-doc tmux-doc openssh-doc
vim-tutor hyperfine fzf bat eza zoxide ncdu htop lsof tcpdump pkgconf
py3-pip py3-setuptools py3-wheel py3-pytest py3-coverage ruff pre-commit
coreutils-doc findutils-doc grep-doc sed-doc gawk-doc make-doc curl-doc
rsync-doc iproute2-doc strace-doc jq-doc ripgrep-doc fd-doc less-doc
gcc g++ musl-dev pkgconf valgrind perf doas doas-sudo-shim
py3-build py3-virtualenv py3-setuptools_scm py3-flit-core py3-hatchling
git-bash-completion git-lfs util-linux-login git-perl redis docker-cli
docker-cli-compose xz whois bind-tools openssl kmod py3-lsp-server py3-pyflakes
alpine-baselayout-data""".split()


def fetch(path):
    dest = CACHE / path
    if not dest.exists():
        dest.parent.mkdir(parents=True, exist_ok=True)
        partial = dest.with_suffix(dest.suffix + ".part")
        subprocess.run(["curl", "--fail", "--silent", "--show-error", "--location",
                        "--retry", "3", "--connect-timeout", "15", "--max-time", "240",
                        f"{MIRROR}/{BRANCH}/{path}", "-o", str(partial)], check=True)
        partial.replace(dest)
    return dest


def index():
    packages, providers = {}, {}
    for repo in ["main", "community"]:
        data = gzip.decompress(fetch(f"{repo}/x86/APKINDEX.tar.gz").read_bytes())
        with tarfile.open(fileobj=io.BytesIO(data), ignore_zeros=True) as archive:
            raw = archive.extractfile("APKINDEX").read().decode()
        for stanza in raw.strip().split("\n\n"):
            meta = dict(line.split(":", 1) for line in stanza.splitlines() if ":" in line)
            name = meta["P"]
            meta["repo"] = repo
            packages[name] = meta
            for provided in meta.get("p", "").split():
                providers.setdefault(provided.split("=")[0], []).append(name)
    return packages, providers


def resolve(requested, packages, providers):
    selected = {}
    def visit(name):
        if name in selected:
            return
        record = selected[name] = packages[name]
        for spec in record.get("D", "").split():
            if spec.startswith("!"):
                continue
            dep = re.split(r"[=~<>]", spec)[0]
            if dep not in packages:
                choices = providers.get(dep, [])
                if not choices:
                    if dep.startswith("/bin/"):
                        continue
                    raise RuntimeError(f"{name} requires missing {dep}")
                dep = next((p for p in choices if p in selected or p in requested),
                           min(choices, key=lambda p: int(packages[p].get("i", 0)) * -1))
            visit(dep)
    for name in requested:
        if name in packages:
            visit(name)
        else:
            print("Unavailable optional package:", name, flush=True)
    return selected


class Image:
    def __init__(self):
        self.entries = {}

    def add(self, path, mode, data=b"", owner=0, device=(0, 0)):
        name = path.strip("/")
        if not name or name == ".":
            return
        parts = name.split("/")
        for i in range(1, len(parts)):
            self.entries.setdefault("/".join(parts[:i]), (stat.S_IFDIR | 0o755, b"", 0, (0, 0)))
        self.entries[name] = (mode, data, owner, device)

    def file(self, path, content, mode=0o644, owner=0):
        self.add(path, stat.S_IFREG | mode, content.encode() if isinstance(content, str) else content, owner)

    def package(self, record, path):
        compressed = path.read_bytes()
        members = []
        while compressed:
            unzip = zlib.decompressobj(31)
            data = unzip.decompress(compressed)
            members.append((compressed[:len(compressed) - len(unzip.unused_data)], data))
            compressed = unzip.unused_data
        control, payload = members[-2:]
        digest = base64.b64encode(hashlib.sha1(control[0]).digest()).decode()
        if record["C"] != "Q1" + digest:
            raise ValueError(f"Archive index mismatch: {path.name}")
        with tarfile.open(fileobj=io.BytesIO(control[1])) as archive:
            info = archive.extractfile(".PKGINFO").read().decode()
        if f"datahash = {hashlib.sha256(payload[0]).hexdigest()}" not in info:
            raise ValueError(f"Archive payload mismatch: {path.name}")
        with tarfile.open(fileobj=io.BytesIO(payload[1])) as archive:
            for item in archive:
                name = item.name.removeprefix("./")
                if name.startswith(("usr/share/locale/", "usr/share/info/")):
                    continue
                if item.isdir():
                    self.add(name, stat.S_IFDIR | item.mode)
                elif item.issym():
                    self.add(name, stat.S_IFLNK | 0o777, item.linkname.encode())
                elif item.isfile() or item.islnk():
                    self.file(name, archive.extractfile(item).read(), item.mode)

    def gzip_cpio(self):
        out = io.BytesIO()
        with gzip.GzipFile(filename="", fileobj=out, mode="wb", compresslevel=6, mtime=0) as gz:
            entries = sorted(self.entries.items())
            for ino, (name, (mode, data, uid, dev)) in enumerate(
                    entries + [("TRAILER!!!", (0, b"", 0, (0, 0)))], 1):
                name = name.encode() + b"\0"
                values = (ino,mode,uid,uid,1,0,len(data),0,0,*dev,len(name),0)
                header = b"070701" + "".join(f"{n:08x}" for n in values).encode() + name
                gz.write(header + bytes(-len(header) % 4))
                gz.write(data + bytes(-len(data) % 4))
        return out.getvalue()

    def squashfs(self, output):
        cmd = ["mksquashfs"]
        target = str(output.resolve())
        if os.name == "nt":
            # WSL is used only for the existing image builder. All source
            # data enters it via tar on stdin; no host files are installed.
            p = output.resolve()
            target = "/mnt/" + p.drive[0].lower() + p.as_posix()[2:]
            cmd = ["wsl", "-d", os.getenv("GUEST_WSL_DISTRO", "Ubuntu-22.04"), "--", "mksquashfs"]
        proc = subprocess.Popen(cmd + ["-", target, "-tar", "-noappend",
            "-comp", "zstd", "-Xcompression-level", "12", "-b", "64K", "-processors",
            "4", "-mem", "256M", "-quiet", "-no-progress", "-mkfs-time", "0", "-all-time", "0"], stdin=subprocess.PIPE)
        with tarfile.open(fileobj=proc.stdin, mode="w|", format=tarfile.GNU_FORMAT) as archive:
            for name, (mode,data,uid,dev) in sorted(self.entries.items()):
                item = tarfile.TarInfo(name)
                item.mode, item.uid, item.gid = stat.S_IMODE(mode), uid, uid
                if stat.S_ISREG(mode):
                    item.size = len(data)
                    archive.addfile(item, io.BytesIO(data))
                    continue
                if stat.S_ISDIR(mode): item.type = tarfile.DIRTYPE
                elif stat.S_ISLNK(mode): item.type, item.linkname = tarfile.SYMTYPE, data.decode()
                elif stat.S_ISCHR(mode):
                    item.type, item.devmajor, item.devminor = tarfile.CHRTYPE, *dev
                archive.addfile(item)
        proc.stdin.close()
        if proc.wait() != 0:
            raise RuntimeError("mksquashfs failed")


INIT = """#!/bin/busybox sh
/bin/busybox mount -t devtmpfs devtmpfs /dev
/bin/busybox mkdir -p /dev/pts /dev/shm /proc /sys /run /tmp
/bin/busybox mount -t proc proc /proc
/bin/busybox mount -t sysfs sysfs /sys
/bin/busybox mount -t devpts devpts /dev/pts -o mode=0620,gid=5
/bin/busybox --install -s 2>/dev/null
export PATH=/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin
export TERM=xterm-256color LANG=C.UTF-8
hostname lab
chmod 1777 /tmp /dev/shm
chown student /dev/hvc0
echo 1 > /proc/sys/kernel/perf_event_paranoid 2>/dev/null
mkdir -p /sys/fs/cgroup
mount -t cgroup2 none /sys/fs/cgroup 2>/dev/null
ip link set lo up
mkdir -p /run/sshd /var/empty /var/run /home/student/.ssh
chown -R student:student /home/student
chmod 700 /home/student/.ssh
(
  ssh-keygen -q -t ed25519 -N '' -f /etc/ssh/ssh_host_ed25519_key &&
  ssh-keygen -q -t ed25519 -N '' -f /home/student/.ssh/id_ed25519 &&
  cp /home/student/.ssh/id_ed25519.pub /home/student/.ssh/authorized_keys &&
  chown -R student:student /home/student/.ssh &&
  /usr/sbin/sshd -e
) >/tmp/sshd.log 2>&1 &
exec </dev/hvc0 >/dev/hvc0 2>&1
stty sane
while true; do
  setsid /bin/sh -c "exec </dev/hvc0 >/dev/hvc0 2>&1; exec /bin/busybox su - student -c 'exec /usr/local/bin/lab-console'"
  sleep 1
done
"""


def configure(image):
    image.file("init", INIT, 0o755)
    image.file("etc/passwd", "root:x:0:0:root:/root:/bin/bash\nstudent:x:1000:1000:Student:/home/student:/bin/bash\nsshd:x:22:22:sshd:/var/empty:/sbin/nologin\nnobody:x:65534:65534:nobody:/:/sbin/nologin\n")
    image.file("etc/group", "root:x:0:\ntty:x:5:\nsshd:x:22:\ndocker:x:103:student\nstudent:x:1000:\nnogroup:x:65534:\n")
    image.file("etc/shadow", "root:!:18000:0:99999:7:::\nstudent:x:18000:0:99999:7:::\nsshd:!:18000:0:99999:7:::\n", 0o600)
    image.file("etc/hosts", "127.0.0.1 localhost lab server remote\n::1 localhost\n")
    image.file("etc/shells", "/bin/sh\n/bin/bash\n")
    # tmux writes through its client's controlling terminal. A PTY is needed
    # for raw-mode drawing on the VirtIO console.
    image.file("usr/local/bin/lab-console", "#!/bin/sh\nexec /usr/bin/script --quiet --flush --return --command 'exec /bin/bash -i' /dev/null\n", 0o755)
    image.add("var/run", stat.S_IFLNK | 0o777, b"/run")
    image.file("etc/doas.d/lab.conf", "permit nopass student as root\n", 0o600)
    image.add("usr/local/bin/python", stat.S_IFLNK | 0o777, b"/usr/bin/python3")
    image.file("usr/local/bin/lab-docker", """#!/bin/sh
set -eu
command -v dockerd >/dev/null || { echo 'Mount the optional language and Docker disk, then restart the VM.' >&2; exit 1; }
if [ "$(id -u)" != 0 ]; then exec doas "$0" "$@"; fi
if docker info >/dev/null 2>&1; then exit 0; fi
mkdir -p /var/lib/docker /run/docker /run/containerd
if ! [ -S /run/containerd/containerd.sock ]; then
  nohup containerd >/tmp/containerd.log 2>&1 </dev/null &
  attempts=0
  until [ -S /run/containerd/containerd.sock ] || [ "$attempts" -ge 120 ]; do
    sleep 1
    attempts=$((attempts+1))
  done
fi
nohup dockerd --containerd=/run/containerd/containerd.sock --storage-driver=vfs --iptables=false --bridge=none --ip-masq=false >/tmp/dockerd.log 2>&1 </dev/null &
attempts=0
until [ -S /run/docker.sock ] || [ "$attempts" -ge 120 ]; do
  sleep 1
  attempts=$((attempts+1))
done
echo 'Inspect the engine with docker info; logs are in /tmp/dockerd.log.'
""",0o755)
    image.file("etc/profile", "export PATH=/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin\nexport TERM=xterm-256color LANG=C.UTF-8\n")
    image.file("etc/ssh/sshd_config", "ListenAddress 127.0.0.1\nHostKey /etc/ssh/ssh_host_ed25519_key\nPasswordAuthentication no\nPermitRootLogin no\nSubsystem sftp internal-sftp\n")
    image.file("home/student/.ssh/config", "Host server remote localhost 127.0.0.1\n  HostName 127.0.0.1\n  User student\n  StrictHostKeyChecking accept-new\n", 0o600, 1000)
    image.file("home/student/.bashrc", "export PATH=/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin\nexport TERM=xterm-256color LANG=C.UTF-8 EDITOR=vim\nexport PS1='\\u@\\h:\\w\\$ '\nstty erase '^?' 2>/dev/null\n[[ -f ~/course/.lab/lab.bash ]] && source ~/course/.lab/lab.bash\nif [[ ! -v LAB_READY_SENT ]]; then export LAB_READY_SENT=1; printf '__LAB_READY__\\n'; fi\n", owner=1000)
    image.file("home/student/.gitconfig", "[user]\n name = Student\n email = student@lab.local\n[init]\n defaultBranch = main\n", owner=1000)
    for directory in ["proc","sys","dev","run","tmp","root","var/empty","var/log","usr/local/bin","home/student/course"]:
        image.add(directory, stat.S_IFDIR | 0o755)
    image.add("dev/console", stat.S_IFCHR | 0o600, device=(5,1))
    image.add("dev/null", stat.S_IFCHR | 0o666, device=(1,3))
    fixtures = ROOT / "tools/course-fixtures"
    for entry in sorted(fixtures.rglob("*")):
        if entry.is_file() and ".git" not in entry.parts:
            name = "home/student/course/" + entry.relative_to(fixtures).as_posix()
            data = entry.read_bytes()
            mode = 0o755 if data.startswith(b"#!") else 0o644
            image.file(name, data.replace(b"\r\n", b"\n") if b"\0" not in data else data, mode, 1000)
    # BusyBox is delivered without its command symlinks until its post-install
    # hook runs. Init uses the absolute multicall executable for this reason.
    image.add("bin/sh", stat.S_IFLNK | 0o777, b"busybox")


def boot_files(record, get):
    kernel_image = Image()
    _, path = get(record)
    kernel_image.package(record, path)
    binpaths = [p for p in kernel_image.entries if p.startswith("boot/vmlinuz")]
    kernel = kernel_image.entries[binpaths[0]][1]
    if kernel[0x202:0x206] != b"HdrS":
        raise ValueError("Kernel is not a Linux bzImage")
    modules = {}
    for name, (_, data, _, _) in kernel_image.entries.items():
        if ".ko" not in name:
            continue
        if name.endswith(".gz"): data = gzip.decompress(data)
        elif name.endswith(".xz"): data = lzma.decompress(data)
        elif not name.endswith(".ko"): continue
        kname = Path(name.split(".ko")[0]).name.replace("-","_")
        dep = re.search(b"(?:^|\\0)depends=([^\\0]*)\\0", data)
        modules[kname] = (data, dep.group(1).decode().split(",") if dep else [])
    boot = Image()
    order = []
    def add_module(kname):
        if kname in order or kname not in modules: return
        data, deps = modules[kname]
        for dep in deps: add_module(dep.replace("-","_"))
        boot.file("drivers/"+kname+".ko", data)
        order.append(kname)
    for name in ["ata_piix", "ata_generic", "sd_mod", "squashfs", "overlay",
                 "virtio_blk", "virtio_pci", "virtio_net", "ne2k_pci", "virtio_console", "virtio_rng",
                 "crc32c_generic", "veth", "bridge", "br_netfilter", "nf_nat", "unix_diag", "xt_conntrack"]:
        add_module(name)
    driver_load = "\n".join(f"/bin/busybox insmod /drivers/{name}.ko" for name in order)
    script = """#!/bin/busybox sh
bb=/bin/busybox
$bb mkdir -p /dev /proc /sys /lower /tools /writable /new
$bb mount -t devtmpfs devtmpfs /dev
$bb mount -t proc proc /proc
$bb mount -t sysfs sysfs /sys
exec </dev/console >/dev/console 2>&1
DRIVER_LOAD
count=0
while ! test -b /dev/vda1 && test "$count" -lt 100; do $bb sleep 0.1; count=$((count+1)); done
if ! $bb mount -t squashfs -o ro /dev/vda1 /lower; then
  echo 'Could not mount course disk (/dev/vda1).'; exec $bb sh
fi
layers=/lower
if test -b /dev/vda2 && $bb mount -t squashfs -o ro /dev/vda2 /tools; then layers=/tools:/lower; fi
$bb mount -t tmpfs tmpfs /writable
$bb mkdir -p /writable/upper /writable/work
$bb mount -t overlay overlay -o lowerdir=$layers,upperdir=/writable/upper,workdir=/writable/work /new || exec $bb sh
$bb cp /lab-init /new/init
$bb cp /lab.bash /new/home/student/course/.lab/lab.bash
exec $bb switch_root /new /init
"""
    boot.file("lab-init", INIT, 0o755)
    boot.file("lab.bash", (ROOT/"tools/course-fixtures/.lab/lab.bash").read_text(encoding="utf8"))
    boot.file("init", script.replace("DRIVER_LOAD", driver_load), 0o755)
    boot.add("dev/console", stat.S_IFCHR | 0o600, device=(5,1))
    boot.add("bin/sh", stat.S_IFLNK | 0o777, b"busybox")
    return kernel, boot


def main():
    packages, providers = index()
    optional = "--languages" in sys.argv
    base = resolve(PACKAGES, packages, providers)
    selected = ({k:v for k,v in resolve(["go", "rust", "cargo", "docker-engine", "docker-cli-buildx",
                                          "linux-virt", "alpine-release"],packages,providers).items()
                 if k not in base} if optional else base)
    def get(record):
        name = f"{record['repo']}/x86/{record['P']}-{record['V']}.apk"
        return (record, fetch(name))
    print(f"Fetching {len(selected)} APKs", flush=True)
    image = Image()
    manifest = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as workers:
        for record, path in workers.map(get, selected.values()):
            image.package(record, path)
            manifest.append(dict(name=record["P"],version=record["V"],license=record["L"],
                                 source=f"https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.20-stable/{record['repo']}/{record.get('o',record['P'])}",
                                 sha256=hashlib.sha256(path.read_bytes()).hexdigest()))
    if optional:
        # Device drivers and their depmod indexes match the primary kernel.
        # The running kernel autoloads netfilter modules on the first use of
        # an isolated Docker network. The extra disk never boots a kernel.
        image.entries = {k:v for k,v in image.entries.items() if k!="boot" and not k.startswith("boot/")}
        output = ROOT / "Linux-工具盘.img"
        image.squashfs(output.with_suffix(".partial"))
        output.with_suffix(".partial").replace(output)
        (ROOT / "tools/guest-languages.json").write_text(json.dumps(manifest,indent=2),encoding="utf-8")
        print(f"Tool disk {output.stat().st_size:,} bytes", flush=True)
        return
    configure(image)
    manifest.append(add_uv(image,CACHE))
    manifest.extend(add_shellcheck(image,CACHE))
    kernel, boot = boot_files(packages["linux-virt"], get)
    for path in ["bin/busybox","lib/ld-musl-i386.so.1","lib/libc.musl-x86.so.1"]:
        if path in image.entries: boot.entries[path] = image.entries[path]
    # The dynamic linker sits under /lib even when the libc payload is a symlink.
    for path, value in image.entries.items():
        if path.startswith("lib/") and ("musl-" in path and ".so" in path):
            boot.entries[path] = value
    boot.add("bin", stat.S_IFDIR | 0o755)
    boot.add("lib", stat.S_IFDIR | 0o755)
    initrd = boot.gzip_cpio()
    disk = CACHE / "course.squashfs"
    image.squashfs(disk)
    assets = [("kernel",kernel),("initrd",initrd),("disk",disk.read_bytes())]
    # Chunk boundaries are multiples of three so each string decodes alone.
    chunk = 3 * 1024 * 1024
    encoded = {k:(base64.b64encode(v).decode() if k!="disk" else [
        base64.b64encode(v[i:i+chunk]).decode() for i in range(0,len(v),chunk)])
        for k,v in assets}
    checksum = hashlib.sha256()
    for _, data in assets: checksum.update(data)
    encoded["buildId"] = checksum.hexdigest()[:16]
    pending = ROOT / "dist/guest.js.partial"
    pending.write_text("window.GUEST = "+json.dumps(encoded)+";\n", encoding="ascii")
    pending.replace(ROOT / "dist/guest.js")
    manifest.append(dict(name="linux-virt",version=packages["linux-virt"]["V"],license="GPL-2.0-only",
                         source="https://gitlab.alpinelinux.org/alpine/aports/-/tree/3.20-stable/main/linux-lts",
                         sha256=hashlib.sha256(kernel).hexdigest()))
    (ROOT / "dist/guest-packages.json").write_text(json.dumps(manifest,indent=2), encoding="utf-8")
    print(f"Kernel {len(kernel):,}, initramfs {len(initrd):,}, disk {disk.stat().st_size:,}, {len(image.entries):,} files", flush=True)

if __name__ == "__main__":
    main()
