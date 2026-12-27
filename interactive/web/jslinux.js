// Fabrice Bellard JSLinux, local VirtIO block storage and console bridge.
globalThis.createJSLinux = function({wasm, guest, disk, tools, terminal, error, log, resume, progress=()=>{}}) {
  const encoder=new TextEncoder();
  const blockBytes=16384;
  const config={
    version:1,machine:"pc",memory_size:512,kernel:"kernel.bin",
    cmdline:"console=hvc0 quiet loglevel=3 rdinit=/init noapic nolapic nosmp acpi=off nokaslr tsc=unstable random.trust_cpu=on",
    drive0:{file:"base/blk.txt",device:"virtio"}
  };
  // JSLinux's PC frontend accepts a single block drive. Expose read-only
  // SquashFS images as MBR partitions, without copying the two large blobs.
  const mbr=new Uint8Array(1024*1024);
  const table=new DataView(mbr.buffer);
  function partition(i,start,length){
    const p=446+16*i;
    mbr[p+4]=0x83;
    table.setUint32(p+8,start/512,true);
    table.setUint32(p+12,length/512,true);
  }
  mbr[510]=0x55;mbr[511]=0xaa;
  partition(0,mbr.length,disk.size);
  if(tools)partition(1,mbr.length+disk.size,tools.size);
  const length=mbr.length+disk.size+(tools?.size||0);
  async function readBlock(offset){
    if(offset<mbr.length)return mbr.slice(offset,offset+blockBytes).buffer;
    let position=offset-mbr.length;
    if(position<disk.size){
      const chunk=await disk.read(position,blockBytes);
      if(chunk.byteLength===blockBytes)return chunk;
      const out=new Uint8Array(blockBytes);out.set(new Uint8Array(chunk));
      if(tools)out.set(new Uint8Array(await tools.read(0,blockBytes-chunk.byteLength)),chunk.byteLength);
      return out.buffer;
    }
    const out=new Uint8Array(blockBytes);
    if(tools)out.set(new Uint8Array(await tools.read(position-disk.size,blockBytes)));
    return out.buffer;
  }
  let firstRead=true;
  const binary=text=>encoder.encode(text).buffer;
  function read(url){
    if(url.endsWith("course.cfg"))return binary(JSON.stringify(config));
    if(url.endsWith("kernel.bin"))return guest.kernel;

    if(url.endsWith("blk.txt"))return binary(JSON.stringify({block_size:blockBytes/1024,n_block:Math.ceil(length/blockBytes)}));
    const match=url.match(/blk(\d+)\.bin$/);
    if(!match)throw Error("Missing image component: "+url);
    if(firstRead){firstRead=false;progress("正在载入练习文件…");}
    const offset=Number(match[1])*blockBytes;
    return readBlock(offset);
  }
  let requests=0,loaded=false,Module;
  // Bellard's PC direct boot sets up a Linux zero page at 0x90000 but
  // leaves the two ramdisk fields empty. Find it before the first CPU slice
  // by checking the Linux header, command-line pointer and command string.
  // The guest RAM allocation offset in WebAssembly is not fixed.
  function attachInitrd(){
    const bytes=Module.heap();
    if(bytes.length<512*1024*1024 || loaded)return;
    const dv=new DataView(bytes.buffer);
    for(let i=0x90000;i<bytes.length-512*1024*1024+0x90000;i+=4){
      if(dv.getUint32(i+0x228,true)!==0x90880||dv.getUint32(i+0x202,true)!==0x53726448)continue;
      if(dv.getUint32(i+0x880,true)!==0x736e6f63)continue;
      loaded=true;progress("正在启动 Linux 内核…");
      const addr=128*1024*1024;
      bytes.set(new Uint8Array(guest.initrd),i-0x90000+addr);
      dv.setUint32(i+0x218,addr,true);
      dv.setUint32(i+0x21c,guest.initrd.byteLength,true);

      return;
    }
    throw Error("无法定位内核启动参数");
  }
  class LocalImageRequest{
    open(method,url){this.url=url;}
    send(){
      requests++;
      Promise.resolve().then(()=>read(this.url)).then(data=>{
        requests--;this.response=data;this.status=200;this.onload();attachInitrd();
      },reason=>{requests--;error(reason);this.status=404;this.onerror();}).catch(Module.fail);
    }
  }
  return new Promise((resolve,reject)=>{
    Module={fail:e=>{reject(e);error(e);},wasmBinary:new Uint8Array(wasm),print:log,printErr:log,onAbort:reason=>{reject(Error(reason));error(reason);}};
    Module.onRuntimeInitialized=()=>{
      const api={
        input(bytes){for(const b of bytes)Module._console_queue_char(b);},
        resize(){Module._console_resize_event();},
        async stop(){
          for(let i=0;requests&&i<500;i++)await new Promise(r=>setTimeout(r,10));
          if(requests)throw Error("磁盘正忙，请稍后重试");
          Module.pause();
        },
        run(){Module.play();},
        save_state(){
          const state=Module.snapshot();
          if(!state.jobs.length)throw Error("请在终端就绪后重试");
          return {state,bytes:Module.heap()};
        }
      };
      if(resume){
        Module.restore(resume.stream,resume.state).then(()=>resolve(api),reject);
        return;
      }
      Module.ccall("vm_start",null,["string","number","string","string","number","number","number","string"],
        ["https://offline.invalid/course.cfg",512,"","",0,0,0,""]);
      resolve(api);
    };
    runBellard(Module,LocalImageRequest,terminal);
  });
};
