/* The VirtIO console carries real PTY input and output, including control keys and ANSI. */
window.LinuxLab = (() => {
  const el = id => document.getElementById(id);
  let vm, term, serializer, fitter, startup, restore, ready=false, atPrompt=false, frozen=false;
  let pendingCommand="", pendingText="", pendingBytes=[], flushTimer=0, bootLog="",withTools=false;
  const encoder = new TextEncoder();
  const version=()=> "pages-pc-1/"+Offline.version;
  const dbPromise=new Promise((resolve,reject)=>{
    const request=indexedDB.open("MissingSemesterLinux:"+Offline.scope,1);
    request.onupgradeneeded=()=>request.result.createObjectStore("sessions");
    request.onerror=()=>reject(request.error);
    request.onsuccess=()=>resolve(request.result);
  }).catch(()=>null);
  let message=el("vmStatus").textContent,failed=false;
  function translate(text){return ui(text,terminalLabels[text]||text);}
  function renderStatus(){
    el("vmStatus").textContent=typeof message==="function"?message():translate(message);
  }
  function status(text){message=text;renderStatus();}
  function localize(){
    renderStatus();
    el("expandVM").textContent=el("vmPanel").classList.contains("theater")?ui("收起","Collapse"):ui("展开","Expand");
    if(failed)el("startVM").textContent=ui("重新打开终端","Reopen terminal");
    else if(restore)el("startVM").textContent=ui("继续上次会话","Resume session");
    const fresh=el("vmIntro").querySelector(".fresh");
    if(fresh)fresh.textContent=ui("启动新会话","New session");
    el("toolChoice").textContent=ui("挂载 Go、Rust、Docker","Mount Go, Rust and Docker");
    const input=el("vmScreen").querySelector("textarea");
    if(input)input.setAttribute("aria-label",ui("终端输入","Terminal input"));
  }
  const savedTime=time=>new Date(time).toLocaleString(ui("zh-CN","en-US"));
  async function stored() {
    const db=await dbPromise;if(!db)return null;
    return new Promise((resolve,reject)=>{
      const request=db.transaction("sessions","readonly").objectStore("sessions").get("jslinux");
      request.onsuccess=()=>{
        const session=request.result;
        resolve(session?.version===version()?session:null);
      };
      request.onerror=()=>reject(request.error);
    });
  }
  async function store(record){
    const db=await dbPromise;
    if(!db)throw Error("浏览器未提供本地存储");
    return new Promise((resolve,reject)=>{
      const transaction=db.transaction("sessions","readwrite");
      transaction.objectStore("sessions").put(record,"jslinux");
      transaction.oncomplete=resolve;
      transaction.onerror=()=>reject(transaction.error);
      transaction.onabort=()=>reject(transaction.error);
    });
  }
  function writeInput(data){
    if(!vm || frozen)return;
    atPrompt=false;
    vm.input(encoder.encode(data));
  }
  function flush(){
    clearTimeout(flushTimer);flushTimer=0;
    if(!pendingBytes.length)return;
    const bytes=Uint8Array.from(pendingBytes);pendingBytes=[];
    if(ready)term.write(bytes);
    else{
      bootLog=(bootLog+new TextDecoder().decode(bytes)).slice(-8000);
      if(bootLog.includes("Kernel panic")){
        term.write(bootLog);status("Linux 启动失败，请查看上方内核输出");return;
      }
      const marker=/__LAB_READY__\r?\n/.exec(bootLog);
      if(marker){
        term.write("\x1b[2J\x1b[H"+bootLog.slice(marker.index+marker[0].length));
        bootLog="";shellReady();
      }
    }
  }
  function resize(){
    if(!term || !el("vmScreen").clientWidth || el("study").hidden)return;
    fitter.fit();
  }
  function shellReady(){
    if(ready)return;
    ready=true;resize();vm.resize();el("saveVM").disabled=false;
    status("终端已就绪");
  }
  function onReport(data){
    const [event,arg]=data.split(";");
    if(event==="PROMPT"){
      shellReady();atPrompt=true;
      if(pendingCommand){
        const next=pendingCommand;pendingCommand="";
        setTimeout(()=>writeInput(next+"\r"),0);
      }else if(pendingText){
        const text=pendingText;pendingText="";
        setTimeout(()=>term.paste(text),0);
      }
    }
    if((event==="PASS"||event==="TASK") && /^[1-9]\.[1-9]$/.test(arg||"")){
      document.dispatchEvent(new CustomEvent("lab-result",{detail:{event,id:arg}}));
    }
    return true;
  }
  function setExpanded(expand){
    el("vmPanel").classList.toggle("theater",expand);localize();
    el("expandVM").setAttribute("aria-pressed",String(expand));document.body.classList.toggle("theater-open",expand);
    requestAnimationFrame(()=>{resize();term?.focus();});
  }
  async function boot(){
    el("startVM").disabled=true;el("vmIntro").hidden=true;el("vmScreen").hidden=false;el("vmToolbar").hidden=false;
    el("saveVM").disabled=true;status("正在准备本地 Linux 镜像…");
    term=new Terminal({cols:80,rows:24,cursorBlink:true,scrollback:1500,fontSize:14,
      fontFamily:'Consolas,"Liberation Mono","Microsoft YaHei",monospace',screenReaderMode:true,
      theme:{background:"#1f1f1f",foreground:"#cccccc",cursor:"#aeafad",selectionBackground:"#264f78",
        black:"#000000",red:"#cd3131",green:"#0dbc79",yellow:"#e5e510",blue:"#2472c8",magenta:"#bc3fbc",cyan:"#11a8cd",white:"#e5e5e5",
        brightBlack:"#666666",brightRed:"#f14c4c",brightGreen:"#23d18b",brightYellow:"#f5f543",brightBlue:"#3b8eea",brightMagenta:"#d670d6",brightCyan:"#29b8db",brightWhite:"#ffffff"}});
    serializer=new SerializeAddon.SerializeAddon();term.loadAddon(serializer);
    fitter=new FitAddon.FitAddon();term.loadAddon(fitter);
    term.open(el("vmScreen"));term.onData(writeInput);term.onBinary(str=>{
      if(vm&&!frozen){atPrompt=false;vm.input(Uint8Array.from(str,c=>c.charCodeAt(0)));}
    });
    term.parser.registerOscHandler(775,onReport);
    term.onResize(()=>{if(ready&&!frozen)vm.resize();});
    let frame;
    new ResizeObserver(()=>{
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(resize);
    }).observe(el("vmScreen"));resize();
    localize();
    await new Promise(resolve=>setTimeout(resolve,40));
    const snapshot=restore;
    const {disk,tools,wasm,guest}=await Offline.computer();
    let resume=null;
    withTools=snapshot?snapshot.withTools:el("withTools").checked;
    if(snapshot){
      status("正在读取已保存的 Linux 会话…");
      let stream=snapshot.data.stream();
      if(snapshot.gzip)stream=stream.pipeThrough(new DecompressionStream("gzip"));
      resume={stream,state:snapshot.cpu};
    }
    status(snapshot?"正在恢复会话…":"正在启动 JSLinux，稍候即可输入…");
    vm=await createJSLinux({
      wasm,guest,
      disk,tools:withTools?tools:null,resume,progress:status,log:console.debug,error:e=>status(()=>ui("JSLinux 运行出错 ","JSLinux error · ")+translate(e.message)),
      terminal:{getSize:()=>[term.cols,term.rows],write:s=>{
        for(let i=0;i<s.length;i++)pendingBytes.push(s.charCodeAt(i));
        if(pendingBytes.length>=2048)flush();
        else if(!flushTimer)flushTimer=setTimeout(flush,12);
      }}
    });
    if(snapshot){
      restore=null;
      term.reset();term.resize(snapshot.cols,snapshot.rows);term.write(snapshot.screen);
      atPrompt=snapshot.atPrompt;ready=true;el("saveVM").disabled=false;
      status(()=>ui("已恢复会话 · ","Session restored · ")+savedTime(snapshot.time));resize();
      vm.resize();
      if(atPrompt)onReport("PROMPT");
      else if(pendingCommand||pendingText){
        pendingCommand=pendingText="";status("已恢复会话，请回到 Bash 后再进入练习");
      }
    }
    term.focus();
  }
  function start(){
    if(!startup)startup=Promise.resolve(loadSaved).then(boot).catch(error=>{
      failed=true;status(()=>ui("启动失败 · ","Startup failed · ")+translate(error.message));el("vmIntro").hidden=false;el("startVM").disabled=false;
      localize();el("startVM").onclick=()=>location.reload();
    });
    return startup;
  }
  function taskCommand(command){
    if(!startup){pendingCommand=command;start();return;}
    if(!ready){pendingCommand=command;return;}
    if(!atPrompt || frozen){status(()=>ui("先回到空白 Bash 提示符，再输入 ","Return to an empty Bash prompt, then run ")+command);term.focus();return;}
    writeInput(command+"\r");term.focus();
  }
  function pasteExample(text){
    if(!startup){pendingText=text;start();return;}
    if(!ready){pendingText=text;return;}
    if(!atPrompt || frozen){status("先回到空白 Bash 提示符，再载入示例");term.focus();return;}
    term.paste(text);term.focus();
  }
  async function saveSession(){
    if(!ready||frozen)return;
    frozen=true;el("saveVM").disabled=true;status("正在保存虚拟机内存与终端屏幕…");
    try{
      await vm.stop();flush();
      await new Promise(resolve=>term.write("",resolve));
      const {bytes,state:cpu}=vm.save_state();const gzip=typeof CompressionStream==="function";
      // The VM is paused. Read its heap progressively so saving does not
      // allocate a second full-sized uncompressed memory image.
      let offset=0;
      let stream=new ReadableStream({pull(controller){
        const end=Math.min(offset+1024*1024,bytes.length);
        controller.enqueue(bytes.subarray(offset,end));offset=end;
        if(offset===bytes.length)controller.close();
      }});
      if(gzip)stream=stream.pipeThrough(new CompressionStream("gzip"));
      const data=await new Response(stream).blob();
      await store({cpu,version:version(),time:Date.now(),screen:serializer.serialize({scrollback:300}),cols:term.cols,
        rows:term.rows,atPrompt,gzip,withTools,data});
      const savedAt=Date.now();status(()=>ui("会话已保存 · ","Session saved · ")+savedTime(savedAt));
    }catch(error){status(()=>ui("保存失败 · ","Save failed · ")+translate(error.message)+ui("。当前会话仍可继续使用。"," You can keep working in this session."));}
    finally{await vm.run();frozen=false;el("saveVM").disabled=false;term.focus();}
  }
  let loadSaved;
  function init(){
    el("startVM").onclick=start;el("saveVM").onclick=saveSession;
    el("expandVM").onclick=()=>setExpanded(!el("vmPanel").classList.contains("theater"));
    const keys={escape:"\x1b",tab:"\t",interrupt:"\x03",suspend:"\x1a",prefix:"\x02",detach:"\x02d"};
    document.querySelectorAll("[data-keys]").forEach(button=>{
      button.onclick=()=>{writeInput(keys[button.dataset.keys]);button.closest("details").open=false;term.focus();};
    });
    loadSaved=stored().then(saved=>{
      if(!saved)return;
      restore=saved;status(()=>ui("已保存 · ","Saved · ")+savedTime(saved.time));
      const fresh=document.createElement("button");fresh.className="btn fresh";
      fresh.onclick=()=>{restore=null;start();};el("vmIntro").append(fresh);localize();
    }).catch(()=>{});
  }
  return {init,start,localize,taskCommand,pasteExample,focus:()=>term?.focus()};
})();

