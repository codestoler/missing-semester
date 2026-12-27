"""Exercise interrupted installation, per-chapter download and pause/resume."""
from check import browser,until,serve,network
from pathlib import Path
import time,json
with serve() as url,browser() as (rpc,js):
    rpc('Network.enable')
    rpc('Network.emulateNetworkConditions',offline=False,latency=10,downloadThroughput=3000000,uploadThroughput=1000000)
    rpc('Page.navigate',url=url)
    until(lambda:js("document.querySelector('#launch')?.value>.11"))
    network(rpc)
    until(lambda:js("document.querySelector('#retryLaunch')?.hidden===false"))
    progress=js("document.querySelector('#launch').value")
    print('Interrupted at',progress,flush=True)
    assert 0<progress<1
    keys='(await (await caches.open("ms-data:"+new URL("./",location.href).href)).keys()).map(r=>r.url)'
    stored=js('(async()=>'+keys+')()')
    assert len(stored)>0
    network(rpc,False)
    until(lambda:js('document.querySelector("#splash")?.hidden'))
    report=js("performance.getEntriesByType('resource').filter(r=>r.decodedBodySize>0).map(r=>r.name)")
    assert all(report.count(k)<=1 for k in stored)
    js("document.querySelector('#downloads').click();document.getElementById('closeTransfer').click();document.querySelector('[data-chapter=\"1\"]').click()")
    until(lambda:js("document.getElementById('downloadStatus').textContent.includes('已缓存') && document.getElementById('downloadStatus').textContent.includes('2')"))
    chapter=js('(async()=>'+keys+')()')
    print('Chapter 2 cached',len(chapter),flush=True)
    js("document.getElementById('downloads').click();document.getElementById('saveAll').click()")
    until(lambda:js('document.getElementById("downloadProgress").value>.065'))
    js('document.getElementById("saveAll").click()')
    time.sleep(1)
    paused=js('(async()=>'+keys+')()')
    assert len(chapter)<len(paused)<len(json.loads(Path('.work/manifest.json').read_text())['assets'])
    rpc('Page.reload')
    time.sleep(1)
    until(lambda:js('document.querySelector("#splash")?.hidden'))
    assert set(paused)==set(js('(async()=>'+keys+')()'))
    js('document.getElementById("downloads").click();document.getElementById("saveAll").click()')
    until(lambda:js('document.getElementById("saveAll").hidden'),130)
    assert not set(paused).intersection(js("performance.getEntriesByType('resource').map(r=>r.name)"))
    print('Interrupted setup, auto-resume, chapter fetch, pause, reload and complete cache passed',flush=True)
