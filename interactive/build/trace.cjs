// Record a clean boot and first chapter using the same bridge as the browser.
const fs=require("node:fs");
globalThis.window=globalThis;
require("../.work/runtime.cjs");
require("../web/jslinux.js");
const read=f=>new Uint8Array(fs.readFileSync(f)).buffer;
const seen=new Set(), disk=read(".work/course.img");
const command="pwd; lab 1.1; pwd; lab 1.2; mkdir -p notes; echo hello > notes/first.txt; cat notes/first.txt; ls -la; echo ok | grep ok; sort /etc/hosts | uniq; whoami; id; find . | head; date; wc -l /etc/hosts; head /etc/hosts | cut -c1-3 | tail -2; man ls | head; sleep 2";
let buf="",started=false,vm;
const terminal={getSize:()=>[96,28],write:s=>{
  buf=(buf+s).slice(-600);
  if(!started && buf.includes("__LAB_READY__")){
    started=true;
    setTimeout(()=>vm.input(new TextEncoder().encode(command+"; printf '\\nSTEP_%s\\n' OK\n")),500);
  }
  if(buf.includes("STEP_OK")){
    fs.writeFileSync(".work/hot.json",JSON.stringify([...seen]));
    process.exit(0);
  }
}};
createJSLinux({
  disk:{size:disk.byteLength,async read(offset,len){seen.add(offset/16384);return disk.slice(offset,offset+len)}},
  guest:{kernel:read(".work/kernel"),initrd:read(".work/initrd")},
  wasm:read("build/mirror/x86_64emu-wasm.wasm"),terminal,log:console.log,
  error:e=>{console.error(e);process.exit(1)}
}).then(a=>vm=a);
setTimeout(()=>{console.error(buf);process.exit(1)},360000);
