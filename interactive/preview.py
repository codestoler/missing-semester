"""Serve only docs/ on loopback, including at a Pages-style project URL."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import argparse
import webbrowser

SITE=Path(__file__).resolve().parent/'docs'
PREFIX='/missing-semester/'
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(SITE),**kwargs)
    def log_message(self,*args): pass
    def handle(self):
        try:super().handle()
        except (ConnectionResetError,BrokenPipeError,ConnectionAbortedError):pass
    def do_GET(self):
        if self.path.startswith(PREFIX):
            self.path=self.path[len(PREFIX)-1:]
        elif urlsplit(self.path).path in ('/','/missing-semester'):
            self.send_response(302)
            self.send_header('Location',PREFIX)
            self.end_headers()
            return
        else:
            self.send_error(404);return
        super().do_GET()
    def list_directory(self,path):
        self.send_error(404)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--port',type=int,default=8776)
    p.add_argument('--open',action='store_true')
    a=p.parse_args()
    if not (SITE/'index.html').exists():raise SystemExit('Run python build/site.py first')
    try:
        listener=ThreadingHTTPServer(('127.0.0.1',a.port),Handler)
    except OSError:
        if not a.open:raise
        # Double-clicking the launcher again should reuse the same origin and progress.
        from http.client import HTTPConnection
        conn=HTTPConnection('127.0.0.1',a.port,timeout=2)
        try:
            conn.request('GET',PREFIX+'sw.js')
            if conn.getresponse().read(32768)==(SITE/'sw.js').read_bytes():
                webbrowser.open('http://127.0.0.1:'+str(a.port)+PREFIX)
                raise SystemExit(0)
        except OSError:
            pass
        finally:
            conn.close()
        raise SystemExit('Port in use. Run python preview.py --port 8777 --open')
    with listener as server:
        url='http://127.0.0.1:'+str(server.server_port)+PREFIX
        print(url,flush=True)
        if a.open:webbrowser.open(url)
        try:server.serve_forever()
        except KeyboardInterrupt:pass
