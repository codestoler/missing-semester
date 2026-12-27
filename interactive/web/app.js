const chapters=[...window.EARLY,...window.MIDDLE,...window.LATE].map(c=>({...c, intro:c.sections[0], sections:LECTURES[c.slug]}));
const originals=[...(window.ORIGINAL_EARLY||[[],[],[]]),...(window.ORIGINAL_MIDDLE||[[],[],[]]),...(window.ORIGINAL_LATE||[[],[],[]])];
const $=id=>document.getElementById(id);
const escapeHtml=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const number=n=>String(n).padStart(2,"0");
const drawings={
  left:"M15 5l-7 7 7 7",right:"M9 5l7 7-7 7",
  files:"M8 3h9l4 4v11H8z M3 7v14h13 M16 3v5h5",
  language:"M2 5h12 M8 2v3 M4 8l7 8 M12 5c-1 5-4 9-10 12 M12 21l5-13 5 13 M14 17h6",
  external:"M14 4h6v6 M20 4l-9 9 M10 5H5v14h14v-5",grid:"M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  book:"M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1z M12 6v14",
  terminal:"M3 4h18v16H3z M7 9l3 3-3 3 M13 15h4",pencil:"M4 16L16 4l4 4L8 20H4z M13 7l4 4",
  folder:"M2 7V5h7l3 3h10v12H2z",chart:"M4 20V10 M10 20V5 M16 20v-8 M22 20H2",
  erase:"M3 14l10-10 7 7-9 9H8z M12 20h9",list:"M8 6h13 M8 12h13 M8 18h13 M3 6h1 M3 12h1 M3 18h1",
  bulb:"M8 16c0-2-3-3-3-7a7 7 0 0 1 14 0c0 4-3 5-3 7z M9 19h6 M10 22h4",
  flag:"M5 21V3 M5 4c5-3 8 3 14 0v10c-6 3-9-3-14 0",check:"M4 12l5 5L20 6",play:"M6 3l14 9-14 9z",file:"M5 2h9l5 5v15H5z M14 2v6h5 M8 13h8 M8 17h6"
};
const icon=name=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(drawings[name]||"")+'"/></svg>';
document.querySelectorAll("[data-icon]").forEach(i=>i.outerHTML=icon(i.dataset.icon));
const STORAGE=Offline.storage;
let state;
try{state=JSON.parse(localStorage.getItem(STORAGE)||"{}");}catch{state={};}
if(!state||typeof state!=="object"||Array.isArray(state))state={};
state.records??={};state.chapter??=0;
let index=Number.isInteger(state.chapter)&&chapters[state.chapter]?state.chapter:0;
let activeTab="lesson", answer=null,quizHint=0,showOverview=false;
let labStarted=false, originalHints={};
const current=()=>chapters[index];
const ui=(zh,en)=>state.lang==="en"?en:zh;
const exerciseGuides=()=>ui(originals,English.originals)[index];
function quizItem(i){
  const source=current().quiz[i];
  if(state.lang!=="en")return source;
  const [q,choices,explanation,...hints]=English.quizzes[index][i];
  return {q,choices:choices||source.choices,explanation,hints,answer:source.answer};
}
function foldLabel(){
  $("foldIndex").setAttribute("aria-label",state.compact?ui("展开目录","Expand chapters"):ui("折叠目录","Collapse chapters"));
}
const chapterName=c=>state.lang==="en"?c.sections[0].enTitle:c.title;
function updateLanguage(){
  const english=state.lang==="en";
  document.documentElement.lang=english?"en":"zh-CN";
  document.querySelector('meta[name="description"]').content=ui("按章学习 Missing Semester 2026，在浏览器终端里完成练习，随时获取分步提示。","Study Missing Semester 2026 with offline notes, terminal exercises and step-by-step hints.");
  localizePage(english);
  LinuxLab.localize();
  Offline.language(english);
  foldLabel();
  $("chapterIndex").textContent=english?"Chapter "+number(index+1):"第 "+number(index+1)+" 章";
  const label=$("changeLang").querySelector("span");
  label.textContent=english?"中文":"English";
  label.lang=english?"zh-CN":"en";
  $("changeLang").setAttribute("aria-label",english?"Switch to Chinese":"切换至英文");
  $("chapterTitle").textContent=chapterName(current());
  $("chapterTitle").title=chapterName(current());
  $("chapterTitle").lang=english?"en":"zh-CN";
  $("chapters").lang=$("chapterTitle").lang;
  document.title=(showOverview?ui("课程总览","Overview"):chapterName(current()))+" · Missing Semester";
}
$("changeLang").onclick=()=>{
  const panel=showOverview?$("catalog"):$("panel");
  const position=panel.scrollTop/Math.max(1,panel.scrollHeight-panel.clientHeight);
  state.lang=state.lang==="en"?"zh":"en";
  if(showOverview)showCatalog(false);
  else{
    const expanded=[...panel.querySelectorAll("details")].map(d=>d.open);
    updateLanguage();
    renderProgress();renderPanel();renderLab();
    if(activeTab==="resources")panel.querySelectorAll("details").forEach((d,i)=>{d.open=expanded[i];});
  }
  panel.scrollTop=position*(panel.scrollHeight-panel.clientHeight);
  save();
};
function courseCredit(){
  const first=current().sections[0],en=state.lang==="en";
  const authors=en?"Anish Athalye, Jon Gjengset and Jose Javier Gonzalez Ortiz":"Anish Athalye、Jon Gjengset 和 Jose Javier Gonzalez Ortiz";
  const original=external(first.enSourceUrl,"The Missing Semester of Your CS Education (2026)");
  const translator=first.translator==="MLBO"?"MLBO":en?"Missing Semester Chinese Community":first.translator;
  const translated=external(first.sourceUrl,translator);
  const license=external("https://creativecommons.org/licenses/by-nc-sa/4.0/","CC BY-NC-SA 4.0");
  const text=en
    ?'Reprinted from '+original+' by '+authors+'. Chinese translation by '+translated+'. This edition reorganizes the notes and adds study notes, exercises and hints. Course materials and adaptations retain the original '+license+' license.'
    :'讲义转载自 '+original+'，原作者为 '+authors+'，中文译本来自 '+translated+'。本版重新分节，并补充导读、练习与提示。课程内容及改编沿用原课程的 '+license+' 许可。';
  return '<footer class="source-credit" lang="'+(en?'en':'zh-CN')+'">'+text+'</footer>';
}
function record(i=index){
  const key=chapters[i].slug;
  const r=state.records[key]??={quiz:0,lab:0,solved:[],labDone:[],hints:{},originalDone:[]};
  if(!r.officialOrder){r.section=0;r.read=[];r.officialOrder=true;}
  return r;
}
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(state));}catch{$("progressText").textContent=ui("存储空间不可用，进度仅保留在本次会话","Storage unavailable. Progress is temporary.");}}
function chapterComplete(i){const r=record(i),c=chapters[i];return r.read.length===c.sections.length&&r.solved.length===c.quiz.length&&r.labDone.length===LABS[i].length;}
function uniquePush(arr,n){if(!arr.includes(n))arr.push(n);}
function renderProgress(){
  let finished=0,total=0,units=0;
  chapters.forEach((c,i)=>{const r=record(i);finished+=r.read.length+r.solved.length+r.labDone.length;total+=c.sections.length+c.quiz.length+LABS[i].length;if(chapterComplete(i))units++;});
  const percent=Math.round(100*finished/total);
  $("percent").textContent=percent+"%";$("overall").value=percent;$("progressText").textContent=ui("已完成 "+units+" / "+chapters.length+" 章",units+" / "+chapters.length+" chapters complete");
  $("chapters").innerHTML=chapters.map((c,i)=>'<button class="chapter-button '+(!showOverview&&i===index?"active":"")+'" data-chapter="'+i+'" aria-label="'+number(i+1)+' '+escapeHtml(chapterName(c))+'" '+(!showOverview&&i===index?'aria-current="page"':'')+'><span class="num">'+number(i+1)+'</span>'+icon("file")+'<span class="chapter-name">'+escapeHtml(chapterName(c))+'</span>'+(chapterComplete(i)?icon("check"):'')+'</button>').join("");
}

function initWorkspace(){
  const layout=document.querySelector(".layout"),fold=$("foldIndex");
  const splitter=$("splitter"),grid=splitter.parentElement;
  const narrow=matchMedia("(max-width:760px)");
  function showIndex(){
    const compact=state.compact===true;
    layout.classList.toggle("compact",compact);
    fold.setAttribute("aria-expanded",String(!compact));
    foldLabel();
  }
  fold.onclick=()=>{state.compact=!state.compact;showIndex();save();};
  showIndex();

  // Keep the preferred ratio when the window or chapter rail changes width.
  const minReader=340,minTerminal=300;
  let pointer=null,offset=0;
  function resize(readerWidth){
    if(narrow.matches||!grid.clientWidth)return;
    const space=grid.clientWidth-splitter.offsetWidth;
    const maxReader=space-minTerminal;
    const preferred=Number.isFinite(state.split)?state.split:(innerWidth<=1100?5/9:7/12);
    const width=Math.round(Math.max(minReader,Math.min(maxReader,readerWidth??preferred*space)));
    if(readerWidth!=null)state.split=width/space;
    grid.style.setProperty("--reader-width",width+"px");
    splitter.setAttribute("aria-valuemin",minReader);
    splitter.setAttribute("aria-valuemax",maxReader);
    splitter.setAttribute("aria-valuenow",width);
    splitter.setAttribute("aria-valuetext",Math.round(100*width/space)+"%");
  }
  splitter.onpointerdown=e=>{
    if(e.button!==0||pointer!==null)return;
    pointer=e.pointerId;
    offset=e.clientX-splitter.getBoundingClientRect().left;
    splitter.setPointerCapture(pointer);
    grid.classList.add("resizing");
  };
  splitter.onpointermove=e=>{
    if(pointer===e.pointerId)resize(e.clientX-grid.getBoundingClientRect().left-offset);
  };
  splitter.onlostpointercapture=e=>{
    if(pointer!==e.pointerId)return;
    pointer=null;grid.classList.remove("resizing");save();
  };
  splitter.ondblclick=()=>{delete state.split;resize();save();};
  splitter.onkeydown=e=>{
    const width=$("readerPane").offsetWidth;
    const steps={ArrowLeft:width-16,ArrowRight:width+16,Home:0,End:grid.clientWidth};
    if(!Object.hasOwn(steps,e.key))return;
    e.preventDefault();resize(steps[e.key]);save();
  };
  new ResizeObserver(()=>resize()).observe(grid);
  resize();
}
function selectChapter(n,updateUrl=true){
  Offline.chapter(n+1);
  index=n;state.chapter=n;showOverview=false;const r=record();activeTab="lesson";answer=null;quizHint=0;labStarted=false;originalHints={};
  document.body.classList.remove("show-index");$("mobileIndex").setAttribute("aria-expanded","false");
  if(updateUrl)history.replaceState(null,"","#"+current().slug);
  $("study").hidden=false;$("catalog").hidden=true;$("workbench").classList.add("on");$("overview").classList.remove("on");

  updateLanguage();
  renderProgress();renderPanel();renderLab();save();
  window.scrollTo({top:0,behavior:"instant"});
}
function showCatalog(updateUrl=true){
  document.body.classList.remove("show-index");$("mobileIndex").setAttribute("aria-expanded","false");
  $("catalog").scrollTop=0;
  showOverview=true;$("study").hidden=true;$("catalog").hidden=false;$("overview").classList.add("on");$("workbench").classList.remove("on");
  if(updateUrl)history.replaceState(null,"","#overview");
  $("catalog").innerHTML='<div class="kicker">MISSING SEMESTER / 2026</div><h1 class="overview-title">'+ui("课程总览","Course overview")+'</h1><p class="overview-sub">'+ui("选择一章，继续阅读或进入终端练习。","Choose a chapter to continue reading or practice in the terminal.")+'</p><div class="overview-grid">'+chapters.map((c,i)=>'<button class="card overview-card" data-chapter="'+i+'"><div class="kicker">'+ui("第 "+number(i+1)+" 章","CHAPTER "+number(i+1))+'</div><h2>'+escapeHtml(chapterName(c))+'</h2><p>'+escapeHtml(ui(c.description,English.descriptions[i]))+'</p><div class="note">'+c.sections.length+ui(" 节讲义 · "," sections · ")+(c.quiz.length+LABS[i].length)+ui(" 道交互练习"," exercises")+'</div></button>').join("")+'</div>';
  renderProgress();updateLanguage();window.scrollTo({top:0,behavior:"instant"});
}
function attachExerciseHints(sectionElement,chapter,offset){
  const items=[...sectionElement.querySelectorAll("ol > li")].filter(li=>!li.parentElement.closest("li"));
  items.forEach((li,j)=>{
    const item=exerciseGuides()[offset+j];
    if(!item)return;
    const button=document.createElement("button");
    button.type="button";button.className="hintbtn";
    const hints=document.createElement("div");
    const position=offset+j;
    function refresh(){
      const count=originalHints[position]||0;
      hints.innerHTML=hintsHtml(item.hints,count);
      button.disabled=count>=item.hints.length;
      button.textContent=(button.disabled?ui("已显示全部提示","All hints shown"):count?ui("下一条提示","Next hint"):ui("查看本题提示","Show hint"))+" "+count+"/"+item.hints.length;
    }
    button.onclick=()=>{originalHints[position]=(originalHints[position]||0)+1;refresh();};
    const controls=document.createElement("div");controls.className="inline-hints";controls.append(hints,button);li.append(controls);refresh();
  });
}
function prepareExerciseOffsets(){
  chapters.forEach((c,chapterIndex)=>{
    let start=false,offset=0;
    for(const section of c.sections){
      if(section.enTitle==="Exercises")start=true;
      if(!start)continue;
      const template=document.createElement("template");template.innerHTML=section.html;
      const entries=[...template.content.querySelectorAll("ol > li")].filter(li=>!li.parentElement.closest("li"));
      if(entries.length){section.exerciseOffset=offset;offset+=entries.length;}
    }
    if(offset!==originals[chapterIndex].length)console.warn("Exercise mapping changed",c.slug,offset);
  });
}
function renderPanel(){
  document.querySelectorAll("[data-tab]").forEach(b=>{b.classList.toggle("active",b.dataset.tab===activeTab);b.setAttribute("aria-pressed",String(b.dataset.tab===activeTab));});
  $("study").classList.toggle("show-terminal",activeTab==="terminal");
  $("lessonControls").hidden=activeTab!=="lesson";
  if(activeTab==="terminal")return;
  $("panel").scrollTop=0;
  if(activeTab==="quiz")return renderQuiz();
  if(activeTab==="resources")return renderResources();
  const c=current(),r=record(),s=c.sections[r.section];
  const english=state.lang==="en";
  const title=english?s.enTitle:s.title;
  const options=c.sections.map((item,i)=>'<option value="'+i+'" '+(i===r.section?"selected":"")+'>'+number(i+1)+'　'+'　'.repeat(Math.max(0,item.level-1))+escapeHtml(english?item.enTitle:item.title)+(r.read.includes(i)?" ✓":"")+'</option>').join("");
  let body=(english?s.enHtml:s.html).replace(/(<img\b[^>]*?\bsrc=")([^"]+)(")/gi,
    (tag,before,url,after)=>window.COURSE_IMAGES?.[url]?before+window.COURSE_IMAGES[url]+after:tag);
  if(r.section===0&&(!english||index===0)){
    const example=index===0?'<pre><code><span class="command">echo</span> <span class="string">'+escapeHtml(c.intro.example.slice(5))+'</span></code></pre>':'';
    const intro=english
      ?'<p>Start with a single command, then navigate directories and connect programs into a reusable pipeline.</p><h3>Reading your first command</h3><p>The terminal displays text and accepts keystrokes. The shell interprets your commands. In the example below, the shell passes the quoted text to <code>echo</code>. When the prompt returns, you can type another command.</p>'
      :'<p>'+escapeHtml(c.description)+'</p><h3>'+escapeHtml(c.intro.title)+'</h3><p>'+escapeHtml(c.intro.body)+'</p>';
    body='<section class="study-note"><small>'+(english?'Study note · Offline edition':'离线版导读')+'</small>'+intro+example+'</section>'+body;
  }
  const read=r.read.length,total=c.sections.length;
  $("chapterProgress").max=total;
  $("chapterProgress").value=read;
  $("readCount").textContent=ui("本章已读 "+read+" / "+total+" 节",read+" / "+total+" sections read");
  $("readPercent").textContent=Math.round(100*read/total)+"%";
  $("sectionSelect").innerHTML=options;
  $("prevSection").disabled=r.section===0;
  $("nextSection").querySelector("span").textContent=r.section===total-1?ui("去练习","Quiz"):ui("下一节","Next");
  const language=english?"en":"zh-CN";
  const sectionLabel=english?'Section '+number(r.section+1):'第 '+number(r.section+1)+' 节';
  const readLabel=r.read.includes(r.section)?(english?' · Read':' · 已读'):'';
  $("sectionSelect").lang=language;
  $("panel").innerHTML='<article class="card official-lesson" lang="'+language+'"><div class="lesson-meta"><span class="kicker">'+sectionLabel+readLabel+'</span></div><h2>'+escapeHtml(title)+'</h2><div class="prose" lang="'+language+'">'+body+'</div>'+courseCredit()+'</article>';
  if(Number.isInteger(s.exerciseOffset))attachExerciseHints($("panel").querySelector(".prose"),c,s.exerciseOffset);
  $("sectionSelect").onchange=e=>{r.section=Number(e.target.value);save();renderPanel();};
  if(!body.replace(/<[^>]+>/g,"").trim()){
    const next=c.sections[r.section+1];
    if(next)$("panel").querySelector(".prose").textContent=(english?"Next · "+next.enTitle:"下一节 · "+next.title);
  }
  $("prevSection").onclick=()=>{r.section--;save();renderPanel();};
  $("nextSection").onclick=()=>{uniquePush(r.read,r.section);if(r.section<c.sections.length-1)r.section++;else activeTab="quiz";save();renderProgress();renderPanel();};
}
function hintButton(id,count,limit){return '<button id="'+id+'" class="hintbtn" '+(count>=limit?'disabled':'')+'>'+icon("bulb")+' '+(count>=limit?ui("已显示全部提示","All hints shown"):count?ui("下一条提示","Next hint"):ui("查看提示","Hint"))+'<span>'+count+'/'+limit+'</span></button>';}
function hintsHtml(hints,count){return hints.slice(0,count).map((v,i)=>'<div class="hint"><strong>'+ui("提示 ","Hint ")+(i+1)+'</strong>　'+escapeHtml(v)+'</div>').join("");}
function renderQuiz(){
  const c=current(),r=record(),q=quizItem(r.quiz),solved=r.solved.includes(r.quiz);
  const choices=q.choices.map((v,i)=>'<button class="choice '+(solved&&i===q.answer?'good':answer===i?'bad':'')+'" data-choice="'+i+'" '+(solved?'disabled':'')+'><b>'+String.fromCharCode(65+i)+'</b>　'+escapeHtml(v)+'</button>').join("");
  $("panel").innerHTML='<article class="card"><div class="kicker">'+ui("知识测验","KNOWLEDGE CHECK")+' · '+number(r.quiz+1)+' / '+number(c.quiz.length)+'</div><h2>'+escapeHtml(q.q)+'</h2>'+choices+'<div role="status" class="feedback">'+(solved?ui("✓ 正确。","✓ Correct. ")+escapeHtml(q.explanation):answer!==null?ui("再试一次。你可以查看下面的提示。","Try again or use a hint below."):'')+'</div>'+hintsHtml(q.hints,quizHint)+'<div class="quiz-actions">'+hintButton("quizHint",quizHint,q.hints.length)+'</div><div class="lesson-foot"><button id="prevQuiz" class="btn" '+(r.quiz?'':'disabled')+'>'+ui("上一题","Previous")+'</button><button id="nextQuiz" class="btn primary">'+(r.quiz<c.quiz.length-1?ui("下一题","Next"):ui("查看原版练习","Course exercises"))+'</button></div></article>';
  $("quizHint").onclick=()=>{quizHint++;renderQuiz();};
  const changeQuiz=n=>{r.quiz=n;quizHint=0;answer=null;save();renderQuiz();};
  $("prevQuiz").onclick=()=>changeQuiz(r.quiz-1);
  $("nextQuiz").onclick=()=>{if(r.quiz<c.quiz.length-1)changeQuiz(r.quiz+1);else{activeTab="resources";renderPanel();$("originalList")?.setAttribute("open","");}};
}
function external(url,label){return '<a class="sourcelink" target="_blank" rel="noreferrer" href="'+escapeHtml(url)+'">'+escapeHtml(label)+' '+icon("external")+'</a>';}
function renderResources(){
  const c=current(),items=exerciseGuides();
  const originalTasks=items.map((v,i)=>'<details class="source-task"><summary>'+number(i+1)+' · '+escapeHtml(v.title)+'</summary><p>'+escapeHtml(v.task)+'</p><div id="originalHints'+i+'">'+hintsHtml(v.hints,originalHints[i]||0)+'</div><div class="quiz-actions"><button class="hintbtn" data-original="'+i+'" '+((originalHints[i]||0)>=v.hints.length?'disabled':'')+'>'+icon("bulb")+ui(" 分步提示 "," Hint ")+(originalHints[i]||0)+'/'+v.hints.length+'</button></div></details>').join("");
  $("panel").innerHTML='<article class="card resource"><div class="kicker">'+ui("课程资料","COURSE MATERIALS")+'</div><h2>'+ui("讲义与原版练习","Notes and course exercises")+'</h2><p>'+escapeHtml(ui(c.description,English.descriptions[index]))+'</p><div class="resource-links">'+external(c.url,ui("完整英文讲义和练习","Original notes and exercises"))+(c.video?external(c.video,ui("观看本讲录像","Watch lecture")):"")+'</div><details id="originalList"><summary>'+ui("原版练习导读 · "+items.length+" 组","Course exercise guide · "+items.length)+'</summary><p class="resource-note">'+(items.length?ui("这些拓展题在题目指定的工具或项目中完成。展开题目可查看中文任务与分步提示。","Use the project or tool specified in each exercise. Expand a task to see its hints."):ui("本讲的练习收录在交互练习区。","See the interactive exercises for this chapter."))+'</p>'+originalTasks+'</details><details id="reader"></details>'+courseCredit()+'</article>';
  const info=COURSE_ENVIRONMENT[c.slug];
  const [guide,notes,examplesEN]=English.resources[index];
  const projects=[...info.examples,...(window.OFFLINE_LABS?.[c.slug]||[])].map((v,i)=>{
    if(state.lang!=="en")return v;
    const item=examplesEN[i];
    return {command:v.command,title:Array.isArray(item)?item[0]:item,note:Array.isArray(item)?item[1]:""};
  });
  const examples=projects.map((v,i)=>'<div class="native-example"><b>'+escapeHtml(v.title)+'</b><pre><code>'+escapeHtml(v.command)+'</code></pre>'+(v.note?'<p>'+escapeHtml(v.note)+'</p>':'')+'<button class="hintbtn" data-example="'+i+'">'+ui("载入终端","Load in terminal")+'</button></div>').join("");
  $("reader").outerHTML='<details id="nativeGuide" open><summary>'+ui("本章 Linux 实验材料","Linux lab materials")+'</summary><p class="resource-note">'+escapeHtml(ui(info.guide,guide))+'</p>'+examples+'<div class="note">'+ui(info.external,[notes]).map(escapeHtml).join("<br>")+'</div></details>';
  const download=document.createElement("button");
  download.className="btn";download.textContent=ui("导出离线实验素材（ZIP）","Download lab files (ZIP)");
  download.onclick=()=>{
    const data=Uint8Array.from(atob(window.COURSE_ARCHIVE),c=>c.charCodeAt(0));
    const url=URL.createObjectURL(new Blob([data],{type:"application/zip"}));
    const link=document.createElement("a");link.href=url;link.download="Missing-Semester-2026-course.zip";link.click();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  };
  $("nativeGuide").append(download);
  const licenses=document.createElement("details");
  licenses.innerHTML='<summary>'+ui("软件、来源与许可","Software, sources and licenses")+'</summary><div class="credit"><p>'+ui("终端使用 Fabrice Bellard 的 JSLinux（x86_64emu WebAssembly 版）、xterm.js 与 Alpine Linux。系统盘按需下载并在本地缓存。下列 JSLinux 许可文本来自 jslinux.js。讲义插图保留本地副本，火焰图来自 Brendan Gregg，Git 漫画来自 Randall Munroe（xkcd #1597，CC BY-NC 2.5），CI 徽标显示打包时的状态。","The terminal caches disk blocks on demand and uses Fabrice Bellard’s JSLinux (x86_64emu WebAssembly), xterm.js and Alpine Linux. The JSLinux notice below comes from jslinux.js. Local copies of figures include a flame graph by Brendan Gregg and a Git comic by Randall Munroe (xkcd #1597, CC BY-NC 2.5). CI badges reflect their status at packaging time.")+'</p><p>'+external("https://bellard.org/jslinux/","JSLinux")+' · '+external("https://github.com/xtermjs/xterm.js","xterm.js")+' · '+external("https://github.com/microsoft/vscode/tree/1.96.4/extensions/theme-defaults","VS Code Dark Modern")+' · '+external("https://www.alpinelinux.org/","Alpine Linux")+'</p><pre id="runtimeNotices"></pre><div id="packageSources"></div></div>';
  $("panel").append(licenses);
  licenses.ontoggle=()=>{if(!licenses.open)return;$("runtimeNotices").textContent=window.RUNTIME_NOTICES||ui("参见 vendor/ 中的许可证文件。","See the license files in vendor/.");$("packageSources").innerHTML=(window.GUEST_PACKAGES||[]).map(p=>'<p>'+external(p.source,p.name+" "+(p.version||""))+'　'+escapeHtml(p.license)+'</p>').join("");};
  $("panel").querySelectorAll("[data-example]").forEach(b=>b.onclick=()=>{if(matchMedia("(max-width:760px)").matches){activeTab="terminal";renderPanel();}LinuxLab.pasteExample(projects[+b.dataset.example].command);});

}
function chapterLabs(){return ui(LABS,English.labs)[index];}
function renderLab(){
  const r=record(),l=chapterLabs()[r.lab],count=r.hints[r.lab]||0,solved=r.labDone.includes(r.lab);
  const id=(index+1)+"."+(r.lab+1);
  const countTasks=LABS[index].length;
  const tasks=chapterLabs().map((t,i)=>'<option value="'+i+'" '+(r.lab===i?"selected":"")+'>'+number(i+1)+' · '+escapeHtml(t.title)+(r.labDone.includes(i)?" ✓":"")+'</option>').join("");
  const next=solved&&r.lab+1<countTasks;
  $("labCard").innerHTML='<div class="lab-head"><label for="chooseTask">'+ui("任务","Task")+'</label><span class="stepnum">'+number(r.lab+1)+' / '+number(countTasks)+'</span></div><select aria-label="'+ui("选择实操任务","Choose a task")+'"  id="chooseTask">'+tasks+'</select><p>'+escapeHtml(l.task)+'</p>'+hintsHtml(l.hints,count)+'<div role="status" class="feedback">'+(solved?ui("✓ 已完成此任务","✓ Task complete"):labStarted?ui("请在下方输入命令，完成后会自动检查。","Enter commands below. Your work is checked automatically."):"")+'</div><div class="lab-actions"><button id="enterLab" class="btn primary">'+icon("play")+(next?ui("下一题","Next task"):solved?ui("再练一次","Try again"):labStarted?ui("回到终端","Focus terminal"):ui("开始练习","Start task"))+'</button>'+hintButton("labHint",count,l.hints.length)+(labStarted&&!solved?'<button class="restart" id="redoLab" title="'+ui("保留原文件并创建新副本","Keep your files and start a fresh copy")+'">'+ui("重新练习","Restart")+'</button>':'')+'</div>';
  $("chooseTask").onchange=e=>{r.lab=Number(e.target.value);labStarted=false;renderLab();save();};
  $("enterLab").onclick=()=>{
    if(labStarted&&!solved){LinuxLab.focus();return;}
    if(next){r.lab++;labStarted=false;renderLab();save();}
    LinuxLab.taskCommand("lab "+(next?(index+1)+"."+(r.lab+1):id)+(solved&&!next?" new":""));
  };
  if($("redoLab"))$("redoLab").onclick=()=>LinuxLab.taskCommand("lab "+id+" new");
  $("labHint").onclick=()=>{r.hints[r.lab]=count+1;save();renderLab();};
}
document.addEventListener("lab-result",e=>{
  const [ch,t]=e.detail.id.split(".").map(Number);
  if(!LABS[ch-1]?.[t-1])return;
  if(e.detail.event==="PASS")uniquePush(record(ch-1).labDone,t-1);
  if(index===ch-1 && e.detail.event==="TASK"){
    record().lab=t-1;labStarted=true;
  }
  renderProgress();renderLab();save();
});
document.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.chapter!=null)selectChapter(+b.dataset.chapter);
  if(b.dataset.tab){activeTab=b.dataset.tab;renderPanel();}
  if(b.dataset.section!=null){record().section=+b.dataset.section;save();renderPanel();}
  if(b.dataset.choice!=null){answer=+b.dataset.choice;const r=record();if(answer===current().quiz[r.quiz].answer)uniquePush(r.solved,r.quiz);renderProgress();save();renderQuiz();}
  if(b.dataset.original!=null){const i=+b.dataset.original,v=exerciseGuides()[i];originalHints[i]=(originalHints[i]||0)+1;$("originalHints"+i).innerHTML=hintsHtml(v.hints,originalHints[i]);b.disabled=originalHints[i]>=v.hints.length;b.textContent=ui("分步提示 ","Hint ")+originalHints[i]+"/"+v.hints.length;}
});
$("workbench").onclick=()=>selectChapter(index);$("overview").onclick=()=>showCatalog();
$("mobileIndex").onclick=()=>{const open=document.body.classList.toggle("show-index");$("mobileIndex").setAttribute("aria-expanded",open);if(open)($("chapters").querySelector(".active")||$("chapters").firstElementChild)?.focus();};
$("shade").onclick=()=>$("mobileIndex").click();
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&document.body.classList.contains("show-index")){
    $("mobileIndex").click();$("mobileIndex").focus();
  }
});
matchMedia("(max-width:760px)").addEventListener("change",e=>{
  document.body.classList.remove("show-index");$("mobileIndex").setAttribute("aria-expanded","false");
  if(!e.matches&&activeTab==="terminal"){activeTab="lesson";renderPanel();}
});
function route(){const slug=location.hash.slice(1);if(slug==="overview")return showCatalog(false);const i=chapters.findIndex(c=>c.slug===slug);selectChapter(i>=0?i:index,false);}
initWorkspace();prepareExerciseOffsets();window.addEventListener("hashchange",route);route();LinuxLab.init();

