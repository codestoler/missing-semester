"""Wrap the pinned Bellard PC emulator with the existing course bridge."""
from pathlib import Path
root=Path(__file__).resolve().parent
source=root/"mirror"
license_text=(root/"licenses/jslinux-LICENSE.txt").read_text(encoding="utf8")
js=(source/"x86_64emu-wasm.js").read_text(encoding="utf8")
# Pause only between CPU slices. No CPU/WASM instructions are modified.
hook="""
const queue=new Set();
let paused=false;
function schedule(func,arg,millis){
  const job={func,arg,millis};queue.add(job);
  const run=()=>{
    if(paused){job.waiting=run;return;}
    queue.delete(job);
    try{getWasmTableEntry(func)(arg);}catch(e){Module.fail(e);}
  };
  safeSetTimeout(run,Math.max(0,millis));
}
wasmImports.l=schedule;
Module.pause=()=>{paused=true;};
Module.play=()=>{
  paused=false;
  for(const job of [...queue])if(job.waiting)job.waiting();
};
Module.snapshot=()=>({
  jobs:[...queue].map(({func,arg,millis})=>({func,arg,millis})),
  length:HEAPU8.length,handle:Browser.nextWgetRequestHandle
});
Module.restore=async(stream,state)=>{
  if(state.length>HEAPU8.length){
    wasmMemory.grow((state.length-HEAPU8.length)/65536);
    updateMemoryViews();
  }
  let offset=0;
  await stream.pipeTo(new WritableStream({write(chunk){
    HEAPU8.set(chunk,offset);offset+=chunk.length;
  }}));
  if(offset!==state.length)throw Error("Incomplete saved session");
  Browser.nextWgetRequestHandle=state.handle;
  for(const job of state.jobs)schedule(job.func,job.arg,job.millis);
};
"""
assert 'l:_emscripten_async_call' in js and js.count('var wasmExports;createWasm()')==1
js=js.replace('var wasmExports;createWasm()',hook+'var wasmExports;createWasm()')
bridge=license_text+"""
// Official https://bellard.org/jslinux/x86_64emu-wasm.{js,wasm}
// The runtime is scoped so local image requests never intercept page traffic.
globalThis.runBellard=function(Module, XMLHttpRequest, term) {
  const net_state=null, graphic_display=null, update_downloading=()=>{};
  Module.heap=()=>HEAPU8;
"""+js+"\n};\n"
