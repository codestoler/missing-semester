(() => {
  "use strict";
  const cfg=/* CONFIG */;
  const {assets}=cfg;
  const root=new URL("./",location.href),scope=root.pathname;
  const storage="ms2026:"+scope, allKey=storage+":all";
  const $=id=>document.getElementById(id);
  const key=i=>new URL("assets/"+assets[i][0].slice(0,24)+".bin",root).href;
  const list=assets.map((_,i)=>i);
  const base=list.filter(i=>assets[i][2]===1);
  const cached=new Set(),inflight=new Map(),partial=new Map(),waiting=new Set();
  const sum=set=>set.reduce((total,i)=>total+assets[i][1],0);
  const amount=n=>(n/1e6).toFixed(1)+" MB";
  const later=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");
  let cache,english=false,all=false,chapter=1,packs=[],busy=false,failed=false;
  let installed=false,problem="",active=false,frame=0,worker=false;
  try{
    english=JSON.parse(localStorage.getItem(storage)||"{}").lang==="en";
    all=localStorage.getItem(allKey)==="1";
  }catch{}
  const t=(zh,en)=>english?en:zh;
  const missing=i=>!cached.has(i);
  const target=()=>all?list:packs;
  const completed=items=>items.reduce((n,i)=>n+(cached.has(i)?assets[i][1]:(partial.get(i)||0)),0);
  function update(){
    if(!frame)frame=requestAnimationFrame(paint);
  }
  function paint(){
    frame=0;
    const full=list.every(i=>cached.has(i));
    const current=!installed?base:(all||full)?list:packs.length?packs:base;
    const total=sum(current),done=completed(current);
    const value=total?Math.min(1,done/total):1;
    const percent=Math.floor(value*100)+"%";
    const detail=amount(done)+" / "+amount(total);
    const offline=!navigator.onLine;
    const waitingForDisk=waiting.size>0;
    const issue=problem==="quota"?t("浏览器存储空间不足","Browser storage full"):
      problem==="unsupported"?t("请使用 HTTPS 或 localhost 打开","Open over HTTPS or localhost"):
      problem==="refresh"?t("请刷新页面重试","Reload to retry"):
      problem==="worker"?t("无法启用离线缓存","Offline cache unavailable"):
      offline?t("等待联网","Waiting for connection"):t("下载中断","Download interrupted");
    if(!installed){
      $("phase").textContent=problem?issue:value>=1?t("打开课程","Opening course"):t("下载课程与 Linux","Downloading course and Linux");
      $("launch").value=value;$("percentLoad").textContent=percent;
      $("downloadSize").textContent=detail;
      $("retryLaunch").hidden=!problem||problem==="unsupported";
      $("retryLaunch").textContent=t("重试","Retry");
      return;
    }
    const title=t("离线下载","Offline downloads");
    const stalled=(failed||waitingForDisk)&&!busy;
    const badge=$("transferPct");
    badge.hidden=!(busy||stalled||waitingForDisk);
    badge.textContent=stalled?"!":percent;
    $("downloads").toggleAttribute("data-failed",stalled);
    $("downloads").title=title;
    $("downloads").setAttribute("aria-label",title);
    $("downloadTitle").textContent=title;
    $("closeTransfer").setAttribute("aria-label",t("关闭","Close"));
    const pending=target().some(missing);
    const label=t("第 "+chapter+" 章","Chapter "+chapter);
    $("downloadStatus").textContent=full?t("全部已缓存","All downloaded"):stalled?issue:
      all?t("全部资源","All resources"):pending?label+" · "+t("下载中","Downloading"):label+" · "+t("已缓存","Cached");
    $("amount").textContent=detail;
    $("downloadProgress").value=value;
    $("downloadTotal").textContent=t("已缓存 ","Cached ")+amount(sum(list.filter(i=>cached.has(i))));
    $("saveAll").hidden=full;
    $("saveAll").textContent=all&&busy?t("暂停","Pause"):stalled?t("重试","Retry"):t("下载全部","Download all");
    if(!full&&!all&&!stalled)$("downloadTotal").textContent+=" / "+amount(sum(list));
    const conn=$("connection");
    conn.toggleAttribute("data-wait",waitingForDisk);
    conn.textContent=waitingForDisk?issue:offline?t("离线","Offline"):t("本地运行","Local");
  }
  async function getBytes(i,url,isCdn){
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),isCdn?4500:45000);
    const [hash,size]=assets[i];
    try{
      const response=await fetch(url,{signal:controller.signal,mode:"cors",credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer"});
      if(!response.ok)throw Error("HTTP "+response.status);
      const data=new Uint8Array(size);
      const reader=response.body.getReader();
      let offset=0;
      while(true){
        const result=await reader.read();
        if(result.done)break;
        data.set(result.value,offset);offset+=result.value.length;
        partial.set(i,offset);update();
      }
      if(offset!==size||await digest(data)!==hash)throw Error("Checksum mismatch for "+hash);
      return data.buffer;
    }finally{
      clearTimeout(timer);
      partial.delete(i);
    }
  }
  async function load(i){
    if(cached.has(i)){
      const saved=await cache.match(key(i));
      if(saved){
        const bytes=await saved.arrayBuffer();
        if(bytes.byteLength===assets[i][1]&&await digest(bytes)===assets[i][0])return bytes;
      }
      cached.delete(i);await cache.delete(key(i));
    }
    let data;
    const cdn=assets[i][3];
    if(cdn&&navigator.onLine){
      try{data=await getBytes(i,cdn,true)}catch{/* Same-origin mirror has the same SHA-256. */}
    }
    if(!data){
      for(let attempt=0;;attempt++){
        try{data=await getBytes(i,key(i),false);break}
        catch(error){
          if(attempt===2||!navigator.onLine)throw error;
          await later(450*2**attempt);
        }
      }
    }
    await cache.put(key(i),new Response(data));
    cached.add(i);update();
    return data;
  }
  function obtain(i){
    if(!inflight.has(i))inflight.set(i,load(i).finally(()=>inflight.delete(i)));
    return inflight.get(i);
  }
  async function unpack(i){
    const stream=new Response(await obtain(i)).body.pipeThrough(new DecompressionStream("gzip"));
    return new Response(stream).arrayBuffer();
  }
  async function gather(indices){
    return new Blob(await Promise.all(indices.map(obtain))).arrayBuffer();
  }
  async function batch(items){
    let failure;
    async function next(){
      while(!failure){
        const i=items().find(n=>missing(n)&&!inflight.has(n));
        if(i===undefined)break;
        try{await obtain(i)}catch(e){failure=e}
      }
    }
    await Promise.all(Array.from({length:6},next));
    if(failure)throw failure;
    const remaining=items().filter(missing);
    if(remaining.length)await Promise.all(remaining.map(obtain));
  }
  function setAll(on){
    all=on;
    try{localStorage.setItem(allKey,on?"1":"0")}catch{}
  }
  function errorType(e){
    console.warn(e);
    return e.name==="QuotaExceededError"?"quota":"download";
  }
  async function download(){
    if(!installed||busy)return;
    failed=false;problem="";
    if(!target().some(missing)){if(all)setAll(false);update();return}
    busy=true;update();
    try{
      await batch(target);
      if(all&&list.every(i=>cached.has(i)))setAll(false);
    }catch(e){problem=errorType(e);failed=true}
    finally{busy=false;update()}
  }
  function select(n){
    chapter=n;
    packs=list.filter(i=>assets[i][2]&(1<<n));
    download();
  }
  function retry(){
    problem="";failed=false;
    for(const resolve of waiting)resolve();
    waiting.clear();update();
    if(installed)download();else start();
  }
  // Keep only a small working set in RAM. Failed reads wait for a reconnect:
  // sending a false 404 to VirtIO would corrupt the guest's view of the disk.
  async function computer(){
    const [map,wasm,kernel,initrd]=await Promise.all([unpack(cfg.map),unpack(cfg.wasm),gather(cfg.kernel),gather(cfg.initrd)]);
    const locations=new DataView(map),recent=new Map();
    async function block(i){
      if(recent.has(i)){
        const data=recent.get(i);
        recent.delete(i);recent.set(i,data);
        return data;
      }
      for(;;){
        try{
          const data=await obtain(i);
          recent.set(i,data);
          if(recent.size>14)recent.delete(recent.keys().next().value);
          return data;
        }catch(e){
          problem=errorType(e);
          await new Promise(resolve=>{waiting.add(resolve);update()});
        }
      }
    }
    const disk={size:cfg.size,async read(offset,len){
      const address=locations.getUint32(4*(offset/cfg.block),true);
      const start=(address%256)*cfg.block;
      return (await block(address>>>8)).slice(start,start+len);
    }};
    const tools={size:cfg.tools,async read(offset,len){
      const out=new Uint8Array(Math.min(len,cfg.tools-offset));
      const stride=2097152;
      for(let pos=0;pos<out.length;){
        const index=cfg.firstTool+Math.floor(offset/stride),start=offset%stride;
        const size=Math.min(out.length-pos,stride-start);
        out.set(new Uint8Array(await block(index),start,size),pos);
        pos+=size;offset+=size;
      }
      return out.buffer;
    }};
    return {disk,tools,wasm,guest:{kernel,initrd}};
  }
  function script(data){
    return new Promise((resolve,reject)=>{
      const el=document.createElement("script");
      const url=URL.createObjectURL(new Blob([data],{type:"text/javascript"}));
      const cleanup=()=>{el.remove();URL.revokeObjectURL(url)};
      el.onload=()=>{cleanup();resolve()};
      el.onerror=()=>{cleanup();reject(Error("Script failed"))};
      el.src=url;document.head.append(el);
    });
  }
  async function launch(){
    const vendor=cfg.vendor,decoder=new TextDecoder();
    const colors=JSON.parse(decoder.decode(await obtain(vendor["dark_modern.json"])).replace(/,\s*}/g,"}")).colors;
    const tokens={chrome:"sideBar.background",editor:"editor.background",line:"activityBar.border",input:"input.background",accent:"button.background",focus:"focusBorder"};
    for(const [k,name] of Object.entries(tokens))if(colors[name])document.documentElement.style.setProperty("--"+k,colors[name]);
    const css=document.createElement("style");
    css.textContent=decoder.decode(await obtain(vendor["xterm.css"]));
    document.head.append(css);
    for(const name of ["xterm.js","fit.js","serialize.js"])await script(await obtain(vendor[name]));
    await script(await unpack(cfg.notes));
    await script(await unpack(cfg.app));
    if(!window.LinuxLab||!$("chapters").childElementCount)throw Error("Course initialization failed");
    installed=true;
    $("splash").hidden=true;$("splash").replaceChildren();document.body.classList.remove("loading");
    download();paint();
  }
  async function setup(){
    cache=await caches.open("ms-data:"+root.href);
    const known=new Set((await cache.keys()).map(r=>r.url));
    for(const i of list)if(known.has(key(i)))cached.add(i);
    update();
    if(navigator.serviceWorker.controller?.scriptURL!==new URL("sw.js",root).href){
      await navigator.serviceWorker.register("./sw.js",{scope:"./",updateViaCache:"none"});
      await Promise.race([navigator.serviceWorker.ready,later(35000).then(()=>{throw Error("Service worker timeout")})]);
    }else{
      navigator.serviceWorker.register("./sw.js",{scope:"./",updateViaCache:"none"}).catch(()=>{});
    }
    worker=true;
  }
  async function start(){
    if(active||installed)return;
    active=true;
    try{
      if(!window.isSecureContext||!navigator.serviceWorker||!window.caches||!window.DecompressionStream||location.protocol==="file:"){
        problem="unsupported";return;
      }
      if(!worker)await setup();
      await batch(()=>base);
      try{await launch()}catch(e){problem="refresh";console.error(e)}
    }catch(e){
      problem=worker?errorType(e):"worker";
      if(!worker)console.error(e);
    }finally{active=false;update()}
  }
  window.Offline={scope,storage,version:cfg.version,computer,chapter:select,
    language(value){english=value;paint()}};
  $("downloads").onclick=()=>{paint();$("transfer").showModal()};
  $("closeTransfer").onclick=()=>$("transfer").close();
  $("transfer").onclick=e=>{const dialog=$("transfer"),box=dialog.getBoundingClientRect();
    if(e.target===dialog&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom))dialog.close()};
  $("saveAll").onclick=()=>{
    if((failed||waiting.size)&&!busy){retry();return}
    setAll(!(all&&busy));
    download();paint();
  };
  $("retryLaunch").onclick=()=>problem==="refresh"?location.reload():retry();
  window.addEventListener("online",retry);
  window.addEventListener("offline",update);
  paint();start();
})();

