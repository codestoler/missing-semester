Run these commands from this directory on a Linux/386-capable Docker
Engine host (including x86-64 Linux with IA32 support). The rootfs tar
contains a complete original static program, its source is stamp.S.

    docker import --platform linux/386 --change 'ENTRYPOINT ["/stamp"]' rootfs.tar reading-stamp:offline
    docker run --rm --platform linux/386 reading-stamp:offline
    docker compose config
    docker compose up
    docker compose down

The writer saves a record to a shared volume and exits; the reader prints
"LAB: Notes". To try the Dockerfile using the same offline build context:

    docker build --network none --platform linux/386 -t reading-stamp:offline .

To rebuild the 32-bit executable and tar on Linux with GNU binutils:

    as --32 stamp.S -o /tmp/course-stamp.o
    ld -s -m elf_i386 /tmp/course-stamp.o -o /tmp/stamp
    tar -C /tmp -cf rootfs.tar stamp
