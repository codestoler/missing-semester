from browser import browser,until
from pathlib import Path
import sys,json,time,base64
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from preview import Handler,ThreadingHTTPServer,PREFIX
from threading import Thread
from contextlib import contextmanager

@contextmanager
def serve():
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        try: yield 'http://127.0.0.1:'+str(server.server_port)+PREFIX
        finally: server.shutdown()

def network(rpc,offline=True):
    rpc("Network.enable")
    rpc("Network.emulateNetworkConditions",offline=offline,latency=0,downloadThroughput=-1,uploadThroughput=-1)

def open_page(rpc,js,url):
    rpc("Emulation.setDeviceMetricsOverride",width=1440,height=960,deviceScaleFactor=1,mobile=False)
    print(rpc("Page.navigate",url=url),flush=True)
    try:
        until(lambda:js("document.querySelector('#splash')?.hidden || document.querySelector('#retryLaunch')?.hidden===false"),18)
    finally:
        print(js("[document.title,document.getElementById('splash')?.innerText,document.querySelectorAll('.chapter-button').length]"),flush=True)
    assert js("document.querySelector('#splash').hidden")
    print('First visit',js("performance.getEntriesByType('resource').reduce((s,r)=>s+r.decodedBodySize,0)"),flush=True)

def inspect():
    with serve() as url,browser() as (rpc,js):
        open_page(rpc,js,url)
        path=Path('.work')
        path.mkdir(exist_ok=True)
        for width in [1440,1024,390]:
            rpc('Emulation.setDeviceMetricsOverride',width=width,height=900,deviceScaleFactor=1,mobile=False)
            time.sleep(.3)
            (path/f'screen{width}.png').write_bytes(base64.b64decode(rpc('Page.captureScreenshot')['data']))
        js('document.querySelector("#changeLang").click();document.querySelector("#downloads").click()')
        print(js('document.querySelector("#transfer").innerText'),flush=True)
        js('document.querySelector("#closeTransfer").click()')
        network(rpc)
        rpc('Page.reload')
        until(lambda:js("document.querySelector('#splash')?.hidden"),15)
        print("Offline reload",js("[document.documentElement.lang,document.getElementById('connection').innerText]"),flush=True)
        js("""window.transcript='';const create=window.createJSLinux;
          window.createJSLinux=opts=>{
            const write=opts.terminal.write;
            opts.terminal.write=s=>{window.transcript=(window.transcript+s).slice(-64000);write(s)};
            return create(opts).then(a=>{window.vm=a;return a})};
          document.querySelector('#enterLab').click()""")
        def await_text(fragment):
            try:until(lambda:js("window.transcript.includes("+json.dumps(fragment)+")"),130)
            finally:print(js("[document.getElementById('connection').textContent,document.getElementById('vmStatus').innerText,window.transcript.slice(-320)]"),flush=True)
        def line(cmd):
            js("window.vm.input(new TextEncoder().encode("+json.dumps(cmd+"\n")+"))")
        await_text("TASK;1.1")
        line("pwd")
        await_text('PASS;1.1')
        line("lab 1.2")
        await_text("TASK;1.2")
        line("mkdir -p notes; echo 'hello shell' >notes/first.txt")
        await_text("PASS;1.2")
        line("cd /home/student/course/01-shell && awk '$2 == \"WARN\" {print $3}' events.tsv | sort | uniq -c; printf 'DONE-%s' offline")
        await_text("DONE-offline")
        print('Offline first chapter OK',flush=True)
if __name__=='__main__':inspect()

