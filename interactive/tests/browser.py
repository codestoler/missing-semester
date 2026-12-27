"""Exercise the Pages build using a fresh Edge profile with external DNS blocked."""
from contextlib import contextmanager
from itertools import count
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
import time
from urllib.request import urlopen
from websocket import create_connection

EDGE=Path("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
def until(fn,timeout=90):
    end=time.monotonic()+timeout
    while time.monotonic()<end:
        result=fn()
        if result:return result
        time.sleep(.25)
    raise RuntimeError("Timed out waiting for "+getattr(fn,"__name__","page"))

@contextmanager
def browser():
    with TemporaryDirectory(prefix="missing-linux-test-",ignore_cleanup_errors=True) as folder:
        proc=subprocess.Popen([str(EDGE),"--headless=new","--disable-gpu","--no-first-run",
            "--disable-extensions","--disable-background-networking","--no-proxy-server",
            "--host-resolver-rules=MAP cdn.jsdelivr.net ~NOTFOUND","--remote-debugging-port=0",
            "--user-data-dir="+folder,"about:blank"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        try:
            port_file=Path(folder)/"DevToolsActivePort"
            until(port_file.exists,25)
            port=port_file.read_text().splitlines()[0]
            with urlopen("http://127.0.0.1:"+port+"/json/list") as response:
                target=next(t for t in json.load(response) if t["type"]=="page")
            ws=create_connection(target["webSocketDebuggerUrl"],suppress_origin=True,timeout=90)
            calls=count(1)
            def rpc(method,**params):
                call=next(calls);ws.send(json.dumps({"id":call,"method":method,"params":params}))
                while True:
                    reply=json.loads(ws.recv())
                    if reply.get("method") in ("Runtime.exceptionThrown","Runtime.consoleAPICalled","Log.entryAdded"):
                        print("Browser",ascii(str(reply.get("params"))[:540]),flush=True)
                    if reply.get("id")==call:
                        if "error" in reply:raise RuntimeError(reply["error"])
                        return reply.get("result",{})
            def js(expression):
                result=rpc("Runtime.evaluate",expression=expression,returnByValue=True,awaitPromise=True)
                if "exceptionDetails" in result:raise RuntimeError(result["exceptionDetails"])
                return result["result"].get("value")
            rpc("Runtime.enable");rpc("Log.enable")
            yield rpc,js
            ws.close()
        finally:
            proc.terminate()
            proc.wait(timeout=15)

