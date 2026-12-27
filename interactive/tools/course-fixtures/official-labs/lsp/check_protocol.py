"""Exercise the installed Python LSP server, including its JSON-RPC transport.

Run from any directory with python3 check_protocol.py. The project stays intact.
"""
import json
import os
from pathlib import Path
import subprocess
import sys


class Client:
    def __init__(self, base):
        self.server = subprocess.Popen(
            [sys.executable, "-m", "pylsp"], cwd=base,
            stdin=subprocess.PIPE, stdout=subprocess.PIPE,
        )
        self.next_id = 0
        self.diagnostics = {}

    def send(self, message):
        data = json.dumps({"jsonrpc": "2.0", **message}).encode("utf-8")
        self.server.stdin.write(f"Content-Length: {len(data)}\r\n\r\n".encode() + data)
        self.server.stdin.flush()

    def receive(self):
        length = None
        while True:
            line = self.server.stdout.readline()
            if not line:
                raise EOFError("The language server closed its output")
            if not line.strip():
                break
            name, _, value = line.partition(b":")
            if name.lower() == b"content-length":
                length = int(value.strip())
        if length is None:
            raise ValueError("No Content-Length in LSP response")
        message = json.loads(self.server.stdout.read(length))
        if message.get("method") == "textDocument/publishDiagnostics":
            params = message["params"]
            self.diagnostics[os.path.normcase(params["uri"])] = params["diagnostics"]
        return message

    def request(self, method, params):
        self.next_id += 1
        self.send({"id": self.next_id, "method": method, "params": params})
        while True:
            reply = self.receive()
            if reply.get("id") == self.next_id and "method" not in reply:
                if "error" in reply:
                    raise RuntimeError(reply["error"])
                return reply.get("result")

    def notify(self, method, params):
        self.send({"method": method, "params": params})

    def open(self, path):
        self.notify("textDocument/didOpen", {"textDocument": {
            "uri": path.as_uri(), "languageId": "python", "version": 1,
            "text": path.read_text(),
        }})


def main():
    project = Path(__file__).resolve().parent / "project"
    app = project / "app.py"
    issue = project / "diagnostics.py"
    client = Client(project)
    try:
        client.request("initialize", {
            "processId": None, "rootUri": project.as_uri(), "capabilities": {},
        })
        client.notify("initialized", {})
        client.open(app)
        client.open(issue)
        target = {"textDocument": {"uri": app.as_uri()}, "position": {"line": 7, "character": 17}}
        definition = client.request("textDocument/definition", target)
        assert any(loc["uri"].endswith("/scorekit/__init__.py") for loc in definition), definition
        print("PASS definition -> scorekit/__init__.py", flush=True)
        hover = client.request("textDocument/hover", target)
        assert "scale_score" in str(hover), hover
        print("PASS hover -> scale_score", flush=True)
        stdlib = client.request("textDocument/definition", {
            **target, "position": {"line": 7, "character": 12},
        })
        assert any(loc["uri"].endswith("/statistics.py") for loc in stdlib), stdlib
        print("PASS standard library -> statistics.py", flush=True)
        edit = client.request("textDocument/rename", {**target, "newName": "to_percent"})
        affected = set(edit.get("changes", {}))
        affected.update(change["textDocument"]["uri"] for change in edit.get("documentChanges", []))
        normalized = {os.path.normcase(uri) for uri in affected}
        assert all(os.path.normcase(p.as_uri()) in normalized for p in project.rglob("*.py")), affected
        print(f"PASS cross-file rename -> {len(affected)} files", flush=True)
        issue_uri = os.path.normcase(issue.as_uri())
        while not client.diagnostics.get(issue_uri):
            client.receive()
        diagnostics = client.diagnostics[issue_uri]
        assert any("socre" in item["message"] for item in diagnostics), diagnostics
        print("PASS diagnostics -> undefined name socre", flush=True)
        client.request("shutdown", None)
        client.notify("exit", None)
    finally:
        client.server.stdin.close()
        try:
            client.server.wait(timeout=4)
        except subprocess.TimeoutExpired:
            client.server.terminate()
            client.server.wait()


if __name__ == "__main__":
    main()
