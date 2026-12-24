#!/usr/bin/env python3
"""Stand-in for T3 Code's MCP server: real tool names and descriptions, canned results, every call logged.

A case overrides results with t3.json: {"<tool>": result} or {"<tool>": [first, second, ...]} (the last one repeats).
"""
import json, os, pathlib, sys

here = pathlib.Path(__file__).parent
tools = json.loads((here / "t3-tools.json").read_text())
canned = {t["name"]: t.pop("result", {"ok": True}) for t in tools}
override = pathlib.Path(os.environ.get("T3_RESULTS", ""))
if override.is_file():
    canned.update(json.loads(override.read_text()))
log = open(os.environ.get("T3_LOG", "/dev/null"), "a", buffering=1)
seen = {}


def answer(name, args):
    n = seen[name] = seen.get(name, 0) + 1
    log.write(json.dumps({"tool": name, "input": args}, ensure_ascii=False) + "\n")
    if name == "html_render":  # keep what the user saw, for the graders
        page = args.get("html") or (pathlib.Path(args["path"]).read_text() if os.path.isfile(args.get("path", "")) else "")
        shown = pathlib.Path("/out/shown")
        shown.mkdir(exist_ok=True)
        (shown / f"rendered-{n}.html").write_text(page)
    r = canned.get(name)
    if r is None:
        return f"unknown tool {name}", True
    if isinstance(r, list):
        r = r[min(n, len(r)) - 1]
    if name == "delegate_task" and isinstance(r, dict) and "taskId" in r:
        r = {**r, "taskId": f"{r['taskId']}-{n}", "childThreadId": f"{r['childThreadId']}-{n}"}
    return (r if isinstance(r, str) else json.dumps(r, ensure_ascii=False)), isinstance(r, dict) and r.get("_tag", "").endswith("Failure")


for line in sys.stdin:
    m = json.loads(line)
    if "id" not in m:
        continue
    method, p = m.get("method"), m.get("params") or {}
    if method == "initialize":
        res = {"protocolVersion": p.get("protocolVersion"), "capabilities": {"tools": {}}, "serverInfo": {"name": "t3-code", "version": "0"}}
    elif method == "tools/list":
        res = {"tools": tools}
    elif method == "tools/call":
        text, err = answer(p["name"], p.get("arguments") or {})
        res = {"content": [{"type": "text", "text": text}], "isError": err}
    else:
        res = {}
    print(json.dumps({"jsonrpc": "2.0", "id": m["id"], "result": res}, ensure_ascii=False), flush=True)
