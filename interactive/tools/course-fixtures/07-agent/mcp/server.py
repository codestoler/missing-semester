"""A minimal MCP stdio tool for inspecting the workshop's CSV exports."""
import csv
import io
import json
import sys


TOOL = {
    "name": "count_records",
    "description": "Count title rows after the CSV header, preserving duplicates.",
    "inputSchema": {
        "type": "object",
        "properties": {"csv": {"type": "string", "description": "CSV with a title header"}},
        "required": ["csv"],
        "additionalProperties": False,
    },
}


def call_tool(params):
    if params.get("name") != TOOL["name"]:
        raise ValueError("unknown tool")
    args = params.get("arguments", {})
    if not isinstance(args, dict) or set(args) != {"csv"} or not isinstance(args["csv"], str):
        raise ValueError("provide a single csv string")
    try:
        rows = csv.reader(io.StringIO(args["csv"]), strict=True)
        if next(rows, []) != ["title"]:
            raise csv.Error("expected the header title")
        count = 0
        for row in rows:
            if len(row) != 1:
                raise csv.Error("expected exactly one column")
            count += 1
        return {"content": [{"type": "text", "text": str(count)}]}
    except csv.Error as exc:
        return {"content": [{"type": "text", "text": str(exc)}], "isError": True}


def serve():
    initialized = False
    ready = False
    for line in sys.stdin:
        try:
            req = json.loads(line)
        except ValueError:
            print(json.dumps({"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Parse error"}}), flush=True)
            continue
        if not isinstance(req, dict):
            req = {"id": None}
        method = req.get("method")
        if "id" not in req:
            if method == "notifications/initialized" and initialized:
                ready = True
            continue
        response = {"jsonrpc": "2.0", "id": req["id"]}
        try:
            if req.get("jsonrpc") != "2.0" or not isinstance(method, str):
                raise ValueError("invalid request")
            if method == "initialize":
                result = {
                    "protocolVersion": "2025-06-18",
                    "capabilities": {"tools": {}},
                    "serverInfo": {"name": "reading-workshop", "version": "1.0.0"},
                }
                initialized = True
                ready = False
            elif method == "ping":
                result = {}
            elif not ready:
                raise ValueError("complete the MCP initialization handshake")
            elif method == "tools/list":
                result = {"tools": [TOOL]}
            elif method == "tools/call":
                params = req.get("params", {})
                if not isinstance(params, dict):
                    raise ValueError("expected an object for params")
                result = call_tool(params)
            else:
                raise KeyError(method)
            response["result"] = result
        except ValueError as exc:
            response["error"] = {"code": -32602, "message": str(exc)}
        except KeyError:
            response["error"] = {"code": -32601, "message": "Unknown method"}
        print(json.dumps(response), flush=True)


if __name__ == "__main__":
    serve()
