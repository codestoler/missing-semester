"""Verify both language directions across the complete offline interface."""
from check import browser, serve, until
from pathlib import Path
import base64,time
with serve() as url,browser() as (rpc,js):
    def viewport(w):
        rpc("Emulation.setDeviceMetricsOverride",width=w,height=860,deviceScaleFactor=1,mobile=False)
        time.sleep(.1)
    def shot(name):
        time.sleep(.1)
        Path('.work').joinpath('language-'+name+'.png').write_bytes(base64.b64decode(rpc('Page.captureScreenshot')['data']))
    viewport(1400)
    rpc("Page.navigate",url=url)
    until(lambda:js("!!document.querySelector('.official-lesson')"))
    js("""window.errors=[];window.onerror=(m,f,l,n,e)=>errors.push(String(m));
    $('changeLang').click();""")
    assert js("document.documentElement.lang==='en'")
    shot("desktop")
    for w in [320,390,761,820,980,981,1101,1400]:
        viewport(w)
        if w==390:shot("mobile")
        assert js("""Array.from(document.querySelectorAll('.topbar,.tabs,.lesson-nav,#lessonControls,#panel,.lab-card,.practice')).every(el=>el.scrollWidth<=el.clientWidth+1)"""),(w,js("""Array.from(document.querySelectorAll('.topbar,.tabs,.lesson-nav,#lessonControls,#panel,.lab-card,.practice')).map(el=>[el.className,el.scrollWidth,el.clientWidth])"""))
    results=js(r"""(()=>{
      const problems=new Set();
      function check(root=document.body){
        const chinese=/[\u3400-\u9fff]/;
        const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
        while(walker.nextNode()){
          const n=walker.currentNode;
          if(n.parentElement.closest('script,style,#changeLang,#vmScreen'))continue;
          if(chinese.test(n.nodeValue))problems.add(n.nodeValue.trim().slice(0,80));
        }
        for(const el of root.querySelectorAll('[aria-label],[title]')){
          for(const attr of ['aria-label','title'])if(chinese.test(el.getAttribute(attr)))problems.add(el.getAttribute(attr));
        }
      }
      $('overview').click();check();$('workbench').click();
      let quizzes=0,labs=0,guides=0;
      for(let i=0;i<chapters.length;i++){
        selectChapter(i);const r=record();
        for(let j=0;j<current().sections.length;j++){
          r.section=j;renderPanel();check($('panel'));
        }
        r.section=0;
        for(let j=0;j<chapterLabs().length;j++){
          r.lab=j;r.hints[j]=2;renderLab();check($('labCard'));labs++;
        }
        activeTab='quiz';
        for(let j=0;j<current().quiz.length;j++){
          r.quiz=j;quizHint=2;answer=(quizItem(j).answer+1)%3;renderPanel();check();
          r.solved.push(j);renderPanel();check();quizzes++;
        }
        activeTab='resources';
        if(exerciseGuides().length!==originals[i].length)throw Error('Guide count '+i);
        for(let j=0;j<exerciseGuides().length;j++){originalHints[j]=2;guides++;}
        renderPanel();check();
        if($('panel').textContent.includes('undefined'))throw Error('Missing translation '+i);
      }
      return {problems:[...problems],quizzes,labs,guides,errors};
    })()""")
    print(ascii(results)[:1500])
    assert not results['problems'] and not results['errors']
    js("""selectChapter(1);record().solved=[];record().quiz=0;record().lab=0;record().hints={};
       document.querySelector('[data-tab=quiz]').click();document.querySelector('[data-choice="0"]').click();$('quizHint').click();$('labHint').click();$('changeLang').click()""")
    assert js("document.querySelector('.choice.bad') && $('labCard').innerText.includes('提示') && $('panel').innerText.includes('再试一次')")
    js("$('changeLang').click()")
    assert js("document.querySelector('.choice.bad') && $('labCard').innerText.includes('Hint') && $('panel').innerText.includes('Try again')")
    shot('quiz')
    js("""document.querySelector('[data-tab=resources]').click();$('originalList').open=true;document.querySelector('.source-task').open=true;document.querySelector('[data-original="0"]').click();$('changeLang').click();$('changeLang').click()""")
    assert js("$('originalList').open&&document.querySelector('.source-task').open&&$('originalHints0').innerText.includes('Hint')")
    shot('resources')
    rpc("Page.reload");time.sleep(.5)
    until(lambda:js("!!document.querySelector('.official-lesson')"))
    assert js("document.documentElement.lang==='en' && $('vmStatus').innerText.includes('Choose') && $('labCard').innerText.includes('Hint')")
    print("Answer, hints, disclosures and language restored")

