# Linux i386, GNU assembler. No libraries or runtime required.
# Modes: no argument prints a record; "write" saves a record to /shared;
# "read" displays the saved record. Invalid operations return nonzero.
.global _start
.text
_start:
    cmpl $2, (%esp)
    jb display
    movl 8(%esp), %esi
    cmpb $119, (%esi)
    je save
    cmpb $114, (%esi)
    je load
    jmp error
display:
    movl $1, %ebx
    jmp print_record
save:
    movl $5, %eax
    movl $filename, %ebx
    movl $577, %ecx
    movl $420, %edx
    int $0x80
    test %eax,%eax
    js error
    movl %eax,%ebx
print_record:
    movl $message,%ecx
    movl $message_size,%edx
    jmp emit
load:
    movl $5,%eax
    movl $filename,%ebx
    xorl %ecx,%ecx
    int $0x80
    test %eax,%eax
    js error
    movl %eax,%ebx
    movl $3,%eax
    movl $buffer,%ecx
    movl $128,%edx
    int $0x80
    test %eax,%eax
    js error
    movl %eax,%edx
    movl $1,%ebx
emit:
    movl $4,%eax
    int $0x80
    cmpl %edx,%eax
    jne error
    xorl %ebx,%ebx
    jmp finish
error:
    movl $1,%ebx
finish:
    movl $1,%eax
    int $0x80
.section .rodata
filename: .asciz "/shared/record"
message: .ascii "LAB: Notes\n"
.set message_size, .-message
.bss
buffer: .space 128
