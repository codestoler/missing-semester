"""Run an offline terminal and exercise clipboard actions without using personal clipboard contents."""
import base64
import json
from pathlib import Path
import time
from check import serve,browser,open_page,network,until

def check():
    with serve() as url, browser() as (rpc,js):
        open_page(rpc,js,url)
        network(rpc)
        test_terminal(rpc,js)

def test_terminal(rpc,js):
    js(r"""
        window.testClip={reads:0,writes:0,value:"",deny:false};
        Object.defineProperty(navigator,"clipboard",{configurable:true,value:{
            readText:async()=>{
                testClip.reads++;
                if(testClip.deny)throw new DOMException("Denied","NotAllowedError");
                return testClip.value
            },
            writeText:async value=>{
                testClip.writes++;
                if(testClip.deny)throw new DOMException("Denied","NotAllowedError");
                testClip.value=value;
            }
        }});
        window.Terminal=class extends window.Terminal {
            constructor(...args){super(...args);window.xtermUnderTest=this}
        };
        window.serialInput="";window.serialOutput="";
        const startLinux=window.createJSLinux;
        window.createJSLinux=async options=>{
            const write=options.terminal.write;
            options.terminal.write=chunk=>{serialOutput=(serialOutput+chunk).slice(-8192);write(chunk)};
            const api=await startLinux(options),input=api.input;
            api.input=bytes=>{serialInput+=new TextDecoder().decode(bytes);input(bytes)};
            return api
        };
        $("enterLab").click();
    """)
    def expect(expr,timeout=10):
        try:until(lambda:js('Boolean('+expr+')'),timeout)
        except RuntimeError:
            print('Failed',expr,js(r"""[$("vmStatus").textContent,serialInput.slice(-200),
                serialOutput.slice(-350),$("vmClipboard").open,$("vmClipboard").innerText]"""))
            raise
    def key(code,mod=0):
        js('xtermUnderTest.focus()')
        name=code if code=='Enter' else 'Key'+code.upper()
        number=13 if code=='Enter' else ord(code.upper())
        for kind in ['keyDown','keyUp']:
            rpc('Input.dispatchKeyEvent',type=kind,key=code,code=name,modifiers=mod,
                windowsVirtualKeyCode=number,**({'text':'\r'} if code=='Enter' and kind=='keyDown' else {}))
    def native(text):
        return js("""(()=>{const data=new DataTransfer();
            data.setData("text/plain","""+json.dumps(text)+""");
            return !document.querySelector("#vmScreen textarea").dispatchEvent(
              new ClipboardEvent("paste",{clipboardData:data,cancelable:true,bubbles:true}))})()""")
    def shot(label):
        time.sleep(.15)
        folder=Path('.work')
        folder.mkdir(exist_ok=True)
        (folder/f'clipboard-{label}.png').write_bytes(base64.b64decode(rpc('Page.captureScreenshot')['data']))
    expect("""serialOutput.includes('TASK;1.1') && !$('pasteVM').disabled && !$('copyVM').disabled""",155)
    expect("""serialOutput.includes('student@lab:~/practice/1.1$')""")
    assert js('testClip.reads===0 && testClip.writes===0')
    shot('desktop')
    js("""testClip.value='pwd';$('pasteVM').click()""")
    expect("""serialInput.includes('pwd')""")
    assert js(r"""!/[\r\n]/.test(serialInput.slice(serialInput.indexOf('pwd')))""")
    assert not js("serialOutput.includes('PASS;1.1')")
    key('Enter')
    expect("serialOutput.includes('PASS;1.1')")
    expect("""xtermUnderTest.buffer.active.getLine(xtermUnderTest.buffer.active.cursorY+xtermUnderTest.buffer.active.baseY).translateToString(true).includes('student@lab')""")
    js("""window.selectPrompt=()=>{const t=xtermUnderTest,b=t.buffer.active;t.select(0,b.cursorY+b.baseY,11)};
        selectPrompt();$('copyVM').click()""")
    expect("testClip.value==='student@lab'")
    js("testClip.value='';selectPrompt()")
    key("c",10)
    expect("testClip.value==='student@lab'")
    js("""serialInput='';xtermUnderTest.clearSelection();testClip.value='echo pasted-中文'""")
    key('v',10)
    expect("serialInput.includes('echo pasted-中文')")
    assert js("serialInput.split('echo pasted-中文').length===2")
    key("c",2)
    expect(r"serialInput.endsWith('\x03')")
    js("serialInput=''")
    assert native("echo native")
    expect("serialInput.includes('echo native')")
    assert js("serialInput.split('echo native').length===2")
    key("c",2)
    js("serialInput=''")
    assert native("echo line1\r\necho line2\n")
    expect("$('vmClipboard').open")
    assert js("""serialInput==='' && $('clipText').value.includes('echo line2')""")
    shot('multiline')
    js("$('clipCancel').click()")
    expect("!$('vmClipboard').open")
    assert js("serialInput===''")
    js(r"""testClip.value='echo confirm1\necho confirm2';$('pasteVM').click()""")
    expect("$('vmClipboard').open")
    assert js("serialInput===''")
    js("$('clipConfirm').click()")
    expect("serialInput.includes('echo confirm2')")
    key("c",2)
    js("""serialInput='';$('changeLang').click();testClip.deny=true;$('pasteVM').click()""")
    expect("$('vmClipboard').open")
    assert js("""$('copyVM').textContent.trim()==='Copy' && $('pasteVM').textContent.trim()==='Paste'""")
    assert js(r"""!/[\u3400-\u9fff]/.test($('vmClipboard').innerText)""")
    js("""$('clipText').value='echo manual';$('clipText').dispatchEvent(new Event('input'));$('clipConfirm').click()""")
    expect("serialInput.includes('echo manual')")
    key("c",2)
    js("""selectPrompt();$('copyVM').click()""")
    expect("$('vmClipboard').open")
    assert js("$('clipText').readOnly&&$('clipText').value.length>0")
    js("""$('clipCancel').click();xtermUnderTest.clearSelection();$('expandVM').click()""")
    for width in [390,320]:
        rpc('Emulation.setDeviceMetricsOverride',width=width,height=790,deviceScaleFactor=1,mobile=False)
        time.sleep(.25)
        if width==390:
            assert js("$('vmToolbar').clientWidth>0")
            js("$('expandVM').click();$('mobileTerm').click()")
            expect("$('vmScreen').clientWidth>0")
        for lang in range(2):
            assert js("""$('vmToolbar').clientWidth>0&&$('vmToolbar').scrollWidth<=$('vmToolbar').clientWidth+1""")
            if width==390:shot('mobile-'+str(lang))
            js("$('changeLang').click()")
    js("""xtermUnderTest.clearSelection();$('copyVM').click()""")
    expect("$('vmClipboard').open")
    assert js("$('clipText').readOnly&&$('clipText').value.length>0")
    assert js("$('vmClipboard').getBoundingClientRect().width<=innerWidth")
    shot('mobile-copy')
    print('Offline Bash grading, copy, paste, keyboard, Unicode, interrupt, multiline confirmation, permission fallback and narrow layout passed',flush=True)

if __name__=='__main__':check()
