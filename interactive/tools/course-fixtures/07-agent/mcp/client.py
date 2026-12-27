"""Exercise the stdio handshake and tools interface without a model account."""
import json
from pathlib import Path
import subprocess
import sys


with subprocess.Popen(
    [sys.executable, str(Path(__file__).with_name("server.py"))],
    stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True,
) as server:
    def send(method, params, request_id=None):
        message = {"jsonrpc": "2.0", "method": method, "params": params}
        if request_id is not None:
            message["id"] = request_id
        server.stdin.write(json.dumps(message) + "\n")
        server.stdin.flush()
        if request_id is not None:
            reply = json.loads(server.stdout.readline())
            assert reply["id"] == request_id, reply
            print(method, json.dumps(reply, ensure_ascii=False))
            return reply["result"]

    start = send("initialize", {
        "protocolVersion": "2025-06-18", "capabilities": {},
        "clientInfo": {"name": "course-client", "version": "1.0.0"},
    }, 1)
    assert start["protocolVersion"] == "2025-06-18"
    send("notifications/initialized", {})
    tools = send("tools/list", {}, 2)["tools"]
    name = tools[0]["name"]
    counts = send("tools/call", {"name": name, "arguments": {"csv": "title\nA\nA\n"}}, 3)
    assert counts["content"][0]["text"] == "2"
    server.stdin.close()
    assert server.wait(timeout=5) == 0
