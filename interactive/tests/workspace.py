"""Exercise the chapter rail and the splitter in the offline entry point."""
from check import browser, serve, until
from pathlib import Path
import time,base64

with serve() as url,browser() as (rpc,js):
    def viewport(w,h):
        rpc("Emulation.setDeviceMetricsOverride",width=w,height=h,deviceScaleFactor=1,mobile=False)
        time.sleep(.12)
    def center(selector):
        return js("(()=>{let b=document.querySelector('"+selector+"').getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()")
    def mouse(kind,x,y,count=1):
        rpc("Input.dispatchMouseEvent",type=kind,x=x,y=y,button="left",buttons=0 if kind=="mouseReleased" else 1,clickCount=count)
    def click(selector,count=1):
        for i in range(count):
            x,y=center(selector)
            mouse("mousePressed",x,y,i+1)
            mouse("mouseReleased",x,y,i+1)
        time.sleep(.12)
    def drag(dx):
        x,y=center("#splitter")
        mouse("mousePressed",x+2,y)
        for step in range(1,7):mouse("mouseMoved",x+2+step*dx/6,y)
        mouse("mouseReleased",x+2+dx,y)
        time.sleep(.25)
        assert js("!document.querySelector('.resizing')")
    def width():
        return js("$('readerPane').offsetWidth")
    viewport(1360,820)
    rpc("Page.navigate",url=url)
    until(lambda:js("!!document.querySelector('.official-lesson')"))
    click("#foldIndex")
    assert js("$('sidebar').offsetWidth===52 && [...$('chapters').children].every((b,i)=>b.innerText.trim()===number(i+1))")
    click('[data-chapter="1"]')
    assert js("index===1 && $('sidebar').offsetWidth===52")
    click("#nextSection")
    start=width()
    drag(-143)
    assert abs(width()-start+143)<=1,(width(),start)
    target=width()
    Path('.work').joinpath('reader-compact.png').write_bytes(base64.b64decode(rpc("Page.captureScreenshot")["data"]))
    rpc("Page.reload");time.sleep(.5)
    until(lambda:js("!!document.querySelector('.official-lesson') && $('sidebar').offsetWidth===52"))
    assert width()==target and js("index===1 && record().section===1")
    click("#splitter",2)
    assert width()==start
    drag(1000)
    assert js("document.querySelector('.practice').offsetWidth===300")
    drag(-1200)
    assert width()==340
    click("#foldIndex")
    assert js("$('sidebar').offsetWidth>200")
    click("#splitter",2)
    viewport(390,844)
    assert js("$('splitter').offsetWidth===0 && $('readerPane').offsetWidth===390")
    click("#mobileIndex")
    click('[data-chapter="0"]')
    assert js("index===0 && !$('sidebar').offsetWidth")
    print('Fold, number navigation, drag, reload, reset, limits and mobile drawer passed',flush=True)
    viewport(1360,820)
    click("#enterLab")
    until(lambda:js("$('labCard').querySelector('.feedback').textContent.length>0"),100)
    js("window.savedTerminal=$('vmScreen').querySelector('textarea');$('changeLang').click()")
    assert js("$('vmStatus').innerText==='Terminal ready' && $('saveVM').textContent==='Save session' && $('labCard').innerText.includes('Focus terminal')")
    assert js("!/[\u3400-\u9fff]/.test($('vmScreen').innerText)")
    js("$('changeLang').click()")
    assert js("$('vmStatus').innerText==='终端已就绪' && $('saveVM').textContent==='保存会话' && window.savedTerminal===$('vmScreen').querySelector('textarea')")
    print("Live language switch passed",flush=True)
    cols=lambda:js("document.querySelector('#vmScreen .xterm-screen').offsetWidth")
    before=cols()
    drag(-120)
    until(lambda:cols()>before+100,10)
    print("Running terminal resized",before,cols(),flush=True)
    js("document.querySelector('#vmScreen textarea').focus()")
    for ch in "pwd":
        rpc("Input.dispatchKeyEvent",type="keyDown",key=ch,code="Key"+ch.upper(),text=ch)
        rpc("Input.dispatchKeyEvent",type="keyUp",key=ch,code="Key"+ch.upper())
    rpc("Input.dispatchKeyEvent",type="keyDown",key="Enter",code="Enter",windowsVirtualKeyCode=13,text="\r")
    rpc("Input.dispatchKeyEvent",type="keyUp",key="Enter",code="Enter",windowsVirtualKeyCode=13)
    until(lambda:js("record().labDone.includes(0)"),20)
    print("Terminal input and grading passed")
