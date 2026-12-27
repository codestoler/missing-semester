"""Check the offline reader using real screen-coordinate clicks."""
from check import browser, serve, until
from pathlib import Path
import base64, time

with serve() as url,browser() as (rpc,js):
    def viewport(w,h):
        rpc("Emulation.setDeviceMetricsOverride",width=w,height=h,deviceScaleFactor=1,mobile=False)
        time.sleep(.12)
    def shot(name):
        time.sleep(.1)
        Path('.work').joinpath("reader-"+name+".png").write_bytes(base64.b64decode(rpc("Page.captureScreenshot")["data"]))
    def point():
        return js("(()=>{const b=$('nextSection').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()")
    def click(x,y):
        for kind in ("mousePressed","mouseReleased"):
            rpc("Input.dispatchMouseEvent",type=kind,x=x,y=y,button="left",clickCount=1)
    viewport(1440,900)
    rpc("Page.navigate",url=url)
    until(lambda:js("!!document.querySelector('.official-lesson')"))
    shot("desktop")
    for w in (320,390,761,980,981,1101,1440):
        viewport(w,844)
        assert js("document.querySelectorAll('#changeLang').length===1 && document.querySelector('.topbar').lastElementChild===$('changeLang')")
        for language in ('en','zh-CN'):
            coords=js("(()=>{const b=$('changeLang').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2,b.right]})()")
            assert w-30<coords[2]<=w
            click(*coords[:2])
            assert js("document.querySelector('.prose').lang")==language
            assert js("document.querySelector('.source-credit').lang")==language
            assert js("record().section===0 && record().read.length===0")
    print('Top right language button at seven widths passed')
    for width in (1440,1024,768,390,320):
        viewport(width,844 if width<=390 else 800)
        js("selectChapter(0);record().read=[];record().section=0;renderPanel()")
        if width==390:shot("phone")
        pos=point()
        for i in range(12):
            assert js("record().section")==i
            assert js("$('chapterProgress').value")==i
            js("$('panel').scrollTop=$('panel').scrollHeight")
            assert point()==pos, (width,i,point(),pos)
            assert js("$('panel').scrollWidth <= $('panel').clientWidth+1"),(i,width)
            click(*pos)
            assert js("$('panel').scrollTop")==0
        assert js("activeTab==='quiz'&&record().read.length===12")
        print(width, pos, "all 12 fixed clicks OK")
    viewport(1360,820)
    js("selectChapter(1)")
    pos=point()
    click(*pos)
    js("$('prevSection').click()")
    click(*pos)
    assert js("$('chapterProgress').value")==1
    js("$('sectionSelect').value=6;$('sectionSelect').dispatchEvent(new Event('change'));$('changeLang').click()")
    assert point()==pos
    click(*pos)
    assert js("$('chapterProgress').value===2&&record().section===7")
    shot("chapter")
    rpc("Page.reload");time.sleep(.5)
    until(lambda:js("!!document.querySelector('.official-lesson')"))
    assert js("$('chapterProgress').value===2&&record().section===7&&$('chapterProgress').max===21")
    assert js("document.querySelector('.prose').lang==='en' && $('changeLang').innerText==='中文'")
    js("document.querySelector('[data-tab=quiz]').click();$('quizHint').click()")
    shot("quiz")
    js("document.querySelector('[data-tab=resources]').click()")
    shot("resources")
    js("$('overview').click()")
    shot("overview")
    print("Skipping, backtracking, language switch and reload OK")

    for width in (1440,390):
        viewport(width,844)
        result=js('''(()=>{
            let count=0,changes=[];
            for (const lang of ['zh','en']){
                state.lang=lang;
                for(let chapter=0;chapter<chapters.length;chapter++){
                    const r=record(chapter);
                    r.section=0;r.read=[];
                    selectChapter(chapter);
                    const position=()=>JSON.stringify($("nextSection").getBoundingClientRect());
                    const start=position();
                    for(let i=0;i<current().sections.length;i++){
                        const s=current().sections[i],credit=document.querySelector(".source-credit");
                        const links=[...credit.querySelectorAll("a")].map(a=>a.href);
                        if(links[0]!==s.enSourceUrl||links[1]!==s.sourceUrl||links[2]!=="https://creativecommons.org/licenses/by-nc-sa/4.0/")changes.push([chapter,i,"credit"]);
                        if(!credit.textContent.includes(lang==="zh"?"转载":"Reprinted")||document.querySelector(".official-lesson h2").textContent!==(lang==="en"?s.enTitle:s.title))changes.push([chapter,i,"language"]);
                        $("panel").scrollTop=$("panel").scrollHeight;
                        if(position()!==start || $("chapterProgress").value!==i || $("panel").scrollWidth>$("panel").clientWidth+1)changes.push([chapter,i,lang]);
                        $("nextSection").click(); count++;
                    }
                    if(r.read.length!==current().sections.length || activeTab!=="quiz")changes.push([chapter,"quiz"]);
                }
            }
            return {count,changes};
        })()''')
        print(width, result)
        assert not result["changes"]
